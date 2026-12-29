import type { AllInvitationData, InvitationDataUser, InvitationEvent } from '@/types/interface';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import { formatEventDate, formatEventTime, hasEndTime, toWibInput } from '@/lib/eventTime';
import { eventName, invitationTitle } from '@/lib/invitation';
import type { Missing } from '@/lib/completeness';

export type FieldTab = Missing['tab'];

/** Satu isian yang bisa diubah langsung dari kanvas */
export interface EditorField {
  /** Sama dengan nama isian di panel */
  name: string;
  tab: FieldTab;
  label: string;
  kind: 'text' | 'multiline' | 'url' | 'number' | 'time' | 'photo';
  value: string;
  maxLength?: number;
  /** Tulisan di undangan yang berasal dari isian ini */
  shown: string[];
  /** Potongan (inisial, angka tanggal) yang hanya dihitung kalau tulisannya memang cuma itu */
  tokens?: string[];
  /** Tulisan di sekitarnya, untuk membedakan dua isian yang nilainya sama */
  near: string[];
  set: (data: AllInvitationData, value: string) => AllInvitationData;
}

/** Jam mulai digeser, lamanya acara tetap sama */
export function moveStart(event: InvitationEvent, startTime: string): InvitationEvent {
  if (!startTime) return event;
  const duration = hasEndTime(event.startTime, event.endTime)
    ? new Date(event.endTime).getTime() - new Date(event.startTime).getTime() : 0;
  return { ...event, startTime, endTime: new Date(new Date(startTime).getTime() + duration).toISOString() };
}

const present = (list: (string | null | undefined)[]) => list.map((s) => s?.trim() || '').filter(Boolean);

function dateTokens(event: InvitationEvent) {
  const date = new Date(event.startTime);
  if (Number.isNaN(date.getTime())) return [];
  const part = (options: Intl.DateTimeFormatOptions) => date.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', ...options });
  const clock = [event.startTime, event.endTime].flatMap((iso) => toWibInput(iso).slice(11).split(':'));
  return [
    part({ weekday: 'long' }), part({ weekday: 'short' }), part({ day: 'numeric' }), part({ day: '2-digit' }),
    part({ month: 'long' }), part({ month: 'short' }), part({ month: '2-digit' }), part({ month: 'numeric' }),
    part({ year: 'numeric' }), part({ year: '2-digit' }), ...clock, 'WIB', 'pukul', 'selesai',
  ];
}

