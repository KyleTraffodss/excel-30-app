import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { hitung, type Hitung } from './rumus';
import { proyek } from './proyek';
import { seri } from './seri';

const tema=[
  ['Gabung master','ambil nama SKU G2 dari A:B, tampilkan Asing bila tidak ditemukan','=XLOOKUP(G2,A2:A3,B2:B3,"Asing")','Gunakan kode unik sebagai penghubung antara transaksi dan katalog. Sisakan tanda untuk kode yang tidak dikenal.','`=XLOOKUP(D2,A2:A5,B2:B5,"Cek")` mencari nama.','SKU produk','Nomor baris'],
  ['Barang masuk','jumlahkan barang masuk untuk SKU G2','=SUMIF(D2:D5,G2,E2:E5)','Gunakan kode transaksi sebagai kriteria dan kolom masuk untuk jumlahnya.','Barang A masuk 5 lalu 3, total masuk 8.','Jumlah kolom masuk','Jumlah seluruh transaksi'],
  ['Barang keluar','jumlahkan barang keluar untuk SKU G2','=SUMIF(D2:D5,G2,F2:F5)','Pengeluaran disimpan sebagai nilai positif pada kolom tersendiri. Kurangi dari stok ketika merekap.','Dua pengiriman 2 dan 4 unit berarti keluar 6.','Jumlah kolom keluar','Jumlah kolom masuk'],
  ['Stok minimum','beri label Pesan bila stok akhir G2 kurang dari 10, selain itu Aman','=IF(XLOOKUP(G2,A2:A3,C2:C3)+SUMIF(D2:D5,G2,E2:E5)-SUMIF(D2:D5,G2,F2:F5)<10,"Pesan","Aman")','Hitung stok awal ditambah masuk dikurangi keluar. Bandingkan hasilnya dengan batas minimal.','Awal 5, masuk 7 dan keluar 4 berarti tersisa 8.','Bandingkan stok akhir','Bandingkan masuk saja'],
  ['Kode asing','beri label Asing jika SKU G2 belum ada di A2:A3, selain itu Terdaftar','=IF(COUNTIF(A2:A3,G2)=0,"Asing","Terdaftar")','Cari kunci yang jumlah kecocokannya nol dalam master. Laporkan kodenya sebelum memasukkan transaksi ke rekap.','Jika kode M tidak ada dalam master A dan B, pisahkan transaksi M.','Nol kecocokan','Satu kecocokan'],
] as const;
const data=(kode:string)=>tabel(['SKU','Nama','Awal','Kode','Masuk','Keluar','Cari','Hasil'],['A','Beras',7,'A',5,0,kode],['B','Gula',15,'B',0,3], [null,null,null,'A',0,4],[null,null,null,'X',6,0]);
function buat(n:number,i:number):Hitung{
  const [nama,tugas,rumus,cara]=tema[n]!,k=i%2===0?'A':n===4||n===0?'X':'B';
  const hasil=(s:string)=>s==='X'?'Asing':(s==='A'?['Beras',5,4,'Pesan','Terdaftar']:['Gula',0,3,'Aman','Terdaftar'])[n]!;
  return {nama:nama+' '+['Toko','Grosir','Ritel','Audit'][i],data:data(k),di:'H2',perintah:'Di H2, '+tugas+' menggunakan rumus.',rumus,
    harap:hasil(k),ubah:{G2:'B'},sesudah:hasil('B'),varian:{G2:'A'},jaga:['A1:G5','H1'],rujuk:['G2'],
    cek:[{c:'mutasi',di:'H2',ubah:{G2:'A',E2:9,F4:1},harap:['Beras',9,1,'Aman','Terdaftar'][n]!}],
    arah:'Kolom mana yang menjadi kunci dan mana yang memuat nilai?',cara,salah:'=G2',umpan:'H2 hanya mengulang kode. Baca master atau riwayat transaksi.'};
}
function p(n:number){
  const [nama,tujuan,,,contoh,benar,x]=tema[n]!;
  return seri('model-laporan',nama,tujuan,tema[n]![3],contoh,i=>buat(n,i),['Apa dasar untuk '+nama+'?',benar,x,'Tidak mewakili data yang dibutuhkan.','Hapus baris sumber','Sumber diperlukan untuk pelacakan.']);
}
const stok:Latihan={
  nama:'Laporan stok',data:{...data('A'),G1:'SKU',G3:'B',H1:'Akhir',I1:'Kode asing'},
  perintah:'Di H2:H3 hitung stok akhir SKU G2:G3 dari C dan transaksi D:F. Di I2:I5 tampilkan kode D yang asing atau teks kosong. Gunakan rumus.',
  aksi:[isi('H2','=C2+SUMIF(D$2:D$5,G2,E$2:E$5)-SUMIF(D$2:D$5,G2,F$2:F$5)'),{t:'salin',dari:'H2',ke:'H3'},isi('I2','=IF(COUNTIF(A$2:A$3,D2)=0,D2,"")'),{t:'salin',dari:'I2',ke:'I3:I5'}],
  cek:[tetap('A1:G5'),tetap('H1:I1'),{c:'nilai',di:'H2:H3',harap:[8,12]},{c:'nilai',di:'I2:I5',harap:['','','','X']},{c:'rumus',di:'H2:H3',seragam:true},{c:'rumus',di:'I2:I5',seragam:true},
    {c:'mutasi',di:'H2:H3',ubah:{D5:'B',F4:2},harap:[10,18]},{c:'mutasi',di:'I2:I5',ubah:{D4:'Y',D5:'B'},harap:['','','Y','']}],
  ganti:{C2:11,E2:3},arah:'Bagaimana menghitung stok sambil menjaga transaksi asing tetap terlihat?',cara:'Gunakan dua SUMIF untuk arus barang. Pakai COUNTIF terpisah untuk setiap kode transaksi.',
  jawaban:'H2 berisi `=C2+SUMIF(D$2:D$5,G2,E$2:E$5)-SUMIF(D$2:D$5,G2,F$2:F$5)`. Salin ke H3. I2 berisi `=IF(COUNTIF(A$2:A$3,D2)=0,D2,"")`. Salin sampai I5.',
  keliru:[salah(isi('H2','=C2+E2'),'syarat-kurang','H2 mengabaikan pengeluaran A di baris lain. Kelompokkan berdasarkan SKU.','H2'),salah(isi('I5','X'),'nilai-tempel','X tertulis tetap. Uji keberadaan kode dalam master memakai rumus.','I5')],
};
const pr=proyek(3,'Rekonsiliasi stok','Periksa katalog, rekap arus barang dan serahkan daftar transaksi yang memerlukan tindak lanjut.',[
  ['lookup','Katalog',hitung(buat(0,3)),tema[0][3],tema[0][4],20],
  ['agregat-bersyarat','Masuk',hitung(buat(1,3)),tema[1][3],tema[1][4],20],
  ['agregat-bersyarat','Keluar',hitung(buat(2,3)),tema[2][3],tema[2][4],20],
  ['model-laporan','Stok dan pengecualian',{...stok,nama:'Stok akhir gerai',data:{...stok.data,B2:'Pensil',B3:'Kertas'}},tema[3][3],tema[3][4],40],
]);
export default susun(21,'Gerai menghitung stok setelah menerima sejumlah barang tanpa kode master yang cocok. Jangan menyembunyikan kode asing.',[p(0),p(1),p(2),p(3),p(4)],stok,['Bagaimana memeriksa stok negatif?', 'Apa tindak lanjut untuk kode asing?'],pr);
