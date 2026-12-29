import { Component, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Dialog, Ikon, Memuat, Pesan, Tombol, TombolTaut } from './komponen/dasar';
import { defRute, halaman, RUTE, taut, tersedia, useHash, uraiRute, type NamaRute } from './rute';
import { simpanan, usePengaturan } from './simpan';

const SEMUA = (Object.keys(RUTE) as NamaRute[]).filter((n) => n !== 'kelas' && tersedia(n));
const urut = (k: 'nav' | 'bawah'): NamaRute[] => SEMUA.filter((n) => defRute(n)[k]).sort((a, b) => defRute(a)[k]! - defRute(b)[k]!);
const NAV = urut('nav'), BAWAH = urut('bawah'), LAIN_ATAS = SEMUA.filter((n) => !NAV.includes(n)), LAIN_BAWAH = SEMUA.filter((n) => !BAWAH.includes(n));

/** Galat tak terduga tidak menghapus pekerjaan; tawarkan jalan kembali. */
class Penjaga extends Component<{ children: ReactNode; kunci: string }, { galat: Error | null }> {
  override state = { galat: null as Error | null };
  static getDerivedStateFromError(galat: Error): { galat: Error } { return { galat }; }
  override componentDidUpdate(p: { kunci: string }): void { if (p.kunci !== this.props.kunci && this.state.galat) this.setState({ galat: null }); }
  override render(): ReactNode { return this.state.galat ? <div className="halaman"><Pesan jenis="bahaya" umumkan><strong>Halaman ini berhenti di tengah jalan.</strong><p>Pekerjaanmu yang sudah tersimpan tetap aman. Muat ulang untuk melanjutkan.</p><div className="deret"><Tombol rupa="utama" onClick={() => location.reload()}>Muat ulang</Tombol><TombolTaut ke="/">Ke beranda</TombolTaut></div><p className="kecil redup">{this.state.galat.message}</p></Pesan></div> : this.props.children; }
}
function useTampilan(): void {
  const p = usePengaturan();
  useLayoutEffect(() => {
    const e = document.documentElement, m = matchMedia('(prefers-color-scheme: dark)'); const pasang = (): void => { e.toggleAttribute('data-gelap', p.tema === 'gelap' || (p.tema === 'sistem' && m.matches)); };
    if (p.tema === 'sistem') delete e.dataset.tema; else e.dataset.tema = p.tema; if (p.gerakRingan) e.dataset.gerak = 'ringan'; else delete e.dataset.gerak; e.style.setProperty('--skala-teks', String(p.ukuranTeks / 100)); pasang();
    m.addEventListener('change', pasang); return () => m.removeEventListener('change', pasang);
  }, [p.tema, p.gerakRingan, p.ukuranTeks]);
  // Tinggi yang benar-benar terlihat; iOS tidak mengecilkan halaman saat keyboard virtual muncul.
  useEffect(() => {
    const v = window.visualViewport; if (!v) return; const e = document.documentElement; const pasang = (): void => { if (v.scale > 1.05) return; e.style.setProperty('--tinggi-tampak', `${Math.round(v.height)}px`); e.style.setProperty('--geser-tampak', `${Math.round(v.offsetTop)}px`); };
    pasang(); v.addEventListener('resize', pasang); v.addEventListener('scroll', pasang); return () => { v.removeEventListener('resize', pasang); v.removeEventListener('scroll', pasang); };
  }, []);
}
function DaftarHalaman({ isi, onTutup }: { isi: NamaRute[]; onTutup: () => void }) { return <nav aria-label="Halaman lain"><ul className="menu-halaman">{isi.map((n) => <li key={n}><a href={taut(n)} onClick={onTutup}><Ikon nama={defRute(n).ikon} />{defRute(n).judul}</a></li>)}</ul></nav>; }

export function Aplikasi() {
  const [siap, setSiap] = useState(false);
  useEffect(() => { let hidup = true; void simpanan.buka().catch(() => undefined).then(() => { if (hidup) setSiap(true); }); return () => { hidup = false; }; }, []);
  return siap ? <Kerangka /> : <Memuat />;
}
function Kerangka() {
  const hash = useHash(), r = uraiRute(hash), [menu, setMenu] = useState<NamaRute[] | null>(null), utama = useRef<HTMLElement>(null), pertama = useRef(true); useTampilan();
  const H = r.nama ? halaman(r.nama) : null, penuh = r.nama === 'kelas' || (r.nama === 'latihan' || r.nama === 'ulasan') && r.param[0] === 'kerja', judul = r.nama ? defRute(r.nama).judul : 'Tidak ditemukan', kunci = penuh ? `${r.nama}/${r.param[0]}` : `${r.nama}/${r.param.join('/')}`;
  useEffect(() => { if (!penuh) document.title = `${judul} · Excel 30 Hari`; if (pertama.current) { pertama.current = false; return; } if (!penuh) { utama.current?.focus({ preventScroll: true }); scrollTo(0, 0); } }, [kunci, judul, penuh]);
  const T = ({ n }: { n: NamaRute }) => <a href={taut(n)} {...(r.nama === n ? { 'aria-current': 'page' as const } : {})}>{defRute(n).label ?? defRute(n).judul}</a>;
  return (
    <>
      {!penuh && <><a className="lewati" href="#isi" onClick={(e) => { e.preventDefault(); utama.current?.focus(); }}>Lewati ke isi</a>
        <header className="atas"><a className="merek" href="#/"><Ikon nama="lembar" />Excel 30 Hari</a><nav className="nav-atas" aria-label="Utama">{NAV.map((n) => <T key={n} n={n} />)}{LAIN_ATAS.length > 0 && <button type="button" onClick={() => setMenu(LAIN_ATAS)}>Lainnya</button>}</nav></header></>}
      <main ref={utama} id="isi" tabIndex={-1} className="utama-isi"><Penjaga kunci={hash}>{H ? <Suspense fallback={<Memuat />}><H key={kunci} /></Suspense> : <div className="halaman"><h1>Halaman ini tidak ada</h1><p>Mungkin tautannya sudah berubah.</p><div><TombolTaut ke="/" rupa="utama">Ke beranda</TombolTaut></div></div>}</Penjaga></main>
      {!penuh && <nav className="nav-bawah" aria-label="Utama">{BAWAH.map((n) => <a key={n} href={taut(n)} {...(r.nama === n ? { 'aria-current': 'page' as const } : {})}><Ikon nama={defRute(n).ikon} />{defRute(n).label ?? defRute(n).judul}</a>)}{LAIN_BAWAH.length > 0 && <button type="button" onClick={() => setMenu(LAIN_BAWAH)}><Ikon nama="lainnya" />Lainnya</button>}</nav>}
      <Dialog buka={!!menu} judul="Halaman lain" onTutup={() => setMenu(null)}>{menu && <DaftarHalaman isi={menu} onTutup={() => setMenu(null)} />}</Dialog>
    </>
  );
}
