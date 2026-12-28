import { hurufKolom, indeksKolom, kutipLembar, MAKS_BARIS, MAKS_KOLOM } from './alamat';

/** Pengaturan regional. Rumus SELALU disimpan dalam bentuk kanonik (pemisah `,`, desimal `.`). */
export interface Regional { desimal: ',' | '.'; pemisah: ';' | ',' }
export const KANONIK: Regional = { desimal: '.', pemisah: ',' };
export const INDONESIA: Regional = { desimal: ',', pemisah: ';' };

export type JenisToken = 'angka' | 'teks' | 'logika' | 'galat' | 'ref' | 'nama' | 'fungsi' | 'tabel' | 'op' | 'buka' | 'tutup' | 'pemisah' | 'lbuka' | 'ltutup' | 'lbaris' | 'spasi' | 'asing';
export interface RefMentah {
  lembar: string | null;
  /** null pada bagian tertentu berarti referensi kolom penuh / baris penuh */
  b1: number | null; k1: number | null; b2: number | null; k2: number | null;
  absB1: boolean; absK1: boolean; absB2: boolean; absK2: boolean;
  rentang: boolean;
}
export interface Token { jenis: JenisToken; teks: string; awal: number; akhir: number; ref?: RefMentah }

const RE_LEMBAR = /(?:'(?:[^']|'')+'|[A-Za-z_\u00C0-\u024F][\w.\u00C0-\u024F]*)!/y;
const RE_RENTANG_SEL = /(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})(?::(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7}))?(?![\w.(])/y;
const RE_KOLOM = /(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})(?![\w.(])/y;
const RE_BARIS = /(\$?)(\d{1,7}):(\$?)(\d{1,7})(?![\w.(])/y;
const RE_NAMA = /[A-Za-z_\\\u00C0-\u024F][\w.\\?\u00C0-\u024F]*/y;
const RE_GALAT = /#(?:REF!|DIV\/0!|VALUE!|N\/A|NAME\?|SPILL!|NUM!|NULL!|CALC!)/iy;
const RE_OP = /<>|<=|>=|[+\-*/^&=<>%@#:]/y;

/** Token dari teks rumus tanpa tanda `=` di depan ikut dihitung sebagai op pertama bila ada. */
export function pecahToken(rumus: string, regional: Regional = KANONIK): Token[] {
  const out: Token[] = [];
  let i = rumus.startsWith('=') ? 1 : 0;
  if (i) out.push({ jenis: 'op', teks: '=', awal: 0, akhir: 1 });
  const lokal = regional.desimal === ',';
  const adaTitikKoma = lokal && /;/.test(rumus.replace(/"(?:[^"]|"")*"/g, ''));
  const kurung: boolean[] = []; // true = kurung fungsi
  let dalamLarik = 0;
  const tambah = (jenis: JenisToken, n: number, ref?: RefMentah): void => { out.push({ jenis, teks: rumus.slice(i, i + n), awal: i, akhir: i + n, ...(ref ? { ref } : {}) }); i += n; };
  const coba = (re: RegExp): RegExpExecArray | null => { re.lastIndex = i; return re.exec(rumus); };
  while (i < rumus.length) {
    const c = rumus[i]!;
    if (/\s/.test(c)) { let n = 1; while (i + n < rumus.length && /\s/.test(rumus[i + n]!)) n++; tambah('spasi', n); continue; }
    if (c === '"') {
      let j = i + 1;
      while (j < rumus.length) { if (rumus[j] === '"') { if (rumus[j + 1] === '"') { j += 2; continue; } break; } j++; }
      tambah(j < rumus.length ? 'teks' : 'asing', Math.min(j + 1, rumus.length) - i); continue;
    }
    // Referensi (dengan lembar opsional)
    let lembar: string | null = null, geser = 0;
    const ml = coba(RE_LEMBAR);
    if (ml) { const s = ml[0].slice(0, -1); lembar = s.startsWith("'") ? s.slice(1, -1).replace(/''/g, "'") : s; geser = ml[0].length; }
    const mulai = i; i += geser;
    if (geser) { const mg = coba(RE_GALAT); if (mg) { const n = geser + mg[0].length; i = mulai; tambah('galat', n); continue; } }
    const ms = coba(RE_RENTANG_SEL);
    if (ms) {
      const k1 = indeksKolom(ms[2]!), b1 = Number(ms[4]) - 1;
      const rentang = ms[6] !== undefined;
      const k2 = rentang ? indeksKolom(ms[6]!) : k1, b2 = rentang ? Number(ms[8]) - 1 : b1;
      if (b1 >= 0 && b2 >= 0 && b1 < MAKS_BARIS && b2 < MAKS_BARIS && k1 < MAKS_KOLOM && k2 < MAKS_KOLOM) {
        i = mulai;
        tambah('ref', geser + ms[0].length, { lembar, b1, k1, b2, k2, absK1: ms[1] === '$', absB1: ms[3] === '$', absK2: rentang ? ms[5] === '$' : ms[1] === '$', absB2: rentang ? ms[7] === '$' : ms[3] === '$', rentang });
        continue;
      }
    }
    const mk = coba(RE_KOLOM);
    if (mk && indeksKolom(mk[2]!) < MAKS_KOLOM && indeksKolom(mk[4]!) < MAKS_KOLOM) { i = mulai; tambah('ref', geser + mk[0].length, { lembar, b1: null, b2: null, k1: indeksKolom(mk[2]!), k2: indeksKolom(mk[4]!), absK1: mk[1] === '$', absK2: mk[3] === '$', absB1: false, absB2: false, rentang: true }); continue; }
    const mb = coba(RE_BARIS);
    if (mb && Number(mb[2]) > 0 && Number(mb[4]) > 0) { i = mulai; tambah('ref', geser + mb[0].length, { lembar, k1: null, k2: null, b1: Number(mb[2]) - 1, b2: Number(mb[4]) - 1, absB1: mb[1] === '$', absB2: mb[3] === '$', absK1: false, absK2: false, rentang: true }); continue; }
    i = mulai;
    if (/[0-9]/.test(c) || ((c === '.' || (lokal && c === ',')) && /[0-9]/.test(rumus[i + 1] ?? ''))) {
      // Mode Indonesia: koma = desimal, kecuali di dalam kurung fungsi pada rumus yang tidak memakai titik koma sama sekali.
      const komaDesimal = lokal && (adaTitikKoma || !kurung.includes(true)) && !(dalamLarik && !adaTitikKoma);
      const re = komaDesimal ? /(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?/y : /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/y;
      const m = coba(re);
      if (m) { tambah('angka', m[0].length); continue; }
    }
    if (c === '[' ) { const n = panjangKurungSiku(rumus, i); if (n) { tambah('tabel', n); continue; } }
    const mg = coba(RE_GALAT);
    if (mg) { tambah('galat', mg[0].length); continue; }
    const mn = coba(RE_NAMA);
    if (mn) {
      const n = mn[0].length, u = mn[0].toUpperCase();
      if (rumus[i + n] === '[') { const s = panjangKurungSiku(rumus, i + n); if (s) { tambah('tabel', n + s); continue; } }
      if (/^\s*\(/.test(rumus.slice(i + n))) { tambah('fungsi', n); continue; }
      if (u === 'TRUE' || u === 'FALSE') { tambah('logika', n); continue; }
      tambah('nama', n); continue;
    }
    if (c === '(') { const p = out.findLast((t) => t.jenis !== 'spasi'); kurung.push(p?.jenis === 'fungsi'); tambah('buka', 1); continue; }
    if (c === ')') { kurung.pop(); tambah('tutup', 1); continue; }
    if (c === '{') { dalamLarik++; tambah('lbuka', 1); continue; }
    if (c === '}') { dalamLarik--; tambah('ltutup', 1); continue; }
    if (c === ',' || c === ';' || (c === '\\' && dalamLarik)) {
      if (dalamLarik) tambah(c === ';' ? 'lbaris' : 'pemisah', 1); else tambah('pemisah', 1);
      continue;
    }
    const mo = coba(RE_OP);
    if (mo) { tambah('op', mo[0].length); continue; }
    tambah('asing', 1);
  }
  return out;
}
function panjangKurungSiku(s: string, i: number): number {
  let d = 0;
  for (let j = i; j < s.length; j++) { if (s[j] === '[') d++; else if (s[j] === ']' && --d === 0) return j - i + 1; }
  return 0;
}

export function tulisRef(r: RefMentah): string {
  const p = r.lembar === null ? '' : `${kutipLembar(r.lembar)}!`;
  const s = (b: number | null, k: number | null, ab: boolean, ak: boolean): string => (k === null ? '' : (ak ? '$' : '') + hurufKolom(k)) + (b === null ? '' : (ab ? '$' : '') + (b + 1));
  const a = s(r.b1, r.k1, r.absB1, r.absK1);
  return r.rentang ? `${p}${a}:${s(r.b2, r.k2, r.absB2, r.absK2)}` : p + a;
}
/** Tulis ulang setiap referensi; kembalikan null dari `f` untuk #REF!. Teks lain dipertahankan persis. */
export function petakanRef(rumus: string, f: (r: RefMentah) => RefMentah | null): string {
  return pecahToken(rumus).map((t) => { if (!t.ref) return t.teks; const r = f(t.ref); return r === t.ref ? t.teks : r ? tulisRef(r) : '#REF!'; }).join('');
}
/** Geser referensi relatif seperti salin-tempel. */
export function geserRumus(rumus: string, db: number, dk: number): string {
  if (!db && !dk) return rumus;
  return petakanRef(rumus, (r) => {
    const g = (v: number | null, abs: boolean, d: number): number | null => (v === null || abs ? v : v + d);
    const n = { ...r, b1: g(r.b1, r.absB1, db), b2: g(r.b2, r.absB2, db), k1: g(r.k1, r.absK1, dk), k2: g(r.k2, r.absK2, dk) };
    const buruk = (v: number | null, m: number): boolean => v !== null && (v < 0 || v >= m);
    return buruk(n.b1, MAKS_BARIS) || buruk(n.b2, MAKS_BARIS) || buruk(n.k1, MAKS_KOLOM) || buruk(n.k2, MAKS_KOLOM) ? null : n;
  });
}
/** Rumus kanonik → tampilan regional. */
export function keLokal(rumus: string, r: Regional): string {
  if (r.desimal === '.' && r.pemisah === ',') return rumus;
  return pecahToken(rumus).map((t, i, semua) => {
    if (t.jenis === 'angka') return t.teks.replace('.', r.desimal);
    if (t.jenis === 'pemisah') return semua.slice(0, i).filter((x) => x.jenis === 'lbuka').length > semua.slice(0, i).filter((x) => x.jenis === 'ltutup').length ? (r.pemisah === ';' ? '\\' : ',') : r.pemisah;
    return t.teks;
  }).join('');
}
/** Ketikan regional → rumus kanonik. `catatan` terisi bila koma ditafsirkan sebagai pemisah argumen. */
export function keKanonik(rumus: string, r: Regional): { rumus: string; catatan: 'koma-sebagai-pemisah' | null } {
  if (r.desimal === '.') return { rumus: pecahToken(rumus, r).map((t) => (t.jenis === 'pemisah' ? ',' : t.teks)).join(''), catatan: null };
  let catatan: 'koma-sebagai-pemisah' | null = null;
  const s = pecahToken(rumus, r).map((t) => {
    if (t.jenis === 'angka') return t.teks.replace(',', '.');
    if (t.jenis === 'pemisah') { if (t.teks === ',') catatan = 'koma-sebagai-pemisah'; return ','; }
    return t.teks;
  }).join('');
  return { rumus: s, catatan };
}
