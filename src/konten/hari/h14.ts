import { susun, tabel } from './awal';
import { proyek } from './proyek';
import { hitung, type Hitung } from './rumus';
import { seri } from './seri';

const aturan=[
  ['Parameter','rujuk tarif tetap dari B5','=$B$5','Simpan tarif di satu sel parameter dan pakai referensi absolut.','`=$F$2` selalu membaca F2.','Satu sel bersama','Menyalin nominal tetap'],
  ['Gaji pokok','kalikan jam kerja B2 dengan tarif tetap B5','=B2*$B$5','Kalikan waktu kerja dengan tarif per jam. Biarkan jam berubah menurut baris.','8 jam dengan tarif 15000 memberi 120000.','Jam kali tarif','Jam ditambah tarif'],
  ['Bonus','beri bonus B6 jika hasil mencapai B7 dan hadir minimal 90%, selain itu nol','=IF(AND(C2>=$B$7,D2>=90%),$B$6,0)','Gunakan AND untuk dua syarat wajib. Bayarkan bonus tetap hanya ketika keduanya benar.','Target 8 dan kehadiran tepat 90% memenuhi syarat jika hasil 8.','Keduanya terpenuhi','Salah satu saja cukup'],
  ['Rekap divisi','jumlahkan jam kerja divisi Ritel memakai SUMIF','=SUMIF(A2:A4,"Ritel",B2:B4)','Cari divisi di A. Jumlahkan B hanya untuk baris yang sesuai.','`=SUMIF(E2:E4,"Teknik",F2:F4)` menjumlahkan F untuk Teknik.','Kriteria pada divisi','Kriteria pada jam'],
  ['Audit batas','tulis Ya bila hasil minimal B7 dan hadir minimal 90%, selain itu Tidak','=IF(AND(C2>=$B$7,D2>=90%),"Ya","Tidak")','Uji tepat pada kedua batas. Turunkan salah satu syarat sedikit dan cek apakah bonus gugur.','Dengan batas 80%, bandingkan masukan 79%, 80%, dan 81%.','Uji tepat pada ambang','Hanya menguji nilai tinggi'],
  ['Slip akhir','hitung jam kali tarif ditambah bonus jika hasil minimal B7 dan hadir minimal 90%','=B2*$B$5+IF(AND(C2>=$B$7,D2>=90%),$B$6,0)','Hitung gaji pokok lebih dulu. Tambahkan bonus bersyarat tanpa mengubah parameter.','Gaji 150000 dan bonus 20000 memberi total 170000.','Gabungkan pokok dan bonus bersyarat','Selalu tambah bonus'],
] as const;
function soal(n:number,i:number):Hitung {
  const [nama,tugas,rumus,cara]=aturan[n]!, jam=7+i,hasil=[10,11,9,10][i]!,hadir=[0.9,0.89,1,0.9][i]!;
  const hit=(j:number,h:number,a:number,t:number)=> {
    const dapat=h>=10&&a>=0.9, bonus=dapat?25000:0;
    return [t,j*t,bonus,j+5,dapat?'Ya':'Tidak',j*t+bonus][n]!;
  };
  return {
    nama:nama+' '+['Barat','Timur','Utara','Selatan'][i],di:'E2',data:tabel(['Divisi','Jam','Hasil','Hadir','Jawaban'],['Ritel',jam,hasil,{v:hadir,g:{fmt:'0%'}}],['Operasi',8,10,1],['Ritel',5,12,1],['Tarif',20000],['Bonus',25000],['Target',10]),
    perintah:'Di E2, '+tugas+' dengan rumus.',rumus,harap:hit(jam,hasil,hadir,20000),ubah:{B2:8,C2:10,D2:0.9,B5:24000},sesudah:hit(8,10,0.9,24000),
    varian:{B2:12,C2:11,D2:0.96},jaga:['A1:D7','E1'],cek:[{c:'mutasi',di:'E2',ubah:{C2:10,D2:0.89},harap:hit(jam,10,0.89,20000)},
      {c:'mutasi',di:'E2',ubah:{C2:9,D2:1},harap:hit(jam,9,1,20000)}],fungsi:n===3?['SUMIF']:undefined,
    arah:'Mana data pegawai dan mana parameter yang dipakai bersama?',cara,salah:'=B2+B5',umpan:'Jam dan tarif dijumlahkan langsung. Periksa satuan dan aturan perhitungan.',
  };
}
function p(n:number){
  const [nama,tugas,,,contoh,benar,x]=aturan[n]!;
  return seri('model-laporan',nama,tugas,aturan[n]![3],contoh,i=>soal(n,i),['Bagaimana menerapkan '+nama.toLowerCase()+'?',benar,x,'Cara itu mengabaikan aturan perhitungan.','Mengubah data asli','Nilai sumber diperlukan untuk audit.']);
}
const pr=proyek(2,'Penggajian simulasi','Gunakan tarif dan bonus latihan. Setiap tahap menyediakan data divisi Selatan. Validasi hasil di batas target dan kehadiran.',[
  ['referensi','Parameter',hitung(soal(0,3)),aturan[0][3],aturan[0][4],15],
  ['aritmetika','Gaji pokok',hitung(soal(1,3)),aturan[1][3],aturan[1][4],20],
  ['logika-majemuk','Bonus',hitung(soal(2,3)),aturan[2][3],aturan[2][4],30],
  ['model-laporan','Slip',hitung(soal(5,3)),aturan[5][3],aturan[5][4],35],
]);
export default susun(14,'Perusahaan fiktif menghitung upah per jam dan bonus tetap. Bonus mensyaratkan hasil minimal target dan kehadiran minimal 90%.',[p(0),p(1),p(2),p(3),p(4)],hitung(soal(5,0)),['Bagaimana mengubah tarif untuk seluruh pegawai?', 'Apa hasil saat kehadiran tepat 90%?'],pr);
