import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { alamat, didalam, hurufKolom, MAKS_BARIS, MAKS_KOLOM, uraiArea, wajibArea, type Area, type Titik } from '@/inti/alamat';
import { Galat } from '@/inti/nilai';
import { pilihanDaftar } from '@/inti/validasi';
import { LEBAR_BAWAAN } from '@/penilai/cek';
import { sorotanSel, type SorotanSel } from './bersyarat';
import type { KendaliGrid } from './kendali';
import { useKendali, useSentuh } from './kait';
import { MasukanRumus } from './MasukanRumus';
import { MenuPilihan, MenuSaring, MenuKonteks } from './MenuGrid';
import { warnai } from './rumus';
import { muatAngka, sajikan, teksDiAtas, ukurTeks } from './sajian';
import { Sumbu } from './ukuran';

export interface Sorot { area: string; lembar?: string; jenis: 'bukti' | 'demo' }
interface PropsSel {
  id: string; b: number; k: number; x: number; w: number; h: number; teks: string; label: string; kelas: string; gaya: string; luap: number; /** `kelas sisi;…`, sisi = a/w/i/n (atas, baWah, kIri, kaNan) */ bingkai: string;
  aktif: boolean; terpilih: boolean; ks: number; bs: number; tombol: '' | 'saring' | 'saring-aktif' | 'daftar'; gagang: string; sunting: KendaliGrid | null; versiSunting: number; batang: number;
}
const FON = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif';
const Sel = memo(function Sel(p: PropsSel) {
  const g = p.gaya ? (JSON.parse(p.gaya) as React.CSSProperties) : undefined;
  return (
    <div id={p.id} role="gridcell" aria-colindex={p.k + 2} aria-label={p.label} aria-selected={p.terpilih} tabIndex={p.aktif ? 0 : -1} className={`sel ${p.kelas}`} style={{ left: p.x, width: p.w, height: p.h, ...g }} {...(p.ks > 1 ? { 'aria-colspan': p.ks } : {})} {...(p.bs > 1 ? { 'aria-rowspan': p.bs } : {})}>
      {p.batang >= 0 && <i className="batang" style={{ width: `${p.batang * 100}%` }} />}
      {p.sunting ? <MasukanRumus c={p.sunting} tempat="sel" label={`Isi sel ${alamat(p.b, p.k)}`} /> : p.teks !== '' && <span className="teks" aria-hidden="true" style={p.luap ? { width: p.luap } : undefined}>{p.teks}</span>}
      {p.bingkai && p.bingkai.split(';').map((s) => <i key={s} className={`bingkai ${s}`} />)}
      {p.tombol && <button type="button" tabIndex={-1} className={`tombol-sel ${p.tombol}`} data-tombol={p.tombol === 'daftar' ? 'daftar' : 'saring'} aria-label={p.tombol === 'daftar' ? 'Buka daftar pilihan' : `Saring kolom ${hurufKolom(p.k)}`}><svg viewBox="0 0 10 10" aria-hidden="true"><path d={p.tombol === 'saring-aktif' ? 'M1 1h8L6 5v4L4 8V5z' : 'M2 3.500l3 3.500 3-3.500z'} fill="currentColor" /></svg></button>}
      {p.gagang && p.gagang.split(' ').map((x) => <i key={x} className={`gagang ${x}`} data-gagang={x} />)}
    </div>
  );
});
const sisi = (r: Area, b1: number, k1: number, b2: number, k2: number): string => (b1 <= r.b1 ? ' a' : '') + (b2 >= r.b2 ? ' w' : '') + (k1 <= r.k1 ? ' i' : '') + (k2 >= r.k2 ? ' n' : '');
type Tarikan = { jenis: 'pilih' | 'tunjuk' | 'isi' | 'kolom' | 'baris'; jangkar: Titik; isi?: Area } | { jenis: 'ukur'; sumbu: 'k' | 'b'; i: number; awal: number; px0: number };

