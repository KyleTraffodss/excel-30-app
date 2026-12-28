import { isi, salah, tabel, tetap, type Latihan } from './awal';
import { hitung, type Hitung } from './rumus';
import { seri } from './seri';

const langkah=[
  ['Kunci','hitung berapa kali kode E2 ada di A2:A4','=COUNTIF(A2:A4,E2)','COUNTIF','Kunci unik muncul tepat satu kali. Periksa duplikat sebelum mengambil tarif.','Jika kode DK muncul dua kali, periksa dua baris itu lebih dahulu.','Satu kecocokan','Dua kecocokan'],
  ['VLOOKUP','cari tarif E2 dengan VLOOKUP persis','=VLOOKUP(E2,A2:C4,3,FALSE)','VLOOKUP','Letakkan kode di kolom paling kiri. Hitung nomor kolom hasil dari kolom pertama dalam tabel.','`=VLOOKUP(F2,B2:D8,3,FALSE)` mengambil nilai D.','Kolom pertama','Kolom terakhir'],
  ['HLOOKUP','cari tarif E2 dengan HLOOKUP persis','=HLOOKUP(E2,A1:C3,3,FALSE)','HLOOKUP','Cari kode di baris pertama. Nomori baris keluaran dari atas rentang.','`=HLOOKUP(D2,A4:C5,2,FALSE)` memakai baris 5 sebagai hasil.','Baris pertama','Kolom pertama'],
  ['Cocok persis','cari nama layanan E2 dengan VLOOKUP persis','=VLOOKUP(E2,A2:C4,2,FALSE)','VLOOKUP','Untuk kode yang diacak, gunakan FALSE agar hanya data persis yang diterima.','Kunci X2 harus tetap menemukan X2 walau urutan baris berubah.','FALSE','TRUE'],
  ['Kode hilang','cari tarif E2 dengan VLOOKUP. Tulis Cek bila kode tidak ada','=IFNA(VLOOKUP(E2,A2:C4,3,FALSE),"Cek")','IFNA','Tangani #N/A dengan IFNA. Galat lain tetap terlihat untuk ditelusuri.','`=IFNA(VLOOKUP(F2,A2:B4,2,FALSE),"Periksa")` menandai kode asing.','Tandai untuk diperiksa','Anggap gratis'],
  ['XLOOKUP','cari nama produk E2 dengan XLOOKUP','=XLOOKUP(E2,A2:A4,B2:B4)','XLOOKUP','Pisahkan rentang kunci dan rentang nama. Keduanya harus sejajar.','`=XLOOKUP(D2,A2:A8,C2:C8)` mengembalikan C dari baris cocok.','Rentang terpisah sejajar','Rentang acak'],
  ['XMATCH','cari nomor posisi kode E2 dalam A2:A4 dengan XMATCH','=XMATCH(E2,A2:A4,0)','XMATCH','XMATCH mengembalikan urutan relatif di dalam rentang, dimulai dari satu.','Jika kunci pertama di D5, XMATCH mengembalikan 1.','Posisi dalam daftar','Nomor baris lembar'],
  ['Cari ke kiri','cari kode produk di A berdasarkan nama E2 dengan XLOOKUP','=XLOOKUP(E2,B2:B4,A2:A4)','XLOOKUP','Gunakan kolom kanan untuk mencari nama dan kolom kiri sebagai hasil.','Untuk mencari nama di F dan mengembalikan E, pakai `=XLOOKUP(D2,F2:F4,E2:E4)`.','Kunci boleh di kanan','Kunci wajib paling kiri'],
  ['Pesan cadangan','cari nama SKU E2 dengan XLOOKUP. Tulis Asing jika kode hilang','=XLOOKUP(E2,A2:A4,B2:B4,"Asing")','XLOOKUP','Argumen keempat XLOOKUP menjadi pesan jika tidak ditemukan.','Jika SKU belum terdaftar, tulis Periksa agar bagian gudang bisa menelusuri.','Pesan di argumen keempat','Ketik nol untuk semua produk'],
  ['Kunci ganda','cari harga dari gabungan kode E2 dan ukuran F2 dengan XLOOKUP','=XLOOKUP(E2&"-"&F2,D2:D4,C2:C4)','XLOOKUP','Gabungkan dua bagian dengan pemisah konsisten. Cari gabungan itu pada kolom bantu.','SKU K dan ukuran L menghasilkan K-L. Pisahkan agar tidak rancu dengan KL.','Kode dan ukuran','Hanya kode produk'],
] as const;

