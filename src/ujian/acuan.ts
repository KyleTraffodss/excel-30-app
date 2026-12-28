/**
 * Hitungan acuan ujian langsung dari data sumber (mode mandiri dan uji ketahanan).
 * Berdiri sendiri: tidak memakai mesin spreadsheet dan tidak memuat angka kunci.
 */
export interface BarisTransaksi { id: string; tanggal: string; cabang: string; sku: string; /** apa adanya; null = kosong */ qty: number | string | null }
export interface BarisProduk { sku: string; produk: string; modal: number; harga: number }
export type Pasangan = [omzet: number, laba: number];
export type AlasanTahan = 'sku' | 'kuantitas' | 'konflik';
export interface AcuanUjian { mentah: number; duplikat: number; konflik: string[]; karantina: { id: string; alasan: AlasanTahan[] }[]; valid: number; cabang: Record<string, Pasangan>; bulan: Record<string, Pasangan>; omzet: number; laba: number; terbaik: string }

/** CSV UTF-8 berpemisah koma; mendukung kutipan ganda. */
export function bacaCsv(teks: string): string[][] {
  const o: string[][] = [[]]; let s = '', q = false; const t = teks.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) { const c = t[i]!; if (q) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else q = false; } else s += c; } else if (c === '"') q = true; else if (c === ',') { o.at(-1)!.push(s); s = ''; } else if (c === '\n') { o.at(-1)!.push(s); s = ''; o.push([]); } else if (c !== '\r') s += c; }
  o.at(-1)!.push(s); return o.filter((r) => r.length > 1 || r[0] !== '');
}
export function bacaTransaksi(csv: string): BarisTransaksi[] { return bacaCsv(csv).slice(1).map(([id = '', tanggal = '', cabang = '', sku = '', qty = '']) => ({ id, tanggal, cabang, sku, qty: qty === '' ? null : /^-?\d+(\.\d+)?$/.test(qty) ? Number(qty) : qty })); }
export function bacaProduk(csv: string): BarisProduk[] { return bacaCsv(csv).slice(1).map(([sku = '', produk = '', modal = '', harga = '']) => ({ sku, produk, modal: Number(modal), harga: Number(harga) })); }

export const rapikanSku = (s: string): string => s.trim().toUpperCase();
export const rapikanCabang = (s: string): string => s.trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)\S/g, (x) => x.toUpperCase());
/** ID sama + isi sama (setelah dirapikan) = salinan. ID sama + isi beda = konflik: seluruh barisnya ditahan. */
export function hitungAcuan(trx: BarisTransaksi[], produk: BarisProduk[]): AcuanUjian {
  const master = new Map(produk.map((p) => [rapikanSku(p.sku), p])); const kunci = (t: BarisTransaksi): string => JSON.stringify([t.tanggal, rapikanCabang(t.cabang), rapikanSku(t.sku), t.qty]);
  const per = new Map<string, BarisTransaksi[]>(); for (const t of trx) { const d = per.get(t.id); if (d) d.push(t); else per.set(t.id, [t]); }
  const o: AcuanUjian = { mentah: trx.length, duplikat: 0, konflik: [], karantina: [], valid: 0, cabang: {}, bulan: {}, omzet: 0, laba: 0, terbaik: '' }; const tambah = (p: Record<string, Pasangan>, k: string, x: number, l: number): void => { const s = (p[k] ??= [0, 0]); s[0] += x; s[1] += l; };
  for (const [id, d] of per) {
    if (new Set(d.map(kunci)).size > 1) { o.konflik.push(id); o.karantina.push({ id, alasan: ['konflik'] }); continue; }
    o.duplikat += d.length - 1; const t = d[0]!, m = master.get(rapikanSku(t.sku)), alasan: AlasanTahan[] = []; if (!m) alasan.push('sku'); if (typeof t.qty !== 'number' || t.qty <= 0 || !Number.isInteger(t.qty)) alasan.push('kuantitas');
    if (alasan.length) { o.karantina.push({ id, alasan }); continue; }
    const omzet = (t.qty as number) * m!.harga, laba = omzet - (t.qty as number) * m!.modal; o.valid++; o.omzet += omzet; o.laba += laba; tambah(o.cabang, rapikanCabang(t.cabang), omzet, laba); tambah(o.bulan, t.tanggal.slice(0, 7), omzet, laba);
  }
  o.terbaik = Object.entries(o.cabang).sort((a, b) => b[1][1] - a[1][1])[0]?.[0] ?? ''; return o;
}
/** Pembagi nol tidak menghasilkan margin. */
export const margin = ([o, l]: Pasangan): number | null => (o === 0 ? null : l / o);
