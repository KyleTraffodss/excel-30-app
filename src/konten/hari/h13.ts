import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { seri } from './seri';
import type { Hitung } from './rumus';

const aturan = [
  ['Pesan galat','Jika unit nol, beri teks Cek. Jika cukup, bagi biaya dengan unit.','=A2/B2','=IF(B2=0,"Cek",A2/B2)','Periksa penyebut #DIV/0! sebelum pembagian. Beri petunjuk jika data belum tersedia.','`=IF(D2=0,"Tunggu",E2/D2)` menunda pembagian saat D2 nol.','#DIV/0!','Penyebut nol'],
  ['Sumber keliru','Bagi biaya dengan unit di B2. Perbaiki rumus yang membaca judul.','=A2/B1','=A2/B2','Bandingkan alamat di bilah rumus dengan kepala kolom. Pembagian dengan teks biasa memicu #VALUE!.','Jika F1 adalah judul, `=D2/F1` harus diperiksa terhadap alamat F2.','#VALUE!','Judul dipakai sebagai angka'],
  ['Rujukan rusak','Ganti referensi yang putus agar biaya dibagi unit melalui alamat sel.','=A2/#REF!','=A2/B2','Periksa #REF! setelah perubahan struktur. Temukan kembali kolom yang dimaksud dari judulnya.','Ganti alamat yang terhapus dengan E3 bila E3 adalah jumlah yang benar.','#REF!','Alamat hilang'],
  ['IFERROR','Gunakan IFERROR untuk menampilkan Cek jika pembagian gagal. Selain itu hitung biaya per unit.','=A2/B2','=IFERROR(A2/B2,"Cek")','Gunakan IFERROR setelah sumber kesalahan dipahami. Tampilkan pesan yang mendorong pemeriksaan.','`=IFERROR(E4/F4,"Periksa")` menandai semua galat dengan pesan yang sama.','IFERROR','Penanda semua galat'],
  ['Uji regresi','Jika unit nol, beri Cek. Jika tidak, bagi biaya dengan unit agar koreksi di B2 ikut dihitung.','=A2/4','=IF(B2=0,"Cek",A2/B2)','Uji rumus dengan nilai biasa dan nilai batas. Hasil benar pada satu contoh dapat menyembunyikan angka tetap.','Jika jumlah 3 diubah ke 6 dan biaya tetap, biaya per unit semestinya turun setengah.','Hasil tidak berubah','Penyebut diketik tetap'],
] as const;
function buat(n:number,i:number):Hitung {
  const [nama,tujuan,lama,rumus,cara]=aturan[n]!,biaya=48000+12000*i,unit=n===0||n===3?0:i+4;
  return { nama:nama+' '+['Kelas','Tiket','Sewa'][i],data:tabel(['Biaya','Unit','Per unit'],[biaya,unit,lama]),di:'C2',perintah:'Perbaiki C2. '+tujuan,
    rumus,harap:unit?biaya/unit:'Cek',ubah:{B2:8},sesudah:biaya/8,varian:{A2:60000,B2:5},jaga:['A1:C1','A2:B2'],rujuk:['A2:B2'],fungsi:n===3?['IFERROR']:undefined,
    cek:n===4?[{c:'mutasi',di:'C2',ubah:{B2:0},harap:'Cek'}]:[],arah:'Apakah kedua alamat berisi angka dan pembaginya valid?',cara,salah:'=A2+B2',umpan:'Penjumlahan menghilangkan gejala tetapi biaya per unit harus memakai pembagian.' };
}
function p(n:number){
  const [nama,tujuan,,,cara,contoh,gejala,arti]=aturan[n]!;
  return seri('audit',nama,tujuan,cara,contoh,i=>buat(n,i),['Apa yang sesuai dengan kasus '+gejala+'?',arti,'Kolom kurang lebar','Lebar tidak memperbaiki rumus.','Warna sel','Format tidak memperbaiki referensi.']);
}
const bukti:Latihan={
  nama:'Audit tagihan',data:tabel(['Biaya','Unit','Per unit'],[12000,0,'=A2/B2'],[45000,3,'=A3/#REF!']),
  perintah:'Perbaiki C2:C3. Bagi biaya dengan unit. Saat unit nol tampilkan Cek. Biarkan galat teks terlihat jika unit salah tipe.',
  aksi:[isi('C2','=IF(B2=0,"Cek",A2/B2)'),{t:'salin',dari:'C2',ke:'C3'}],ganti:{A3:32000,B3:4},
  cek:[tetap('A1:B3'),tetap('C1'),{c:'nilai',di:'C2:C3',harap:['Cek',15000]},{c:'rumus',di:'C2:C3',seragam:true,larang:['IFERROR']},
    {c:'mutasi',di:'C2:C3',ubah:{B2:4,B3:0},harap:[3000,'Cek']},{c:'mutasi',di:'C2',ubah:{B2:'salah'},harap:{galat:'#VALUE!'}}],
  arah:'Kondisi mana yang benar-benar ingin ditangani?',cara:'Uji nol memakai IF. Biarkan cabang lain melakukan pembagian biasa.',
  jawaban:'Ketik `=IF(B2=0,"Cek",A2/B2)` di C2 lalu salin ke C3.',
  keliru:[salah(isi('C2','=IFERROR(A2/B2,"Cek")'),'galat-disembunyikan','Semua galat termasuk teks tertutup. Periksa hanya kondisi nol.','C2'),salah(isi('C3',15000),'nilai-tempel','C3 masih berisi nilai tetap. Gunakan alamat biaya dan unit.','C3')],
};
export default susun(13,'Audit biaya menemukan beberapa baris bermasalah. Perbaiki penyebab yang diketahui dan pertahankan bukti ketika input lain rusak.',[p(0),p(1),p(2),p(3),p(4)],bukti,['Kapan IFERROR berisiko menyembunyikan masalah?', 'Data apa yang harus diuji lagi setelah perbaikan?']);
