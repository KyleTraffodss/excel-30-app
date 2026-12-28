import { useSyncExternalStore } from 'react';
import type { KendaliGrid } from './kendali';
/** Berlangganan perubahan buku kerja dan antarmuka; mengembalikan kendali yang sama. */
export function useKendali(c: KendaliGrid): KendaliGrid {
  useSyncExternalStore(c.dengar, () => c.versi); useSyncExternalStore(c.dengarSesi, () => c.sesi.versi); return c;
}
const langgan = (q: string) => (f: () => void): (() => void) => { const m = matchMedia(q); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
const S = '(pointer: coarse)', K = '(max-width: 760px)', sS = langgan(S), sK = langgan(K);
export const useSentuh = (): boolean => useSyncExternalStore(sS, () => matchMedia(S).matches);
export const useSempit = (): boolean => useSyncExternalStore(sK, () => matchMedia(K).matches);
