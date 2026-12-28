import { apakahGalat, bandingkan, keTeks, teksKeAngka, type Nilai } from '../nilai';

/** Ubah pola * ? ~ menjadi RegExp yang aman (tanpa backtracking ganas: `*` berurutan diringkas). */
export function pola(s: string): RegExp {
  let o = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === '~' && i + 1 < s.length && '*?~'.includes(s[i + 1]!)) { o += '\\' + s[++i]!; continue; }
    if (c === '*') { if (!o.endsWith('[^]*')) o += '[^]*'; } else if (c === '?') o += '[^]'; else o += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${o}$`, 'i');
}
/** Kriteria ala SUMIF/COUNTIF: ">0", "Bogor", "B*", 5, "<>", "". */
export function kriteria(k: Nilai): (v: Nilai) => boolean {
  if (apakahGalat(k)) return (v) => apakahGalat(v) && v.kode === k.kode;
  if (k === null) return (v) => v === 0;
  if (typeof k !== 'string') return (v) => samaKriteria(v, k);
  const m = /^(<>|<=|>=|=|<|>)([^]*)$/.exec(k);
  const op = m ? m[1]! : '=', isi = m ? m[2]! : k;
  const angka = teksKeAngka(isi);
  const logika = /^(true|false)$/i.test(isi) ? isi.toLowerCase() === 'true' : null;
  if (op === '=' || op === '<>') {
    let sama: (v: Nilai) => boolean;
    if (isi === '') sama = m ? (v) => v === null : (v) => v === null || v === '';
    else if (angka !== null) sama = (v) => (typeof v === 'number' ? v === angka : typeof v === 'string' && teksKeAngka(v) === angka);
    else if (logika !== null) sama = (v) => v === logika;
    else { const r = pola(isi); sama = (v) => typeof v === 'string' && r.test(v); }
    return op === '=' ? sama : (v) => !sama(v);
  }
  const uji = (n: number): boolean => (op === '<' ? n < 0 : op === '>' ? n > 0 : op === '<=' ? n <= 0 : n >= 0);
  if (angka !== null) return (v) => typeof v === 'number' && uji(v - angka);
  return (v) => typeof v === 'string' && uji(bandingkan(v, isi));
}
const samaKriteria = (v: Nilai, k: number | boolean): boolean => v === k || (typeof k === 'number' && typeof v === 'string' && teksKeAngka(v) === k);
export const samaPersis = (a: Nilai, b: Nilai): boolean => (a === null || b === null ? a === b : typeof a === typeof b && !apakahGalat(a) && !apakahGalat(b) && bandingkan(a, b) === 0);
export const teksAtauKosong = (v: Nilai): string => keTeks(v);
