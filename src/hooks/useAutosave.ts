import { useCallback, useEffect, useRef, useState } from 'react';
import { mutate } from 'swr';
import { invitationState } from '@/lib/invitationState';
import type { AllInvitationData } from '@/types/interface';

type Sections = Record<'eventTitle' | 'projectName' | 'dataUser' | 'events' | 'gift' | 'dokumen', string>;

const snapshot = (data: AllInvitationData): Sections => ({
  eventTitle: JSON.stringify(data.eventTitle ?? ''),
  dataUser: JSON.stringify(data.invitationDataUser),
  events: JSON.stringify(data.invitationEvent),
  gift: JSON.stringify(data.invitationGift ?? {}),
  projectName: JSON.stringify(data.projectName ?? ''),
  dokumen: JSON.stringify(data.invitationDocument?.draft ?? null),
});

// Perubahan yang belum sampai ke server disimpan di perangkat ini, supaya tidak hilang kalau halaman tertutup
const kunciCadangan = (id: string) => `belum-tersimpan-${id}`;
function cadangkan(id: string, perubahan: Partial<Sections> | null) {
  try {
    if (perubahan) localStorage.setItem(kunciCadangan(id), JSON.stringify(perubahan));
    else localStorage.removeItem(kunciCadangan(id));
  } catch {}
}
/** Data beserta perubahan yang tertinggal di perangkat ini, atau null kalau tidak ada */
export function dariCadangan(data: AllInvitationData): AllInvitationData | null {
  try {
    const simpan = JSON.parse(localStorage.getItem(kunciCadangan(data.invitationId)) || 'null') as Partial<Sections> | null;
    if (!simpan) return null;
    const isi = (k: keyof Sections, asli: unknown) => (simpan[k] === undefined ? asli : JSON.parse(simpan[k]));
    const hasil = {
      ...data, eventTitle: isi('eventTitle', data.eventTitle), projectName: isi('projectName', data.projectName), invitationDataUser: isi('dataUser', data.invitationDataUser),
      invitationEvent: isi('events', data.invitationEvent), invitationGift: isi('gift', data.invitationGift),
      ...(simpan.dokumen && { invitationDocument: { ...data.invitationDocument, draft: JSON.parse(simpan.dokumen) } }),
    };
    return JSON.stringify(snapshot(hasil)) === JSON.stringify(snapshot(data)) ? null : hasil;
  } catch {
    return null;
  }
}
export const buangCadangan = (id: string) => cadangkan(id, null);

/** Hanya kolom yang berubah, supaya dua orang yang mengedit bersamaan tidak saling menimpa */
function changedKeys(now: string, before: string) {
  const old = JSON.parse(before);
  return JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(now)).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(old[key]))));
}

/**
 * Menyimpan bagian undangan yang berubah sekitar satu detik setelah pengguna berhenti mengetik.
 * `belumAda`: desain kanvasnya baru diambil dari template dan belum ada di server. Draf langsung disimpan; undangan aktif menunggu perubahan pertama.
 */
export function useAutosave(data: AllInvitationData, belumAda = false) {
  const [state, setState] = useState<{ status: 'saved' | 'saving' | 'error' | 'conflict'; message?: string }>({ status: 'saved' });
  const latest = useRef(data);
  latest.current = data;
  const saved = useRef<Sections>(null!);
  const awal = useRef<string | null>(belumAda && invitationState(data) !== 'draft' ? JSON.stringify(data.invitationDocument?.draft) : null);
  saved.current ??= { ...snapshot(data), ...(belumAda && { dokumen: 'null' }) };
  const running = useRef(false);
  const conflicted = useRef(false);
  const revisi = useRef(data.invitationDocument?.revision);
  /** Berapa kali ada yang tersimpan sejak editor dibuka */
  const [simpanan, setSimpanan] = useState(0);

  const pending = useCallback(() => {
    const now = snapshot(latest.current);
    const beda = Object.fromEntries(
      Object.entries(now).filter(([key, value]) => value !== saved.current[key as keyof Sections])
    ) as Partial<Sections>;
    return Object.keys(beda).length === 1 && beda.dokumen !== undefined && beda.dokumen === awal.current ? {} : beda;
  }, []);

  const save = useCallback(async (force = false) => {
    if (running.current || (conflicted.current && !force)) return; // perubahan berikutnya disimpan setelah permintaan ini selesai
    const changes = pending();
    if (Object.keys(changes).length === 0) return setState({ status: 'saved' });
    running.current = true;
    setState({ status: 'saving' });
    let ok = false;
    try {
      const body = `{${Object.entries(changes).map(([key, value]) =>
        `"${key}":${key === 'dataUser' ? changedKeys(value, saved.current.dataUser) : value}`).concat('dokumen' in changes && !force ? [`"revisi":${revisi.current ?? null}`] : []).join(',')}}`;
      const res = await fetch(`/api/invitation/${latest.current.invitationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: body.length < 60000, // tetap terkirim walau halaman ditinggalkan
      });
      conflicted.current = res.status === 409;
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Perubahan gagal disimpan.');
      const hasil = await res.json().catch(() => ({}));
      if (typeof hasil.revisi === 'number') revisi.current = hasil.revisi;
      saved.current = { ...saved.current, ...changes };
      if ('dokumen' in changes) awal.current = null;
      ok = true;
      cadangkan(latest.current.invitationId, null);
      setSimpanan((n) => n + 1);
      setState({ status: 'saved' });
      mutate((key) => Array.isArray(key) && key[0] === 'user-invitations');
    } catch (error) {
      const message = error instanceof TypeError ? 'Koneksi terputus. Perubahan belum tersimpan.' : (error as Error).message;
      cadangkan(latest.current.invitationId, pending());
      setState({ status: conflicted.current ? 'conflict' : 'error', message });
    } finally {
      running.current = false;
    }
    if (ok && Object.keys(pending()).length > 0) save();
  }, [pending]);

  useEffect(() => {
    if (Object.keys(pending()).length === 0) {
      if (!running.current) setState({ status: 'saved' });
      return;
    }
    if (conflicted.current) return cadangkan(latest.current.invitationId, pending()); // menunggu pilihan pengguna
    setState({ status: 'saving' });
    const timer = setTimeout(save, 1000);
    return () => clearTimeout(timer);
  }, [data, pending, save]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      const sisa = pending();
      if (!Object.keys(sisa).length) return;
      cadangkan(latest.current.invitationId, sisa);
      e.preventDefault();
    };
    const tersambung = () => save();
    window.addEventListener('beforeunload', warn);
    window.addEventListener('online', tersambung);
    return () => {
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('online', tersambung);
      save(); // pindah halaman sebelum satu detik
    };
  }, [pending, save]);

  /** `overwrite`: memakai versi di layar ini walau ada versi lain yang lebih baru */
  return { ...state, simpanan, retry: () => save(), overwrite: () => save(true) };
}
