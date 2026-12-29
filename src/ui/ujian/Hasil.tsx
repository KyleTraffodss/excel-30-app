import { useState } from 'react';
import { Sesi } from '@/inti/sesi';
import type { BukuJSON } from '@/inti/model';
import type { BidangUjian, HasilUjian } from '@/kontrak/ujian';
import { NAMA_BIDANG } from '@/ujian';
import { KendaliGrid, RuangKerja } from '../grid/RuangKerja';
import { Panel, TombolTaut, Pesan } from '../komponen/dasar';
import { useRegional } from '../simpan';

export function Salinan({buku,memo}:{buku:BukuJSON;memo:string}){
  const regional=useRegional();
  const [grid]=useState(()=>{
    const c=new KendaliGrid(new Sesi(buku,{regional}));
    c.bacaSaja=true;
    return c;
  });
  return <div className="tumpuk">
    <h3>Memo keputusan</h3>
    <p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{memo||'Tidak ada memo.'}</p>
    <div className="ujian-salinan"><RuangKerja kendali={grid} label="Salinan serahan" tanpaPita/></div>
  </div>;
}
export const keputusan={'lulus':'Lulus','belum-lulus':'Belum lulus','menunggu-tinjauan':'Menunggu tinjauan'};
export function Hasil({hasil:h}:{hasil:HasilUjian}){
  const bidang=Object.keys(NAMA_BIDANG) as BidangUjian[];
  const sisa=h.butir.filter(b=>b.poin===null).reduce((n,b)=>n+b.maks,0);
  return <Panel judul={'Hasil varian '+h.varian}>
    <div className="antara"><h2>{keputusan[h.keputusan]}</h2><strong className="ujian-skor">{h.total} / 100</strong></div>
    <p>{h.mode==='resmi'?'Penilaian server':'Penilaian mandiri'} · {h.sumber==='xlsx'?'Berkas XLSX':'Simulator'}</p>
    {sisa>0&&<Pesan jenis="peringatan">Masih ada {sisa} poin untuk dinilai manusia. {h.mode==='mandiri'?'Hasil mandiri tidak masuk antrean penilai server.':'Perbarui hasil setelah peninjauan.'}</Pesan>}
    {h.alasan.map((a,i)=><p key={i}>{a}</p>)}
    {bidang.map(b=><details key={b} className="laci">
      <summary>{NAMA_BIDANG[b]} · {h.perBidang[b].poin}/{h.perBidang[b].maks}{!h.perBidang[b].lengkap?' · Belum lengkap':''}</summary>
      <div className="tumpuk">{h.butir.filter(x=>x.bidang===b).map(x=><div key={x.id}>
        <strong>{x.uraian}</strong>
        <p>{x.poin===null?'Belum dinilai':x.poin+'/'+x.maks} · {x.cara==='otomatis'?'Otomatis':'Manual'}</p>
        <p className="redup kecil">{x.bukti}</p>
      </div>)}</div>
    </details>)}
    {!!h.remedial.length&&<><h3>Pelajaran untuk diulang</h3><div className="deret">
      {h.remedial.map(id=><TombolTaut ke={'/kelas/'+id+'/jelas'} key={id}>{id.replace(/^h0?(\d+)-p(\d+)$/,'Hari $1 · Pelajaran $2')}</TombolTaut>)}
    </div></>}
  </Panel>;
}
