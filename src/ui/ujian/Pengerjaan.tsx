import { useCallback, useEffect, useRef, useState } from 'react';
import { Sesi } from '@/inti/sesi';
import { JAWAB, LEMBAR_UJIAN } from '@/ujian';
import { Dialog, Pesan, Tombol } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { KendaliGrid, RuangKerja } from '../grid/RuangKerja';
import { simpanan, useRegional } from '../simpan';
import { KUNCI, nilai, pesanGalat, simpan, simpanServer, type Draf } from './layanan';

export function Pengerjaan({ draf, tutup }: {draf:Draf; tutup:(d:Draf)=>void}){
  const regional=useRegional();
  const [grid]=useState(()=>new KendaliGrid(new Sesi(draf.buku,{regional})));
  const [memo,setMemo]=useState(draf.memo), catatan=useRef(draf.memo);
  const [dialog,setDialog]=useState<'memo'|'kumpul'|'panduan'|null>(null);
  const [sibuk,setSibuk]=useState(false), [galat,setGalat]=useState(''),[konflik,setKonflik]=useState(false);
  const selesai=useRef(false),kunci=useRef(false);
  const keadaan=useCallback(():Draf=>({
    ...draf,buku:grid.sesi.keBuku(),memo:catatan.current,
    sumber:grid.sesi.jejak.some(a=>a.t==='imporBuku')?'xlsx':draf.sumber,
  }),[draf,grid]);
  const catat=useCallback((segera=false)=>{
    if(!selesai.current&&!kunci.current)void simpan(keadaan(),segera).catch(e=>setGalat(pesanGalat(e)));
  },[keadaan]);
  useEffect(()=>{
    const lepas=grid.sesi.dengar(()=>{if(grid.sesi.jejak.at(-1)?.t!=='pilih')catat();});
    const simpanSaatPergi=()=>{if(document.hidden&&!selesai.current){grid.selesai();catat(true);}};
    const periksa=simpanan.saatKonflik(id=>{if(id===KUNCI){kunci.current=true;setKonflik(true);}});
    document.addEventListener('visibilitychange',simpanSaatPergi);
    return ()=>{lepas();periksa();document.removeEventListener('visibilitychange',simpanSaatPergi);if(!selesai.current){grid.selesai();catat(true);}};
  },[grid,catat]);
  async function kirim(kumpul:boolean){
    if(sibuk||kunci.current||!grid.selesai())return;
    setSibuk(true);setGalat('');
    try{
      const d=keadaan();
      await simpan(d);
      if(kumpul){
        const hasil=await nilai(d);
        selesai.current=true;
        const akhir={...d,hasil};
        await simpan(akhir);
        tutup(akhir);
      }else{
        if(d.mode==='resmi')await simpanServer(d);
        selesai.current=true;tutup(d);
      }
    }catch(e){setGalat(pesanGalat(e));}
    finally{setSibuk(false);}
  }
  const buka=(x:NonNullable<typeof dialog>)=>{if(grid.selesai()){setGalat('');setDialog(x);}};
  const tersedia=new Set(grid.sesi.mesin.lembar.map(l=>l.nama.toLowerCase()));
  const hilang=LEMBAR_UJIAN.filter(n=>!tersedia.has(n.toLowerCase()));
  const jawaban=grid.sesi.mesin.cariLembar('Jawaban');
  const adaRumus=jawaban&&[...jawaban.sel.values()].some(x=>x.f);
  const peringatan=galat&&<Pesan jenis="bahaya" umumkan>{galat}</Pesan>;
  return <div className="lembar-bebas ujian-kerja">
    <header className="kepala-bebas antara">
      <div className="deret"><h1>Ujian {draf.varian}</h1><StatusSimpan/></div>
      <div className="deret">
        <Tombol onClick={()=>buka('panduan')}>Panduan</Tombol>
        <Tombol onClick={()=>buka('memo')}>Memo</Tombol>
        <Tombol disabled={sibuk||konflik} onClick={()=>void kirim(false)}>Simpan &amp; keluar</Tombol>
        <Tombol rupa="utama" disabled={sibuk||konflik} onClick={()=>buka('kumpul')}>Kumpulkan</Tombol>
      </div>
    </header>
    {konflik&&<Pesan jenis="peringatan" umumkan>Draf juga berubah di tab lain. Ekspor salinan lewat Analisis sebelum memuat ulang untuk menghindari penimpaan.</Pesan>}
    {!dialog&&peringatan}
    <RuangKerja kendali={grid} label="Buku kerja ujian"/>
    <Dialog judul="Panduan ujian" buka={dialog==='panduan'} onTutup={()=>setDialog(null)} lebar>
      <div className="tumpuk">
        <p>Gunakan lembar Petunjuk untuk kebijakan lengkap. Pertahankan transaksi dan produk. Bersihkan data pada salinan, catat pengecualian, lalu hubungkan analisis dengan sel kuning di Jawaban.</p>
        <p>Periksa omzet di {JAWAB.omzet}, laba di {JAWAB.laba} dan margin di {JAWAB.margin}. Segarkan pivot dan kosongkan saringan. Isi petunjuk pemakaian di Petunjuk!A24.</p>
        <p>Untuk bekerja di Excel, ekspor dan impor kembali XLSX melalui menu Analisis. Pertahankan nama lembar. Grafik dan pivot native memerlukan tinjauan terpisah.</p>
        <p>Perubahan disimpan di perangkat setelah isian diterapkan. {draf.mode==='resmi'?'Simpan & keluar juga menyalin draf ke server ujian.':'Mode mandiri menghitung nilai di perangkat.'}</p>
        <Tombol onClick={()=>setDialog(null)}>Kembali ke lembar</Tombol>
      </div>
    </Dialog>
    <Dialog judul="Memo keputusan" buka={dialog==='memo'} onTutup={()=>setDialog(null)} lebar>
      <div className="tumpuk">
        <p>Tulis dua keputusan yang didukung angka. Jelaskan hal yang belum dapat disimpulkan dari data.</p>
        <label className="medan">Memo untuk pimpinan<textarea rows={10} maxLength={20000} value={memo} onChange={e=>{catatan.current=e.target.value;setMemo(e.target.value);catat();}}/></label>
        <small>{memo.length.toLocaleString('id-ID')} dari 20.000 karakter</small>
        <Tombol rupa="utama" onClick={()=>{catat(true);setDialog(null);}}>Simpan memo</Tombol>
      </div>
    </Dialog>
    <Dialog judul="Kumpulkan ujian?" buka={dialog==='kumpul'} onTutup={()=>{if(!sibuk)setDialog(null);}}>
      <div className="tumpuk">
        <p>Setelah dikumpulkan, percobaan ini terkunci. {draf.mode==='resmi'?'Buku dan memo dikirim ke server ujian.':'Penilaian mandiri berjalan di perangkat ini.'}</p>
        {hilang.length>0&&<Pesan jenis="bahaya">Lembar yang belum ditemukan meliputi {hilang.join(', ')}.</Pesan>}
        {!adaRumus&&<Pesan jenis="peringatan">Lembar Jawaban belum memiliki rumus.</Pesan>}
        {!memo.trim()&&<Pesan jenis="peringatan">Memo masih kosong. Rekomendasi akan mendapat nol poin.</Pesan>}
        {peringatan}
        <div className="deret kanan">
          <Tombol disabled={sibuk} onClick={()=>setDialog(null)}>Periksa lagi</Tombol>
          <Tombol rupa="utama" disabled={sibuk||konflik||hilang.length>0} onClick={()=>void kirim(true)}>{sibuk?'Menilai…':'Ya, kumpulkan'}</Tombol>
        </div>
      </div>
    </Dialog>
  </div>;
}
