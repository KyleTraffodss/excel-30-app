import { lazy, useSyncExternalStore, type ComponentType, type LazyExoticComponent } from 'react';
import type { NamaIkon } from './komponen/ikon';

/**
 * Router hash. Halaman = ekspor default di `src/ui/halaman/<Berkas>.tsx`, dimuat malas.
 * Halaman yang berkasnya belum ada otomatis hilang dari navigasi (`tersedia` = false).
 */
interface DefRute { berkas: string; judul: string; ikon: NamaIkon; /** urutan di navigasi atas */ nav?: number; /** tampil di navigasi bawah HP */ bawah?: number; label?: string }
export const RUTE = {
  beranda: { berkas: 'Beranda', judul: 'Beranda', ikon: 'beranda', nav: 1, bawah: 1 },
  peta: { berkas: 'Peta', judul: 'Peta 30 hari', label: 'Peta', ikon: 'peta', nav: 2, bawah: 2 },
  kelas: { berkas: 'Kelas', judul: 'Kelas', ikon: 'putar' },
  latihan: { berkas: 'Latihan', judul: 'Pusat latihan', label: 'Latihan', ikon: 'sasaran', nav: 3, bawah: 3 },
  proyek: { berkas: 'Proyek', judul: 'Proyek', ikon: 'proyek', nav: 4 },
  ujian: { berkas: 'Ujian', judul: 'Ujian', ikon: 'ujian', nav: 5 },
  pustaka: { berkas: 'Pustaka', judul: 'Pustaka fungsi', label: 'Pustaka', ikon: 'pustaka', nav: 6 },
  coba: { berkas: 'Coba', judul: 'Lembar bebas', ikon: 'lembar', nav: 7, bawah: 4 },
  ulasan: { berkas: 'Ulasan', judul: 'Ulasan', ikon: 'ulasan' },
  kesalahan: { berkas: 'BukuKesalahan', judul: 'Buku kesalahan', ikon: 'kesalahan' },
  analitik: { berkas: 'Analitik', judul: 'Analitik', ikon: 'analitik' },
  pencapaian: { berkas: 'Pencapaian', judul: 'Pencapaian', ikon: 'pencapaian' },
  profil: { berkas: 'Profil', judul: 'Profil', ikon: 'profil' },
  pengaturan: { berkas: 'Pengaturan', judul: 'Pengaturan', ikon: 'pengaturan' },
  bantuan: { berkas: 'Bantuan', judul: 'Bantuan', ikon: 'bantuan' },
} as const satisfies Record<string, DefRute>;
export type NamaRute = keyof typeof RUTE;
export const defRute = (n: NamaRute): DefRute => RUTE[n];

const berkas = import.meta.glob<{ default: ComponentType }>('./halaman/*.tsx');
const muat = (n: NamaRute): (() => Promise<{ default: ComponentType }>) | undefined => berkas[`./halaman/${RUTE[n].berkas}.tsx`];
export const tersedia = (n: NamaRute): boolean => muat(n) !== undefined;
const malas = new Map<NamaRute, LazyExoticComponent<ComponentType>>();
export function halaman(n: NamaRute): LazyExoticComponent<ComponentType> | null {
  const f = muat(n); if (!f) return null;
  let c = malas.get(n); if (!c) malas.set(n, (c = lazy(f))); return c;
}

export interface Rute { nama: NamaRute | null; /** bagian jalur setelah nama, mis. ['h01-p1','a'] */ param: string[]; kueri: URLSearchParams }
export function uraiRute(hash: string): Rute {
  const [jalur = '', q = ''] = hash.replace(/^#?\/?/, '').split('?');
  const [n = '', ...param] = jalur.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  return { nama: n === '' ? 'beranda' : n in RUTE ? (n as NamaRute) : null, param, kueri: new URLSearchParams(q) };
}
const langgan = (f: () => void): (() => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
export const useHash = (): string => useSyncExternalStore(langgan, () => location.hash);
export const useRute = (): Rute => uraiRute(useHash());
/** Pindah halaman: `pergi('/kelas/h01-p1/a')`. `ganti` tidak menambah riwayat tombol Kembali. */
export function pergi(ke: string, ganti = false): void {
  if (location.hash === `#${ke}`) return;
  if (ganti) { history.replaceState(null, '', `#${ke}`); dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = ke;
}
export const taut = (n: NamaRute, ...param: string[]): string => `#/${[n === 'beranda' ? '' : n, ...param.map(encodeURIComponent)].filter(Boolean).join('/')}`;
