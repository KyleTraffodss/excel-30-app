import type { Aksi } from '@/inti/aksi';
import type { Grafik, Pivot } from '@/inti/model';
import type { Cek } from '@/kontrak/konten';
import { salah, tabel, tetap, type Latihan } from './awal';

export function visual(n:number,i:number):Latihan {
  const mode=['Tren','PivotChart','Slicer','Skala','Reset','Rapat','Dasbor','Filter','Ringkasan'][n]!;
  const nama=mode+' '+['Kios','Gerai','Cabang','Audit','Final'][i],a=10000+i*1000;
  const data=tabel(['Bulan','Omzet','Cabang','Laba'],['Jan',a,'Bogor',3000],['Feb',18000,'Solo',4000],['Mar',15000,'Bogor',2000],['Apr',24000,'Solo',7000]);
  const dasar=n===0||n===3,garis=n===0||n===5||n===6||n===8,saring=[2,4,5,7,8].includes(n);
  const pivot:Pivot={id:'p1',sumber:'A1:D5',di:'F1',baris:['Cabang'],kolom:[],nilai:[{kolom:'Omzet',ringkas:'SUM'}],saring:{}};
  const aksi:Aksi[]=[],cek:Cek[]=[tetap('A1:D5')];
  const petunjuk:string[]=[],perintah:string[]=[];
  const grafik=(g:Grafik)=>{
    aksi.push({t:'grafik',grafik:g});
    cek.push({c:'grafik',jenis:[g.jenis],berjudul:true,sumbuBernama:n===3,mulaiNol:true,...(g.pivot?{pivot:true}:{kategori:g.kategori,memuat:g.seri.map(s=>s.nilai)})});
  };
  if(!dasar){
    aksi.push({t:'pivot',pivot});
    cek.push({c:'pivot',baris:pivot.baris,kolom:[],nilai:pivot.nilai,segar:true,tanpaSaring:n===4||n===8});
    petunjuk.push('Buat PivotTable dari A1:D5 di F1. Baris Cabang, nilai SUM Omzet.');
    perintah.push('Pivot SUM Omzet per Cabang di F1.');
  }
  if(garis||n===3){
    grafik({id:'g1',jenis:n===3?'kolom':'garis',di:'A8',judul:'Omzet bulanan',kategori:'A2:A5',seri:[{nama:'Omzet',nilai:'B2:B5'}],sumbuX:'Bulan',sumbuY:'Omzet (Rp)',mulaiNol:true});
    perintah.push(n===3?'Buat grafik kolom A1:B5 dengan judul, nama sumbu dan skala dari nol.':'Grafik garis A1:B5 berjudul.');
    petunjuk.push('Di Grafik dan PivotChart, pilih sumber A1:B5. Gunakan '+(n===3?'kolom':'garis')+' dengan judul Omzet bulanan. Labeli Bulan dan Omzet (Rp).');
  }
  if([1,5,6,8].includes(n)){
    grafik({id:'g2',jenis:'kolom',di:'F8',judul:'Omzet tiap cabang',kategori:'F2:F3',seri:[{nama:'Omzet',nilai:'G2:G3'}],sumbuX:'Cabang',sumbuY:'Omzet (Rp)',mulaiNol:true,pivot:'p1'});
    perintah.push('PivotChart kolom berjudul.');
    petunjuk.push('Pilih pivot sebagai sumber grafik kolom dan beri judul Omzet tiap cabang.');
  }
  if(saring){
    aksi.push({t:'slicer',slicer:{id:'s1',judul:'Cabang',bidang:'Cabang',pivot:['p1'],pilih:null,di:'I1'}});
    const reset=n===4||n===8;
    aksi.push({t:'slicerPilih',id:'s1',pilih:['Bogor']});
    if(reset)aksi.push({t:'slicerPilih',id:'s1',pilih:null});
    cek.push({c:'slicer',bidang:'Cabang',menghubungkan:1,pilih:reset?null:['Bogor']},
      {c:'jejak',aksi:['slicerPilih'],pesan:'Pilih Bogor lewat penyaring.'});
    perintah.push(reset?'Slicer Cabang, pilih Bogor lalu reset.':'Slicer Cabang, pilih Bogor.');
    petunjuk.push('Tambahkan penyaring Cabang pada pivot. Pilih Bogor.'+(reset?' Kemudian tekan Kosongkan saringan.':''));
  }
  return {nama,data,aksi,cek,perintah:perintah.join(' '),ganti:{B2:27000},arah:'Apakah pembaca perlu melihat urutan waktu, perbandingan cabang atau keduanya?',
    cara:'Buka Analisis. Gunakan rentang dengan judul. Kaitkan grafik pivot dan penyaring ke ringkasan yang sama.',jawaban:petunjuk.join(' '),
    keliru:[salah({t:'grafik',grafik:{id:'g3',judul:'Bagian',jenis:'lingkaran',kategori:'A2:A5',seri:[{nama:'Omzet',nilai:'B2:B5'}],di:'A8'}},'visual-salah','Grafik lingkaran menunjukkan bagian keseluruhan. Periksa jenis grafik dan sumber yang diminta.','A1:B5')]};
}
