import { serialDari, type Nilai } from './nilai';
import { keKanonik, type Regional } from './leksikal';

export interface HasilMasukan { v?: Nilai; f?: string; /** format yang disarankan bila sel belum berformat */ fmt?: string; catatan?: string }
const BLN: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, ags: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };

/** Baca ketikan pengguna menjadi nilai bertipe, seperti yang dilakukan Excel saat Enter ditekan. */
export function bacaMasukan(teks: string, r: Regional, fmtSel?: string): HasilMasukan {
  if (teks === '') return { v: null };
  if (fmtSel === '@') return { v: teks };
  if (teks.startsWith("'")) return { v: teks.slice(1) };
  if (/^[=]/.test(teks) && teks.length > 1) { const k = keKanonik(teks, r); return k.catatan ? { f: k.rumus, catatan: k.catatan } : { f: k.rumus }; }
  const t = teks.trim();
  if (/^(true|benar)$/i.test(t)) return { v: true };
  if (/^(false|salah)$/i.test(t)) return { v: false };
  const n = bacaAngka(t, r); if (n) return n;
  const d = bacaTanggal(t); if (d !== null) return { v: d, fmt: 'dd/mm/yyyy' };
  const j = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(t); if (j && Number(j[1]) < 24 && Number(j[2]) < 60 && Number(j[3] ?? 0) < 60) return { v: (Number(j[1]) * 3600 + Number(j[2]) * 60 + Number(j[3] ?? 0)) / 86400, fmt: 'hh:mm' };
  return { v: teks };
}
export function bacaAngka(t: string, r: Regional): HasilMasukan | null {
  const rb = r.desimal === ',' ? '\\.' : ',', ds = r.desimal === ',' ? ',' : '\\.';
  const m = new RegExp(`^([+-]?)((?:\\d{1,3}(?:${rb}\\d{3})+|\\d+)(?:${ds}\\d*)?|${ds}\\d+)(?:[eE]([+-]?\\d{1,3}))?\\s*(%?)$`).exec(t);
  if (!m) return null;
  const ribu = r.desimal === ',' ? m[2]!.includes('.') : m[2]!.includes(',');
  let s = m[2]!; s = r.desimal === ',' ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  const v = Number(m[1] + s + (m[3] ? `e${m[3]}` : '')); if (!Number.isFinite(v)) return null;
  const des = s.split('.')[1] ?? '';
  if (m[4]) return { v: Number((v / 100).toPrecision(15)), fmt: des ? '0.00%' : '0%' };
  return ribu ? { v, fmt: des ? '#,##0.00' : '#,##0' } : { v };
}
/** hari/bulan/tahun (Indonesia), ISO, atau “5 Jan 2026”. */
export function bacaTanggal(t: string): number | null {
  const sah = (y: number, b: number, h: number): number | null => { if (y < 100) y += y < 30 ? 2000 : 1900; if (y < 1900 || y > 9999) return null; const d = new Date(Date.UTC(y, b - 1, h)); return d.getUTCMonth() === b - 1 && d.getUTCDate() === h ? serialDari(y, b, h) : null; };
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t); if (m) return sah(+m[1]!, +m[2]!, +m[3]!);
  m = /^(\d{1,2})[/-](\d{1,2})[/-](\d{2}|\d{4})$/.exec(t); if (m) return sah(+m[3]!, +m[2]!, +m[1]!);
  m = /^(\d{1,2})[ -]([A-Za-z]{3,9})[ -](\d{2}|\d{4})$/.exec(t); if (m) { const b = BLN[m[2]!.slice(0, 3).toLowerCase()]; if (b) return sah(+m[3]!, b, +m[1]!); }
  return null;
}
