/** Cara sebuah sel tampil dan dibacakan. */
import { alamat } from '@/inti/alamat';
import { apakahFormatTanggal, tampil } from '@/inti/format';
import { keLokal, type Regional } from '@/inti/leksikal';
import { kunciSel, type LembarKerja } from '@/inti/mesin';
import type { Gaya } from '@/inti/model';
import { Galat, type KodeGalat, type Nilai } from '@/inti/nilai';

export const JELAS_GALAT: Record<KodeGalat, { arti: string; langkah: string }> = {
  '#REF!': { arti: 'Rumus menunjuk sel yang sudah tidak ada.', langkah: 'Batalkan penghapusan terakhir, atau tunjuk ulang selnya.' },
  '#DIV/0!': { arti: 'Pembaginya nol atau kosong.', langkah: 'Isi pembaginya, atau tentukan hasil saat pembagi nol memakai IF.' },
  '#VALUE!': { arti: 'Ada teks di tempat yang butuh angka.', langkah: 'Cari sel rujukan yang isinya teks, lalu ketik ulang sebagai angka.' },
  '#N/A': { arti: 'Nilai yang dicari tidak ditemukan.', langkah: 'Cocokkan ejaan dan spasi antara kunci pencarian dan tabelnya.' },
  '#NAME?': { arti: 'Ada nama yang tidak dikenal di dalam rumus.', langkah: 'Periksa ejaan fungsi. Teks harus diapit tanda kutip.' },
  '#SPILL!': { arti: 'Hasil rumus butuh beberapa sel, tetapi ada isi yang menghalangi.', langkah: 'Kosongkan sel di bawah atau di kanan rumus.' },
  '#NUM!': { arti: 'Angkanya di luar batas yang bisa dihitung.', langkah: 'Periksa apakah ada angka terlalu besar atau argumen yang tidak masuk akal.' },
  '#NULL!': { arti: 'Dua rentang yang disebut tidak berpotongan.', langkah: 'Pakai titik dua untuk rentang dan pemisah argumen untuk daftar.' },
  '#CALC!': { arti: 'Rumus menghasilkan daftar kosong.', langkah: 'Beri hasil cadangan, misalnya argumen ketiga pada FILTER.' },
  '#SIKLUS!': { arti: 'Rumus memutar kembali ke selnya sendiri.', langkah: 'Pindahkan rumus ke luar rentang yang dihitungnya.' },
};
export const terangkanGalat = (g: Galat): { arti: string; langkah: string } => { const j = JELAS_GALAT[g.kode]; return { arti: g.rincian || j.arti, langkah: j.langkah }; };

export const jenisSel = (v: Nilai, fmt?: string): string => (v === null ? 'kosong' : v instanceof Galat ? 'galat' : typeof v === 'number' ? (apakahFormatTanggal(fmt) ? 'tanggal' : 'angka') : typeof v === 'boolean' ? 'benar-salah' : 'teks');
export interface Sajian { v: Nilai; teks: string; rata: 'kiri' | 'tengah' | 'kanan'; g?: Gaya; f?: string; tumpahan: boolean; label: string }
export function sajikan(l: LembarKerja, b: number, k: number, r: Regional): Sajian {
  const q = kunciSel(b, k), s = l.sel.get(q), v = l.nilai(b, k), g = s?.g, tumpahan = l.tumpah.has(q) && l.tumpah.get(q) !== q;
  const teks = v === null ? '' : tampil(v, g?.fmt, r);
  const rata = g?.rata ?? (typeof v === 'number' ? 'kanan' : v instanceof Galat || typeof v === 'boolean' ? 'tengah' : 'kiri');
  const jenis = jenisSel(v, g?.fmt);
  let label = `${alamat(b, k)}, ${v === null ? 'kosong' : `${v === '' ? 'teks kosong' : teks}, ${jenis}`}`;
  if (v instanceof Galat) label += `. ${terangkanGalat(v).arti}`;
  if (s?.f !== undefined) label += `, rumus ${keLokal(s.f, r)}`; else if (tumpahan) label += ', bagian hasil rumus lain';
  return { v, teks, rata, tumpahan, label, ...(g ? { g } : {}), ...(s?.f !== undefined ? { f: s.f } : {}) };
}
/** Teks yang muncul saat sel disunting: rumus lokal, angka tanpa format, teks apa adanya. */
export function teksSunting(l: LembarKerja, b: number, k: number, r: Regional): string {
  const s = l.sel.get(kunciSel(b, k)); if (s?.f !== undefined) return keLokal(s.f, r);
  const v = l.nilai(b, k); if (v === null) return '';
  const fmt = s?.g?.fmt;
  if (typeof v === 'number') { if (apakahFormatTanggal(fmt)) return Number.isInteger(v) ? tampil(v, 'dd/mm/yyyy', r) : tampil(v, fmt, r); if (fmt && /%/.test(fmt)) return `${tampil(Number((v * 100).toPrecision(15)), '', r)}%`; return tampil(v, '', r); }
  if (typeof v === 'string') return fmt !== '@' && perluKutip(v) ? `'${v}` : v;
  return tampil(v, fmt, r);
}
/** Teks yang akan berubah tipe bila diketik ulang apa adanya ditandai dengan tanda petik di depan. */
const perluKutip = (s: string): boolean => /^[=']/.test(s) || /^\s*[+-]?[\d.,]+\s*%?\s*$/.test(s) || /^\s*\d{1,4}[-/:]\d{1,2}([-/:]\d{1,4})?\s*$/.test(s) || /^(true|false|benar|salah)$/i.test(s);

let kanvas: CanvasRenderingContext2D | null | undefined; const lebarTeks = new Map<string, number>();
/** Lebar teks dalam piksel; hasil disimpan karena dipanggil untuk setiap angka yang terlihat. */
export function ukurTeks(teks: string, fon: string): number {
  const n = `${fon}|${teks}`; let w = lebarTeks.get(n); if (w !== undefined) return w;
  if (kanvas === undefined) kanvas = typeof document === 'undefined' || /jsdom/i.test(navigator.userAgent) ? null : document.createElement('canvas').getContext('2d');
  if (kanvas) { kanvas.font = fon; w = kanvas.measureText(teks).width; } else w = teks.length * 7.5;
  if (lebarTeks.size > 5000) lebarTeks.clear();
  lebarTeks.set(n, w); return w;
}
/** Angka yang tidak muat: kurangi desimal bila tanpa format, selain itu tampil sebagai ####. */
export function muatAngka(v: number, teks: string, fmt: string | undefined, lebar: number, fon: string, r: Regional): string {
  if (ukurTeks(teks, fon) <= lebar) return teks;
  if (!fmt && !Number.isInteger(v)) for (let d = 8; d >= 0; d--) { const t = tampil(Number(v.toFixed(d)), '', r); if (ukurTeks(t, fon) <= lebar) return t; }
  return '#'.repeat(Math.max(1, Math.floor(lebar / Math.max(1, ukurTeks('#', fon)))));
}
/** Hitam atau putih, mana yang lebih terbaca di atas latar isian. */
export function teksDiAtas(latar: string): string | undefined {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(latar); if (!m) return undefined;
  const [r, g, b] = [m[1]!, m[2]!, m[3]!].map((x) => { const c = parseInt(x, 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.32 ? '#22282a' : '#ffffff';
}
