import type { Aksi } from '@/inti/aksi';
import { salah, susun, tabel, tetap, type Latihan } from './awal';
import { praktik, type Panduan } from './terapan';

const topik:Panduan[]=[
  ['Daftar status','Batasi masukan ke daftar pilihan yang dikenal. Uji satu nilai sah dan satu salah eja.','Daftar Baru,Selesai menolak kata Selesaii.','Cara mencegah salah eja?','Pilihan terbatas','Warna saja','Format Rupiah'],
  ['Batas bilangan','Gunakan bilangan bulat dengan batas bawah dan atas untuk jumlah barang. Uji batas dan satu nilai di luar.','Batas 1 sampai 5 menerima 5 dan menolak 6.','Mana yang ditolak batas bulat 1 sampai 5?','2,5','2','5'],
  ['Pesan masukan','Tuliskan petunjuk ringkas tentang isian yang diizinkan. Periksa saat memilih sel.','Pesan Isi 1 sampai 5 menjelaskan rentang sebelum mengetik.','Kapan petunjuk muncul?','Saat memilih sel','Hanya setelah mencetak','Saat membuka berkas lain'],
  ['Sorot nilai','Format bersyarat mengikuti perubahan angka. Tentukan kriteria dan pilih warna yang jelas.','Aturan lebih besar dari 3 menandai 4 tetapi tidak 3.','Mana yang mengikuti koreksi angka?','Format bersyarat','Warna manual','Cetak miring manual'],
  ['Sorot baris','Tulis rumus untuk sel kiri atas pilihan. Kunci kolom penentu dan biarkan baris bergerak.','Pada A3:D8, rumus `=$D3>5` menguji D di tiap baris.','Mengapa kolom dikunci?','Semua sel sebaris membaca sumber sama','Untuk membekukan semua baris','Agar angka berubah menjadi teks'],
];
function buat(n:number,i:number):Latihan{
  const nama=topik[Math.min(n,4)]![0]+' '+['Toko','Loket','Gudang','Audit'][i],data=tabel(['ID','Status','Hari lewat','Unit'],['P1','Tempo',4+i,2],['P2','Lunas',2,5],['P3','Tempo',0,1]);
  const ganti={D3:4},arah='Kolom mana yang menentukan apakah baris perlu diperiksa?',jaga=tetap('A1:D4');
  const daftar:Aksi={t:'validasi',aturan:{di:'B2:B4',jenis:'daftar',a:'Lunas,Tempo'}};
  const cekDaftar={c:'validasi' as const,di:'B2:B4',terima:['Lunas','Tempo'],tolak:['Tunai','Lunass']};
  if(n<3){
    const di=n===0?'B2:B4':'D2:D4',pesan=n===2?'Isi unit 1 sampai 10':'';
    const aturan:Aksi=n===0?daftar:{t:'validasi',aturan:{di,jenis:'bulat',op:'antara',a:'1',b:'10',pesanInput:pesan}};
    return {nama,data,ganti,arah,perintah:n===0?'Batasi B2:B4 dengan daftar Lunas dan Tempo. Tolak status lain.':'Batasi D2:D4 ke bilangan bulat 1 sampai 10.'+(n===2?' Tambahkan petunjuk saat dipilih.':''),
      aksi:[aturan],cek:[jaga,n===0?cekDaftar:{c:'validasi',di,terima:[1,5,10],tolak:[0,11,1.5],pesanInput:n===2}],
      cara:'Pilih area isian. Buka Data lalu Aturan isian.',jawaban:n===0?'Pilih B2:B4. Aturan isian, Daftar, isi Lunas,Tempo lalu Pasang.':'Pilih D2:D4. Aturan isian, bilangan bulat antara 1 dan 10. '+(pesan?'Isi petunjuk '+pesan+'. ':'')+'Tekan Pasang.',
      keliru:[salah({t:'validasi',aturan:{di,jenis:'daftar',a:'Ya,Tidak'}},'syarat-salah','Aturan Ya dan Tidak menolak nilai yang diperlukan. Periksa lagi pilihan atau batas. ',di)]};
  }
  const di=n===3?'C2:C4':'A2:D4',rumus=n===3?'=C2>0':'=AND($C2>0,$B2="Tempo")';
  const aksi:Aksi={t:'formatBersyarat',aturan:{di,aturan:{jenis:'rumus',rumus},gaya:{latar:'#ffe09a'}}};
  return {nama,data,ganti,arah,perintah:(n===5?'Batasi B2:B4 ke daftar Lunas dan Tempo. ':'')+(n===3?'Sorot bersyarat nilai positif di C2:C4.':'Sorot bersyarat seluruh baris A2:D4 bila hari lewat positif dan status Tempo.'),
    aksi:n===5?[daftar,aksi]:[aksi],cek:[jaga,...(n===5?[cekDaftar]:[]),n===3?{c:'sorot',ya:['C2:C3'],tidak:['C4']}:{c:'sorot',ya:['A2:D2'],tidak:['A3:D4']},
      {c:'sorot',ubah:{C2:0,C4:3},ya:[n===3?'C4':'A4:D4'],tidak:[n===3?'C2':'A2:D3']}],
    cara:'Buka Format bersyarat lalu pilih Rumus. Tulis aturan dari baris pertama data.',jawaban:(n===5?'Pasang daftar Lunas,Tempo di B2:B4. ':'')+`Pilih ${di}. Atur Format bersyarat dengan rumus `+'`'+rumus+'` lalu terapkan.',
    keliru:[salah({t:'format',di,gaya:{tebal:true}},'aturan-kurang','Tebal manual tidak mengikuti perubahan. Pasang aturan bersyarat.',di)]};
}
const p=(n:number)=>praktik('validasi',topik[n]!,i=>buat(n,i),'Gunakan Data lalu Validasi Data untuk aturan masukan dan Beranda lalu Pemformatan Bersyarat untuk sorotan.');
export default susun(23,'Tim admin ingin menekan kesalahan status dan menandai pesanan yang sudah lewat tenggat serta belum lunas.',[p(0),p(1),p(2),p(3),p(4)],buat(5,3),['Apa bedanya menolak masukan dan menandai masalah?', 'Bagaimana menguji sorotan setelah pelunasan?']);
