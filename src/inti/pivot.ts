/** Simulasi PivotTable. Hanya Segarkan atau ganti sumber membaca ulang data. */
import { alamat, beririsan, didalam, MAKS_BARIS, MAKS_KOLOM, namaArea, pecahLembar, uraiAlamat, uraiArea, wajibArea } from './alamat';
import { kunciSel, type LembarKerja } from './mesin';
import type { Gaya, Pivot, Ringkas } from './model';
import { dariJSON, dariSerial, keJSON, keTeks, type Nilai, type NilaiJSON } from './nilai';
import type { Sesi } from './sesi';

type Tolak = new (p: string) => Error;
type Data = NonNullable<Pivot['tembolok']>;
const normal = (n: string): string => n.trim().toLowerCase();
const urut = new Intl.Collator('id', { numeric: true, sensitivity: 'accent' });

function sumber(s: Sesi, l: LembarKerja, p: Pivot, T: Tolak) {
  const t = s.mesin.cariTabel(p.sumber), x = pecahLembar(p.sumber);
  const asal = t?.lembar ?? (x.lembar ? s.mesin.cariLembar(x.lembar) : l);
  const a = uraiArea(t?.tabel.area ?? x.alamat);
  if (!asal || !a || a.b1 < 0 || a.b2 >= MAKS_BARIS || a.k2 >= MAKS_KOLOM || x.alamat.split(':').length > 2)
    throw new T('Periksa nama tabel atau rentang sumber pivot, misalnya Data!A1:D30.');
  return { asal, a, total: t?.tabel.total };
}

function salin({ asal, a, total }: ReturnType<typeof sumber>, T: Tolak): Data {
  const b2 = (a.b2 === MAKS_BARIS - 1 ? Math.max(a.b1, asal.maksB) : a.b2) - (total ? 1 : 0);
  const k2 = a.k2 === MAKS_KOLOM - 1 ? Math.max(a.k1, asal.maksK) : a.k2;
  if ((b2 - a.b1 + 1) * (k2 - a.k1 + 1) > 2_000_000) throw new T('Perkecil rentang sumber pivot.');
  const kepala: string[] = [], data: NilaiJSON[][] = [];
  for (let k = a.k1; k <= k2; k++) kepala.push(keTeks(asal.nilai(a.b1, k)));
  if (kepala.some((n) => !n.trim()) || new Set(kepala.map(normal)).size !== kepala.length)
    throw new T('Beri judul yang unik dan tidak kosong pada setiap kolom sumber.');
  for (let b = a.b1 + 1; b <= b2; b++) {
    const r: NilaiJSON[] = [];
    for (let k = a.k1; k <= k2; k++) r.push(keJSON(asal.nilai(b, k)));
    data.push(r);
  }
  return { kepala, data };
}

export function labelPivot(v: Nilai, grup?: 'tahun' | 'bulan' | 'kuartal'): string {
  if (typeof v !== 'number' || !grup) return v === null ? '(kosong)' : keTeks(v).trim();
  const d = dariSerial(v);
  if (grup === 'tahun') return String(d.tahun);
  return d.tahun + '-' + (grup === 'bulan' ? String(d.bulan).padStart(2, '0') : 'K' + Math.ceil(d.bulan / 3));
}

interface Statistik { isi: number; angka: number; jumlah: number; min: number; maks: number }
function hasil(x: Statistik | undefined, cara: Ringkas): number | null {
  if (!x) return null;
  switch (cara) {
    case 'SUM': return x.jumlah;
    case 'COUNT': return x.angka;
    case 'COUNTA': return x.isi;
    case 'AVERAGE': return x.angka ? x.jumlah / x.angka : null;
    case 'MIN': return x.angka ? x.min : 0;
    case 'MAX': return x.angka ? x.maks : 0;
  }
}

/** Agregasi langsung dari baris asli, termasuk rerata berbobot untuk total. */
function kelompokkan(p: Pivot, data: Data, T: Tolak) {
  const indeks = new Map(data.kepala.map((n, i) => [normal(n), i]));
  const bidang = (n: string): number => {
    const k = indeks.get(normal(n));
    if (k === undefined) throw new T('Kolom “' + n + '” tidak ada dalam sumber pivot.');
    return k;
  };
  if (!p.nilai.length) throw new T('Pilih paling sedikit satu kolom nilai.');
  const nilai = p.nilai.map((n) => bidang(n.kolom));
  const filter = Object.entries(p.saring).map(([n, v]) => ({ k: bidang(n), v: new Set(v.map(normal)) }));
  const grup = new Map(Object.entries(p.kelompok ?? {}).map(([n, v]) => [bidang(n), v]));
  const br = p.baris.map(bidang), kl = p.kolom.map(bidang);
  const baris = new Map<string, string[]>(), kolom = new Map<string, string[]>();
  const sel = new Map<string, Map<string, Statistik[]>>();
  function tambah(b: string, k: string, r: NilaiJSON[]): void {
    let deret = sel.get(b);
    if (!deret) sel.set(b, deret = new Map());
    let tujuan = deret.get(k);
    if (!tujuan) deret.set(k, tujuan = nilai.map(() => ({ isi: 0, angka: 0, jumlah: 0, min: Infinity, maks: -Infinity })));
    for (let i = 0; i < nilai.length; i++) {
      const x = r[nilai[i]!] ?? null, z = tujuan[i]!;
      if (x !== null) z.isi++;
      if (typeof x !== 'number') continue;
      z.angka++; z.jumlah += x;
      z.min = Math.min(z.min, x); z.maks = Math.max(z.maks, x);
    }
  }
  for (const r of data.data) {
    if (r.every((v) => v === null)) continue;
    const label = (k: number): string => labelPivot(dariJSON(r[k] ?? null), grup.get(k));
    if (filter.some(({ k, v }) => !v.has(normal(label(k))))) continue;
    const catat = (m: Map<string, string[]>, k: number[]): string => {
      if (!k.length) return '';
      const a = k.map(label), id = JSON.stringify(a.map(normal));
      if (!m.has(id)) m.set(id, a);
      return id;
    };
    const b = catat(baris, br), k = catat(kolom, kl);
    tambah(b, k, r);
    if (b) tambah('', k, r);
    if (k) tambah(b, '', r);
    if (b && k) tambah('', '', r);
  }
  const daftar = (m: Map<string, string[]>): string[] =>
    [...m.keys()].sort((a, b) => urut.compare(a, b)).concat('');
  return { baris, kolom, bb: daftar(baris), kk: daftar(kolom), sel };
}

