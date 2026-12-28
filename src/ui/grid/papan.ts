/** Papan klip: TSV antaraplikasi. */
export function keTSV(baris: string[][]): string {
  return baris.map((r) => r.map((s) => (/["\t\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)).join('\t')).join('\n');
}
export function dariTSV(teks: string): string[][] {
  const t = teks.replace(/\r\n?/g, '\n'); const out: string[][] = [[]]; let s = '', i = 0, kutip = false, awal = true;
  const sel = (): void => { out.at(-1)!.push(s); s = ''; awal = true; };
  for (; i < t.length; i++) {
    const c = t[i]!;
    if (kutip) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else kutip = false; } else s += c; continue; }
    if (c === '"' && awal) { kutip = true; awal = false; } else if (c === '\t') sel(); else if (c === '\n') { sel(); if (i < t.length - 1) out.push([]); else return ratakan(out); } else { s += c; awal = false; }
  }
  sel(); return ratakan(out);
}
const ratakan = (b: string[][]): string[][] => { const n = Math.max(...b.map((r) => r.length)); return b.map((r) => [...r, ...Array<string>(n - r.length).fill('')]); };
/** Tempelan luar yang diawali "=" dibaca sebagai teks agar rumus tak dikenal tidak berjalan diam-diam. */
export const amankanTempelan = (b: string[][]): string[][] => b.map((r) => r.map((s) => (/^=./.test(s) ? `'${s}` : s)));
