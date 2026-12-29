import { useEffect, useState } from 'react';
import { BOBOT,NAMA_BIDANG } from '@/ujian';
import type { BidangUjian } from '@/kontrak/ujian';
import { Judul, Panel, Pesan, Tombol, TombolTaut, Memuat } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { ambil, mulai, pesanGalat, pulih, sehat, simpan, type Draf } from '../ujian/layanan';
import { Hasil, Salinan, keputusan } from '../ujian/Hasil';
import { Pengerjaan } from '../ujian/Pengerjaan';
import { Peninjau } from '../ujian/Peninjau';
import '../gaya/kelas.css';
import '../gaya/ujian.css';

export default function Ujian(){
  const [draf,setDraf]=useState<Draf|null>(null),[siap,setSiap]=useState(false),[halaman,setHalaman]=useState<'utama'|'editor'|'penilai'>('utama');
  const [server,setServer]=useState<{ok:boolean;tinjauan:boolean}|null>(null);
  const [galat,setGalat]=useState(''),[sibuk,setSibuk]=useState(false);
  useEffect(()=>{
    let hidup=true;
    void pulih().then(d=>{if(hidup){setDraf(d);setSiap(true);}}).catch(e=>{if(hidup)setGalat(pesanGalat(e));});
    void sehat().then(s=>{if(hidup)setServer(s);}).catch(()=>{if(hidup)setServer({ok:false,tinjauan:false});});
    return ()=>{hidup=false;};
  },[]);
  async function jalankan(f:()=>Promise<void>){
    if(sibuk)return;
    setSibuk(true);setGalat('');
    try{await f();}catch(e){setGalat(pesanGalat(e));}finally{setSibuk(false);}
  }
  const buka=(mode:Draf['mode'])=>void jalankan(async()=>{
    const d=await mulai(mode,draf);
    await simpan(d);setDraf(d);setHalaman('editor');
  });
  const perbarui=()=>void jalankan(async()=>{
    if(!draf)return;
    const data=await ambil(draf.percobaan);
    if(!data.hasil){setGalat('Belum ada hasil baru di server.');return;}
    const baru={...draf,hasil:data.hasil,buku:data.buku??draf.buku,memo:data.memo};
    await simpan(baru);setDraf(baru);
  });
  if(halaman==='editor'&&draf)return <Pengerjaan key={draf.percobaan} draf={draf} tutup={d=>{setDraf(d);setHalaman('utama');}}/>;
  if(halaman==='penilai')return <Peninjau kembali={()=>setHalaman('utama')}/>;
  if(!siap&&!galat)return <Memuat/>;
  const berjalan=draf&&!draf.hasil;
  return <div className="halaman ujian">
    <Judul keterangan="Proyek akhir · Laporan ritel" aksi={<StatusSimpan/>}>Ujian akhir</Judul>
    {galat&&<Pesan jenis="bahaya" umumkan>{galat}</Pesan>}
    {!siap&&<Tombol onClick={()=>location.reload()}>Muat ulang</Tombol>}
    {berjalan&&<Panel judul={'Percobaan varian '+draf.varian}>
      <p>{draf.mode==='resmi'?'Penilaian server':'Penilaian mandiri'} · {draf.memo.trim()?'Memo sudah diisi':'Memo belum diisi'}</p>
      <p>Buku dan memo tersimpan di perangkat ini. Lanjutkan untuk memeriksa atau mengumpulkan pekerjaan.</p>
      <div className="deret">
        <Tombol rupa="utama" besar disabled={sibuk} onClick={()=>setHalaman('editor')}>Lanjutkan ujian</Tombol>
        {draf.mode==='resmi'&&<Tombol disabled={sibuk} onClick={perbarui}>Periksa hasil server</Tombol>}
      </div>
    </Panel>}
    {draf?.hasil&&<>
      <Hasil hasil={draf.hasil}/>
      {draf.mode==='resmi'&&<Tombol disabled={sibuk} onClick={perbarui}>Perbarui hasil server</Tombol>}
      <details className="laci"><summary>Lihat salinan buku dan memo</summary><Salinan key={draf.percobaan} buku={draf.buku} memo={draf.memo}/></details>
    </>}
    {siap&&!berjalan&&<Panel judul={draf?'Coba varian lain':'Siapkan laporan untuk pimpinan'}>
      <p>Periksa transaksi, pisahkan pengecualian dan hitung laba per cabang. Buat dashboard serta dua rekomendasi yang didukung angka. Buku berisi delapan lembar. Mulailah dari Petunjuk.</p>
      <p className="redup kecil">Satu dari lima varian dipilih secara acak. Data dan kunci tersedia di repo publik. Gunakan untuk latihan.</p>
      {draf&&<Pesan>Memulai lagi mengganti salinan buku dan memo terakhir. Riwayat nilai tetap tersedia.</Pesan>}
      <div className="ujian-mode">
        <div className="tumpuk">
          <h3>Mandiri</h3>
          <p>Nilai otomatis dihitung di perangkat. Tinjauan manusia dilakukan terpisah.</p>
          <Tombol disabled={sibuk} rupa="utama" onClick={()=>buka('mandiri')}>Mulai ujian mandiri</Tombol>
        </div>
        <div className="tumpuk">
          <h3>Dengan server</h3>
          <p>{!server?'Memeriksa server…':!server.ok?'Server ujian tidak tersedia di alamat ini.':server.tinjauan?'Saat disimpan atau dikumpulkan, buku dan memo dikirim ke server ini untuk dinilai.':'Server hanya menghitung nilai otomatis. Peninjauan manusia belum diaktifkan. Buku dan memo dikirim saat disimpan atau dikumpulkan.'}</p>
          <Tombol disabled={!server?.ok||sibuk} onClick={()=>buka('resmi')}>Mulai ujian server</Tombol>
        </div>
      </div>
      {sibuk&&<Memuat teks="Menyiapkan buku…"/>}
    </Panel>}
    <Panel judul="Cara penilaian">
      <p>Target 85 dari 100. Formula, pembersihan, pencarian dan ketahanan masing-masing perlu 70%. Omzet dan laba harus tetap benar saat data dikoreksi. Kelulusan menunggu semua butir selesai dinilai.</p>
      <div>{(Object.keys(BOBOT) as BidangUjian[]).map(b=><div className="antara ujian-bobot" key={b}><span>{NAMA_BIDANG[b]}</span><strong>{BOBOT[b]} poin</strong></div>)}</div>
      <TombolTaut ke="/peta" ikon="peta">Kembali ke peta belajar</TombolTaut>
    </Panel>
    {draf&&draf.riwayat.length>0&&<Panel judul="Riwayat nilai">
      {[...draf.riwayat].reverse().map(h=><details key={h.percobaan} className="laci"><summary>{h.varian} · {h.total} poin · {keputusan[h.keputusan]}</summary><Hasil hasil={h}/></details>)}
    </Panel>}
    {server?.tinjauan&&<Tombol rupa="polos" onClick={()=>setHalaman('penilai')}>Masuk sebagai penilai</Tombol>}
  </div>;
}
