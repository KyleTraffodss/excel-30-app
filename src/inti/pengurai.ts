import type { KodeGalat } from './nilai';
import { pecahToken, type RefMentah, type Token } from './leksikal';

export type Simpul =
  | { j: 'angka'; v: number } | { j: 'teks'; v: string } | { j: 'logika'; v: boolean } | { j: 'galat'; v: KodeGalat }
  | { j: 'ref'; r: RefMentah } | { j: 'nama'; nama: string }
  | { j: 'tabel'; tabel: string; bagian: BagianTabel; kolom: [string, string] | null }
  | { j: 'fungsi'; nama: string; arg: (Simpul | null)[] } | { j: 'panggil'; f: Simpul; arg: (Simpul | null)[] }
  | { j: 'biner'; op: string; a: Simpul; b: Simpul } | { j: 'unari'; op: '+' | '-'; a: Simpul } | { j: 'persen'; a: Simpul }
  | { j: 'larik'; isi: Simpul[][] } | { j: 'tumpah'; a: Simpul } | { j: 'irisan'; a: Simpul };
export type BagianTabel = 'data' | 'kepala' | 'total' | 'semua' | 'barisIni';

export class SalahRumus extends Error {
  constructor(pesan: string, readonly posisi: number) { super(pesan); this.name = 'SalahRumus'; }
}
const TINGKAT: Record<string, number> = { '=': 1, '<>': 1, '<': 1, '>': 1, '<=': 1, '>=': 1, '&': 2, '+': 3, '-': 3, '*': 4, '/': 4, '^': 5, ':': 9 };
export const PANJANG_RUMUS_MAKS = 8192;
const DALAM_MAKS = 64;

/** Urai rumus kanonik (diawali `=`). Melempar SalahRumus dengan pesan berbahasa Indonesia. */
export function urai(rumus: string): Simpul {
  if (rumus.length > PANJANG_RUMUS_MAKS) throw new SalahRumus('Rumus terlalu panjang.', PANJANG_RUMUS_MAKS);
  const tk = pecahToken(rumus).filter((t) => t.jenis !== 'spasi');
  let i = tk[0]?.teks === '=' ? 1 : 0, dalam = 0;
  const kini = (): Token | undefined => tk[i];
  const posisi = (): number => kini()?.awal ?? rumus.length;
  const gagal = (p: string): never => { throw new SalahRumus(p, posisi()); };
  if (i >= tk.length) gagal('Rumus masih kosong. Tulis hitungannya setelah tanda =.');

  function ekspresi(min: number): Simpul {
    if (++dalam > DALAM_MAKS * 4) gagal('Rumus terlalu bertingkat.');
    let a = awalan();
    for (;;) {
      const t = kini();
      if (!t || t.jenis !== 'op') break;
      const p = TINGKAT[t.teks];
      if (p === undefined || p < min) break;
      i++;
      if (!kini()) gagal(`Setelah tanda ${t.teks} masih kurang sesuatu untuk dihitung.`);
      a = { j: 'biner', op: t.teks, a, b: ekspresi(p + 1) };
    }
    dalam--;
    return a;
  }
  function awalan(): Simpul {
    const t = kini();
    if (t?.jenis === 'op' && (t.teks === '-' || t.teks === '+')) { i++; if (++dalam > DALAM_MAKS * 4) gagal('Rumus terlalu bertingkat.'); const a = awalan(); dalam--; return { j: 'unari', op: t.teks, a }; }
    if (t?.jenis === 'op' && t.teks === '@') { i++; return { j: 'irisan', a: awalan() }; }
    return akhiran(utama());
  }
  function akhiran(a: Simpul): Simpul {
    for (;;) {
      const t = kini();
      if (t?.jenis === 'op' && t.teks === '%') { i++; a = { j: 'persen', a }; }
      else if (t?.jenis === 'op' && t.teks === '#') { i++; a = { j: 'tumpah', a }; }
      else if (t?.jenis === 'buka' && (a.j === 'panggil' || (a.j === 'fungsi' && a.nama === 'LAMBDA'))) { i++; a = { j: 'panggil', f: a, arg: argumen('LAMBDA') }; }
      else return a;
    }
  }
  function argumen(nama: string): (Simpul | null)[] {
    const out: (Simpul | null)[] = [];
    if (kini()?.jenis === 'tutup') { i++; return out; }
    for (;;) {
      const t = kini();
      if (!t) gagal(`Kurung tutup untuk ${nama} belum ada. Tambahkan ) di akhir.`);
      if (t!.jenis === 'pemisah' || t!.jenis === 'tutup') out.push(null); else out.push(ekspresi(1));
      const u = kini();
      if (!u) gagal(`Kurung tutup untuk ${nama} belum ada. Tambahkan ) di akhir.`);
      if (u!.jenis === 'tutup') { i++; return out; }
      if (u!.jenis !== 'pemisah') gagal(`Di dalam ${nama}, bagian “${u!.teks}” tidak pada tempatnya. Mungkin kurang pemisah.`);
      i++;
    }
  }
  function utama(): Simpul {
    const t = kini();
    if (!t) return gagal('Rumus berhenti di tengah jalan.');
    i++;
    switch (t.jenis) {
      case 'angka': return { j: 'angka', v: Number(t.teks) };
      case 'teks': return { j: 'teks', v: t.teks.slice(1, -1).replace(/""/g, '"') };
      case 'logika': return { j: 'logika', v: t.teks.toUpperCase() === 'TRUE' };
      case 'galat': return { j: 'galat', v: (t.teks.includes('!#') ? '#REF!' : t.teks.toUpperCase()) as KodeGalat };
      case 'ref': return { j: 'ref', r: t.ref! };
      case 'nama': return { j: 'nama', nama: t.teks };
      case 'tabel': return uraiTabel(t.teks, () => gagal('Referensi tabel tidak terbaca.'));
      case 'fungsi': { i++; const nama = t.teks.toUpperCase().replace(/^_XLFN\.(?:_XLWS\.)?/, ''); return { j: 'fungsi', nama, arg: argumen(nama) }; }
      case 'buka': {
        const a = ekspresi(1);
        if (kini()?.jenis !== 'tutup') gagal(kini() ? `Tanda “${kini()!.teks}” tidak pada tempatnya di dalam kurung.` : 'Ada kurung buka yang belum ditutup. Tambahkan ).');
        i++; return a;
      }
      case 'lbuka': {
        const isi: Simpul[][] = [[]];
        for (;;) {
          isi.at(-1)!.push(awalan());
          const u = kini();
          i++;
          if (u?.jenis === 'pemisah') continue;
          if (u?.jenis === 'lbaris') { isi.push([]); continue; }
          if (u?.jenis === 'ltutup') break;
          i--; gagal('Kurung kurawal belum ditutup dengan }.');
        }
        if (isi.some((b) => b.length !== isi[0]!.length)) gagal('Setiap baris larik harus punya jumlah kolom yang sama.');
        return { j: 'larik', isi };
      }
      default:
        i--;
        if (t.jenis === 'asing' && t.teks.startsWith('"')) return gagal('Tanda kutip belum ditutup.');
        if (t.jenis === 'tutup') return gagal('Ada kurung tutup yang tidak punya pasangan, atau bagian sebelum ) masih kosong.');
        return gagal(`Tanda “${t.teks}” tidak bisa dibaca di posisi ini.`);
    }
  }
  const s = ekspresi(1);
  if (i < tk.length) gagal(kini()!.jenis === 'tutup' ? 'Ada kurung tutup berlebih.' : kini()!.jenis === 'pemisah' ? 'Pemisah argumen hanya dipakai di dalam kurung fungsi.' : `Bagian “${kini()!.teks}” tidak tersambung dengan rumus. Mungkin kurang operator.`);
  return s;
}

