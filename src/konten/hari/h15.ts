import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { seri } from './seri';

const tugas=[
  ['LEN','hitung panjang kode termasuk tanda hubung','=LEN(A2)',(s:string)=>s.length,'LEN menghitung seluruh karakter termasuk spasi dan tanda baca.','Panjang AB-7 adalah 4.','Semua karakter','Hanya huruf'],
  ['LEFT','ambil tiga karakter lokasi dari kiri','=LEFT(A2,3)',(s:string)=>s.slice(0,3),'LEFT mengambil sejumlah karakter dari sisi kiri. Abaikan tanda pemisah.','`=LEFT("SBY-1",3)` menghasilkan SBY.','Tiga karakter awal','Tiga karakter akhir'],
  ['RIGHT','ambil satu huruf kategori dari kanan','=RIGHT(A2,1)',(s:string)=>s.slice(-1),'RIGHT mengambil karakter terakhir sejumlah yang ditentukan.','`=RIGHT("A-45",2)` menghasilkan 45 sebagai teks.','Satu karakter akhir','Karakter pertama'],
  ['MID','ambil tiga digit di posisi kelima sebagai teks','=MID(A2,5,3)',(s:string)=>s.slice(4,7),'MID meminta teks, posisi awal berbasis satu, lalu panjang bagian yang diambil.','`=MID("AA-082",4,3)` menghasilkan 082.','Posisi awal dan panjang','Awal dan akhir'],
  ['Panjang kode','beri label Pas bila panjang 9, selain itu Cek','=IF(LEN(A2)=9,"Pas","Cek")',(s:string)=>s.length===9?'Pas':'Cek','Bandingkan LEN dengan panjang yang diharapkan. Uji juga contoh yang kekurangan satu digit.','Kode XX-345 berisi enam karakter.','Bandingkan jumlah karakter','Ubah kode menjadi angka'],
] as const;
function p(n:number){
  const [nama,tujuan,rumus,fn,cara,contoh,benar,x]=tugas[n]!;
  return seri('teks',nama,tujuan,cara,contoh,i=>{
    const awal=['JKT-042-A','BDG-007-C',n===4?'SBY-21-X':'SBY-021-X'][i]!,ubah=n===4?'MDN-22-Z':'MDN-890-Z';
    return {nama:nama+' '+['Barat','Pusat','Timur'][i],data:tabel(['Kode','Hasil'],[awal]),di:'B2',perintah:'Di B2, '+tujuan+' dengan rumus dari A2.',
      rumus,harap:fn(awal),ubah:{A2:ubah},sesudah:fn(ubah),varian:{A2:'SMG-005-K'},jaga:['A1:B1','A2'],fungsi:[n===4?'LEN':nama],
      arah:'Di posisi mana tanda hubung pertama?',cara,salah:'=A2',umpan:'B2 menyalin seluruh kode. Pilih fungsi yang mengambil bagian sesuai tugas.'};
  },['Bagian mana yang diperiksa dengan '+nama+'?',benar,x,'Arah atau urutan argumen berbeda.','Warna kode','Fungsi teks bekerja pada isi.']);
}
const bukti:Latihan={
  nama:'Pemisahan kode',data:tabel(['Kode','Lokasi','Nomor','Kategori'],['JKT-042-A']),perintah:'Pisahkan kode A2 dengan rumus di B2:D2. Ambil lokasi, tiga digit nomor sebagai teks, lalu kategori.',
  aksi:[isi('B2','=LEFT(A2,3)'),isi('C2','=MID(A2,5,3)'),isi('D2','=RIGHT(A2,1)')],ganti:{A2:'SRG-008-G'},
  cek:[tetap('A1:D1'),tetap('A2'),{c:'nilai',di:'B2:D2',harap:['JKT','042','A']},{c:'rumus',di:'B2:D2'},
    {c:'mutasi',di:'B2:D2',ubah:{A2:'DPS-009-X'},harap:['DPS','009','X']}],
  arah:'Berapa karakter sebelum dan sesudah setiap tanda hubung?',cara:'Pilih LEFT untuk lokasi, MID untuk nomor dan RIGHT untuk kategori.',
  jawaban:'B2 berisi `=LEFT(A2,3)`. C2 berisi `=MID(A2,5,3)`. D2 berisi `=RIGHT(A2,1)`.',
  keliru:[salah(isi('C2',42),'tipe-salah','Nomor di C2 kehilangan digit awal. Ambil teks tengah langsung dari kode.','C2'),salah(isi('B2','=LEFT(A2,4)'),'posisi-karakter','Tanda hubung ikut di lokasi. Kurangi panjang potongan kiri.','B2')],
};
export default susun(15,'Gudang memakai pola tiga huruf lokasi, tiga digit nomor dan satu huruf kategori yang dipisahkan tanda hubung.',[p(0),p(1),p(2),p(3),p(4)],bukti,['Mengapa nomor harus tetap teks?', 'Apakah panjang yang benar menjamin tanda hubung berada di tempatnya?']);
