/** Simulasi pivot (pemilik: peran 2). Hasil dibekukan dari tembolok sampai disegarkan. */
import type { LembarKerja } from './mesin';
import type { Sesi } from './sesi';
type Tolak = new (p: string) => Error;
export function segarkanPivot(_s: Sesi, _l: LembarKerja, _id: string, T: Tolak): void { throw new T('Pivot belum tersedia.'); }
export function tataPivot(_s: Sesi, _l: LembarKerja, _id: string, T: Tolak): void { throw new T('Pivot belum tersedia.'); }