function susun(s: Sesi, l: LembarKerja, id: string, T: Tolak, baru: boolean): void {
  const p = l.meta.pivot.find((x) => x.id === id);
  if (!p) throw new T('Pivot tidak ditemukan.');
  const awal = uraiAlamat(p.di);
  if (!awal) throw new T('Pilih satu sel sebagai sudut kiri atas pivot.');
  const asal = sumber(s, l, p, T);
  const data = baru || !p.tembolok ? salin(asal, T) : p.tembolok;
  const { baris, kolom, bb, kk, sel } = kelompokkan(p, data, T);
  const kiri = Math.max(1, p.baris.length), lebar = kiri + kk.length * p.nilai.length;
  const area = { b1: awal.b, k1: awal.k, b2: awal.b + bb.length, k2: awal.k + lebar - 1 };
  if (area.b2 >= MAKS_BARIS || area.k2 >= MAKS_KOLOM || (bb.length + 1) * lebar > 500_000)
    throw new T('Hasil pivot terlalu besar. Kurangi bidang atau pilih lokasi lain.');
  const lama = p.area ? wajibArea(p.area) : null;
  if ((asal.asal === l && (beririsan(area, asal.a) || (lama && beririsan(lama, asal.a)))) ||
      l.meta.tabel.some((t) => beririsan(wajibArea(t.area), area)) ||
      l.meta.gabung.some((g) => beririsan(wajibArea(g), area)) ||
      l.meta.pivot.some((x) => x !== p && x.area && beririsan(wajibArea(x.area), area)))
    throw new T('Pindahkan pivot ke area kosong di luar sumber, tabel, pivot lain, dan sel gabungan.');
  for (let b = area.b1; b <= area.b2; b++) for (let k = area.k1; k <= area.k2; k++) {
    if (lama && didalam(lama, b, k)) continue;
    const q = kunciSel(b, k);
    if (l.nilai(b, k) !== null || l.sel.get(q)?.f || l.tumpah.has(q))
      throw new T('Pivot akan menimpa ' + alamat(b, k) + '. Kosongkan sel itu atau pindahkan pivot.');
  }
  if (lama) for (let b = lama.b1; b <= lama.b2; b++) for (let k = lama.k1; k <= lama.k2; k++)
    if (!didalam(area, b, k)) s.tulis(l, b, k, { v: null, g: undefined });
  const judul: Gaya = { tebal: true, latar: '#185C48', warna: '#FFFFFF', bungkus: true };
  const total: Gaya = { tebal: true, latar: '#D9EFE7', warna: '#133E31' };
  const tulis = (b: number, k: number, v: Nilai, g?: Gaya): void => s.tulis(l, awal.b + b, awal.k + k, { v, g });
  for (let i = 0; i < kiri; i++) tulis(0, i, p.baris[i] ?? 'Ringkasan', judul);
  for (const [i, b] of bb.entries()) {
    const label = baris.get(b) ?? ['Total'];
    for (let j = 0; j < kiri; j++) tulis(i + 1, j, label[j] ?? null, b ? undefined : total);
  }
  let j = kiri;
  for (const k of kk) for (const [n, v] of p.nilai.entries()) {
    const label = v.label ?? (v.ringkas + ' ' + v.kolom);
    const kategori = kolom.get(k)?.join(' / ') ?? 'Total';
    tulis(0, j, !p.kolom.length ? label : p.nilai.length === 1 ? kategori : kategori + ' · ' + label, judul);
    const persen = v.tampil === 'persenTotal';
    const semua = hasil(sel.get('')?.get('')?.[n], v.ringkas);
    for (const [i, b] of bb.entries()) {
      const x = hasil(sel.get(b)?.get(k)?.[n], v.ringkas);
      const g = !b || (!k && p.kolom.length) ? total : undefined;
      tulis(i + 1, j, persen ? x !== null && semua ? x / semua : null : x, persen ? { ...g, fmt: '0.0%' } : g);
    }
    j++;
  }
  s.meta(l, { pivot: l.meta.pivot.map((x) => x === p ? { ...p, tembolok: data, area: namaArea(area) } : x) });
}

export function segarkanPivot(s: Sesi, l: LembarKerja, id: string, T: Tolak): void { susun(s, l, id, T, true); }
export function tataPivot(s: Sesi, l: LembarKerja, id: string, T: Tolak): void { susun(s, l, id, T, false); }