function uraiTabel(teks: string, gagal: () => never): Simpul {
  const p = teks.indexOf('[');
  const tabel = teks.slice(0, p);
  let isi = teks.slice(p + 1, -1).trim();
  let bagian: BagianTabel = 'data';
  if (isi.startsWith('@')) { bagian = 'barisIni'; isi = isi.slice(1).trim(); }
  const khusus: Record<string, BagianTabel> = { '#headers': 'kepala', '#totals': 'total', '#all': 'semua', '#data': 'data', '#this row': 'barisIni' };
  if (isi.startsWith('#')) { const k = khusus[isi.toLowerCase()]; if (!k) gagal(); return { j: 'tabel', tabel, bagian: k!, kolom: null }; }
  if (isi === '') return { j: 'tabel', tabel, bagian, kolom: null };
  if (!isi.startsWith('[')) return { j: 'tabel', tabel, bagian, kolom: [isi, isi] };
  const bag = [...isi.matchAll(/\[([^\]]*)\]\s*([,:;]?)/g)];
  const kol: string[] = [];
  for (const m of bag) { const s = m[1]!.trim(); if (s.startsWith('#')) { const k = khusus[s.toLowerCase()]; if (!k) gagal(); bagian = k!; } else kol.push(s); }
  return { j: 'tabel', tabel, bagian, kolom: kol.length ? [kol[0]!, kol.at(-1)!] : null };
}

export function telusuri(s: Simpul, f: (n: Simpul) => void): void {
  f(s);
  switch (s.j) {
    case 'biner': telusuri(s.a, f); telusuri(s.b, f); break;
    case 'unari': case 'persen': case 'tumpah': case 'irisan': telusuri(s.a, f); break;
    case 'fungsi': s.arg.forEach((a) => a && telusuri(a, f)); break;
    case 'panggil': telusuri(s.f, f); s.arg.forEach((a) => a && telusuri(a, f)); break;
    case 'larik': s.isi.flat().forEach((a) => telusuri(a, f)); break;
  }
}
/** Nama semua fungsi yang dipakai sebuah rumus. */
export function fungsiDipakai(rumus: string): string[] {
  const n = new Set<string>();
  try { telusuri(urai(rumus), (s) => { if (s.j === 'fungsi') n.add(s.nama); }); } catch { /* rumus belum lengkap */ }
  return [...n];
}
