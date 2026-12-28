import type { Hari } from '@/kontrak/konten';
import peta from './peta.json';

export interface PetaHari { hari: number; kasus: string; topik: string[]; bukti_mandiri: string; ulang_hari: number[]; mode: string }
/** Kerangka ringan 30 hari (tanpa catatan tutor). */
export const PETA: PetaHari[] = peta;
const berkas = import.meta.glob<{ default: Hari }>('./hari/h*.ts');
export const hariTersedia = (): number[] => Object.keys(berkas).map((s) => Number(/h(\d+)/.exec(s)![1])).sort((a, b) => a - b);
export async function muatHari(n: number): Promise<Hari> { const f = berkas[`./hari/h${String(n).padStart(2, '0')}.ts`]; if (!f) throw new Error(`Materi hari ${n} belum tersedia.`); return (await f()).default; }
