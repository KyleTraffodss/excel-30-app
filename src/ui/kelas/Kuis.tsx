import { useState } from 'react';
import { hurufKolom } from '@/inti/alamat';
import { umum } from '@/inti/format';
import type { SoalKonsep } from '@/kontrak/konten';
import { Ikon, Tombol } from '../komponen/dasar';
import { Teks } from '../komponen/Teks';
import { hariLokal, idBaru, simpanan, useRegional } from '../simpan';

export function Kuis({ soal, onSelesai }: { soal: readonly SoalKonsep[]; onSelesai: () => void }) {
  const [i, setI] = useState(0), s = soal[i]!;
  return <div className="halaman kuis"><p className="kecil redup">Soal {i + 1} dari {soal.length}</p><Satu key={s.id} s={s} lanjut={() => (i < soal.length - 1 ? setI(i + 1) : onSelesai())} /></div>;
}
function Satu({ s, lanjut }: { s: SoalKonsep; lanjut: () => void }) {
  const r = useRegional(), [pilih, setPilih] = useState<number | null>(null), [jawab, setJawab] = useState(false), [id] = useState(idBaru), [mulai] = useState(Date.now), benar = pilih !== null && !!s.opsi[pilih]!.benar;
  const kirim = (): void => { if (pilih === null || jawab) return; setJawab(true); void simpanan.catat({ id, tugas: s.id, versiTugas: s.versi, varian: null, kompetensi: s.kompetensi, konteks: 'kuis', mulai, selesai: Date.now(), hariLokal: hariLokal(), lulus: benar, hint: 0, cobaan: 1, keliru: [], aktifMs: Math.min(600_000, Date.now() - mulai) }); };
  return (
    <form className="tumpuk" onSubmit={(e) => { e.preventDefault(); if (jawab) lanjut(); else kirim(); }}>
      <h1><Teks sebaris>{s.tanya}</Teks></h1>
      {s.data && <div className="gulir-x"><table className="tabel-mini"><thead><tr><th scope="col"><span className="khusus-pembaca">Baris</span></th>{s.data[0]!.map((_, k) => <th scope="col" key={k}>{hurufKolom(k)}</th>)}</tr></thead><tbody>{s.data.map((b, i) => <tr key={i}><th scope="row">{i + 1}</th>{b.map((x, k) => <td key={k} className={typeof x === 'number' ? 'angka' : ''}>{typeof x === 'number' ? umum(x, r) : typeof x === 'string' ? <Teks sebaris>{x.startsWith('=') ? `\`${x}\`` : x}</Teks> : ''}</td>)}</tr>)}</tbody></table></div>}
      <fieldset className="opsi"><legend className="khusus-pembaca">Pilih satu jawaban</legend>{s.opsi.map((o, k) => <label key={k} className={jawab ? (o.benar ? 'benar' : k === pilih ? 'salah' : '') : ''}><input type="radio" name={s.id} checked={pilih === k} disabled={jawab} onChange={() => setPilih(k)} /><span><Teks sebaris>{o.teks}</Teks>{jawab && <small><Teks sebaris>{o.alasan}</Teks></small>}</span>{jawab && (o.benar || k === pilih) && <Ikon nama={o.benar ? 'sukses' : 'bahaya'} label={o.benar ? 'Jawaban benar' : 'Pilihanmu, belum tepat'} />}</label>)}</fieldset>
      <p role="status" className={jawab ? '' : 'khusus-pembaca'}>{jawab ? (benar ? 'Tepat. Baca juga kenapa pilihan lain keliru.' : 'Belum tepat. Alasannya ada di tiap pilihan.') : ''}</p>
      <div><Tombol type="submit" rupa="utama" besar disabled={pilih === null}>{jawab ? 'Lanjut' : 'Jawab'}</Tombol></div>
    </form>
  );
}
