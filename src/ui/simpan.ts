import { useSyncExternalStore } from 'react';
import { INDONESIA, KANONIK, type Regional } from '@/inti/leksikal';
import type { Pengaturan, Percobaan, Profil, StatusSimpan } from '@/kontrak/progres';
import { simpanan } from '@/simpan';

let versi = 0; const pendengar = new Set<() => void>();
simpanan.langgan(() => { versi++; pendengar.forEach((f) => f()); });
const dengar = (f: () => void): (() => void) => { pendengar.add(f); return () => { pendengar.delete(f); }; };
const usePantau = (): number => useSyncExternalStore(dengar, () => versi);
export const useProfil = (): Profil => { usePantau(); return simpanan.profil(); };
export const usePengaturan = (): Pengaturan => useProfil().pengaturan;
export const useRegional = (): Regional => (usePengaturan().regional === 'en' ? KANONIK : INDONESIA);
export const usePercobaan = (): Percobaan[] => { usePantau(); return simpanan.percobaan(); };
export const useStatusSimpan = (): StatusSimpan => { usePantau(); return simpanan.status(); };
export { simpanan };

export function hariLokal(d = new Date()): string { const p = (n: number): string => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }
export const idBaru = (): string => (typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''));
