import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { praktik, type Panduan } from './terapan';
import { hitung } from './rumus';

const judul:Panduan[]=[
  ['Muat CSV','Pilih pemisah yang benar lalu periksa judul, jumlah baris dan tipe angka setelah pemuatan.','Baris Buku,15 dengan pemisah koma menjadi dua sel.','Apa tanda pemisah salah?','Satu baris menumpuk di satu sel','Judul terbagi ke kolom yang benar','Unit menjadi angka'],
  ['Tipe data','Simpan kode sebagai teks bila setiap digit penting. Ubah kolom jumlah menjadi angka untuk perhitungan.','Nomor 0024 harus tetap empat digit, sedangkan jumlah 24 bisa dihitung.','Apa tipe untuk kode 0008?','Teks','Tanggal','Persen'],
  ['Bersihkan impor','Rapikan spasi pada salinan sebelum menggabungkan dua tabel. Periksa sumber tetap utuh.','TRIM mengubah dua spasi di antara nama menjadi satu.','Mengapa membersihkan kunci?','Supaya spasi tambahan tidak merusak pencarian','Agar baris berkurang','Agar semua menjadi angka'],
  ['Append dan Merge','Append menambah baris dari sumber dengan kolom sepadan. Merge menambahkan kolom lewat kunci yang cocok.','Gabungkan baris Januari dan Februari dahulu lalu cari nama produk dari kode.','Apa yang dipakai untuk menambah nama dari tabel master?','Merge menggunakan kunci','Append judul','Menghapus transaksi'],
  ['Muat ulang','Di simulasi ini, tambahkan baris sumber lalu segarkan pivot dan cocokkan total. Di Excel, periksa langkah Power Query sebelum Refresh All.','Jika jumlah sumber naik dari 2 ke 3 baris, hitung ulang total untuk semua 3 transaksi.','Apa yang harus diperiksa sesudah Refresh?','Jumlah baris dan total','Warna grafik saja','Posisi tombol'],
];
function buat(n:number,i:number):Latihan{
  const nama=judul[Math.min(n,4)]![0]+' '+['Warung','ATK','Pasar','Final'][i],arah='Apa yang harus cocok dengan berkas sumber?';
  if(n===0){
    const [a,b]=[['Teh','Kopi'],['Pena','Kertas'],['Roti','Keju']][i]!,x=[3,6,7][i]!,y=[5,12,4][i]!,file='h27-p1-'+'abc'[i]+'.csv';
    return {nama,data:{D1:'Catatan'},perintah:`Impor ${file} mulai A1 dengan pemisah koma. Periksa dua produk dan dua nilai Unit. Jaga D1.`,
      aksi:[{t:'isiBanyak',di:'A1',baris:[['Produk','Unit'],[a!,String(x)],[b!,String(y)]]}],
      cek:[tetap('D1'),{c:'nilai',di:'A1:B3',harap:[['Produk','Unit'],[a!,x],[b!,y]]},{c:'jejak',aksi:['isiBanyak'],pesan:'Impor CSV atau tempel satu blok sekaligus.'}],
      arah,cara:'Unduh berkas latihan. Pilih A1 lalu Analisis dan Impor atau ekspor CSV / XLSX. Biarkan pilihan semua teks nonaktif.',
      jawaban:`Pilih ${file}, gunakan koma lalu Impor CSV. Alternatif tempel tiga baris bertab mulai A1.\nProduk\tUnit\n${a}\t${x}\n${b}\t${y}`,
      ganti:{D1:'Pemeriksaan'},keliru:[salah(isi('A1','Produk,Unit'),'tipe-salah','Dua judul berada dalam satu kotak. Pilih pemisah koma saat mengimpor.','A1')]};
  }
  if(n===1)return {nama,data:tabel(['Kode','Jumlah'],[12+i,String(7+i)]),perintah:`Kembalikan kode A2 menjadi 00${12+i} sebagai teks. Ubah jumlah B2 menjadi angka ${7+i}.`,
    aksi:[isi('A2',"'00"+(12+i)),isi('B2',7+i)],cek:[tetap('A1:B1'),{c:'nilai',di:'A2:B2',harap:['00'+(12+i),7+i]}],arah,
    cara:'Awali kode dengan petik tunggal. Ketik ulang jumlah dengan angka saja.',jawaban:`Ketik '00${12+i} di A2 lalu ${7+i} di B2.`,
    ganti:{A3:'0016',B3:9},keliru:[salah(isi('B2',7+i),'tipe-salah','Unit sudah menjadi angka. Pulihkan nol pada kode di A2.','A2')]};
  if(n===2)return hitung({nama,data:tabel(['Nama asli','Bersih'],['  Toko   '+['Sari','Dewi','Mega'][i]+'  ']),perintah:'Rapikan spasi nama A2 di B2 memakai TRIM. Jangan ubah nama asli.',
    rumus:'=TRIM(A2)',di:'B2',fungsi:['TRIM'],harap:'Toko '+['Sari','Dewi','Mega'][i],ubah:{A2:'  Jaya  Raya '},sesudah:'Jaya Raya',varian:{A2:'   Baru  Lama '},jaga:['A1:B1','A2'],arah,cara:'Gunakan TRIM pada satu sel sumber.',salah:'=A2',umpan:'Spasi lama masih ikut. Bersihkan sebelum mencocokkan.'});
  if(n===3){return {
    nama,data:tabel(['Kode','Unit','Nama',null,'Kode','Master'],['A',2,'=XLOOKUP(A2,E2:E3,F2:F3)',null,'A','Kopi'],[null,null,null,null,'B','Teh'],[],['Februari'],['B',3+i]),
    perintah:'Salin transaksi Februari A6:B6 di bawah Januari mulai A3. Di C3 cari nama dengan XLOOKUP dari E2:F3.',
    aksi:[{t:'salin',dari:'A6:B6',ke:'A3'},isi('C3','=XLOOKUP(A3,E2:E3,F2:F3)')],ganti:{B6:12},
    cek:[tetap('A1:F2'),tetap('E3:F3'),tetap('A6:B6'),{c:'nilai',di:'A3:C3',harap:['B',3+i,'Teh']},{c:'rumus',di:'C3',fungsi:[['XLOOKUP']]},{c:'mutasi',di:'C3',ubah:{A3:'A'},harap:'Kopi'}],
    arah,cara:'Tambahkan baris terlebih dahulu, kemudian cari nama dengan kunci A3.',jawaban:'Salin A6:B6 ke A3. Isi C3 dengan `=XLOOKUP(A3,E2:E3,F2:F3)`.',
    keliru:[salah(isi('C3','Teh'),'nilai-tempel','C3 belum terhubung ke tabel master. Gunakan kode sebagai kunci.','C3'),salah(isi('C3','=A3'),'referensi-salah','C3 baru membaca kode. Kembalikan nama dari F2:F3.','C3')]};
  }
  return {nama,data:tabel(['Bulan','Unit'],['Jan',4+i],[],[],[],['Feb',7]),perintah:'Buat pivot A1:B3 di D1. Baris Bulan, nilai SUM Unit. Salin A6:B6 ke A3 lalu segarkan.',
    aksi:[{t:'pivot',pivot:{id:'p1',sumber:'A1:B3',di:'D1',baris:['Bulan'],kolom:[],nilai:[{kolom:'Unit',ringkas:'SUM'}],saring:{}}},{t:'salin',dari:'A6:B6',ke:'A3'},{t:'segarkan'}],
    cek:[tetap('A1:B2'),tetap('A6:B6'),{c:'nilai',di:'A3:B3',harap:['Feb',7]},{c:'pivot',baris:['Bulan'],nilai:[{kolom:'Unit',ringkas:'SUM'}],hasil:{Total:11+i},segar:true},
      {c:'jejak',aksi:['segarkan'],pesan:'Segarkan pivot setelah menambah data.'}],
    arah,cara:'Sisakan satu baris kosong pada sumber awal dan isi dengan transaksi Februari. Buka Analisis.',
    jawaban:'Buat PivotTable sumber A1:B3, tujuan D1, baris Bulan, SUM Unit. Salin A6:B6 ke A3. Tekan Segarkan semua pivot.',
    ganti:{B2:12},keliru:[salah({t:'salin',dari:'A6:B6',ke:'A3'},'ringkasan-salah','Data dua bulan tersedia. Buat dan segarkan pivot di D1.','D1')]};
}
const p=(n:number)=>praktik('impor',judul[n]!,i=>buat(n,i),'Di Excel gunakan Data, Dari Teks/CSV lalu Transformasi Data. Di Power Query gunakan Tambahkan atau Gabungkan, tutup dan muat, lalu Refresh All.');
export default susun(27,'Muat berkas CSV lokal. Latihan berikutnya menyimulasikan penambahan dan penggabungan di lembar. Langkah muat ulang memakai pivot. Koneksi Power Query asli perlu diuji di Excel.',[p(0),p(1),p(2),p(3),p(4)],buat(5,3),['Apa perbedaan append dan merge?', 'Apa yang terjadi jika kunci mengandung spasi tambahan?']);
