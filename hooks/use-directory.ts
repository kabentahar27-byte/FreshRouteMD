'use client';
import { useEffect, useRef, useState } from 'react';
import type { Resource } from '@/lib/resources';
import { resourceProvider } from '@/lib/resource-provider';
import {
  DIRECTORY_TTL,
  applyDirectorySuccess,
  applyDirectoryFailure,
} from '@/lib/directory-cache.mjs';
type State = {
  resources: Resource[];
  selected: Resource | null;
  importedAt: string;
  loading: boolean;
  stale: boolean;
  error: boolean;
  sequence: number;
  selectionNotice: string;
};
export function useDirectory() {
  const [state, setState] = useState<State>({
    resources: [],
    selected: null,
    importedAt: '',
    loading: true,
    stale: false,
    error: false,
    sequence: 0,
    selectionNotice: '',
  });
  const sequence = useRef(0),
    active = useRef<AbortController | null>(null),
    lastAttempt = useRef(0);
  async function load() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const id = ++sequence.current;
    lastAttempt.current = Date.now();
    setState((s) => ({ ...s, loading: true, sequence: id }));
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const snapshot = await resourceProvider.list(controller.signal);
      if (sequence.current !== id) return;
      setState((s) => applyDirectorySuccess(s, snapshot, id) as State);
    } catch {
      if (sequence.current === id)
        setState((s) => applyDirectoryFailure(s, id) as State);
    } finally {
      clearTimeout(timeout);
      if (sequence.current === id) active.current = null;
    }
  }
  useEffect(() => {
    // Retire the older persistent directory cache. Keep only the current
    // page's results for reference after a failed refresh.
    try {
      localStorage.removeItem('freshroute-directory-cache-v2');
    } catch {}
    load();
    const check = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastAttempt.current >= DIRECTORY_TTL
      )
        load();
    };
    const timer = setInterval(check, DIRECTORY_TTL);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      sequence.current++;
      active.current?.abort();
      active.current = null;
    };
  }, []);
  return {
    ...state,
    load,
    setSelected: (selected: Resource | null) =>
      setState((s) => ({ ...s, selected, selectionNotice: '' })),
  };
}