export function Grid({ kendali, sorot = [], label = 'Lembar kerja' }: { kendali: KendaliGrid; sorot?: Sorot[]; label?: string }) {
  const c = useKendali(kendali), l = c.l, m = l.meta, r = c.sesi.regional, sentuh = useSentuh();
  const kotak = useRef<HTMLDivElement>(null), tarik = useRef<Tarikan | null>(null), harusFokus = useRef(false), petunjuk = useRef('mouse');
  const [gulir, setGulir] = useState({ x: 0, y: 0, w: 900, h: 600 }), [ukur, setUkur] = useState<{ sumbu: 'k' | 'b'; i: number; px: number } | null>(null), [isiKe, setIsiKe] = useState<Area | null>(null);
  const [menu, setMenu] = useState<{ jenis: 'saring' | 'daftar' | 'konteks'; k: number; di: { x: number; y: number; atas?: number } } | null>(null);
  const f = useMemo(() => (typeof document === 'undefined' ? 1 : parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1), []);
  const HK = (sentuh ? 32 : 24) * f, HB = (sentuh ? 38 : 44) * f, dasarB = (sentuh ? 36 : 25) * f, dasarK = LEBAR_BAWAAN * f, px = 14 * f, fon = `${px}px ${FON}`;
  const { b: ab, k: ak } = c.aktif, area = c.area, s = c.sunting;
  const nB = Math.min(MAKS_BARIS, Math.max(100, l.maksB + 51, ab + 31, Math.ceil((gulir.y + gulir.h) / dasarB) + 30)), nK = Math.min(MAKS_KOLOM, Math.max(26, l.maksK + 6, ak + 4, Math.ceil((gulir.x + gulir.w) / dasarK) + 4));
  const sb = useMemo(() => new Sumbu(nB, dasarB, { ...m.tinggi, ...(ukur?.sumbu === 'b' ? { [ukur.i]: ukur.px } : {}) }, m.barisSembunyi), [nB, dasarB, m.tinggi, m.barisSembunyi, ukur]);
  const sk = useMemo(() => new Sumbu(nK, dasarK, Object.fromEntries([...Object.entries(m.lebar).map(([i, w]) => [i, w * f]), ...(ukur?.sumbu === 'k' ? [[ukur.i, ukur.px]] : [])])), [nK, dasarK, m.lebar, ukur, f]);
  const bk = m.beku.k, bb = m.beku.b, lebarBeku = sk.di(bk), tinggiBeku = sb.di(bb);

  // jendela gulir
  useLayoutEffect(() => {
    const e = kotak.current!; let id = 0; const baca = (): void => { id = 0; setGulir((g) => { const n = { x: e.scrollLeft, y: e.scrollTop, w: e.clientWidth || 900, h: e.clientHeight || 600 }; return n.x === g.x && n.y === g.y && n.w === g.w && n.h === g.h ? g : n; }); };
    const minta = (): void => { if (!id) id = requestAnimationFrame(baca); }; baca(); e.addEventListener('scroll', minta, { passive: true }); const o = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(minta); o?.observe(e);
    return () => { cancelAnimationFrame(id); e.removeEventListener('scroll', minta); o?.disconnect(); };
  }, []);
  const lihat = useCallback((b: number, k: number): void => {
    const e = kotak.current; if (!e || !e.clientHeight) return; const x = sk.di(k), y = sb.di(b), w = Math.min(sk.ukuran(k), e.clientWidth - HB - lebarBeku), h = sb.ukuran(b), kw = e.clientWidth - HB, kh = e.clientHeight - HK; let { scrollLeft: X, scrollTop: Y } = e;
    if (k >= bk) { if (x + w > X + kw) X = x + w - kw + 2; if (x < X + lebarBeku) X = x - lebarBeku; } if (b >= bb) { if (y + h > Y + kh) Y = y + h - kh + 2; if (y < Y + tinggiBeku) Y = y - tinggiBeku; }
    if (X !== e.scrollLeft) e.scrollLeft = X; if (Y !== e.scrollTop) e.scrollTop = Y;
  }, [sb, sk, bk, bb, HB, HK, lebarBeku, tinggiBeku]);
  const fokusTitik = s ? (s.tunjuk && s.tunjuk.lembar === l.nama ? s.tunjuk.ujung : l.nama === s.lembar ? { b: s.b, k: s.k } : null) : area.b2 < MAKS_BARIS - 1 && area.k2 < MAKS_KOLOM - 1 ? c.ujung : c.aktif, lihatRef = useRef(lihat);
  useEffect(() => { lihatRef.current = lihat; });
  useLayoutEffect(() => { if (fokusTitik) { lihatRef.current = lihat; lihat(fokusTitik.b, fokusTitik.k); } }, [fokusTitik?.b, fokusTitik?.k, l.nama, gulir.h, gulir.w]); // eslint-disable-line react-hooks/exhaustive-deps
  const idSel = `sel-${ab}-${ak}`, fokusAwal = useRef(c.mintaFokus);
  useLayoutEffect(() => { const e = kotak.current!; if (s) return; const minta = fokusAwal.current !== c.mintaFokus; fokusAwal.current = c.mintaFokus; if (minta || harusFokus.current || (e.contains(document.activeElement) && document.activeElement?.id !== idSel)) e.querySelector<HTMLElement>(`[id="${idSel}"]`)?.focus({ preventScroll: true }); harusFokus.current = false; });

  const titikDi = (cx: number, cy: number): Titik => { const e = kotak.current!, q = e.getBoundingClientRect(), x = cx - q.left - HB, y = cy - q.top - HK; return { b: sb.cari(Math.max(0, y < tinggiBeku ? y : y + e.scrollTop)), k: sk.cari(Math.max(0, x < lebarBeku ? x : x + e.scrollLeft)) }; };
  const terapkan = (x: number, y: number): void => {
    const t = tarik.current; if (!t) return; if (t.jenis === 'ukur') { setUkur({ sumbu: t.sumbu, i: t.i, px: Math.max(t.sumbu === 'k' ? 24 : 16, t.px0 + (t.sumbu === 'k' ? x : y) - t.awal) }); return; }
    const p = titikDi(x, y);
    if (t.jenis === 'pilih') c.perluasKe(p.b, p.k); else if (t.jenis === 'tunjuk') c.tunjuk(t.jangkar, p); else if (t.jenis === 'kolom') c.pilihKolom(p.k, true); else if (t.jenis === 'baris') c.pilihBaris(p.b, true);
    else { const a = t.isi!, turun = Math.max(p.b - a.b2, a.b1 - p.b), kanan = Math.max(p.k - a.k2, a.k1 - p.k); setIsiKe(turun <= 0 && kanan <= 0 ? a : turun >= kanan ? { ...a, b1: Math.min(a.b1, p.b), b2: Math.max(a.b2, p.b) } : { ...a, k1: Math.min(a.k1, p.k), k2: Math.max(a.k2, p.k) }); }
  };
  const mulaiTarik = (t: Tarikan, e: React.PointerEvent): void => {
    tarik.current = t; const el = kotak.current!; el.setPointerCapture(e.pointerId); let x = e.clientX, y = e.clientY, id = 0;
    const jalan = (): void => { const q = el.getBoundingClientRect(), dx = x > q.right - 24 ? 14 : x < q.left + HB + 8 && el.scrollLeft ? -14 : 0, dy = y > q.bottom - 24 ? 12 : y < q.top + HK + 8 && el.scrollTop ? -12 : 0; if (t.jenis !== 'ukur' && (dx || dy)) { if (t.jenis !== 'baris') el.scrollLeft += dx; if (t.jenis !== 'kolom') el.scrollTop += dy; gerakRef.current(x, y); } id = requestAnimationFrame(jalan); };
    const gerak = (v: PointerEvent): void => { x = v.clientX; y = v.clientY; gerakRef.current(x, y); };
    const usai = (v: PointerEvent): void => { cancelAnimationFrame(id); el.removeEventListener('pointermove', gerak); el.removeEventListener('pointerup', usai); el.removeEventListener('pointercancel', usai); tarik.current = null; usaiRef.current(t, v.type === 'pointerup'); };
    id = requestAnimationFrame(jalan); el.addEventListener('pointermove', gerak); el.addEventListener('pointerup', usai); el.addEventListener('pointercancel', usai);
  };
  const usaiTarik = (t: Tarikan, jadi: boolean): void => {
    if (t.jenis === 'ukur') { if (jadi && ukur) { const n = Math.round(ukur.px / (t.sumbu === 'k' ? f : 1)); if (t.sumbu === 'k') { const p = area.b2 === MAKS_BARIS - 1 && t.i >= area.k1 && t.i <= area.k2; c.jalankan({ t: 'lebarKolom', kolom: p ? `${hurufKolom(area.k1)}:${hurufKolom(area.k2)}` : hurufKolom(t.i), px: n }); } else c.jalankan({ t: 'tinggiBaris', baris: t.i + 1, px: n }); } setUkur(null); }
    if (t.jenis === 'isi') { if (jadi && isiKe) { c.isiKe(isiKe); c.modeIsi = false; c.kabari(); } setIsiKe(null); }
  };
  const gerakRef = useRef(terapkan), usaiRef = useRef(usaiTarik); useLayoutEffect(() => { gerakRef.current = terapkan; usaiRef.current = usaiTarik; });

  const tekanPetunjuk = (e: React.PointerEvent): void => {
    petunjuk.current = e.pointerType; const t = e.target as HTMLElement; if (e.button !== 0 || t.closest('textarea')) return;
    const u = t.dataset.ukur; if (u) { const [sumbu, i] = u.split(':') as ['k' | 'b', string]; mulaiTarik({ jenis: 'ukur', sumbu, i: +i, awal: sumbu === 'k' ? e.clientX : e.clientY, px0: (sumbu === 'k' ? sk : sb).ukuran(+i) }, e); e.stopPropagation(); return; }
    const g = t.dataset.gagang;
    if (g) { const a = c.areaTerbatas(); if (g === 'isi') mulaiTarik({ jenis: 'isi', jangkar: c.aktif, isi: a }, e); else if (g.startsWith('t-')) mulaiTarik({ jenis: 'tunjuk', jangkar: s!.tunjuk!.jangkar }, e); else { const lawan = g === 'akhir' ? { b: a.b1, k: a.k1 } : { b: a.b2, k: a.k2 }; if (c.aktif.b !== lawan.b || c.aktif.k !== lawan.k) c.pilihArea(a, lawan); mulaiTarik({ jenis: 'pilih', jangkar: lawan }, e); } return; }
    if (e.pointerType === 'mouse' && !t.closest('[data-tombol]')) mulaiKlik(e);
  };
  /** Klik/ketuk pada sel, kepala kolom, atau kepala baris. */
  const mulaiKlik = (e: React.PointerEvent | React.MouseEvent): void => {
    const t = e.target as HTMLElement, mouse = 'pointerId' in e && (e as React.PointerEvent).pointerType === 'mouse', kepala = t.closest<HTMLElement>('[data-kepala]')?.dataset.kepala, p = titikDi(e.clientX, e.clientY), tr = (x: Tarikan): void => { if (mouse) mulaiTarik(x, e as React.PointerEvent); };
    if (s) {
      if (!kepala && c.bisaTunjuk) { const j = e.shiftKey && s.tunjuk ? s.tunjuk.jangkar : p; c.tunjuk(j, p); tr({ jenis: 'tunjuk', jangkar: j }); return; }
      if (kepala && kepala !== 'semua' && c.bisaTunjuk) { const i = +kepala.slice(2); if (kepala[0] === 'k') c.tunjuk({ b: 0, k: i }, { b: MAKS_BARIS - 1, k: i }); else c.tunjuk({ b: i, k: 0 }, { b: i, k: MAKS_KOLOM - 1 }); return; }
      if (!kepala && p.b === s.b && p.k === s.k && l.nama === s.lembar) return;
      if (!c.selesai()) return;
    }
    harusFokus.current = true;
    if (kepala === 'semua') { c.pilihSemua(); return; }
    if (kepala) { const i = +kepala.slice(2); if (kepala[0] === 'k') { c.pilihKolom(i, e.shiftKey); tr({ jenis: 'kolom', jangkar: p }); } else { c.pilihBaris(i, e.shiftKey); tr({ jenis: 'baris', jangkar: p }); } return; }
    if (!mouse && !s && !c.bacaSaja && area.b1 === area.b2 && area.k1 === area.k2 && p.b === ab && p.k === ak) { flushSync(() => { c.mulai({ tempat: 'bilah', ganti: true }); }); return; }
    if (e.shiftKey) c.perluasKe(p.b, p.k); else c.pilihTitik(p.b, p.k); tr({ jenis: 'pilih', jangkar: p }); c.kabari();
  };
  const klik = (e: React.MouseEvent): void => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-tombol]');
    if (b) { const p = titikDi(e.clientX, e.clientY), q = b.getBoundingClientRect(); if (!c.selesai()) return; setMenu({ jenis: b.dataset.tombol as 'saring' | 'daftar', k: b.dataset.tombol === 'daftar' ? ak : p.k, di: { x: q.right - 200, y: q.bottom + 4, atas: q.top - 4 } }); return; }
    if (petunjuk.current !== 'mouse' && !(e.target as HTMLElement).closest('textarea, [data-gagang], [data-ukur]')) mulaiKlik(e);
  };
  const klikGanda = (e: React.MouseEvent): void => {
    const t = e.target as HTMLElement; if (petunjuk.current !== 'mouse' || t.closest('textarea')) return;
    if (t.dataset.ukur?.startsWith('k:')) { c.pasLebar(+t.dataset.ukur.slice(2), (x) => ukurTeks(x, fon) / f); return; }
    if (t.dataset.gagang === 'isi') { c.isiSampaiTetangga(); return; }
    if (!t.closest('[data-kepala], [data-tombol]')) c.mulai({ tempat: 'sel' });
  };
  const tombol = (e: React.KeyboardEvent): void => {
    if ((e.target as HTMLElement).tagName === 'TEXTAREA' || s) return; const ctrl = e.ctrlKey || e.metaKey, h = e.key.toLowerCase(); let olah = true; harusFokus.current = true;
    const A: Record<string, [number, number]> = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }, p = A[e.key], hal = Math.max(1, Math.floor((gulir.h - HK - tinggiBeku) / dasarB) - 1), ubah = !c.bacaSaja;
    if (e.altKey && e.key === 'ArrowDown') { const el = kotak.current!.querySelector(`[id="${idSel}"]`); if (el && c.validasiAktif()?.jenis === 'daftar') { const q = el.getBoundingClientRect(); setMenu({ jenis: 'daftar', k: ak, di: { x: q.left, y: q.bottom, atas: q.top } }); } else if (el?.querySelector('[data-tombol="saring"]')) { const q = el.getBoundingClientRect(); setMenu({ jenis: 'saring', k: ak, di: { x: q.left, y: q.bottom, atas: q.top } }); } }
    else if (e.altKey && e.shiftKey && (h === 'arrowright' || h === 'arrowleft')) { if (ubah) c.jalankan({ t: 'lebarKolom', kolom: `${hurufKolom(area.k1)}:${hurufKolom(Math.min(area.k2, l.maksK + 25))}`, px: Math.round(sk.ukuran(ak) / f) + (h === 'arrowright' ? 10 : -10) }); }
    else if (p && !e.altKey) c.gerak(p[0], p[1], { perluas: e.shiftKey, lompat: ctrl });
    else if (e.key === 'PageDown' || e.key === 'PageUp') { const b = Math.max(0, (e.shiftKey ? c.ujung.b : ab) + (e.key === 'PageDown' ? hal : -hal)); if (e.shiftKey) c.perluasKe(b, c.ujung.k); else c.pilihTitik(b, ak); }
    else if (e.key === 'Home') { const b = ctrl ? 0 : e.shiftKey ? c.ujung.b : ab; if (e.shiftKey) c.perluasKe(b, 0); else c.pilihTitik(b, 0); }
    else if (e.key === 'End' && ctrl) { const u = l.terpakai(); if (e.shiftKey) c.perluasKe(u.b2, u.k2); else c.pilihTitik(u.b2, u.k2); }
    else if (e.key === ' ' && (ctrl || e.shiftKey)) { if (ctrl) c.pilihKolom(ak); else c.pilihBaris(ab); }
    else if (ctrl && h === 'a') c.pilihSemua();
    else if (e.key === 'Tab') { const n = c.langkah(c.aktif, 0, e.shiftKey ? -1 : 1); if (n.k === ak || (!e.shiftKey && ak > l.maksK + 25)) olah = false; else c.pindahTab(e.shiftKey ? 'kiri' : 'kanan'); }
    else if (e.key === 'Enter') c.pindahTab(e.shiftKey ? 'atas' : 'bawah');
    else if (e.key === 'Escape') { if (c.salinan) { c.salinan = null; c.kabari(); } else if (c.pesan) c.tutupPesan(); else olah = false; }
    else if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') { const q = document.getElementById(idSel)?.getBoundingClientRect(); if (q && ubah) setMenu({ jenis: 'konteks', k: ak, di: { x: q.left, y: q.bottom, atas: q.top } }); }
    else if (!ubah) olah = false;
    else if (e.key === 'F2') c.mulai({ tempat: 'sel' });
    else if (e.key === 'Delete' || e.key === 'Backspace') c.hapusIsi();
    else if (ctrl && !e.altKey && h === 'z') c.jalankan({ t: e.shiftKey ? 'ulangi' : 'urungkan' });
    else if (ctrl && h === 'y') c.jalankan({ t: 'ulangi' });
    else if (ctrl && (h === 'b' || h === 'i' || h === 'u')) c.alihkan(h === 'b' ? 'tebal' : h === 'i' ? 'miring' : 'garisBawah');
    else if (ctrl && (h === ';' || e.code === 'Semicolon')) c.tanggalHariIni();
    else if (ctrl && (h === 'd' || h === 'r')) c.isiArah(h === 'd' ? 'bawah' : 'kanan');
    else if (e.key.length === 1 && !ctrl && !e.altKey && !e.nativeEvent.isComposing) { harusFokus.current = false; flushSync(() => { c.mulai({ teks: '', mode: 'masuk', tempat: 'sel' }); }); return; }
    else { olah = false; harusFokus.current = false; }
    if (olah) { e.preventDefault(); e.stopPropagation(); }
  };
  const klip = (jenis: 'salin' | 'potong' | 'tempel') => (e: React.ClipboardEvent): void => { if (s) return; if (jenis !== 'salin' && c.bacaSaja) return; e.preventDefault(); harusFokus.current = true; if (jenis === 'tempel') c.tempel(e.clipboardData.getData('text/plain')); else e.clipboardData.setData('text/plain', c.salin(jenis === 'potong')); };

  // lapisan bingkai
  const lapis: { a: Area; kelas: string }[] = []; const disini = (n: string | null | undefined, bawaan: string): boolean => (n ?? bawaan).toLowerCase() === l.nama.toLowerCase();
  for (const x of sorot) { const a = uraiArea(x.area); if (a && disini(x.lembar, l.nama)) lapis.push({ a, kelas: `s-${x.jenis}` }); }
  if (s) for (const x of warnai(s.teks, r).rujukan) { if (disini(x.lembar, s.lembar)) lapis.push({ a: x.area, kelas: `ref r${x.warna}` }); }
  if (c.salinan && c.salinan.lembar === l.nama) lapis.push({ a: wajibArea(c.salinan.area), kelas: 's-salin' });
  if (isiKe) lapis.push({ a: isiKe, kelas: 's-isi' });
  const pilihanTampak = !s || l.nama === s.lembar; if (pilihanTampak) lapis.push({ a: s ? { b1: s.b, b2: s.b, k1: s.k, k2: s.k } : area, kelas: 's-pilih' });
  const tj = s?.tunjuk && s.tunjuk.lembar === l.nama ? { b: Math.max(s.tunjuk.jangkar.b, s.tunjuk.ujung.b), k: Math.max(s.tunjuk.jangkar.k, s.tunjuk.ujung.k) } : null;

  const gabung = m.gabung.map(wajibArea), tabel = m.tabel.map((t) => ({ ...t, r: wajibArea(t.area) })), fa = m.filter ? wajibArea(m.filter.area) : null, validasi = !s && !c.bacaSaja ? c.validasiAktif() : undefined, sorotCF = m.cf.length ? sorotanSel(c.sesi, l) : null;
  const b0 = Math.max(bb, sb.cari(gulir.y + tinggiBeku) - 4), b9 = Math.min(nB - 1, sb.cari(gulir.y + gulir.h - HK) + 4), k0 = Math.max(bk, sk.cari(gulir.x + lebarBeku) - 1), k9 = Math.min(nK - 1, sk.cari(gulir.x + gulir.w - HB) + 1);
  const deret = (a: number, z: number): number[] => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i);
  const tampak = gabung.filter((g) => g.b1 <= b9 && g.b2 >= Math.min(b0, bb) && g.k1 <= k9);
  const barisUtama = [...new Set([...deret(b0, b9), ...(ab >= bb && ab < nB ? [ab] : []), ...tampak.map((g) => g.b1).filter((b) => b >= bb)])].sort((x, y) => x - y).filter((b) => sb.ukuran(b) > 0);
  const kolomUtama = [...new Set([...deret(k0, k9), ...(ak >= bk && ak < nK ? [ak] : []), ...tampak.map((g) => g.k1).filter((k) => k >= bk)])].sort((x, y) => x - y);

  const buatSel = (b: number, k: number, geser: number) => {
    const g = gabung.find((x) => didalam(x, b, k)); if (g && (g.b1 !== b || g.k1 !== k)) return null;
    const b2 = g?.b2 ?? b, k2 = g?.k2 ?? k, w = sk.di(k2 + 1) - sk.di(k), h = sb.di(b2 + 1) - sb.di(b), x = sajikan(l, b, k, r), aktif = !s && b === ab && k === ak, sun = !!s && s.tempat === 'sel' && s.lembar === l.nama && s.b === b && s.k === k;
    const G = x.g, bungkus = G?.bungkus, tb = tabel.find((t) => didalam(t.r, b, k)), kepalaTabel = tb && b === tb.r.b1, tersaring = !!m.filter?.syarat[hurufKolom(k)], tomb = validasi?.jenis === 'daftar' && aktif ? 'daftar' : (fa && b === fa.b1 && k >= fa.k1 && k <= fa.k2) || kepalaTabel ? (tersaring ? 'saring-aktif' : 'saring') : '';
    const cf: SorotanSel | undefined = sorotCF?.(b, k), warna = cf?.warna ?? G?.warna, latar = cf?.latar ?? G?.latar, tebal = cf?.tebal || G?.tebal;
    let teks = s && s.lembar === l.nama && s.b === b && s.k === k ? s.teks : x.teks, luap = 0; const fs = `${tebal ? '650 ' : ''}${G?.ukuran ? (G.ukuran * 4 * f) / 3 : px}px ${FON}`, ruang = w - 11 - (tomb ? 20 : 0);
    if (typeof x.v === 'number') teks = muatAngka(x.v, teks, G?.fmt, ruang, fs, r);
    else if (typeof x.v === 'string' && !bungkus && !g && x.rata === 'kiri' && !tomb) { const u = ukurTeks(teks, fs); if (u > ruang) { let j = k + 1; while (j < nK && j !== bk && sk.di(j) - sk.di(k) - 8 < u && l.nilai(b, j) === null && !gabung.some((q) => didalam(q, b, j))) j++; if (j > k + 1) luap = Math.min(u + 2, sk.di(j) - sk.di(k) - 7); } }
    const gaya: Record<string, string | number> = {};
    if (latar) { gaya.background = latar; gaya.color = warna ?? teksDiAtas(latar) ?? ''; } else if (warna) gaya['--warna-isi'] = warna;
    if (tebal) gaya.fontWeight = 650; if (G?.miring) gaya.fontStyle = 'italic'; if (G?.garisBawah) gaya.textDecoration = 'underline'; if (G?.ukuran) gaya.fontSize = (G.ukuran * 4 * f) / 3;
    if (G?.batas) { const o = G.batas; gaya.boxShadow = [o.atas && 'inset 0 1.500px var(--teks)', o.bawah && 'inset 0 -1.500px var(--teks)', o.kiri && 'inset 1.500px 0 var(--teks)', o.kanan && 'inset -1.500px 0 var(--teks)'].filter(Boolean).join(',') || 'none'; }
    let bingkai = '', terpilih = false; for (const q of lapis) if (b2 >= q.a.b1 && b <= q.a.b2 && k2 >= q.a.k1 && k <= q.a.k2) { bingkai += `${bingkai ? ';' : ''}${q.kelas}${sisi(q.a, b, k, b2, k2)}${q.kelas === 's-pilih' && (aktif || s) ? ' utama' : ''}`; if (q.kelas === 's-pilih') terpilih = true; }
    let gagang = ''; if (!s && !isiKe && area.b2 < MAKS_BARIS - 1 && area.k2 < MAKS_KOLOM - 1) { if (b2 === area.b2 && k2 === area.k2) gagang = sentuh ? (c.modeIsi ? 'isi' : 'akhir') : c.bacaSaja ? '' : 'isi'; if (sentuh && !c.modeIsi && b === area.b1 && k === area.k1 && !(area.b1 === area.b2 && area.k1 === area.k2)) gagang += `${gagang ? ' ' : ''}awal`; } if (sentuh && tj && tj.b === b2 && tj.k === k2) gagang = 't-akhir';
    const bukti = sorot.some((q) => q.jenis === 'bukti' && disini(q.lembar, l.nama) && (() => { const a = uraiArea(q.area); return a && didalam(a, b, k); })());
    const kelas = `${x.rata}${G?.rataV ? ` v-${G.rataV}` : ''}${bungkus ? ' bungkus' : ''}${warna && !latar ? ' berwarna' : ''}${x.v instanceof Galat ? ' galat' : ''}${luap ? ' luap' : ''}${g ? ' gabung' : ''}${aktif ? ' aktif' : ''}${sun ? ' sunting' : ''}${kepalaTabel ? ' kepala-tabel' : tb && (b - tb.r.b1) % 2 === 0 ? ' selang' : ''}${gagang ? ' bergagang' : ''}`;
    return <Sel key={k} id={`sel-${b}-${k}`} b={b} k={k} x={sk.di(k) + geser} w={w} h={h} teks={teks} label={x.label + (g ? ', sel gabungan' : '') + (bukti ? ', disorot sebagai bukti' : '')} kelas={kelas} gaya={Object.keys(gaya).length ? JSON.stringify(gaya) : ''} luap={luap} bingkai={bingkai} aktif={b === ab && k === ak} terpilih={terpilih} ks={k2 - k + 1} bs={b2 - b + 1} tombol={tomb} gagang={gagang} sunting={sun ? c : null} versiSunting={sun ? c.versi : 0} batang={cf?.batang ?? -1} />;
  };
  const kolomPilih = (k: number): string => (pilihanTampak && !s && k >= area.k1 && k <= area.k2 ? (area.b2 === MAKS_BARIS - 1 ? ' penuh' : ' kena') : '');
  const kepalaK = (k: number, geser: number) => <div key={k} role="columnheader" aria-colindex={k + 2} className={`kepala${kolomPilih(k)}`} data-kepala={`k:${k}`} style={{ left: sk.di(k) + geser, width: sk.ukuran(k), height: HK }}>{hurufKolom(k)}{!c.bacaSaja && <i className="ukur-k" data-ukur={`k:${k}`} />}</div>;
  const buatBaris = (b: number, atas: number) => {
    const p = pilihanTampak && !s && b >= area.b1 && b <= area.b2 ? (area.k2 === MAKS_KOLOM - 1 ? ' penuh' : ' kena') : '';
    return (
      <div key={b} role="row" aria-rowindex={b + 2} className="baris" style={{ top: atas, height: sb.ukuran(b), width: HB + sk.total }}>
        <div role="presentation" className="kiri-beku" style={{ width: HB + lebarBeku }}>
          <div role="rowheader" aria-colindex={1} className={`kepala kepala-baris${p}`} data-kepala={`b:${b}`} style={{ width: HB, height: '100%' }}>{b + 1}{!c.bacaSaja && <i className="ukur-b" data-ukur={`b:${b}`} />}</div>
          {deret(0, bk - 1).map((k) => buatSel(b, k, HB))}
        </div>
        {kolomUtama.map((k) => buatSel(b, k, HB))}
      </div>
    );
  };
  return (
    <>
      <div ref={kotak} role="grid" aria-label={`${label}, lembar ${l.nama}`} aria-rowcount={nB + 1} aria-colcount={nK + 1} aria-multiselectable="true" aria-readonly={c.bacaSaja} className={`grid${sentuh ? ' sentuh' : ''}${s && c.bisaTunjuk ? ' menunjuk' : ''}`} style={{ '--px': `${px}px` } as React.CSSProperties}
        onPointerDown={tekanPetunjuk} onMouseDown={(e) => { if (!(e.target as HTMLElement).closest('textarea')) e.preventDefault(); }} onClick={klik} onDoubleClick={klikGanda} onKeyDown={tombol} onCopy={klip('salin')} onCut={klip('potong')} onPaste={klip('tempel')}
        onContextMenu={(e) => { if (petunjuk.current !== 'mouse' || c.bacaSaja || s) return; e.preventDefault(); const p = titikDi(e.clientX, e.clientY); if (!(e.target as HTMLElement).closest('[data-kepala]') && !didalam(area, p.b, p.k)) c.pilihTitik(p.b, p.k); setMenu({ jenis: 'konteks', k: p.k, di: { x: e.clientX, y: e.clientY } }); }}>
        <div role="presentation" className="isi-grid" style={{ width: HB + sk.total, height: HK + sb.total }}>
          <div role="row" aria-rowindex={1} className="baris-kepala" style={{ height: HK, width: HB + sk.total }}>
            <div role="presentation" className="kiri-beku" style={{ width: HB + lebarBeku, height: HK }}><div role="columnheader" aria-colindex={1} aria-label="Pilih semua" className="kepala sudut" data-kepala="semua" style={{ width: HB, height: HK }} />{deret(0, bk - 1).map((k) => kepalaK(k, HB))}</div>
            {kolomUtama.map((k) => kepalaK(k, HB))}
          </div>
          {bb > 0 && <div role="rowgroup" className="atas-beku" style={{ top: HK, height: tinggiBeku, width: HB + sk.total }}>{deret(0, bb - 1).filter((b) => sb.ukuran(b) > 0).map((b) => buatBaris(b, sb.di(b)))}</div>}
          <div role="rowgroup">{barisUtama.map((b) => buatBaris(b, HK + sb.di(b)))}</div>
        </div>
      </div>
      {menu?.jenis === 'saring' && <MenuSaring c={c} k={menu.k} di={menu.di} onTutup={() => { setMenu(null); harusFokus.current = true; }} />}
      {menu?.jenis === 'daftar' && validasi && <MenuPilihan c={c} pilihan={pilihanDaftar(c.sesi.mesin, l, validasi)} di={menu.di} onTutup={() => { setMenu(null); harusFokus.current = true; }} />}
      {menu?.jenis === 'konteks' && <MenuKonteks c={c} di={menu.di} onTutup={() => { setMenu(null); harusFokus.current = true; }} />}
    </>
  );
}
