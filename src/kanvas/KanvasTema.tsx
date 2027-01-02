'use client';

import { useMemo, type CSSProperties } from 'react';
import { BUKA } from '@/lib/animasi';
import { bacaDokumen } from '@/lib/dokumen';
import { kontras } from '@/lib/kontras';
import { getInvitationView } from '@/lib/invitation';
import { templat } from '@/lib/templat';
import BingkaiHuruf from '@/theme/huruf';
import { MadeBy, ThemeShell, type ThemeContext, type ThemeProps } from '@/theme/kit';
import Bagian, { bertirai, LatarKanvas, tujuanBagian } from './Bagian';
import { bagianKosong } from './isian';
import type { IsiKanvas } from './Fungsi';

/** Desain kanvas seperti yang dilihat tamu. Contoh di katalog belum punya dokumen, jadi memakai templatnya. */
export default function KanvasTema(props: ThemeProps) {
  const { data } = props;
  const mentah = data.invitationDocument?.draft;
  const nama = data.product?.productName || '';
  const dokumen = useMemo(() => bacaDokumen(mentah || templat(nama)), [mentah, nama]);
  const tampil = dokumen.bagian.filter((b) => !b.sembunyi);
  const pembuka = tampil.find((b) => b.pembuka);
  const isi = tampil.filter((b) => b !== pembuka && !bagianKosong(b, { data, view: getInvitationView(data) }));
  const dasarnya = isi.at(-1)?.latar.warna2 || isi.at(-1)?.latar.warna;
  const cara = pembuka?.buka || 'naik';
  // Tamu selalu bisa masuk, walau tombolnya dihapus dari desain
  const tanpaTombol = !pembuka?.elemen.some((e) => e.jenis === 'fungsi' && e.fungsi === 'buka' && !e.sembunyi);
  const dasar = (ctx: ThemeContext): IsiKanvas => ({ data, view: ctx.view, guestName: ctx.guestName, editor: false, buka: ctx.open });
  return (
    <BingkaiHuruf nama={nama}>
    <ThemeShell
      {...props} name='kanvas' fonts={`kv-buka-${cara}`} openMs={BUKA[cara].detik * 1000} startOpen={props.startOpen || !pembuka} tujuan={isi.flatMap(tujuanBagian)}
      cover={(ctx) => pembuka && (
        <div className='kv' style={{ minHeight: '100%', display: 'grid', position: 'relative', '--tinggi': pembuka.tinggi } as CSSProperties}>
          <div className={`kv-pembuka ${cara === 'pintu' ? 'kv-utama' : ''}`}><LatarKanvas latar={pembuka.latar} tirai={bertirai(pembuka)} /><Bagian bagian={pembuka} isi={dasar(ctx)} tanpaLatar lengket />{tanpaTombol && <button type='button' className='k-button kv-masuk' onClick={ctx.open}>Buka undangan</button>}</div>
          {cara === 'pintu' && ['kv-belah kv-belah-kiri', 'kv-belah'].map((k) => <div key={k} className={k} aria-hidden='true' inert><div className='kv-pembuka'><LatarKanvas latar={pembuka.latar} /><Bagian bagian={pembuka} isi={{ ...dasar(ctx), diam: true }} tanpaLatar lengket /></div></div>)}
        </div>
      )}
    >
      {(ctx) => (
        <div className='kv' style={{ background: dasarnya, color: dasarnya && kontras(dasarnya) }}>
          <div>{isi.map((b) => <Bagian key={b.id} bagian={b} isi={dasar(ctx)} />)}<MadeBy /></div>
        </div>
      )}
    </ThemeShell>
    </BingkaiHuruf>
  );
}
