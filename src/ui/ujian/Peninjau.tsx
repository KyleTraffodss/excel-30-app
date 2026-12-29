import { useState } from 'react';
import { Panel, Pesan, Tombol } from '../komponen/dasar';
import { ambil, antrean, pesanGalat, tinjau, type Tinjau } from './layanan';
import { keputusan, Salinan } from './Hasil';

export function Peninjau({kembali}:{kembali:()=>void}){
  const [token,setToken]=useState(''),[nama,setNama]=useState(''),[daftar,setDaftar]=useState<Tinjau[]|null>(null);
  const [aktif,setAktif]=useState<Awaited<ReturnType<typeof ambil>>|null>(null);
  const [sibuk,setSibuk]=useState(false),[galat,setGalat]=useState(''),[pesan,setPesan]=useState('');
  async function proses(f:()=>Promise<void>){
    if(sibuk)return;
    setSibuk(true);setGalat('');setPesan('');
    try{await f();}catch(e){setGalat(pesanGalat(e));}finally{setSibuk(false);}
  }
  const manual=aktif?.hasil?.butir.filter(b=>b.poin===null)??[];
  return <div className="halaman lebar">
    <div className="antara"><h1>Tinjauan ujian</h1><Tombol onClick={kembali}>Kembali ke ujian</Tombol></div>
    {!daftar&&<Panel judul="Masuk sebagai penilai">
      <p>Token hanya digunakan selama halaman ini terbuka.</p>
      <form className="tumpuk" onSubmit={e=>{e.preventDefault();void proses(async()=>setDaftar(await antrean(token.trim())));}}>
        <label className="medan">Nama penilai<input required maxLength={80} value={nama} onChange={e=>setNama(e.target.value)}/></label>
        <label className="medan">Token penilai<input type="password" autoComplete="off" required value={token} onChange={e=>setToken(e.target.value)}/></label>
        <Tombol type="submit" rupa="utama" disabled={sibuk||!nama.trim()||!token.trim()}>Buka antrean</Tombol>
      </form>
    </Panel>}
    {galat&&<Pesan jenis="bahaya" umumkan>{galat}</Pesan>}
    {pesan&&<Pesan jenis="sukses" umumkan>{pesan}</Pesan>}
    {daftar&&!aktif&&<Panel judul="Menunggu penilaian">
      {!daftar.length&&<p>Belum ada serahan yang menunggu.</p>}
      {daftar.map(d=><div className="antara" key={d.percobaan}>
        <p>Varian {d.varian} · {new Date(d.waktu).toLocaleString('id-ID')} · {d.total} poin</p>
        <Tombol disabled={sibuk} onClick={()=>void proses(async()=>setAktif(await ambil(d.percobaan)))}>Tinjau</Tombol>
      </div>)}
      <Tombol disabled={sibuk} onClick={()=>void proses(async()=>setDaftar(await antrean(token.trim())))}>Perbarui antrean</Tombol>
    </Panel>}
    {aktif&&<Panel judul={'Varian '+aktif.varian}>
      {aktif.buku&&<Salinan buku={aktif.buku} memo={aktif.memo}/>}
      <form className="tumpuk" onSubmit={e=>{
        e.preventDefault();
        const data=new FormData(e.currentTarget);
        const butir=manual.map(b=>({id:b.id,poin:Number(data.get(b.id)),catatan:String(data.get('catatan-'+b.id)).trim()}));
        void proses(async()=>{
          const hasil=await tinjau(aktif.percobaan,nama.trim(),butir,token.trim());
          setDaftar(l=>l?.filter(z=>z.percobaan!==aktif.percobaan)??[]);
          setAktif(null);setPesan('Tinjauan tersimpan. '+keputusan[hasil.keputusan]+' dengan '+hasil.total+' poin.');
        });
      }}>
        {manual.map(b=><fieldset className="tumpuk" key={b.id}>
          <legend>{b.uraian}</legend><p>{b.bukti}</p>
          <label className="medan">Nilai 0–{b.maks}<input name={b.id} type="number" required min={0} max={b.maks} step="any"/></label>
          <label className="medan">Alasan<textarea name={'catatan-'+b.id} required maxLength={2000}/></label>
        </fieldset>)}
        <div className="deret"><Tombol disabled={sibuk} onClick={()=>setAktif(null)}>Kembali ke antrean</Tombol>
          <Tombol disabled={sibuk||!manual.length} rupa="utama" type="submit">Simpan penilaian</Tombol></div>
      </form>
    </Panel>}
  </div>;
}