function soal(n:number,i:number):Hitung{
  const [label,tujuan,rumus,fungsi,cara]=langkah[n]!,p=n<5?['Kilat','Reguler','Hemat']:['Kopi','Gula','Susu'],a=['Z','A','K'],h=[26000,19000,12000];
  const nama=label+' '+['Satu','Dua','Tiga','Audit'][i],j=i%3,hilang=n===4||n===8;
  const q=n===7?p[j]!:hilang?'X':a[j]!;
  const data=n===2?tabel(a,p,h):tabel(['Kode','Nama','Tarif'],...a.map((s,l)=>[s,p[l]!,h[l]!]));
  data.E1='Cari';data.E2=q;data.F1='Hasil';
  if(n===9)return {
    nama,data:tabel(['SKU','Ukuran','Harga','Kunci','Cari','Ukuran','Hasil'],['K','M',15000,'=A2&"-"&B2','K',i===1?'M':'L'],['K','L',18000,'=A3&"-"&B3'],['U','L',20000,'=A4&"-"&B4']),
    di:'G2',perintah:'Di G2, '+tujuan+'.',rumus,harap:i===1?15000:18000,ubah:{E2:'U',F2:'L'},sesudah:20000,varian:{E2:'K',F2:'M'},
    jaga:['A1:G1','A2:F4'],fungsi:[fungsi],rujuk:['E2:F2'],arah:'Apakah satu SKU muncul pada beberapa ukuran?',cara,salah:'=C2+1',umpan:'Harga tidak bergantung pada ukuran. Cocokkan kedua kunci.'};
  const hasil=(k:number)=>[1,h[k]!,h[k]!,p[k]!,h[k]!,p[k]!,k+1,a[k]!,p[k]!][n]!;
  const arah='Di mana lokasi kunci dan data hasil?',lain=(j+1)%3;
  return {nama,data,di:'F2',perintah:'Di F2, '+tujuan+'.',rumus,harap:hilang?n===4?'Cek':'Asing':hasil(j),
    ubah:{E2:n===0?'X':n===7?p[lain]!:a[lain]!},sesudah:n===0?0:hasil(lain),varian:{E2:n===7?p[0]!:'Z'},
    jaga:[n===2?'A1:C3':'A1:C4','E1:E2','F1'],fungsi:[fungsi],rujuk:['E2'],arah,cara,salah:'=E2&"?"',umpan:'Kunci disalin dengan tanda tanya. Ambil hasil dari tabel acuan.'};
}
export function p(n:number){
  const [nama,tujuan,,,cara,contoh,benar,x]=langkah[n]!;
  return seri('lookup',nama,tujuan,cara,contoh,i=>soal(n,i),['Apa prinsip '+nama+' pada kasus ini?',benar,x,'Cara ini tidak mengikuti aturan pencarian.','Ambil baris teratas tanpa membandingkan','Baris teratas belum tentu cocok.']);
}
export const sku=hitung({...soal(8,3),perintah:'Ambil nama produk untuk SKU E2 di F2 dengan XLOOKUP. Tulis Asing bila kode tidak dikenal.'});
export const tarif:Latihan={
  nama:'Pemeriksaan tarif',data:tabel(['Kode','Harga',null,'Kode','Tegak','Mendatar'],['Z',20000,null,'K'],['A',30000],['K',15000],[],['A','K','Z'],[30000,15000,20000]),
  perintah:'Cari tarif D2 dengan VLOOKUP persis pada A2:B4 di E2 dan HLOOKUP persis pada A6:C7 di F2.',
  aksi:[isi('E2','=VLOOKUP(D2,A2:B4,2,FALSE)'),isi('F2','=HLOOKUP(D2,A6:C7,2,FALSE)')],ganti:{D2:'Z'},
  cek:[tetap('A1:D7'),tetap('E1:F1'),{c:'nilai',di:'E2:F2',harap:[15000,15000]},{c:'rumus',di:'E2',fungsi:[['VLOOKUP']]},{c:'rumus',di:'F2',fungsi:[['HLOOKUP']]},{c:'mutasi',di:'E2:F2',ubah:{D2:'A'},harap:[30000,30000]},{c:'mutasi',di:'E2:F2',ubah:{D2:'B'},harap:[{galat:'#N/A'},{galat:'#N/A'}]}],
  arah:'Apakah kunci berada pada kolom atau baris pertama?',cara:'Gunakan D2 di kedua fungsi. Pilih indeks 2 lalu FALSE agar hasil persis.',
  jawaban:'E2 berisi `=VLOOKUP(D2,A2:B4,2,FALSE)`. F2 berisi `=HLOOKUP(D2,A6:C7,2,FALSE)`.',
  keliru:[salah(isi('E2',15000),'nilai-tempel','Angka tetap di E2 tidak mengikuti kode baru. Gunakan pencarian vertikal.','E2'),salah(isi('F2','=HLOOKUP(D2,A6:C7,1,FALSE)'),'argumen-tertukar','F2 mengembalikan kode. Gunakan baris yang berisi nominal.','F2')],
};
