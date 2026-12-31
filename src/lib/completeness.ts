import type { AllInvitationData, InvitationDataUser } from '@/types/interface';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import { eventName } from '@/lib/invitation';
import { dilepas } from '@/lib/susunan';

export interface Missing {
  tab: 'basic' | 'event' | 'gallery' | 'gift';
  /** id isian di editor, supaya bisa langsung dituju */
  field: string;
  label: string;
}

/** Data yang masih kosong dan membuat undangan lebih lengkap kalau diisi. Instagram tidak dihitung. */
export function getMissing(data: AllInvitationData): Missing[] {
  const category = toCategory(data.eventCategory);
  const user = data.invitationDataUser;
  const missing: Missing[] = [];
  const need = (tab: Missing['tab'], field: string, label: string, value: unknown) => {
    if (!String(value ?? '').trim()) missing.push({ tab, field, label });
  };

  const person = (side: 'groom' | 'bride', who: string) => {
    const value = (name: string) => user[`${side}${name}` as keyof InvitationDataUser];
    if (category === 'wedding') need('basic', `${side}NickName`, `Nama panggilan ${who}`, value('NickName'));
    need('basic', `${side}FullName`, `Nama lengkap ${who}`, value('FullName'));
    need('basic', `${side}ParentName`, `Nama orang tua ${who}`, value('ParentName'));
    need('basic', `${side}PhotoUrl`, `Foto ${who}`, value('PhotoUrl'));
  };
  if (category === 'wedding') {
    person('groom', 'mempelai pria');
    person('bride', 'mempelai wanita');
  } else {
    need('basic', 'eventTitle', 'Nama acara', data.eventTitle);
    if (CATEGORY_INFO[category].titleFor) person('groom', CATEGORY_INFO[category].personLabel.toLowerCase());
  }

  const events = data.invitationEvent || [];
  events.forEach((event) => {
    const suffix = events.length > 1 ? ` (${eventName(event)})` : '';
    need('event', `${event.eventId}-location`, `Nama lokasi${suffix}`, event.location);
    need('event', `${event.eventId}-detail`, `Alamat lengkap${suffix}`, event.locationDetail);
    need('event', `${event.eventId}-maps`, `Link Google Maps${suffix}`, event.mapsUrl);
  });

  // Bagian yang dilepas dari undangan tidak perlu ditagih
  if (!dilepas(data, 'gallery')) need('gallery', 'gallery', 'Foto galeri', user.galleryPhotos?.find(Boolean));

  const gift = data.invitationGift;
  const accounts = (gift?.invitationGiftBank || []).flatMap((b) => b.account || []);
  const wallets = (gift?.invitationGiftWallet || []).flatMap((w) => w.address || []);
  if (!accounts.length && !wallets.length && !dilepas(data, 'gift')) need('gift', 'address', 'Alamat, rekening, atau e-wallet', gift?.address);
  accounts.forEach((a, i) => need('gift', `bank-${i}-number`, `Nomor rekening ${a.bankName || i + 1}`, a.accountNumber));
  wallets.forEach((w, i) => need('gift', `wallet-${i}-number`, `Nomor e-wallet ${w.walletName || i + 1}`, w.walletNumber));
  return missing;
}
