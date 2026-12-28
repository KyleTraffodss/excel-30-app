import type { Regional } from './leksikal';
import { angkaKeTeks, dariSerial, type Nilai, keTeks } from './nilai';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const SINGKAT = (s: string): string => (s === 'Agustus' ? 'Agu' : s.slice(0, 3));
const ribuan = (s: string, p: string): string => s.replace(/\B(?=(\d{3})+(?!\d))/g, p);
const RE_TANGGAL = /[ymdhs]/i;

/** Format angka memakai kode format Excel (subset yang diajarkan). */
export function formatAngka(n: number, kode: string, r: Regional): string {
  if (kode === '' || /^(general|umum)$/i.test(kode)) return umum(n, r);
  if (kode === '@') return umum(n, r);
  const bag = pecahBagian(kode);
  let f = bag[0]!, v = n;
  if (n < 0 && bag.length > 1) { f = bag[1]!; v = -n; } else if (n === 0 && bag.length > 2) f = bag[2]!;
  const telanjang = f.replace(/"[^"]*"|\\.|\[[^\]]*\]/g, '');
  if (RE_TANGGAL.test(telanjang)) return formatTanggal(v, f);
  if (/general/i.test(telanjang)) return literal(f.replace(/general/i, umum(v, r)));
  if (!/[0#?]/.test(telanjang)) return literal(f);
  const persen = (telanjang.match(/%/g) ?? []).length; v *= 100 ** persen;
  const m = /[0#?][0#?,]*(?:\.[0#?]*)?/.exec(f.replace(/"[^"]*"|\\./g, (x) => '\u0000'.repeat(x.length)))!;
  const inti = m[0], [bulat, pecahan = ''] = inti.split('.') as [string, string?];
  const skala = /,+$/.exec(bulat)?.[0].length ?? 0; v /= 1000 ** skala;
  const minD = (pecahan.match(/0/g) ?? []).length, maksD = pecahan.replace(/[^0#?]/g, '').length;
  let s = Math.abs(bulat10(v, maksD)).toFixed(maksD); let [a, d = ''] = s.split('.') as [string, string?];
  while (d.length > minD && d.endsWith('0')) d = d.slice(0, -1);
  const minA = (bulat.match(/0/g) ?? []).length; a = a.replace(/^0+(?=\d)/, '').padStart(minA, '0'); if (minA === 0 && a === '0') a = '';
  if (/,/.test(bulat.replace(/,+$/, ''))) a = ribuan(a, r.desimal === ',' ? '.' : ',');
  s = a + (d || /\.$/.test(inti) ? r.desimal + d : '');
  const neg = v < 0 && bag.length < 2 && /[1-9]/.test(s) ? '-' : '';
  return neg + literal(f.slice(0, m.index)) + s + literal(f.slice(m.index + inti.length));
}
const bulat10 = (x: number, d: number): number => { const p = 10 ** d; return (Math.sign(x) * Math.round(Number((Math.abs(x) * p).toPrecision(15)))) / p; };
const literal = (s: string): string => s.replace(/\[[^\]]*\]|"([^"]*)"|\\(.)|_.|\*./g, (_x, a?: string, b?: string) => a ?? b ?? '');
function pecahBagian(k: string): string[] { const o = ['']; let q = false; for (const c of k) { if (c === '"') q = !q; if (c === ';' && !q) o.push(''); else o[o.length - 1] += c; } return o; }
export function umum(n: number, r: Regional): string {
  let s = angkaKeTeks(n);
  if (!/E/.test(s) && s.replace(/[-.]/g, '').length > 11) s = Math.abs(n) >= 1e11 ? n.toExponential(5).replace(/\.?0+e/, 'e').replace(/e([+-])(\d)$/, 'e$10$2').replace('e', 'E') : String(Number(n.toPrecision(Math.max(1, 10))));
  return s.replace('.', r.desimal);
}
function formatTanggal(n: number, f: string): string {
  if (n < 0) return '########';
  const d = dariSerial(n); let jam12 = false; if (/am\/pm/i.test(f)) jam12 = true;
  let o = '', sesudahJam = false; const re = /\[h+\]|am\/pm|y+|m+|d+|h+|s+|"[^"]*"|\\.|\[[^\]]*\]|[^]/gi; const bag = f.match(re) ?? [];
  bag.forEach((t, i) => {
    const u = t.toLowerCase(), p = (x: number): string => String(x).padStart(2, '0');
    if (/^\[h/.test(u)) { o += Math.floor(n * 24 + 1e-9); sesudahJam = true; }
    else if (u === 'am/pm') o += d.jam < 12 ? 'AM' : 'PM';
    else if (u[0] === 'y') o += u.length > 2 ? d.tahun : p(d.tahun % 100);
    else if (u[0] === 'm' && /^m+$/.test(u)) { const menit = u.length < 3 && (sesudahJam || /^s/i.test(bag.slice(i + 1).find((x) => /^[a-z]/i.test(x)) ?? '')); if (menit) { o += u.length === 2 ? p(d.menit) : d.menit; sesudahJam = false; } else { const b = BULAN[d.bulan - 1]!; o += u.length === 1 ? d.bulan : u.length === 2 ? p(d.bulan) : u.length === 3 ? SINGKAT(b) : u.length === 5 ? b[0] : b; } }
    else if (u[0] === 'd' && /^d+$/.test(u)) { const h = HARI[d.mingguan]!; o += u.length === 1 ? d.hari : u.length === 2 ? p(d.hari) : u.length === 3 ? SINGKAT(h) : h; }
    else if (u[0] === 'h') { const j = jam12 ? d.jam % 12 || 12 : d.jam; o += u.length === 2 ? p(j) : j; sesudahJam = true; }
    else if (/^s+$/.test(u)) { o += u.length === 2 ? p(d.detik) : d.detik; }
    else o += literal(t);
  });
  return o;
}
/** Teks yang terlihat di sel. */
export function tampil(v: Nilai, fmt: string | undefined, r: Regional): string { return typeof v === 'number' ? formatAngka(v, fmt ?? '', r) : keTeks(v); }
export const FORMAT = { rupiah: '"Rp"#,##0', rupiahDesimal: '"Rp"#,##0.00', angka: '#,##0', desimal2: '#,##0.00', persen: '0%', persen1: '0.0%', tanggal: 'dd/mm/yyyy', tanggalPanjang: 'd mmmm yyyy', teks: '@' } as const;
export const apakahFormatTanggal = (f: string | undefined): boolean => !!f && RE_TANGGAL.test(f.replace(/"[^"]*"|\\.|\[[^\]]*\]/g, '').replace(/general/i, ''));
