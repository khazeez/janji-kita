'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { InvitationGift } from '@/types/interface';
import { TextField } from './fields';

interface Props {
  data: InvitationGift;
  /** Pernikahan: rekening bisa milik mempelai pria atau wanita */
  hasTwoOwners: boolean;
  onChange: (data: InvitationGift) => void;
}

type Owner = 'GROOM' | 'BRIDE';
interface Entry {
  owner: Owner;
  provider: string;
  number: string;
  holder: string;
}

const KINDS = {
  bank: { title: 'Rekening bank', add: 'Tambah rekening', provider: 'Nama bank', providerHint: 'BCA', number: 'Nomor rekening', holder: 'Nama pemilik' },
  wallet: { title: 'E-wallet', add: 'Tambah e-wallet', provider: 'Nama e-wallet', providerHint: 'GoPay', number: 'Nomor HP', holder: 'Nama pemilik' },
};

function Entries({ kind, entries, hasTwoOwners, onChange }: {
  kind: keyof typeof KINDS;
  entries: Entry[];
  hasTwoOwners: boolean;
  onChange: (entries: Entry[]) => void;
}) {
  const text = KINDS[kind];
  const update = (index: number, patch: Partial<Entry>) =>
    onChange(entries.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)));
  return (
    <section className='space-y-4'>
      <h3 className='text-lg font-bold text-white'>{text.title}</h3>
      {entries.map((entry, i) => (
        <div key={i} className='space-y-4 rounded-2xl border border-white/10 p-4'>
          <div className='flex items-center justify-between gap-3'>
            {hasTwoOwners ? (
              <div role='group' aria-label='Pemilik' className='flex gap-2'>
                {([['GROOM', 'Mempelai pria'], ['BRIDE', 'Mempelai wanita']] as const).map(([owner, label]) => (
                  <button
                    key={owner}
                    onClick={() => update(i, { owner })}
                    aria-pressed={entry.owner === owner}
                    className={`min-h-11 rounded-xl border px-3 text-sm font-medium ${
                      entry.owner === owner ? 'border-pink-500 bg-pink-500/15 text-white' : 'border-white/15 text-gray-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : <span className='text-sm font-semibold text-gray-300'>{entry.provider || `${text.title} ${i + 1}`}</span>}
            <button
              onClick={() => onChange(entries.filter((_, index) => index !== i))}
              aria-label={`Hapus ${entry.provider || text.title}`}
              className='flex h-11 w-11 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-red-300'
            >
              <Trash2 size={18} />
            </button>
          </div>
          <TextField label={text.provider} name={`${kind}-${i}-provider`} optional placeholder={text.providerHint} maxLength={50} value={entry.provider} onChange={(provider) => update(i, { provider })} />
          <TextField label={text.number} name={`${kind}-${i}-number`} inputMode='numeric' maxLength={50} value={entry.number} onChange={(number) => update(i, { number })} />
          <TextField label={text.holder} name={`${kind}-${i}-holder`} optional maxLength={100} value={entry.holder} onChange={(holder) => update(i, { holder })} />
        </div>
      ))}
      {entries.length < 10 && (
        <button
          onClick={() => onChange([...entries, { owner: 'GROOM', provider: '', number: '', holder: '' }])}
          className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 text-sm font-semibold text-gray-300 hover:border-pink-500 hover:text-white'
        >
          <Plus size={18} /> {text.add}
        </button>
      )}
    </section>
  );
}

export default function EditorGift({ data, hasTwoOwners, onChange }: Props) {
  const banks: Entry[] = (data.invitationGiftBank || []).flatMap((bank) =>
    (bank.account || []).map((a) => ({
      owner: bank.owner as Owner, provider: a.bankName || '', number: a.accountNumber || '', holder: a.accountName || '',
    })));
  const wallets: Entry[] = (data.invitationGiftWallet || []).flatMap((wallet) =>
    (wallet.address || []).map((a) => ({
      owner: wallet.owner as Owner, provider: a.walletName || '', number: a.walletNumber || '', holder: a.walletHolder || '',
    })));
  const base = { giftId: data.giftId, createdAt: '', updatedAt: '' };
  const hasAccounts = banks.length > 0 || wallets.length > 0;

  return (
    <div className='space-y-10'>
      <TextField
        label='Alamat kirim hadiah' multiline maxLength={500} placeholder='Jl. Melati No. 5, Bandung'
        name='address' optional={hasAccounts}
        value={data.address || ''} onChange={(address) => onChange({ ...data, address })}
      />
      <Entries
        kind='bank' entries={banks} hasTwoOwners={hasTwoOwners}
        onChange={(entries) => onChange({
          ...data,
          invitationGiftBank: entries.map((e, i) => ({
            ...base, giftBankId: `bank-${i}`, owner: e.owner,
            account: [{ bankName: e.provider, accountNumber: e.number, accountName: e.holder }],
          })),
        })}
      />
      <Entries
        kind='wallet' entries={wallets} hasTwoOwners={hasTwoOwners}
        onChange={(entries) => onChange({
          ...data,
          invitationGiftWallet: entries.map((e, i) => ({
            ...base, giftWalletId: `wallet-${i}`, owner: e.owner,
            address: [{ walletName: e.provider, walletNumber: e.number, walletHolder: e.holder }],
          })),
        })}
      />
    </div>
  );
}
