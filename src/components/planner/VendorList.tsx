'use client';

import { useState } from 'react';
import { MapPin, MessageCircle } from 'lucide-react';
import WriteLine from './WriteLine';
import { PaperRow, Tick, type ListProps } from './PlanLists';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import { formatEventDate } from '@/lib/eventTime';
import { toWhatsAppNumber } from '@/lib/messageTemplates';
import { datedEvents, vendorTypes } from '@/lib/planTemplates';
import { formatPrice } from '@/lib/price';
import type { AllInvitationData } from '@/types/interface';
import type { PlanInput, PlanItem } from '@/types/plan';

const OTHER = 'Lainnya';
const CITY_KEY = 'planner-kota:';

const readCity = (id: string) => {
  try {
    return localStorage.getItem(CITY_KEY + id);
  } catch {
    return null;
  }
};

const actionLink = 'inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors';

/** Cari vendor sesuai jenis acara, simpan kandidatnya, lalu pilih satu */
export default function VendorList({ items, editingId, renderForm, onEdit, freshIds, invitation, drafts, onDraft, onAdd, onPick }: ListProps & {
  invitation: AllInvitationData;
  drafts: Record<string, string>;
  onDraft: (key: string, value: string) => void;
  onAdd: (inputs: PlanInput[]) => Promise<boolean>;
  onPick: (item: PlanItem) => Promise<void>;
}) {
  const category = toCategory(invitation.eventCategory);
  const event = datedEvents(invitation.invitationEvent)[0];
  const [city, setCity] = useState(() =>
    readCity(invitation.invitationId) ?? event?.locationDetail?.match(/\b(?:Kota|Kab(?:upaten)?\.?)\s+([A-Z][a-z]+(?: [A-Z][a-z]+)?)/)?.[1] ?? ''
  );
  const [picking, setPicking] = useState(false);

  const changeCity = (value: string) => {
    setCity(value);
    try {
      localStorage.setItem(CITY_KEY + invitation.invitationId, value);
    } catch {}
  };

  const types = vendorTypes(category);
  const known = types.map(([type]) => type);
  const groups: [string, string][] = [...types, [OTHER, '']];
  const mapsUrl = (keyword: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city.trim() ? `${keyword} di ${city.trim()}` : `${keyword} terdekat`)}`;

  const chatUrl = (vendor: PlanItem) => {
    const name = CATEGORY_INFO[category].label.toLowerCase();
    const about = category === 'other' ? 'acara' : name.startsWith('acara') ? name : `acara ${name}`;
    const when = event ? ` hari ${formatEventDate(event.startTime)}` : '';
    const text = `Halo ${vendor.title}, saya sedang menyiapkan ${about}${when}${city.trim() ? ` di ${city.trim()}` : ''}. ${event ? 'Apakah tanggalnya masih kosong? ' : ''}Boleh minta daftar harganya?`;
    return `https://wa.me/${toWhatsAppNumber(vendor.phone || '')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      <div className='isi-kanan baris-tulis py-4'>
        <label className='flex flex-wrap items-center gap-x-3'>
          <span>Acaranya di kota</span>
          <input
            value={city} maxLength={60} placeholder='Bandung' onChange={(e) => changeCity(e.target.value)}
            className='h-11 w-44 border-b-2 border-gray-500 bg-transparent text-base font-semibold text-pink-400 placeholder-gray-400 outline-none focus:border-pink-500'
          />
        </label>
        <p className='mt-3 text-sm leading-relaxed text-gray-300'>
          Cari di Google Maps, lalu tulis yang kamu suka di bawahnya. Centang satu yang jadi dipakai, nanti masuk ke budget. Cek dulu ulasannya sebelum kirim DP.
        </p>
      </div>

      {groups.map(([type, keyword]) => {
        const vendors = items
          .filter((i) => (type === OTHER ? !known.includes(i.category || '') : i.category === type))
          .sort((a, b) => Number(!!b.doneAt) - Number(!!a.doneAt) || (a.amount || Infinity) - (b.amount || Infinity));
        return (
          <section key={type} aria-label={type}>
            <div className='isi-kanan baris-tulis flex flex-wrap items-end justify-between gap-x-3 pt-5'>
              <h2 className='judul pb-1 text-2xl leading-tight'>{type}</h2>
              {keyword && (
                <a href={mapsUrl(keyword)} target='_blank' rel='noopener noreferrer' aria-label={`Cari ${type} di Google Maps`} className={`${actionLink} text-pink-400 underline-offset-4 hover:underline`}>
                  <MapPin size={16} aria-hidden='true' /> Cari di Maps
                </a>
              )}
            </div>
            {vendors.length > 0 && (
              <ul>
                {vendors.map((vendor) =>
                  editingId === vendor.planId ? <li key={vendor.planId} className='baris-tulis'>{renderForm(vendor)}</li> : (
                    <PaperRow
                      key={vendor.planId} item={vendor} fresh={freshIds.includes(vendor.planId)}
                      margin={<Tick checked={!!vendor.doneAt} disabled={picking} label={`Pilih ${vendor.title}`} onToggle={async () => { setPicking(true); await onPick(vendor); setPicking(false); }} />}
                    >
                      <button type='button' onClick={() => onEdit(vendor)} className='min-h-14 min-w-0 flex-1 py-2 text-left focus-visible:outline-2 focus-visible:outline-pink-500'>
                        <span className={`block break-words ${vendor.doneAt ? 'font-semibold' : ''}`}>{vendor.title}</span>
                        <span className='block break-words text-sm text-gray-300'>
                          {[vendor.amount ? formatPrice(vendor.amount) : 'Harga belum diisi', vendor.note].filter(Boolean).join(' · ')}
                        </span>
                      </button>
                      {vendor.phone && (
                        <a href={chatUrl(vendor)} target='_blank' rel='noopener noreferrer' aria-label={`Tanya ${vendor.title} lewat WhatsApp`} className={`${actionLink} flex-shrink-0 text-green-400 underline-offset-4 hover:underline`}>
                          <MessageCircle size={16} aria-hidden='true' /> Tanya
                        </a>
                      )}
                    </PaperRow>
                  )
                )}
              </ul>
            )}
            <WriteLine
              kind='VENDOR' label={`Tulis vendor ${type}`} example={type === known[0] ? 'Nama, harga, nomor WA' : 'Tulis nama vendor'}
              value={drafts[type] || ''} onChange={(value) => onDraft(type, value)}
              onWrite={(inputs) => onAdd(inputs.map((input) => ({ ...input, category: type })))}
            />
          </section>
        );
      })}
    </>
  );
}
