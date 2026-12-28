import type { Aksi } from '@/inti/aksi';
import type { Pivot } from '@/inti/model';
import type { Cek } from '@/kontrak/konten';
import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { praktik, type Panduan } from './terapan';

const bahasan:Panduan[]=[
  ['Sumber pivot','Gunakan satu baris judul dan satu transaksi per baris. Pastikan nominal berupa angka.','Sumber A1:C21 berisi judul dan 20 transaksi. Hindari memasukkan subtotal.','Apa yang harus dikeluarkan dari sumber?','Baris subtotal','Judul kolom','Transaksi pertama'],
  ['Pivot cabang','Letakkan Cabang pada Baris dan Omzet pada Nilai. Pilih SUM untuk nominal.','Omzet Solo 8 dan 12 menjadi satu kelompok senilai 20.','Bidang mana untuk mengelompokkan gerai?','Cabang','Omzet','Nomor baris'],
  ['Matriks kategori','Letakkan pengelompokan kedua pada Kolom. Baca perpotongan baris cabang dan kolom kategori.','Baris Bogor dan kolom Buku menunjukkan omzet buku khusus Bogor.','Di mana pengelompokan mendatar?','Kolom','Nilai','Judul grafik'],
  ['Jumlah catatan','COUNT menghitung transaksi dengan omzet numerik. SUM menjumlahkan nominalnya.','Dua transaksi bernilai 7 dan 9 memiliki COUNT 2 dan SUM 16.','Apa ringkasan banyaknya angka?','COUNT','SUM','MAX'],
  ['Segarkan pivot','Pivot memakai salinan sumber saat dibuat. Setelah data berubah, segarkan dan cocokkan total baru.','Bila angka 6 berubah ke 9, hasil SUM harus naik 3 setelah penyegaran.','Bagaimana membaca ulang sumber?','Segarkan pivot','Mengganti judul','Mengetik total di atas pivot'],
];
function buat(n:number,i:number):Latihan{
  const nama=bahasan[Math.min(n,4)]![0]+' '+['Kios','Pasar','Mal','Uji'][i],a=10000*(i+1);
  const data=tabel(['Cabang','Kategori','Omzet'],['Bogor','Buku',a],['Solo','Buku',12000],['Bogor','Pena',8000],['Solo','Pena',15000]);
  const ganti={C2:17000},arah='Apa yang perlu dikelompokkan dan angka mana yang diringkas?';
  if(n===0)return {nama,data,ganti,arah,perintah:'Jadikan A1:C5 tabel bernama Gerai untuk sumber pivot tanpa mengubah transaksi.',
    aksi:[{t:'tabel',di:'A1:C5',nama:'Gerai'}],cek:[tetap('A1:C5'),{c:'tabel',meliputi:'A1:C5',nama:'Gerai'}],
    cara:'Pilih semua transaksi beserta judul. Buka Data lalu Jadikan tabel.',jawaban:'Pakai area A1:C5 dan nama Gerai di Jadikan tabel. Tekan Buat tabel.',
    keliru:[salah({t:'tabel',di:'A1:C4',nama:'Gerai'},'rentang-kurang','Sumber belum mencakup penjualan terakhir. Sertakan baris 5.','A5:C5')]};
  const matriks=n===2||n===5,baru=n===5,segarkan=n>=4,hitung=n===3;
  const pivot:Pivot={id:'p1',sumber:baru?'A1:C6':'A1:C5',di:'E1',baris:['Cabang'],kolom:matriks?['Kategori']:[],nilai:[{kolom:'Omzet',ringkas:hitung?'COUNT':'SUM'}],saring:{}};
  const aksi:Aksi[]=[{t:'pivot',pivot}],cek:Cek[]=[tetap(n===4?'A1:C4':'A1:C5')];
  if(n===4){
    aksi.push(isi('C5',22000));cek.push(tetap('A5:B5'),{c:'nilai',di:'C5',harap:22000});
  }
  if(baru){
    aksi.push(isi('A6','Bogor'),isi('B6','Pena'),isi('C6',5000));cek.push({c:'nilai',di:'A6:C6',harap:['Bogor','Pena',5000]});
  }
  const lama=[...aksi];
  if(segarkan){
    aksi.push({t:'segarkan'});cek.push({c:'jejak',aksi:['segarkan'],pesan:'Segarkan pivot sesudah memperbarui sumber.'});
  }
  const total=hitung?4:a+35000+(baru?5000:n===4?7000:0);
  cek.push({c:'pivot',baris:pivot.baris,kolom:pivot.kolom,nilai:pivot.nilai,segar:true,tanpaSaring:true,hasil:{Total:total,...(matriks?{'Bogor|Pena':baru?13000:8000}:{})}});
  const susunan=`Pivot ${pivot.sumber} di E1, Baris Cabang${matriks?', Kolom Kategori':''}, ${hitung?'COUNT':'SUM'} Omzet.`;
  const tambah=baru?' Tambah Bogor, Pena, 5000 di A6:C6 lalu segarkan.':n===4?' Ubah C5 menjadi 22000 lalu segarkan.':'';
  return {nama,data,ganti,arah,perintah:susunan+tambah,aksi,cek,cara:'Pilih PivotTable di Analisis. Cantumkan judul dalam rentang dan tempatkan hasil di luar sumber.',
    jawaban:susunan+' Tekan Buat pivot.'+tambah,keliru:[segarkan?salah(lama,'belum-segar','Perubahan sudah tercatat. Gunakan Segarkan semua pivot untuk menyinkronkan hasil.','E1')
      :salah({t:'pivot',pivot:{...pivot,nilai:[{kolom:'Omzet',ringkas:hitung?'SUM':'COUNT'}]}},'ringkasan-salah','Ringkasan tertukar. Periksa apakah yang diminta nominal atau jumlah transaksi.','E1')]};
}
const p=(n:number)=>praktik('pivot',bahasan[n]!,i=>buat(n,i),'Di Excel gunakan Sisipkan lalu PivotTable. Sesudah koreksi gunakan Analisis PivotTable lalu Refresh.');
export default susun(25,'Gerai Bogor dan Solo menjual dua kategori. Ringkas transaksi berdasarkan cabang dan kategori, lalu periksa dampak penjualan tambahan.',[p(0),p(1),p(2),p(3),p(4)],buat(5,3),['Kapan COUNT berbeda dari SUM?', 'Bagaimana memastikan transaksi yang baru masuk sudah dihitung?']);
