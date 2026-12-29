import { useEffect, useRef, useState } from 'react';
import { pecahLembar, wajibArea } from '@/inti/alamat';
import { tampil } from '@/inti/format';
import { kunciSel } from '@/inti/mesin';
import type { Pelajaran, Tugas } from '@/kontrak/konten';
import type { Percobaan } from '@/kontrak/progres';
import { Dialog, Memuat, Pesan, Tombol } from '../komponen/dasar';
import { Teks } from '../komponen/Teks';
import { RuangKerja } from '../grid/RuangKerja';
import type { KendaliGrid } from '../grid/kendali';
import type { IdAlat } from '../grid/perintah';
import { Bingkai, type Laci } from './Bingkai';
import { Demo } from './Demo';
import { arahan } from './ulasan';
import { useTugas } from './useTugas';

/** Satu tugas lembar kerja: kerjakan → periksa → umpan balik → perbaiki → lanjut. */
export function LembarTugas({ tugas, alat, konteks, penjelasan, demo, onLanjut, teksLanjut = 'Lanjut' }: { tugas: Tugas; alat: IdAlat[]; konteks?: Percobaan['konteks']; penjelasan?: React.ReactNode; demo?: Pelajaran['demo'] | undefined; onLanjut: () => void; teksLanjut?: string }) {
  const k = useTugas(tugas, konteks), [contoh, setContoh] = useState(false), lulusPada = useRef(0);
  if (!k) return <Memuat />;
  const h = k.hasil, u = h?.utama, v = k.varian === null ? null : tugas.varian![k.varian]!, bukti = !k.lulus && k.segar && u?.bukti ? pecahLembar(u.bukti) : null;
  const umpan = (
    <>
      {k.konflik && <Pesan jenis="peringatan" umumkan><p>Tugas ini juga dikerjakan di tab lain. Versi terbarunya sudah dimuat; perubahan di sini yang bentrok disimpan sebagai salinan.</p><div><Tombol onClick={k.tutupKonflik}>Mengerti</Tombol></div></Pesan>}
      {k.lulus ? <Pesan jenis="sukses" umumkan><strong>{k.hint >= 4 ? 'Benar, dengan bantuan.' : 'Benar.'}</strong><Teks>{tugas.solusi.alasan}</Teks>{tugas.prediksi && <Prediksi c={k.kendali} p={tugas.prediksi} />}</Pesan>
        : u && <Pesan jenis={h!.nilaiBenarCaraLain ? 'info' : 'peringatan'} umumkan className={k.segar ? '' : 'usang'}><Teks>{u.pesan}</Teks>{k.segar && u.kode && <p className="kecil"><strong>Petunjuk tutor.</strong> {arahan(u.kode)}</p>}{k.macet && <div className="deret">{demo && <Tombol onClick={() => setContoh(true)}>Lihat contoh lain</Tombol>}{tugas.varian && <Tombol onClick={k.varianBaru}>Coba soal serupa</Tombol>}</div>}</Pesan>}
      {!!h?.belumDinilai && <Pesan><p>{h.belumDinilai} bagian belum dinilai otomatis:</p>{h.cek.filter((x) => x.status === 'belumDinilai').map((x) => <Teks key={x.ke}>{x.pesan}</Teks>)}</Pesan>}
      {k.bisaBatalUlang && !k.lulus && <Pesan umumkan><p>{k.hint >= 5 && k.kendali.sesi.jejak.length > 0 ? 'Ini cara penyelesaiannya. Coba kerjakan sendiri setelah melihatnya.' : 'Lembar kembali ke awal.'}</p><div><Tombol ikon="urungkan" onClick={k.batalUlang}>Kembalikan pekerjaanku</Tombol></div></Pesan>}
    </>
  );
  const adaUmpan = k.konflik || k.lulus || !!u || !!h?.belumDinilai || k.bisaBatalUlang;
  const petunjuk = <div className="tumpuk rapat"><ol className="petunjuk">{tugas.hint.slice(0, k.hint).map((t, i) => <li key={i}><Teks sebaris>{t}</Teks></li>)}</ol>{k.hint === 0 && <p className="redup kecil">Ada lima petunjuk, dari ringan sampai lengkap. Petunjuk 3 ke atas ditandai untuk diulang.</p>}<div className="deret">{k.hint < 5 && !k.lulus && <Tombol onClick={k.bukaHint}>{k.hint === 0 ? 'Buka petunjuk pertama' : `Petunjuk ${k.hint + 1} dari 5`}</Tombol>}{k.hint === 5 && !k.lulus && <Tombol onClick={k.tunjukkanSolusi}>Tunjukkan di lembar</Tombol>}</div></div>;
  const laci: Laci[] = [{ id: 'petunjuk', nama: 'Petunjuk', ikon: 'petunjuk', isi: petunjuk, ...(k.hint ? { tanda: `${k.hint}/5` } : {}) }, ...(penjelasan ? [{ id: 'penjelasan', nama: 'Penjelasan', ikon: 'info' as const, isi: penjelasan }] : [])];
  return (
    <>
      <Bingkai laci={laci} umpan={adaUmpan ? umpan : null} perintah={<><p className="situasi">{(v?.situasi ?? tugas.situasi) && <Teks sebaris>{v?.situasi ?? tugas.situasi!}</Teks>}</p>{!v?.situasi && <h1 className="kalimat"><Teks sebaris>{tugas.perintah}</Teks></h1>}
        {/^h27-p1-[abc]$/.test(tugas.id) && <a download href={`./latihan/${tugas.id}.csv`}>Unduh data CSV latihan</a>}</>}
        grid={<RuangKerja kendali={k.kendali} alat={alat} label={tugas.judul} sorot={bukti ? [{ area: bukti.alamat, jenis: 'bukti', ...(bukti.lembar ? { lembar: bukti.lembar } : {}) }] : []} />}
        aksi={<div className="deret kanan"><Tombol rupa="polos" ikon="lagi" className="ulangi" aria-label="Ulangi dari awal" onClick={k.ulangi}><span>Ulangi dari awal</span></Tombol>{k.lulus ? <Tombol key="lanjut" rupa="utama" onClick={(e) => { if (e.timeStamp - lulusPada.current < 700) return; k.simpanSekarang(); onLanjut(); }}>{teksLanjut}</Tombol> : <Tombol key="periksa" rupa="utama" onClick={(e) => { lulusPada.current = e.timeStamp; /* klik ganda tidak boleh langsung melompat ke tahap berikut */ k.periksa(); }}>Periksa</Tombol>}</div>} />
      {demo && <Dialog buka={contoh} judul="Contoh dengan data lain" onTutup={() => setContoh(false)} lebar><div className="demo-dialog">{contoh && <Demo demo={demo} teksSelesai="Kembali ke tugas" onSelesai={() => setContoh(false)} />}</div></Dialog>}
    </>
  );
}
/** Tebak dulu sebelum lembar menghitung ulang. */
function Prediksi({ c, p }: { c: KendaliGrid; p: NonNullable<Tugas['prediksi']> }) {
  const [tebak, setTebak] = useState(''), [jadi, setJadi] = useState(false), s = c.sesi, q = pecahLembar(p.di), l = q.lembar ? s.cari(q.lembar) : s.lembar, t = wajibArea(q.alamat);
  useEffect(() => { setJadi(false); setTebak(''); }, [c]);
  if (jadi) { const hasil = tampil(l.nilai(t.b1, t.k1), l.sel.get(kunciSel(t.b1, t.k1))?.g?.fmt, s.regional), angka = (x: string): string => x.replace(/[^\d,-]/g, ''); return <p><strong>{p.di} menjadi {hasil}.</strong> {tebak.trim() && (angka(tebak) === angka(hasil) || tebak.trim().toLowerCase() === hasil.toLowerCase() ? 'Tebakanmu tepat.' : `Tebakanmu ${tebak.trim()}. Bandingkan selisihnya dengan angka yang berubah.`)}</p>; }
  return <form className="prediksi" onSubmit={(e) => { e.preventDefault(); if (!c.selesai()) return; for (const [di, isi] of Object.entries(p.ubah)) { const x = pecahLembar(di); c.jalankan({ t: 'isi', di: x.alamat, ketik: String(isi), ...(x.lembar ? { lembar: x.lembar } : {}) }); } setJadi(true); }}><label><Teks sebaris>{p.tanya}</Teks><input className="masukan" inputMode="text" value={tebak} onChange={(e) => setTebak(e.target.value)} placeholder="Tebakanmu" /></label><Tombol type="submit">Ubah dan lihat</Tombol></form>;
}
