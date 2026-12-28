import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { praktik, type Panduan } from './terapan';
import { hitung } from './rumus';
import type { Aksi } from '@/inti/aksi';

const dasar:Panduan[]=[
  ['Urut bertingkat','Pilih semua kolom termasuk ID. Urutkan menurut kunci utama lalu tambahkan tingkat kedua untuk nilai yang sama.','Kelompokkan kota lalu urutkan harga dalam tiap kota.','Apa yang dipilih untuk menjaga pasangan data?','Seluruh tabel','Satu kolom saja','Baris terakhir'],
  ['Saringan','Saring dari panah judul untuk menampilkan hanya baris yang cocok. Tampilkan semua baris untuk membatalkan.','Pilih Lunas untuk menyembunyikan pesanan Tempo.','Ke mana baris yang tidak cocok?','Disembunyikan sementara','Dihapus','Dijumlahkan'],
  ['Tabel Excel','Sertakan satu baris judul unik. Pakai nama tabel tanpa spasi agar mudah dirujuk.','Area C2:E8 bisa diberi nama Penjualan.','Apa syarat kepala tabel?','Setiap judul berbeda','Semua judul sama','Judul kosong'],
  ['Referensi terstruktur','Tulis nama tabel dan judul kolom dalam kurung siku. Rumus dapat mengikuti perubahan ukuran tabel.','`=SUM(Stok[Unit])` menjumlahkan kolom Unit di tabel Stok.','Apa arti Stok[Unit]?','Kolom Unit di tabel Stok','Nama lembar Unit','Satu sel bernama Stok'],
  ['Baris baru','Ketik tepat di bawah baris terakhir tabel agar cakupannya meluas. Periksa total setelah penambahan.','Jika baris akhir di 8, masukkan transaksi berikutnya mulai baris 9.','Di mana menambah transaksi?','Tepat di bawah tabel','Menimpa judul','Setelah dua baris kosong'],
];
function buat(n:number,i:number):Latihan{
  const [label,,contoh]=dasar[n]!,nama=label+' '+['Lokal','Agen','Toko','Audit'][i],jenis=i===1?'Tempo':'Lunas',a=10000*(i+1);
  const data=tabel(['ID','Status','Tanggal','Nilai'],['P4','Tempo',{v:46033,g:{fmt:'dd/mm/yyyy'}},a],['P1','Lunas',{v:46032,g:{fmt:'dd/mm/yyyy'}},20000],['P3','Tempo',{v:46030,g:{fmt:'dd/mm/yyyy'}},30000],['P2','Lunas',{v:46029,g:{fmt:'dd/mm/yyyy'}},40000]);
  const di='A1:D5',meta={tabel:[{nama:'Pesanan',area:di}]},ganti={D2:88000},arah='Apakah seluruh transaksi dan judul sudah tercakup?';
  if(n===0){
    const arah2=i===1?'turun':'naik',kunci:Extract<Aksi,{t:'urut'}>['kunci']=[{kolom:'B',arah:'naik'},{kolom:'C',arah:arah2}];
    return {nama,data,perintah:'Urutkan A1:D5 menurut Status naik lalu Tanggal '+arah2+'. Jaga pasangan ID dan nilai.',aksi:[{t:'urut',di,kunci,kepala:true}],
      cek:[tetap('A1:D1'),{c:'urut',di:'A2:D5',kunci}],ganti,arah,cara:'Di Data buka Urutkan bertingkat. Centang baris pertama sebagai judul.',
      jawaban:'Pilih A1:D5. Urutkan bertingkat menurut Status naik. Tambah tingkat Tanggal '+arah2+', lalu Urutkan.',
      keliru:[salah({t:'urut',di,kunci:[{kolom:'C',arah:'naik'}],kepala:true},'urutan','Tanggal didahulukan. Kelompokkan status terlebih dahulu.','B2:C5')]};
  }
  if(n===1){
    const filter=(nilai:string):Aksi=>({t:'filter',di,syarat:{B:{jenis:'daftar',nilai:[nilai]}}});
    return {nama,data,perintah:'Tampilkan hanya pesanan '+jenis+' dengan saringan di kolom Status.',aksi:[filter(jenis)],cek:[tetap(di),{c:'filter',terlihat:i===1?[2,4]:[3,5]}],ganti,arah,
      cara:'Pilih data, aktifkan saringan lalu buka panah di Status.',jawaban:'Pasang saringan pada A1:D5. Pilih hanya '+jenis+' dari panah kolom B.',
      keliru:[salah(filter(i===1?'Lunas':'Tempo'),'syarat-salah','Status yang dipilih terbalik. Periksa pilihan saringan B.','B1')]};
  }
  if(n===2)return {nama,data,perintah:'Buat tabel bernama Pesanan dari A1:D5 termasuk judul.',aksi:[{t:'tabel',di,nama:'Pesanan'}],cek:[tetap(di),{c:'tabel',meliputi:di,nama:'Pesanan'}],ganti,arah,
    cara:'Pilih data lalu buka Data dan Jadikan tabel.',jawaban:'Pada Jadikan tabel, isi area A1:D5 dan nama Pesanan. Tekan Buat tabel.',
    keliru:[salah({t:'tabel',di:'A1:D4',nama:'Pesanan'},'rentang-kurang','Baris pesanan terakhir belum masuk. Perluas sampai baris 5.','A5:D5')]};
  if(n===3)return {...hitung({nama,data,di:'F2',perintah:'Jumlahkan kolom Nilai tabel Pesanan di F2 dengan SUM dan referensi terstruktur.',rumus:'=SUM(Pesanan[Nilai])',harap:a+90000,ubah:{D5:50000},sesudah:a+100000,varian:ganti,jaga:[di],fungsi:['SUM'],
    arah,cara:'Gunakan nama tabel Pesanan diikuti nama kolom Nilai dalam kurung siku.',salah:'=SUM(D2:D4)',umpan:'Baris terakhir terlewat. Gunakan nama tabel dan kolom.'}),meta};
  return {nama,data:{...data,F2:'=SUM(Pesanan[Nilai])'},meta,perintah:'Tambah pesanan di baris 6. Isi A6 dengan P5 dan D6 dengan 15000. Pastikan total F2 mengikuti.',
    aksi:[isi('A6','P5'),isi('D6',15000)],cek:[tetap(di),tetap('F2'),{c:'tabel',meliputi:'A1:D6',nama:'Pesanan'},{c:'nilai',di:'A6',harap:'P5'},{c:'nilai',di:'D6',harap:15000},{c:'nilai',di:'F2',harap:a+105000}],ganti,
    arah,cara:contoh,jawaban:'Ketik P5 di A6 kemudian 15000 di D6. Lihat perubahan F2.',keliru:[salah(isi('A7','P5'),'rentang-kurang','A7 menyisakan baris kosong. Mulai tepat di bawah tabel.','A7')]};
}
const p=(n:number)=>praktik('tabel-data',dasar[n]!,i=>buat(n,i),'Gunakan tab Data untuk urutan dan saringan. Untuk membuat tabel, gunakan Sisipkan lalu Tabel.');
export default susun(22,'Pesanan marketplace perlu dikelompokkan tanpa memisahkan ID dari tanggal dan nilainya. Buat tabel untuk menampung transaksi baru.',[p(0),p(1),p(2),p(3),p(4)],buat(0,3),['Mengapa mengurutkan satu kolom saja berisiko?', 'Bagaimana memeriksa total setelah menambah baris?']);
