import { isi, salah, tabel, tetap, type Latihan } from './awal';
import { seri, type Konsep } from './seri';
import type { Hitung } from './rumus';

type Baris = [nilai:number,hadir:number,khusus:string];
type Aturan = [nama:string, instruksi:string, rumus:string, nilai:(n:number,h:number,k:string)=>boolean|string, cara:string, contoh:string, konsep:Konsep];
const aturan:Aturan[] = [
  ['Perbandingan','uji apakah nilai lebih dari 70','=B2>70',n=>n>70,'Tanda > hanya menerima angka di atas batas. Hasilnya TRUE atau FALSE.','`=C3>5` menghasilkan FALSE jika C3 bernilai 5.',
    ['Apa hasil 70 > 70?', 'FALSE','TRUE','Keduanya sama besar.','70','Hasil perbandingan adalah logika.']],
  ['IF','tulis Lulus jika nilai minimal 75 dan Ulang jika kurang','=IF(B2>=75,"Lulus","Ulang")',n=>n>=75?'Lulus':'Ulang','Susun IF dengan syarat, hasil saat benar, lalu hasil saat salah. Apit teks dengan tanda petik ganda.','`=IF(D3>0,"Ada","Habis")` menampilkan Habis untuk nol.',
    ['Bagian kedua IF dipilih kapan?', 'Saat syarat benar','Saat salah','Saat salah memakai argumen ketiga.','Selalu','Hanya satu cabang dipilih.']],
  ['Batas inklusif','tulis Ya jika nilai minimal 70, selain itu Tidak','=IF(B2>=70,"Ya","Tidak")',n=>n>=70?'Ya':'Tidak','Gunakan >= untuk memasukkan nilai yang sama dengan batas bawah.','`=IF(D5>=50,"Ya","Tidak")` menerima angka 50.',
    ['Minimal 70 mencakup nilai berapa?', '70 dan lebih tinggi','Hanya di atas 70','Nilai batas ikut.','Di bawah 70','Arah perbandingan terbalik.']],
  ['IF bertingkat','beri A mulai 85, B mulai 70, C selebihnya','=IF(B2>=85,"A",IF(B2>=70,"B","C"))',n=>n>=85?'A':n>=70?'B':'C','Uji batas atas lebih dahulu. Letakkan IF berikutnya pada jalur salah.','`=IF(D2>=9,"Tinggi",IF(D2>=5,"Sedang","Rendah"))` memisahkan tiga kelompok.',
    ['Mengapa menguji 85 sebelum 70?', 'Nilai 90 memenuhi keduanya','Agar nilai 70 terlewat','Nilai itu tetap diuji.','Karena 85 lebih kecil','85 lebih besar.']],
  ['Uji batas','beri Lulus untuk nilai 70 sampai 85 termasuk keduanya, selain itu Cek','=IF(B2<70,"Cek",IF(B2<=85,"Lulus","Cek"))',n=>n>=70&&n<=85?'Lulus':'Cek','Uji satu angka di bawah, tepat pada dan di atas setiap batas.','Untuk rentang 2 sampai 4, uji 1, 2, 4 dan 5.',
    ['Data mana yang membedakan >70 dari >=70?', '70','69','Keduanya menolak.','71','Keduanya menerima.']],
  ['AND','uji nilai minimal 80 dan hadir minimal 90% menggunakan AND','=AND(B2>=80,C2>=90%)',(n,h)=>n>=80&&h>=0.9,'AND memerlukan semua syarat benar. Bandingkan setiap kolom dengan batasnya sendiri.','`=AND(D2>=60,E2>=75%)` memeriksa dua syarat sekaligus.',
    ['Apa hasil AND bila satu dari dua syarat salah?', 'FALSE','TRUE','Keduanya harus benar.','Kosong','Hasil logika tetap diberikan.']],
  ['OR','uji nilai minimal 85 atau jalur khusus Ya menggunakan OR','=OR(B2>=85,D2="Ya")',(n,_,k)=>n>=85||k==='Ya','OR menerima satu atau lebih syarat yang benar.','`=OR(A2="A",A2="B")` menerima salah satu kode.',
    ['Jika dua kondisi OR benar, hasilnya?', 'TRUE','FALSE','OR juga menerima keduanya.','Dua','Hasil logika tunggal.']],
  ['NOT','uji apakah jalur khusus bukan Ya menggunakan NOT','=NOT(D2="Ya")',(_,__,k)=>k!=='Ya','NOT membalik satu hasil logika. Periksa syarat di dalam kurung lebih dahulu.','`=NOT(A2="Batal")` benar untuk status Aktif.',
    ['NOT membalik TRUE menjadi apa?', 'FALSE','TRUE','Hasilnya dibalik.','Teks Ya','Hasil bertipe logika.']],
  ['IFS','beri Utama mulai 90, Cadangan mulai 75, Tolak untuk sisanya dengan IFS','=IFS(B2>=90,"Utama",B2>=75,"Cadangan",TRUE,"Tolak")',n=>n>=90?'Utama':n>=75?'Cadangan':'Tolak','Pasangkan setiap syarat dengan hasilnya. Tutup IFS dengan TRUE untuk menangani sisanya.','`=IFS(D2>10,"Besar",TRUE,"Kecil")` selalu memiliki jawaban.',
    ['Jika beberapa syarat IFS benar, hasil mana dipakai?', 'Yang pertama benar','Yang terakhir benar','Pemeriksaan berhenti lebih awal.','Semua','Keluaran hanya satu untuk satu nilai.']],
  ['Pengecualian','beri Lolos jika hadir ≥90% dan (nilai ≥80 atau khusus Ya), selain itu Tolak','=IF(AND(C2>=90%,OR(B2>=80,D2="Ya")),"Lolos","Tolak")',(n,h,k)=>h>=0.9&&(n>=80||k==='Ya')?'Lolos':'Tolak','Pisahkan kewajiban umum dengan AND. Bungkus pilihan yang bisa saling menggantikan dalam OR.','`=AND(D2>0,OR(E2>5,F2="Ya"))` selalu menuntut D2 positif.',
    ['Khusus Ya dan hadir 80%, apakah lolos?', 'Tidak','Ya','Kehadiran tetap wajib.','Tergantung nilai','Nilai tinggi tidak mengganti kehadiran.']],
];
const uji:Baris[]=[[69,0.91,'Tidak'],[70,0.9,'Ya'],[85,0.7,'Tidak'],[91,1,'Ya'],[80,0.9,'Tidak']];
function soal(n:number,i:number):Hitung {
  const [nama,perintah,rumus,fn,cara]=aturan[n]!;
  const asli=uji[i]!, lain=uji[(n+i+1)%5]!, hit=(r:Baris)=>fn(...r);
  const data=tabel(['Peserta','Nilai','Hadir','Khusus','Keputusan'],[['Rafi','Wulan','Siti','Andi'][i]!,asli[0],{v:asli[1],g:{fmt:'0%'}},asli[2]]);
  const ubah=([B2,C2,D2]:Baris)=>({B2,C2,D2});
  return {
    nama:nama+' '+['Kelas','Evaluasi','Seleksi','Panitia'][i],data,di:'E2',perintah:'Di E2, '+perintah+' dengan rumus.',rumus,
    harap:hit(asli),ubah:ubah(lain),sesudah:hit(lain),varian:ubah(uji[4]!),jaga:['A1:E1','A2:D2'],
    fungsi:['AND','OR','NOT','IFS'].includes(nama)?[nama]:n===0?undefined:['IF'],
    arah:'Apa yang harus terjadi tepat pada batas?',cara, salah:'=B2+1',umpan:'E2 berisi tambahan satu poin. Gunakan perbandingan dengan syarat yang diminta.',
    cek:([...uji,[74,0.91,'Tidak'],[75,0.9,'Tidak'],[89,0.9,'Ya'],[90,0.8,'Ya'],[86,0.9,'Tidak'],[71,0.9,'Tidak']] as Baris[]).map((r)=>({c:'mutasi',di:'E2',ubah:ubah(r),harap:hit(r)})),
  };
}
export function pel(n:number) {
  const [nama,tujuan,,,prinsip,contoh,konsep]=aturan[n]!;
  return seri(n<5?'logika':'logika-majemuk',nama,tujuan,prinsip,contoh,i=>soal(n,i),konsep);
}
export const keputusanAkhir = ()=>soal(9,3);
export const predikat:Latihan={
  nama:'Hasil kelas',data:tabel(['Nilai','Predikat'],[69],[70],[85],[92]),perintah:'Gunakan rumus di B2:B5 untuk memberi A mulai 85, B mulai 70, C untuk nilai lain. Periksa kedua batas.',
  aksi:[isi('B2','=IF(A2>=85,"A",IF(A2>=70,"B","C"))'),{t:'salin',dari:'B2',ke:'B3:B5'}],ganti:{A2:83,A5:42},
  cek:[tetap('A1:A5'),tetap('B1'),{c:'nilai',di:'B2:B5',harap:['C','B','A','A']},{c:'rumus',di:'B2:B5',seragam:true},
    {c:'mutasi',di:'B2:B5',ubah:{A2:85,A3:69,A4:84,A5:70},harap:['A','C','B','B']}],
  arah:'Apa yang terjadi jika syarat 70 diuji terlebih dahulu?',cara:'Periksa kelompok teratas dulu lalu kelompok tengah. Salin rumus ke bawah.',
  jawaban:'Isi B2 dengan `=IF(A2>=85,"A",IF(A2>=70,"B","C"))`. Pilih B2:B5 lalu Isi ke bawah.',
  keliru:[salah(isi('B2','C'),'nilai-tempel','Predikat ditulis tetap. Rujuk nilai di A2 agar label bisa berubah.','B2'),
    salah(isi('B2','=IF(A2>=70,"B","C")'),'syarat-kurang','Rumus pertama belum mengenali predikat A. Tambahkan batas tertinggi lalu salin ke bawah.','B2')],
};