export function getEditorFields(data: AllInvitationData): EditorField[] {
  const category = toCategory(data.eventCategory);
  const isWedding = category === 'wedding';
  const user = data.invitationDataUser;
  const fields: EditorField[] = [];

  const patchUser = (key: string) => (prev: AllInvitationData, value: string) =>
    ({ ...prev, invitationDataUser: { ...prev.invitationDataUser, [key]: value } });

  if (!isWedding) {
    const title = data.eventTitle || '';
    fields.push({
      name: 'eventTitle', tab: 'basic', label: 'Nama acara', kind: 'text', value: title, maxLength: 100,
      shown: present([title || invitationTitle(data)]), tokens: [title.charAt(0)], near: [],
      set: (prev, eventTitle) => ({ ...prev, eventTitle }),
    });
  }
  for (const side of isWedding ? (['groom', 'bride'] as const) : (['groom'] as const)) {
    const other = side === 'groom' ? 'bride' : 'groom';
    const value = (key: string) => (user[`${side}${key}` as keyof InvitationDataUser] as string) || '';
    const who = isWedding ? (side === 'groom' ? 'mempelai pria' : 'mempelai wanita') : CATEGORY_INFO[category].personLabel.toLowerCase();
    const about = present([who, value('ParentName'), value('Instagram')]);
    const add = (key: string, label: string, rest: Partial<EditorField>) => fields.push({
      name: `${side}${key}`, tab: 'basic', label: `${label} ${who}`, kind: 'text', value: value(key),
      shown: present([value(key)]), near: about, set: patchUser(`${side}${key}`), ...rest,
    });
    if (isWedding) {
      add('NickName', 'Nama panggilan', {
        maxLength: 100, tokens: [value('NickName').charAt(0)], near: present([user[`${other}NickName`]]),
      });
    }
    add('FullName', isWedding ? 'Nama lengkap' : 'Nama', { maxLength: 100 });
    add('ParentName', 'Orang tua', { near: present([value('FullName'), who]) });
    add('Instagram', 'Instagram', { shown: present([value('Instagram').replace('@', '')]), near: present([value('FullName'), who]) });
    add('PhotoUrl', 'Foto', { kind: 'photo' });
  }

  const patchEvent = (id: string, change: (event: InvitationEvent) => InvitationEvent) => (prev: AllInvitationData) =>
    ({ ...prev, invitationEvent: prev.invitationEvent.map((e) => (e.eventId === id ? change(e) : e)) });
  const events = data.invitationEvent || [];
  for (const event of events) {
    const id = event.eventId;
    const suffix = events.length > 1 ? ` ${eventName(event)}` : '';
    const date = formatEventDate(event.startTime);
    const time = formatEventTime(event.startTime, event.endTime);
    const around = present([eventName(event), event.location, event.locationDetail, date, time]);
    const add = (key: string, label: string, value: string | null | undefined, column: keyof InvitationEvent, rest: Partial<EditorField>) => fields.push({
      name: `${id}-${key}`, tab: 'event', label: `${label}${suffix}`, kind: 'text', value: value || '', shown: present([value]),
      near: around.filter((text) => text !== value?.trim()),
      set: (prev, next) => patchEvent(id, (e) => ({ ...e, [column]: next }))(prev), ...rest,
    });
    add('name', 'Nama bagian', event.eventName, 'eventName', { maxLength: 100, shown: present([eventName(event)]) });
    add('start', 'Tanggal dan jam', toWibInput(event.startTime), 'startTime', {
      kind: 'time', value: event.startTime, shown: present([date, time, date.replace(/^\S+, /, '')]), tokens: dateTokens(event),
      near: present([eventName(event), event.location, event.locationDetail]),
      set: (prev, iso) => patchEvent(id, (e) => moveStart(e, iso))(prev),
    });
    add('location', 'Nama lokasi', event.location, 'location', { maxLength: 200, ...(!event.location?.trim() && { shown: ['Lokasi menyusul'] }) });
    add('detail', 'Alamat', event.locationDetail, 'locationDetail', { kind: 'multiline', maxLength: 500 });
    add('maps', 'Link Google Maps', event.mapsUrl, 'mapsUrl', { kind: 'url' });
  }

  const photos: string[] = (user.galleryPhotos || []).filter(Boolean);
  photos.forEach((photo, i) => fields.push({
    name: `gallery-${i}`, tab: 'gallery', label: `Foto galeri ${i + 1}`, kind: 'photo', value: photo, shown: [], near: [],
    // Dicari lewat alamatnya: urutan foto bisa berubah selama unggahan berjalan
    set: (prev, url) => ({
      ...prev,
      invitationDataUser: {
        ...prev.invitationDataUser,
        galleryPhotos: (prev.invitationDataUser.galleryPhotos || []).map((p) => (p === photo ? url : p)).filter(Boolean),
      },
    }),
  }));

  const gift = data.invitationGift;
  fields.push({
    name: 'address', tab: 'gift', label: 'Alamat kirim hadiah', kind: 'multiline', value: gift?.address || '', maxLength: 500,
    shown: present([gift?.address]), near: ['Alamat kirim hadiah'],
    set: (prev, address) => ({ ...prev, invitationGift: { ...prev.invitationGift, address } }),
  });
  const accounts = (
    kind: 'bank' | 'wallet', list: 'invitationGiftBank' | 'invitationGiftWallet', items: 'account' | 'address',
    columns: [key: string, column: string, label: string][],
  ) => {
    let index = 0;
    ((gift?.[list] || []) as unknown as Record<string, Record<string, string>[]>[]).forEach((group, g) => (group[items] || []).forEach((entry, e) => {
      const i = index++;
      for (const [key, column, label] of columns) {
        fields.push({
          name: `${kind}-${i}-${key}`, tab: 'gift', label: `${label}${key === 'provider' ? '' : ` ${entry[columns[0][1]] || ''}`}`.trim(),
          kind: key === 'number' ? 'number' : 'text', value: entry[column] || '', maxLength: key === 'holder' ? 100 : 50,
          shown: present([entry[column]]),
          near: present(columns.filter(([k]) => k !== key).map(([, c]) => entry[c])),
          set: (prev, value) => ({
            ...prev,
            invitationGift: {
              ...prev.invitationGift,
              [list]: (prev.invitationGift[list] as unknown as Record<string, unknown[]>[]).map((old, og) => (og !== g ? old : {
                ...old, [items]: old[items].map((item, oe) => (oe !== e ? item : { ...(item as object), [column]: value })),
              })),
            },
          }),
        });
      }
    }));
  };
  accounts('bank', 'invitationGiftBank', 'account', [['provider', 'bankName', 'Nama bank'], ['number', 'accountNumber', 'Nomor rekening'], ['holder', 'accountName', 'Pemilik rekening']]);
  accounts('wallet', 'invitationGiftWallet', 'address', [['provider', 'walletName', 'Nama e-wallet'], ['number', 'walletNumber', 'Nomor'], ['holder', 'walletHolder', 'Pemilik']]);
  return fields;
}
