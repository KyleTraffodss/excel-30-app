import { useState } from 'react';
import { flushSync } from 'react-dom';
import { didalam, wajibArea } from '@/inti/alamat';
import { tampil } from '@/inti/format';
import { barisDari, kolomDari } from '@/inti/mesin';
import { Galat } from '@/inti/nilai';
import { Ikon, Tombol } from '../komponen/dasar';
import { dekat, Menu } from '../komponen/Menu';
import type { KendaliGrid } from './kendali';
import { MasukanRumus } from './MasukanRumus';
import { MenuLainnya } from './MenuGrid';
import { FORMAT_ANGKA, PERINTAH, salinTombol, tempelTombol, type IdAlat, type Perintah } from './perintah';
import { fungsiAktif } from './rumus';
import { terangkanGalat } from './sajian';
import { argAktif, SINTAKS } from './sintaks';

type P = { c: KendaliGrid };
const tahan = { onMouseDown: (e: React.MouseEvent): void => e.preventDefault() }; // fokus tetap di kolom ketik
export function BilahRumus({ c }: P) {
  const s = c.sunting, r = c.sesi.regional, a = s ? fungsiAktif(s.teks, s.awal, r) : null, x = a && SINTAKS[a.nama], ke = a && x ? argAktif(x, a.arg) : -1;
  return (
    <div className="bilah-rumus">
      <output className="alamat" aria-label="Sel aktif">{s ? s.lembar === c.l.nama ? c.sesi.mesin.cariLembar(s.lembar) && namaTitik(s.b, s.k) : `${s.lembar}!${namaTitik(s.b, s.k)}` : c.sesi.pilihan.area}</output>
      {s ? <><Tombol hanyaIkon rupa="polos" ikon="silang" aria-label="Batalkan ketikan" className="batal" {...tahan} onClick={() => c.batal()} /><Tombol hanyaIkon rupa="utama" ikon="centang" aria-label="Simpan ketikan" {...tahan} onClick={() => c.selesai()} /></> : <span className="fx" aria-hidden="true">fx</span>}
      <MasukanRumus c={c} tempat="bilah" label="Bilah rumus" bacaSaja={c.bacaSaja} />
      {s && (c.saran || s.galat || x) && (
        <div className="bawah-rumus">
          {s.galat && <p id="galat-isian" role="alert" className="galat-isian"><Ikon nama="peringatan" />{s.galat}</p>}
          {c.saran ? <ul id="saran-fungsi" role="listbox" aria-label="Saran fungsi" className="saran">{c.saran.daftar.map((d, i) => <li key={d.teks} id={`saran-${i}`} role="option" aria-selected={i === c.saran!.pilih} {...tahan} onClick={() => c.pakaiSaran(i)}><b>{d.teks}</b><span>{d.guna}</span></li>)}</ul>
            : x && !s.galat && <p className="petunjuk-arg"><b>{a!.nama}</b>({x.arg.map((n, i) => <span key={i}>{i > 0 && `${r.pemisah} `}<span className={i === ke ? 'arg-aktif' : ''}>{n.replace(/_/g, ' ')}</span></span>)})</p>}
        </div>
      )}
    </div>
  );
}
const namaTitik = (b: number, k: number): string => { let s = ''; for (let n = k + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s + (b + 1); };

export function Pita({ c, alat }: P & { alat: IdAlat[] }) {
  const [menu, setMenu] = useState<{ x: number; y: number; atas: number } | null>(null), [angka, setAngka] = useState<typeof menu>(null), g = c.gayaAktif, ada = (a: IdAlat): boolean => alat.includes(a);
  const jalan = (f: () => void) => (): void => { if (!c.selesai()) return; f(); c.mintaFokus++; c.kabari(); };
  const T = ({ p, tekan }: { p: Perintah; tekan?: boolean | undefined }) => <button type="button" className="alat" aria-label={p.label} title={p.pintas ? `${p.label} (${p.pintas})` : p.label} {...(tekan === undefined ? {} : { 'aria-pressed': tekan })} onClick={p.tanpaFokus ? () => { if (c.selesai()) p.jalan(c); } : jalan(() => p.jalan(c))}><Ikon nama={p.ikon} /></button>;
  const [tebal, miring, garis] = PERINTAH.teks.isi, fmt = FORMAT_ANGKA.find((f) => f.fmt === (g.fmt ?? ''))?.nama ?? 'Khusus', lain = alat.filter((a) => PERINTAH[a].isi.length);
  return (
    <div className="pita" role="toolbar" aria-label="Alat lembar kerja">
      <button type="button" className={ada('klip') ? 'alat' : 'alat berteks tanpa-garis'} aria-label="Batalkan" title="Batalkan (Ctrl+Z)" disabled={!c.sesi.bisaUrung} onClick={jalan(() => c.jalankan({ t: 'urungkan' }))}><Ikon nama="urungkan" />{!ada('klip') && 'Batalkan'}</button>
      <button type="button" className="alat" aria-label="Ulangi" title="Ulangi (Ctrl+Y)" disabled={!c.sesi.bisaUlang} onClick={jalan(() => c.jalankan({ t: 'ulangi' }))}><Ikon nama="ulangi" /></button>
      {ada('klip') && <span className="kelompok lega"><T p={PERINTAH.klip.isi[1]!} /><T p={PERINTAH.klip.isi[2]!} /></span>}
      {ada('teks') && <span className="kelompok"><T p={tebal!} tekan={!!g.tebal} /><span className="lega"><T p={miring!} tekan={!!g.miring} /><T p={garis!} tekan={!!g.garisBawah} /></span></span>}
      {ada('angka') && <button type="button" className="alat berteks" aria-haspopup="menu" aria-expanded={!!angka} aria-label={`Format angka: ${fmt}`} onClick={(e) => { if (c.selesai()) setAngka(dekat(e.currentTarget)); }}>{fmt}<Ikon nama="bawah" /></button>}
      {ada('rata') && <span className="kelompok lebar">{PERINTAH.rata.isi.slice(0, 3).map((p, i) => <T key={p.label} p={p} tekan={g.rata === (['kiri', 'tengah', 'kanan'] as const)[i]} />)}</span>}
      {ada('warna') && <span className="kelompok lebar"><T p={PERINTAH.warna.isi[0]!} /><T p={PERINTAH.warna.isi[1]!} /></span>}
      {ada('data') && <span className="kelompok lebar"><T p={PERINTAH.data.isi[0]!} /><T p={PERINTAH.data.isi[1]!} /><T p={PERINTAH.data.isi[3]!} tekan={!!c.l.meta.filter} /></span>}
      {lain.length > 0 && <button type="button" className="alat berteks akhir" aria-haspopup="menu" aria-expanded={!!menu} onClick={(e) => { if (c.selesai()) setMenu(dekat(e.currentTarget)); }}><Ikon nama="lainnya" />Lainnya</button>}
      {menu && <MenuLainnya c={c} di={menu} alat={lain} onTutup={() => setMenu(null)} />}
      {angka && <Menu di={angka} label="Format angka" onTutup={() => setAngka(null)}><div className="menu-kelompok">{FORMAT_ANGKA.map((f) => <button type="button" role="menuitemradio" aria-checked={f.nama === fmt} key={f.nama} {...(f.nama === fmt ? { 'data-awal': '' } : {})} onClick={() => { setAngka(null); c.gaya({ fmt: f.fmt }); c.mintaFokus++; c.kabari(); }}><span>{f.nama}</span><small>{f.fmt === '@' ? '0012' : tampil(/y/.test(f.fmt) ? 46022 : /%/.test(f.fmt) ? 0.255 : 1234.5, f.fmt, c.sesi.regional)}</small></button>)}</div></Menu>}
    </div>
  );
}

/** Baris tombol di atas keyboard HP. */
export function BilahBantu({ c }: P) {
  const s = c.sunting, r = c.sesi.regional, K = ({ t, label }: { t: string; label: string }) => <button type="button" aria-label={label} {...tahan} onClick={() => flushSync(() => c.sisip(t))}>{t}</button>;
  if (c.bacaSaja) return null;
  if (!s) return (
    <div className="bilah-bantu diam" role="toolbar" aria-label="Aksi sel">
      <button type="button" className="ketik" onClick={() => flushSync(() => { c.mulai({ tempat: 'bilah', ganti: true }); })}><Ikon nama="keyboard" />Ketik</button>
      <button type="button" onClick={() => salinTombol(c)}><Ikon nama="salin" />Salin</button><button type="button" onClick={() => void tempelTombol(c)}><Ikon nama="tempel" />Tempel</button>
      <button type="button" aria-pressed={c.modeIsi} onClick={() => { c.modeIsi = !c.modeIsi; if (c.modeIsi) c.info('Tarik kotak hijau di sudut sel ke bawah atau ke samping.'); else c.tutupPesan(); }}><Ikon nama="isiBawah" />Isi</button>
      <button type="button" onClick={() => c.hapusIsi()}><Ikon nama="hapus" />Hapus</button>
    </div>
  );
  return <div className="bilah-bantu" role="toolbar" aria-label="Bantuan mengetik"><K t="=" label="Sama dengan" /><K t="(" label="Kurung buka" /><K t=")" label="Kurung tutup" /><K t=":" label="Titik dua, untuk rentang" /><K t={r.pemisah} label={`Pemisah argumen, ${r.pemisah === ';' ? 'titik koma' : 'koma'}`} /><button type="button" aria-label="Kunci alamat dengan tanda dolar" {...tahan} onClick={() => flushSync(() => c.dolar())}>$</button><K t="+" label="Tambah" /><K t="-" label="Kurang" /><K t="*" label="Kali" /><K t="/" label="Bagi" /><K t={'"'} label="Tanda kutip" /><K t=">" label="Lebih dari" /><K t="<" label="Kurang dari" /><K t="&" label="Sambung teks" /></div>;
}

export function BilahStatus({ c }: P) {
  const a = c.area, r = c.sesi.regional, v = c.l.nilai(c.aktif.b, c.aktif.k), satu = a.b1 === a.b2 && a.k1 === a.k2, val = c.validasiAktif();
  if (c.pesan) return <div className={`bilah-status ${c.pesan.jenis}`} role={c.pesan.jenis === 'bahaya' ? 'alert' : 'status'}><Ikon nama={c.pesan.jenis} /><span>{c.pesan.teks}</span><button type="button" aria-label="Tutup pesan" onClick={() => c.tutupPesan()}><Ikon nama="silang" /></button></div>;
  if (c.sesi.galatHitung) return <div className="bilah-status bahaya" role="alert"><Ikon nama="bahaya" /><span>{c.sesi.galatHitung}</span></div>;
  if (satu && v instanceof Galat) { const g = terangkanGalat(v); return <div className="bilah-status bahaya" role="status"><Ikon nama="peringatan" /><span><b>{v.kode === '#SIKLUS!' ? 'Rumus berputar' : v.kode}</b> {g.arti} {g.langkah}</span></div>; }
  if (satu && val?.pesanInput) return <div className="bilah-status info" role="status"><Ikon nama="info" /><span>{val.judulInput && <b>{val.judulInput} </b>}{val.pesanInput}</span></div>;
  let isi = ''; if (!satu) { let n = 0, isiN = 0, t = 0; for (const [q, s] of c.l.sel) if (didalam(a, barisDari(q), kolomDari(q)) && s.v !== null) { isiN++; if (typeof s.v === 'number') { n++; t += s.v; } } for (const [q, x] of c.l.nilaiTumpah) if (didalam(a, barisDari(q), kolomDari(q)) && x !== null && !c.l.sel.get(q)) { isiN++; if (typeof x === 'number') { n++; t += x; } } const f = c.gayaAktif.fmt; isi = isiN ? `${isiN} terisi${n > 1 ? ` · Rata-rata ${tampil(t / n, f || '#,##0.##', r).replace(/[.,]$/, '')} · Jumlah ${tampil(t, f || '#,##0.##', r).replace(/[.,]$/, '')}` : ''}` : 'Semua sel terpilih kosong'; }
  const f = c.l.meta.filter; if (!isi && f && Object.keys(f.syarat).length) { const q = wajibArea(f.area), total = Math.min(q.b2, c.l.maksB) - q.b1; isi = `${total - c.l.meta.barisSembunyi.length} dari ${total} baris terlihat`; }
  return <div className="bilah-status">{isi && <span>{isi}</span>}</div>;
}

export function TabLembar({ c, bisaUbah }: P & { bisaUbah: boolean }) {
  const [menu, setMenu] = useState<{ x: number; y: number; atas: number } | null>(null), semua = c.sesi.mesin.lembar.filter((l) => !l.meta.sembunyi);
  const baru = (): void => { if (!c.selesai()) return; let i = semua.length + 1; while (c.sesi.mesin.cariLembar(`Lembar${i}`)) i++; c.jalankan({ t: 'lembarBaru', nama: `Lembar${i}` }); };
  return (
    <div className="tab-lembar">
      <div role="tablist" aria-label="Lembar" onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = semua.indexOf(c.l), n = semua[(i + d + semua.length) % semua.length]!; c.lembarKe(n.nama); (e.currentTarget.children[semua.indexOf(n)] as HTMLElement).focus(); }}>
        {semua.map((l) => <button type="button" role="tab" key={l.id} aria-selected={l === c.l} tabIndex={l === c.l ? 0 : -1} {...tahan} onClick={(e) => { if (l === c.l && bisaUbah && !c.sunting && e.detail === 0) setMenu(dekat(e.currentTarget)); else if (!c.sunting || c.bisaTunjuk || c.selesai()) c.lembarKe(l.nama); }} onDoubleClick={() => { if (bisaUbah) c.bukaDialog('lembarNama'); }}>{l.nama}</button>)}
      </div>
      {bisaUbah && <><button type="button" className="alat" aria-label="Tambah lembar" title="Tambah lembar" onClick={baru}><Ikon nama="plus" /></button><button type="button" className="alat" aria-label={`Atur lembar ${c.l.nama}`} title="Atur lembar" aria-haspopup="menu" onClick={(e) => { if (c.selesai()) setMenu(dekat(e.currentTarget)); }}><Ikon nama="lainnya" /></button></>}
      {menu && <Menu di={menu} label={`Lembar ${c.l.nama}`} onTutup={() => setMenu(null)}><div className="menu-kelompok"><button type="button" role="menuitem" onClick={() => { setMenu(null); c.bukaDialog('lembarNama'); }}><span>Ganti nama</span></button><button type="button" role="menuitem" disabled={semua.length < 2} onClick={() => { setMenu(null); const n = c.l.nama; if (c.jalankan({ t: 'lembarHapus', nama: n }).ok) c.info(`Lembar ${n} dihapus. Tekan Batalkan untuk mengembalikan.`); }}><span>Hapus lembar</span></button></div></Menu>}
    </div>
  );
}
