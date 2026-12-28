/** Kemajuan dihitung dari catatan percobaan, bukan dari halaman yang dibuka. */
import type { Percobaan } from '@/kontrak/progres';

export const idPelajaran = (hari: number, urut: number): string => `h${String(hari).padStart(2, '0')}-p${urut}`;
export const hariDari = (id: string): number => Number(/^h(\d+)/.exec(id)?.[1] ?? 0);
const BAGIAN = ['a', 'b', 'c'] as const;
export interface Kemajuan { lulus: Set<string>; dicoba: Set<string> }
export function rangkum(p: Percobaan[]): Kemajuan { const lulus = new Set<string>(), dicoba = new Set<string>(); for (const x of p) { dicoba.add(x.tugas); if (x.lulus) lulus.add(x.tugas); } return { lulus, dicoba }; }
export type StatusPelajaran = 'belum' | 'berjalan' | 'selesai';
/** Selesai = tiga tugas lulus dan kedua soal kuis sudah dijawab. */
export function statusPelajaran(id: string, k: Kemajuan): StatusPelajaran {
  const n = BAGIAN.filter((b) => k.lulus.has(`${id}-${b}`)).length, q = [1, 2].filter((i) => k.dicoba.has(`${id}-k${i}`)).length;
  return n === 3 && q === 2 ? 'selesai' : n || q || BAGIAN.some((b) => k.dicoba.has(`${id}-${b}`)) ? 'berjalan' : 'belum';
}
export const buktiLulus = (hari: number, k: Kemajuan): boolean => k.lulus.has(`h${String(hari).padStart(2, '0')}-bukti`);
/** Tugas yang terakhir dikerjakan dengan bantuan atau belum berhasil; terbaru lebih dulu. */
export function perluDiulang(p: Percobaan[], maks = 3): Percobaan[] {
  const akhir = new Map<string, Percobaan>(); for (const x of [...p].sort((a, b) => a.selesai - b.selesai)) if (x.konteks === 'pelajaran') akhir.set(x.tugas, x);
  return [...akhir.values()].filter((x) => !x.lulus || x.hint >= 3).sort((a, b) => b.selesai - a.selesai).slice(0, maks);
}
