import { useCallback, useEffect, useRef, useState } from 'react';
import { mutate } from 'swr';
import type { AllInvitationData } from '@/types/interface';

type Sections = Record<'eventTitle' | 'dataUser' | 'events' | 'gift', string>;

const snapshot = (data: AllInvitationData): Sections => ({
  eventTitle: JSON.stringify(data.eventTitle ?? ''),
  dataUser: JSON.stringify(data.invitationDataUser),
  events: JSON.stringify(data.invitationEvent),
  gift: JSON.stringify(data.invitationGift ?? {}),
});

/** Hanya kolom yang berubah, supaya dua orang yang mengedit bersamaan tidak saling menimpa */
function changedKeys(now: string, before: string) {
  const old = JSON.parse(before);
  return JSON.stringify(Object.fromEntries(
    Object.entries(JSON.parse(now)).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(old[key]))
  ));
}

/** Menyimpan bagian undangan yang berubah sekitar satu detik setelah pengguna berhenti mengetik. */
export function useAutosave(data: AllInvitationData) {
  const [state, setState] = useState<{ status: 'saved' | 'saving' | 'error'; message?: string }>({ status: 'saved' });
  const latest = useRef(data);
  latest.current = data;
  const saved = useRef<Sections>(null!);
  saved.current ??= snapshot(data);
  const running = useRef(false);

  const pending = useCallback(() => {
    const now = snapshot(latest.current);
    return Object.fromEntries(
      Object.entries(now).filter(([key, value]) => value !== saved.current[key as keyof Sections])
    ) as Partial<Sections>;
  }, []);

  const save = useCallback(async () => {
    if (running.current) return; // perubahan berikutnya disimpan setelah permintaan ini selesai
    const changes = pending();
    if (Object.keys(changes).length === 0) return setState({ status: 'saved' });
    running.current = true;
    setState({ status: 'saving' });
    let ok = false;
    try {
      const body = `{${Object.entries(changes).map(([key, value]) =>
        `"${key}":${key === 'dataUser' ? changedKeys(value, saved.current.dataUser) : value}`).join(',')}}`;
      const res = await fetch(`/api/invitation/${latest.current.invitationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: body.length < 60000, // tetap terkirim walau halaman ditinggalkan
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Perubahan gagal disimpan.');
      saved.current = { ...saved.current, ...changes };
      ok = true;
      setState({ status: 'saved' });
      mutate((key) => Array.isArray(key) && key[0] === 'user-invitations');
    } catch (error) {
      const message = error instanceof TypeError ? 'Koneksi terputus. Perubahan belum tersimpan.' : (error as Error).message;
      setState({ status: 'error', message });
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
    setState({ status: 'saving' });
    const timer = setTimeout(save, 1000);
    return () => clearTimeout(timer);
  }, [data, pending, save]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (Object.keys(pending()).length > 0) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      save(); // pindah halaman sebelum satu detik
    };
  }, [pending, save]);

  return { ...state, retry: save };
}
