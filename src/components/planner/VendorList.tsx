'use client';

import { useState } from 'react';
import { Check, MapPin, MessageCircle, Plus } from 'lucide-react';
import PlanForm from './PlanForm';
import type { ListProps } from './PlanLists';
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

const actionLink = 'inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors';

/** Cari vendor sesuai jenis acara, simpan kandidatnya, lalu pilih satu */
export default function VendorList({ items, editingId, renderForm, onEdit, invitation, onAdd, onPick }: ListProps & {
  invitation: AllInvitationData;
  onAdd: (inputs: PlanInput[]) => Promise<boolean>;
  onPick: (item: PlanItem) => Promise<void>;
}) {
  const category = toCategory(invitation.eventCategory);
  const event = datedEvents(invitation.invitationEvent)[0];
  const [city, setCity] = useState(() =>
    readCity(invitation.invitationId) ?? event?.locationDetail?.match(/\b(?:Kota|Kab(?:upaten)?\.?)\s+([A-Z][a-z]+(?: [A-Z][a-z]+)?)/)?.[1] ?? ''
  );
  const [addingTo, setAddingTo] = useState<string | null>(null);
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
    <div>
      <label className='flex flex-col gap-1.5 text-gray-200 sm:flex-row sm:items-center sm:gap-4'>
        <span>Acaranya di kota mana?</span>
        <span className='relative block sm:w-72'>
          <MapPin size={18} aria-hidden='true' className='absolute left-4 top-1/2 -translate-y-1/2 text-pink-400' />
          <input
            value={city} maxLength={60} placeholder='Bandung' onChange={(e) => changeCity(e.target.value)}
            className='min-h-11 w-full rounded-xl border border-gray-600 bg-gray-800 pl-11 pr-4 text-base placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 sm:text-sm'
          />
        </span>
      </label>
      <p className='mt-3 max-w-2xl text-sm leading-relaxed text-gray-400'>
        Cari di Google Maps, lihat ulasannya, lalu simpan yang kamu suka di sini. Hasilnya langsung dari Google, jadi tetap cek dulu sebelum kirim DP.
      </p>

      <div className='mt-5 divide-y divide-gray-700/60'>
        {groups.map(([type, keyword]) => {
          const vendors = items
            .filter((i) => (type === OTHER ? !known.includes(i.category || '') : i.category === type))
            .sort((a, b) => Number(!!b.doneAt) - Number(!!a.doneAt) || (a.amount || Infinity) - (b.amount || Infinity));
          return (
            <section key={type} aria-label={type} className='py-4'>
              <div className='flex flex-wrap items-center gap-x-2'>
                <h2 className='w-full font-semibold sm:mr-auto sm:w-auto'>{type}</h2>
                {keyword && (
                  <a href={mapsUrl(keyword)} target='_blank' rel='noopener noreferrer' aria-label={`Cari ${type} di Google Maps`} className={`${actionLink} -ml-3 text-pink-400 hover:bg-gray-800 sm:ml-0`}>
                    <MapPin size={16} aria-hidden='true' /> Cari di Maps
                  </a>
                )}
                <button type='button' aria-label={`Simpan vendor ${type}`} aria-expanded={addingTo === type} onClick={() => setAddingTo(addingTo === type ? null : type)} className={`${actionLink} text-gray-200 hover:bg-gray-800 ${keyword ? '' : '-ml-3 sm:ml-0'}`}>
                  <Plus size={16} aria-hidden='true' /> Simpan vendor
                </button>
              </div>

              {addingTo === type && (
                <div className='mt-2'>
                  <PlanForm
                    kind='VENDOR' category={type} onClose={() => setAddingTo(null)}
                    onSave={async (input) => {
                      const saved = await onAdd([input]);
                      if (saved) setAddingTo(null);
                      return saved;
                    }}
                  />
                </div>
              )}

              {vendors.length > 0 && (
                <ul className='mt-2 space-y-2'>
                  {vendors.map((vendor) =>
                    editingId === vendor.planId ? <li key={vendor.planId}>{renderForm(vendor)}</li> : (
                      <li key={vendor.planId} className={`flex flex-wrap items-center gap-x-2 rounded-xl px-4 py-1.5 ${vendor.doneAt ? 'bg-pink-950/60' : 'bg-gray-800'}`}>
                        <button type='button' onClick={() => onEdit(vendor)} className='min-h-14 min-w-44 flex-1 py-1 text-left focus-visible:outline-2 focus-visible:outline-pink-500'>
                          <span className='block break-words font-medium'>{vendor.title}</span>
                          <span className='block break-words text-sm text-gray-300'>
                            {[vendor.amount ? formatPrice(vendor.amount) : 'Harga belum diisi', vendor.note].filter(Boolean).join(' · ')}
                          </span>
                        </button>
                        {vendor.phone && (
                          <a href={chatUrl(vendor)} target='_blank' rel='noopener noreferrer' aria-label={`Tanya ${vendor.title} lewat WhatsApp`} className={`${actionLink} text-green-400 hover:bg-gray-700`}>
                            <MessageCircle size={16} aria-hidden='true' /> Tanya
                          </a>
                        )}
                        <button
                          type='button' disabled={picking} aria-pressed={!!vendor.doneAt} aria-label={`Pilih ${vendor.title}`}
                          onClick={async () => { setPicking(true); await onPick(vendor); setPicking(false); }}
                          className={`${actionLink} disabled:opacity-60 ${vendor.doneAt ? 'bg-pink-600' : 'bg-gray-700 hover:bg-gray-600'}`}
                        >
                          {vendor.doneAt && <Check size={16} aria-hidden='true' />} {vendor.doneAt ? 'Dipilih' : 'Pilih'}
                        </button>
                      </li>
                    )
                  )}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
