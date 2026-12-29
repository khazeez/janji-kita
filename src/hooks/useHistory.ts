import { useCallback, useState } from 'react';

const LIMIT = 60;
const MERGE_MS = 1500;

/** Data dengan urungkan dan ulangi. Ketikan beruntun di isian yang sama (`key`) dihitung satu langkah. */
export function useHistory<T>(initial: T) {
  const [state, setState] = useState({ past: [] as T[], now: initial, future: [] as T[], key: '', at: 0, version: 0 });

  const update = useCallback((change: (now: T) => T, key = '') => {
    const at = Date.now();
    setState((s) => {
      const now = change(s.now);
      if (now === s.now) return s;
      const isSameStep = !!key && key === s.key && at - s.at < MERGE_MS;
      return { ...s, past: isSameStep ? s.past : [...s.past, s.now].slice(-LIMIT), now, future: [], key, at };
    });
  }, []);
  const undo = useCallback(() => setState((s) => (!s.past.length ? s : {
    ...s, past: s.past.slice(0, -1), now: s.past[s.past.length - 1], future: [s.now, ...s.future], key: '', version: s.version + 1,
  })), []);
  const redo = useCallback(() => setState((s) => (!s.future.length ? s : {
    ...s, past: [...s.past, s.now], now: s.future[0], future: s.future.slice(1), key: '', version: s.version + 1,
  })), []);

  /** `version` berubah tiap urungkan/ulangi, untuk memasang ulang isian yang menyimpan nilainya sendiri */
  return { data: state.now, update, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0, version: state.version };
}
