import type { LembarKerja } from './mesin';
import { keTeks } from './nilai';

export type Pemisah = ',' | ';' | '\t';
/** Baca sel sebagai ketikan; lindungi kode berawalan 0 dan teks serupa rumus. */
export function bacaCSV(teks: string, pemisah: Pemisah, teksSaja = false): string[][] {
  const data = teks.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const out: string[][] = [];
  let baris: string[] = [], kata = '', kutip = false, akhir = false, jumlah = 0;
  const sel = (): void => {
    if (++jumlah > 500000 || baris.length >= 16384) throw new Error('CSV terlalu besar. Batasi ke 500.000 sel.');
    const jaga = teksSaja || /^[=']|^0\d+$|^[+-]?\d{16,}$/.test(kata);
    baris.push(kata && jaga ? "'" + kata : kata);
    kata = ''; akhir = false;
  };
  for (let i = 0; i < data.length; i++) {
    const d = data[i]!;
    if (kutip) {
      if (d !== '"') kata += d;
      else if (data[i + 1] === '"') { kata += d; i++; }
      else { kutip = false; akhir = true; }
    } else if (d === pemisah) sel();
    else if (d === '\n') { sel(); out.push(baris); baris = []; }
    else if (akhir) throw new Error('Ada teks setelah tanda kutip penutup di baris ' + (out.length + 1) + '.');
    else if (d === '"' && !kata.length) kutip = true;
    else kata += d;
  }
  if (kutip) throw new Error('Tanda kutip CSV belum ditutup.');
  if (baris.length || kata || akhir) { sel(); out.push(baris); }
  if (!out.length) throw new Error('CSV kosong.');
  return out;
}

export function tulisCSV(l: LembarKerja, pemisah: Pemisah): string {
  const a = l.terpakai(), baris: string[] = [];
  if ((a.b2 + 1) * (a.k2 + 1) > 2_000_000) throw new Error('Rentang terpakai terlalu luas untuk CSV.');
  for (let b = 0; b <= a.b2; b++) {
    const r: string[] = [];
    for (let k = 0; k <= a.k2; k++) {
      const v = l.nilai(b, k);
      let t = keTeks(v);
      if (typeof v === 'string' && /^(?:[\s\uFEFF]*[=+@-]|[\t\r\n])/.test(t)) t = "'" + t;
      r.push(t.includes(pemisah) || /["\n\r]/.test(t) ? '"' + t.replaceAll('"', '""') + '"' : t);
    }
    baris.push(r.join(pemisah));
  }
  return '\uFEFF' + baris.join('\r\n') + '\r\n';
}
