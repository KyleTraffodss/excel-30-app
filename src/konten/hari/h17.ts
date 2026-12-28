import { serialDari } from '@/inti/nilai';
import { susun, tabel } from './awal';
import { hitung, type Hitung } from './rumus';
import { seri } from './seri';

const tema=[
  ['DATE','susun nomor seri dari tahun, bulan dan hari','=DATE(A2,B2,C2)','Tulis tahun empat digit, bulan, lalu hari. Nomor seri dapat diformat menjadi tanggal.','`=DATE(2026,1,5)` berarti 5 Januari 2026.','Tahun, bulan, hari','Hari, bulan, tahun'],
  ['TODAY','hitung hari sejak tanggal mulai A2 sampai hari ini memakai TODAY','=TODAY()-A2','TODAY tidak memakai argumen. Kurangi tanggal mulai untuk memperoleh hari yang telah berlalu.','`=TODAY()+7` menghasilkan tanggal sepekan mendatang.','Tanggal hari ini','Jam dan menit saat ini'],
  ['EOMONTH','ambil nomor seri akhir bulan A2','=EOMONTH(A2,0)','Argumen kedua nol memilih bulan yang sama. Satu memilih bulan berikutnya.','`=EOMONTH(D2,1)` mengambil akhir bulan depan.','Nol untuk bulan berjalan','Satu untuk bulan berjalan'],
  ['NETWORKDAYS','hitung hari kerja Senin sampai Jumat dari A2 hingga B2','=NETWORKDAYS(A2,B2)','Fungsi ini menghitung kedua ujung jika merupakan hari kerja. Sabtu dan Minggu dilewati.','Senin sampai Jumat tanpa hari libur berisi lima hari kerja.','Hari kerja termasuk kedua ujung','Selisih tanggal biasa'],
  ['Daftar libur','hitung hari kerja A2 hingga B2 tanpa hari libur C2','=NETWORKDAYS(A2,B2,C2)','Gunakan argumen ketiga untuk tanggal libur. Libur yang jatuh di akhir pekan tidak mengurangi dua kali.','Senin hingga Jumat dengan Rabu libur memberi empat hari kerja.','Tanggal libur sebagai argumen ketiga','Kurangi satu tanpa memeriksa tanggal'],
] as const;
const jan=(n:number)=>serialDari(2026,1,n);
const t=(v:number)=>({v,g:{fmt:'dd/mm/yyyy'}});
function soal(n:number,i:number):Hitung {
  const [nama,tujuan,rumus,cara]=tema[n]!;
  const data=[
    tabel(['Tahun','Bulan','Hari','Hasil'],[2026,1,i+10]),
    tabel(['Mulai','Durasi',null,'Hasil'],[{f:'=TODAY()-B2',g:{fmt:'dd/mm/yyyy'}},i+3]),
    tabel(['Tanggal',null,null,'Hasil'],[t(jan(5+i))]),
    tabel(['Mulai','Selesai',null,'Hasil'],[t(jan(5+i)),t(jan(9))]),
    tabel(['Mulai','Selesai','Libur','Hasil'],[t(jan(5+i)),t(jan(9)),t(jan(8))]),
  ][n]!;
  const daftar: Hitung['ubah'][] = [{B2:2},{B2:10},{A2:serialDari(2026,2,1)},{B2:jan(12)},{C2:jan(10)}];
  return {
    nama:nama+' '+['Awal','Revisi','Proyek'][i],data,di:'D2',perintah:'Di D2, '+tujuan+' dengan rumus.',rumus,
    harap:[jan(i+10),i+3,jan(31),5-i,4-i][n]!,ubah:daftar[n]!,sesudah:[serialDari(2026,2,i+10),10,serialDari(2026,2,28),6-i,5-i][n]!,
    varian:n===1?{B2:8}:n===0?{C2:16}:{A2:jan(6)},fungsi:[n===4?'NETWORKDAYS':nama],rujuk:['A2'],jaga:['A1:D1','A2:C2'],
    arah:'Pertanyaan meminta tanggal atau banyak hari?',cara,salah:'=A2+100',umpan:'Penambahan tetap mengabaikan kalender. Pilih fungsi tanggal sesuai pertanyaan.',
  };
}
function p(n:number){
  const [nama,tujuan,,,contoh,benar,x]=tema[n]!;
  return seri('tanggal',nama,tujuan,tema[n]![3],contoh,i=>soal(n,i),['Bagaimana menggunakan '+nama+'?',benar,x,'Periksa urutan dan arti masukan kalender.','Ketik teks hasil akhir','Teks tidak mengikuti tanggal sumber.']);
}
const bukti=hitung({
  nama:'Tenggat Januari',data:tabel(['Mulai','Libur','Hari kerja'],[t(jan(19)),t(jan(22))]),di:'C2',perintah:'Hitung hari kerja di C2 mulai A2 hingga akhir bulan yang sama. Kecualikan tanggal libur latihan B2.',
  rumus:'=NETWORKDAYS(A2,EOMONTH(A2,0),B2)',harap:9,ubah:{B2:jan(24)},sesudah:10,varian:{A2:jan(21)},jaga:['A1:C1','A2:B2'],rujuk:['A2:B2'],
  arah:'Bagaimana menentukan hari terakhir tanpa mengetik tanggal tetap?',cara:'Jadikan EOMONTH argumen kedua NETWORKDAYS dan gunakan B2 sebagai hari libur.',
  salah:'=NETWORKDAYS(A2,EOMONTH(A2,0))',umpan:'Hari libur belum dikecualikan. Tambahkan alamat tanggal libur.',
});
export default susun(17,'Tim ingin memperkirakan hari kerja yang tersedia sampai akhir bulan. Gunakan kalender Senin sampai Jumat serta satu hari libur latihan.',[p(0),p(1),p(2),p(3),p(4)],bukti,['Bagaimana bila hari libur jatuh pada Sabtu?', 'Mengapa hasil TODAY bisa berubah besok?']);
