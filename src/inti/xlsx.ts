/** XLSX dasar: nilai, rumus, nama, sel gabungan, format angka dan gaya teks.
 * Grafik, saringan dan metadata pivot tetap milik simulator. */
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { uraiAlamat, uraiArea, wajibTitik } from './alamat';
import type { BukuJSON, Gaya, LembarJSON, SelJSON } from './model';

const utama = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const paket = 'http://schemas.openxmlformats.org/package/2006/relationships';
const jenis = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
const xml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\r/g, '&#13;');
const daftar = (isi: string[]) => ' count="' + isi.length + '">' + isi.join('');
const rgb = (s: string | undefined): string => s && /^#[\da-f]{6}$/i.test(s) ? 'FF' + s.slice(1).toUpperCase() : '';

export function tulisXLSX(buku: BukuJSON): Uint8Array {
  const berkas: Record<string, Uint8Array> = {};
  const simpan = (nama: string, isi: string): void => { berkas[nama] = strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + isi); };
  const hubungan = (id: string, tipe: string, tujuan: string): string =>
    '<Relationship Id="' + id + '" Type="' + rel + '/' + tipe + '" Target="' + tujuan + '"/>';
  const tipe = (nama: string, tipe: string): string => '<Override PartName="/xl/' + nama + '" ContentType="' + jenis + tipe + '+xml"/>';
  const format: string[] = [], huruf = ['<font><sz val="11"/><name val="Calibri"/></font>'];
  const latar = ['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'];
  const indeks = new Map<string, number>(), gaya: string[] = [];
  const gayaSel = (g: Gaya): number => {
    const kunci = JSON.stringify(g), lama = indeks.get(kunci);
    if (lama !== undefined) return lama;
    const n = gaya.length;
    indeks.set(kunci, n);
    if (g.fmt && !format.includes(g.fmt)) format.push(g.fmt);
    const fmt = g.fmt ? 164 + format.indexOf(g.fmt) : 0;
    let font = 0, fill = 0;
    if (g.tebal || g.miring || g.garisBawah || g.ukuran || rgb(g.warna)) {
      font = huruf.push('<font>' + (g.tebal ? '<b/>' : '') + (g.miring ? '<i/>' : '') + (g.garisBawah ? '<u/>' : '') +
        (rgb(g.warna) ? '<color rgb="' + rgb(g.warna) + '"/>' : '') + '<sz val="' + (g.ukuran ?? 11) + '"/><name val="Calibri"/></font>') - 1;
    }
    if (rgb(g.latar)) fill = latar.push('<fill><patternFill patternType="solid"><fgColor rgb="' + rgb(g.latar) + '"/><bgColor indexed="64"/></patternFill></fill>') - 1;
    const rata = g.rata ? { kiri: 'left', tengah: 'center', kanan: 'right' }[g.rata] : 'general';
    gaya.push('<xf numFmtId="' + fmt + '" fontId="' + font + '" fillId="' + fill + '" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1" applyFont="1" applyFill="1">' +
      '<alignment horizontal="' + rata + '" wrapText="' + (g.bungkus ? 1 : 0) + '"/></xf>');
    return n;
  };
  gayaSel({});
  function sel(a: string, s: SelJSON): string {
    const e = '<c r="' + a + '" s="' + gayaSel(s.g ?? {}) + '"';
    const f = s.f ? '<f>' + xml(s.f.replace(/^=/, '')) + '</f>' : '', v = s.v;
    if (v === null || v === undefined) return e + '>' + f + '</c>';
    if (typeof v === 'string' && !f) return e + ' t="inlineStr"><is><t xml:space="preserve">' + xml(v) + '</t></is></c>';
    const tipe = typeof v === 'boolean' ? 'b' : typeof v === 'string' ? 'str' : typeof v === 'number' ? 'n' : 'e';
    const nilai = typeof v === 'boolean' ? Number(v) : typeof v === 'object' ? v.galat : v;
    return e + ' t="' + tipe + '">' + f + '<v>' + xml(String(nilai)) + '</v></c>';
  }
  const sheets: string[] = [], daftarRel = [hubungan('styles', 'styles', 'styles.xml')];
  const jenisIsi = [tipe('workbook.xml','sheet.main'),tipe('styles.xml','styles')];
  for (const [i, l] of buku.lembar.entries()) {
    const nama = 'worksheets/sheet' + (i+1) + '.xml', id = 'rId' + (i+1);
    sheets.push('<sheet name="' + xml(l.nama) + '" sheetId="' + (i+1) + '" r:id="' + id + '"' + (l.meta?.sembunyi ? ' state="hidden"' : '') + '/>');
    daftarRel.push(hubungan(id, 'worksheet', nama));
    jenisIsi.push(tipe(nama, 'worksheet'));
    const data = Object.entries(l.sel).map(([a, s]) => ({ ...wajibTitik(a), a, s })).sort((a,b) => a.b - b.b || a.k - b.k);
    const baris: string[] = [];
    let akhir = -1;
    for (const x of data) {
      if (akhir !== x.b) {
        if (akhir >= 0) baris.push('</row>');
        akhir = x.b; baris.push('<row r="' + (akhir + 1) + '">');
      }
      baris.push(sel(x.a, x.s));
    }
    if (akhir >= 0) baris.push('</row>');
    const gabung = l.meta?.gabung?.map((a) => '<mergeCell ref="' + xml(a) + '"/>') ?? [];
    const lebar = Object.entries(l.meta?.lebar ?? {}).map(([k, px]) => '<col min="' + (+k + 1) + '" max="' + (+k + 1) + '" width="' + (px / 7).toFixed(2) + '" customWidth="1"/>');
    simpan('xl/' + nama, '<worksheet xmlns="' + utama + '">' + (lebar.length ? '<cols>' + lebar.join('') + '</cols>' : '') +
      '<sheetData>' + baris.join('') + '</sheetData>' + (gabung.length ? '<mergeCells' + daftar(gabung) + '</mergeCells>' : '') + '</worksheet>');
  }
  const nama = Object.entries(buku.nama ?? {}).map(([n,r]) => '<definedName name="' + xml(n) + '">' + xml(r.replace(/^=/, '')) + '</definedName>');
  simpan('xl/workbook.xml', '<workbook xmlns="' + utama + '" xmlns:r="' + rel + '"><bookViews><workbookView activeTab="' + buku.aktif +
    '"/></bookViews><sheets>' + sheets.join('') + '</sheets>' + (nama.length ? '<definedNames>' + nama.join('') + '</definedNames>' : '') + '<calcPr fullCalcOnLoad="1"/></workbook>');
  simpan('xl/_rels/workbook.xml.rels', '<Relationships xmlns="' + paket + '">' + daftarRel.join('') + '</Relationships>');
  simpan('_rels/.rels', '<Relationships xmlns="' + paket + '">' + hubungan('rId1', 'officeDocument','xl/workbook.xml') + '</Relationships>');
  simpan('[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + jenisIsi.join('') + '</Types>');
  const angka = format.map((s,i) => '<numFmt numFmtId="' + (164+i) + '" formatCode="' + xml(s) + '"/>');
  simpan('xl/styles.xml', '<styleSheet xmlns="' + utama + '">' + (angka.length ? '<numFmts' + daftar(angka) + '</numFmts>' : '') +
    '<fonts' + daftar(huruf) + '</fonts><fills' + daftar(latar) + '</fills><borders count="1"><border/></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs' + daftar(gaya) + '</cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
  return zipSync(berkas, { level: 4 });
}

const semua = (x: Element | Document, n: string) => Array.from(x.getElementsByTagNameNS('*', n));
const pertama = (x: Element | Document, n: string) => x.getElementsByTagNameNS('*', n).item(0);
const atribut = (x: Element | null | undefined, n: string): string => x?.getAttribute(n) ?? '';
const teks = (x: Element): string => semua(x, 't').map((t) => t.textContent).join('');
const warna = (x: Element | null): string | undefined => {
  const w = atribut(x, 'rgb');
  return /^[\da-f]{6,8}$/i.test(w) ? '#' + w.slice(-6) : undefined;
};

function bacaGaya(d: Document): Gaya[] {
  const angka = new Map<number, string>([[1,'0'],[2,'0.00'],[3,'#,##0'],[4,'#,##0.00'],[9,'0%'],[10,'0.00%'],[14,'dd/mm/yyyy'],[20,'hh:mm'],[21,'hh:mm:ss'],[22,'dd/mm/yyyy hh:mm'],[49,'@']]);
  for (const x of semua(d, 'numFmt')) angka.set(+atribut(x, 'numFmtId'), atribut(x, 'formatCode'));
  const huruf = semua(d, 'font'), latar = semua(d, 'fill'), daftar = pertama(d, 'cellXfs');
  if (!daftar) return [];
  return semua(daftar, 'xf').map((x) => {
    const g: Gaya = {}, fmt = angka.get(+atribut(x, 'numFmtId'));
    const font = huruf[+atribut(x, 'fontId')], fill = latar[+atribut(x, 'fillId')];
    if (fmt) g.fmt = fmt;
    if (font) {
      if (pertama(font,'b')) g.tebal = true;
      if (pertama(font,'i')) g.miring = true;
      if (pertama(font,'u')) g.garisBawah = true;
      const ukuran = +atribut(pertama(font,'sz'), 'val'), tinta = warna(pertama(font,'color'));
      if (ukuran && ukuran !== 11) g.ukuran = ukuran;
      if (tinta) g.warna = tinta;
    }
    const bg = fill && warna(pertama(fill,'fgColor'));
    if (bg) g.latar = bg;
    const rata = pertama(x, 'alignment'), arah = atribut(rata, 'horizontal');
    if (arah === 'center') g.rata = 'tengah';
    if (arah === 'left') g.rata = 'kiri';
    if (arah === 'right') g.rata = 'kanan';
    if (atribut(rata,'wrapText') === '1') g.bungkus = true;
    return g;
  });
}

export function bacaXLSX(data: Uint8Array): BukuJSON {
  let ukuran = 0, jumlah = 0;
  if (data.length > 15_000_000) throw new Error('Ukuran XLSX maksimum 15 MB.');
  const berkas = unzipSync(data, { filter: (f) => {
    if (++jumlah > 2000 || (ukuran += f.originalSize) > 40_000_000) throw new Error('Isi XLSX terlalu besar.');
    return /^xl\/(?:workbook\.xml|_rels\/workbook\.xml\.rels|styles\.xml|sharedStrings\.xml|worksheets\/[\w.-]+\.xml)$/.test(f.name);
  } });
  function baca(n: string): Document {
    const u = berkas[n];
    if (!u) throw new Error('Bagian XLSX hilang: ' + n);
    const t = strFromU8(u);
    if (/<!DOCTYPE|<!ENTITY/i.test(t)) throw new Error('Deklarasi XML eksternal tidak didukung.');
    const d = new DOMParser().parseFromString(t,'application/xml');
    if (pertama(d, 'parsererror')) throw new Error('XML rusak di ' + n);
    return d;
  }
  const buku = baca('xl/workbook.xml');
  if (['1','true'].includes(atribut(pertama(buku, 'workbookPr'), 'date1904'))) throw new Error('Buku dengan kalender 1904 belum didukung.');
  const hubungan = semua(baca('xl/_rels/workbook.xml.rels'), 'Relationship');
  const strings = berkas['xl/sharedStrings.xml'] ? semua(baca('xl/sharedStrings.xml'), 'si').map(teks) : [];
  const gaya = berkas['xl/styles.xml'] ? bacaGaya(baca('xl/styles.xml')) : [];
  const lembar: LembarJSON[] = [];
  let hitung = 0;
  for (const sheet of semua(buku, 'sheet')) {
    const nama = atribut(sheet, 'name'), id = sheet.getAttributeNS(rel,'id') ?? atribut(sheet, 'r:id');
    if (!nama || nama.length > 31 || lembar.some((l) => l.nama.toLowerCase() === nama.toLowerCase()) || lembar.length >= 200)
      throw new Error('Periksa nama atau jumlah lembar XLSX.');
    const target = atribut(hubungan.find((r) => atribut(r,'Id') === id), 'Target');
    const d = baca(target.startsWith('/') ? target.slice(1) : 'xl/' + target);
    const sel: Record<string, SelJSON> = {};
    for (const x of semua(d, 'c')) {
      const a = atribut(x, 'r').toUpperCase();
      if (!uraiAlamat(a) || ++hitung > 500000) throw new Error('Alamat rusak atau XLSX melebihi 500.000 sel.');
      const tipe = atribut(x, 't'), v = pertama(x,'v')?.textContent ?? '', f = pertama(x,'f');
      const s: SelJSON = {}, g = gaya[+atribut(x,'s')];
      if (g && Object.keys(g).length) s.g = g;
      if (f) {
        if (!f.textContent) throw new Error('Rumus bersama tanpa teks di ' + nama + '!' + a + ' belum didukung.');
        s.f = '=' + f.textContent.replace(/_xlfn\.|_xlws\./g, '');
      } else if (tipe === 'inlineStr') s.v = teks(x);
      else if (tipe === 's') {
        if (strings[+v] === undefined) throw new Error('Indeks teks XLSX tidak valid.');
        s.v = strings[+v]!;
      } else if (tipe === 'b') s.v = v === '1' || v === 'true';
      else if (tipe === 'str' || tipe === 'd' || tipe === 'e') s.v = v;
      else if (v) {
        if (!Number.isFinite(+v)) throw new Error('Isi angka rusak di ' + nama + '!' + a);
        s.v = +v;
      }
      if (s.f && s.f.length > 8192 || typeof s.v === 'string' && s.v.length > 32767) throw new Error('Isi sel XLSX terlalu panjang.');
      if (Object.keys(s).length) sel[a] = s;
    }
    const gabung = semua(d,'mergeCell').map((x) => atribut(x,'ref')).filter((a) => uraiArea(a));
    const lebar: Record<number, number> = {};
    for (const x of semua(d,'col')) {
      const k1 = +atribut(x,'min'), k2 = +atribut(x,'max'), px = Math.round(+atribut(x,'width') * 7);
      if (k1 > 0 && k2 <= 16384 && px > 0) for (let k = k1; k <= k2; k++) lebar[k - 1] = Math.min(px,600);
    }
    lembar.push({ nama, sel, meta: { gabung, lebar, sembunyi: ['hidden','veryHidden'].includes(atribut(sheet,'state')) } });
  }
  const pertamaTerlihat = lembar.findIndex((l) => !l.meta?.sembunyi);
  if (pertamaTerlihat < 0) throw new Error('Tidak ada lembar yang terlihat.');
  const tab = +atribut(pertama(buku,'workbookView'),'activeTab');
  const aktif = lembar[tab] && !lembar[tab].meta?.sembunyi ? tab : pertamaTerlihat;
  const nama = Object.fromEntries(semua(buku,'definedName').filter((x) => !x.hasAttribute('localSheetId') &&
    !/^(_xlnm\.|__proto__$|constructor$|prototype$)/i.test(atribut(x, 'name'))).map((x) => [atribut(x, 'name').toLowerCase(), '=' + x.textContent]));
  return { versi: 1, aktif, lembar, nama };
}
