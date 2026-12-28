import { isi, salah, tabel, tetap, type Latihan } from './awal';
import { seri } from './seri';
import type { Hitung } from './rumus';

type Baris=[string,string,number];
type Aturan=[nama:string,tujuan:string,rumus:string,hasil:(d:Baris[])=>number,aturan:string,contoh:string,pilihan:[string,string,string]];
const jumlah=(d:Baris[])=>d.reduce((s,r)=>s+r[2],0);
const rata=(d:Baris[])=>jumlah(d)/d.length;
const daftar:Aturan[]=[
  ['SUMIF','jumlahkan penjualan Bogor','=SUMIF(A2:A6,"Bogor",C2:C6)',d=>jumlah(d.filter(r=>r[0]==='Bogor')),
    'SUMIF membaca rentang kriteria, syarat lalu rentang angka. Jaga tinggi kedua rentang sama.','`=SUMIF(D2:D5,"Solo",E2:E5)` menjumlahkan E untuk Solo.',['Rentang cabang sebagai argumen pertama','Nominal sebagai kriteria kota','Jumlah semua baris']],
  ['Pola awalan','jumlahkan penjualan cabang berawalan Bo memakai SUMIF','=SUMIF(A2:A6,"Bo*",C2:C6)',d=>jumlah(d.filter(r=>r[0].startsWith('Bo'))),
    'Bintang mewakili nol atau lebih karakter. Letakkan di belakang awalan yang dicari.','Kriteria "Sa*" mencakup Samarinda dan Salatiga.',['"Bo*"','"*Bo"','"Bo?"']],
  ['SUMIFS','jumlahkan transaksi Lunas di Bogor','=SUMIFS(C2:C6,A2:A6,"Bogor",B2:B6,"Lunas")',d=>jumlah(d.filter(r=>r[0]==='Bogor'&&r[1]==='Lunas')),
    'Letakkan rentang penjumlahan di depan. Tambahkan sepasang rentang dan kriteria untuk setiap syarat wajib.','`=SUMIFS(F2:F6,D2:D6,"Solo",E2:E6,"Ya")` meminta Solo dan Ya.',['Nominal sebagai rentang pertama','Hanya kriteria Bogor','Hanya kriteria Lunas']],
  ['Ambang angka','jumlahkan nilai yang lebih dari 50000 dengan SUMIF','=SUMIF(C2:C6,">50000")',d=>jumlah(d.filter(r=>r[2]>50000)),
    'Tulis operator dan angka dalam satu teks kriteria. Tanda > mengecualikan nilai yang sama.','Kriteria ">12" melewatkan 12 dan menerima 13.',['">50000"','">=50000"','"<50000"']],
  ['Rekonsiliasi','hitung selisih total terhadap jumlah Lunas dan Tempo memakai SUM serta SUMIF','=SUM(C2:C6)-SUMIF(B2:B6,"Lunas",C2:C6)-SUMIF(B2:B6,"Tempo",C2:C6)',d=>jumlah(d.filter(r=>r[1]!=='Tempo'&&r[1]!=='Lunas')),
    'Kurangi total seluruh transaksi dengan setiap kelompok yang sudah terjelaskan. Selisih menunjukkan bagian yang perlu diperiksa.','Total 150 dan dua kelompok 70 serta 60 menyisakan 20.',['Total dikurangi kedua kelompok','Jumlah dua kelompok saja','Jumlah kelompok Lunas saja']],
  ['COUNTIF','hitung banyak pegawai yang terlambat','=COUNTIF(C2:C6,">0")',d=>d.filter(r=>r[2]>0).length,
    'Hitung baris dengan menit keterlambatan positif. Angka nol menandai datang tepat waktu.','`=COUNTIF(D2:D7,">0")` menghitung baris positif.',['COUNTIF dengan ">0"','SUM untuk menit','COUNT untuk semua angka']],
  ['COUNTIFS','hitung pegawai tim Ritel yang terlambat','=COUNTIFS(A2:A6,"Ritel",C2:C6,">0")',d=>d.filter(r=>r[0]==='Ritel'&&r[2]>0).length,
    'COUNTIFS menghitung baris yang memenuhi semua syarat sekaligus. Pasangkan tiap rentang dengan kriterianya.','`=COUNTIFS(D2:D5,"A",E2:E5,">3")` meminta dua syarat.',['Tim Ritel dan menit positif','Tim Ritel saja','Menit positif saja']],
  ['AVERAGEIF','hitung rata-rata menit hanya untuk yang terlambat','=AVERAGEIF(C2:C6,">0")',d=>rata(d.filter(r=>r[2]>0)),
    'Rata-ratakan hanya nilai yang memenuhi kriteria. Abaikan nol jika pertanyaan hanya tentang keterlambatan.','Dari 0, 4 dan 8 menit, rata-rata yang terlambat adalah 6.',['AVERAGEIF dengan ">0"','AVERAGE semua menit','SUM seluruh menit']],
  ['Rata-rata tim','hitung rata-rata menit positif khusus tim Ritel','=AVERAGEIFS(C2:C6,A2:A6,"Ritel",C2:C6,">0")',d=>rata(d.filter(r=>r[0]==='Ritel'&&r[2]>0)),
    'AVERAGEIFS dimulai dengan angka yang dirata-ratakan. Gunakan tim dan menit positif sebagai dua syarat.','`=AVERAGEIFS(E2:E5,D2:D5,"A",E2:E5,">0")` melewati nol tim A.',['Rata-rata menit positif tim Ritel','Semua anggota Ritel','Semua tim yang terlambat']],
  ['Penyebut','hitung rata-rata keterlambatan positif memakai SUMIF dibagi COUNTIF','=SUMIF(C2:C6,">0")/COUNTIF(C2:C6,">0")',d=>rata(d.filter(r=>r[2]>0)),
    'Gunakan kriteria yang sama untuk jumlah menit dan banyak pegawai yang menjadi pembagi.','Jika dua dari empat orang terlambat total 30 menit, rata-rata yang terlambat adalah 15.',['Banyak orang yang terlambat','Seluruh pegawai','Total menit']],
];

function soal(n:number,i:number):Hitung {
  const jual=n<5,[nama,tujuan,rumus,hasil,aturan,,pilihan]=daftar[n]!;
  const d:Baris[]=jual?[['Bogor','Lunas',60000+i*10000],['Bone','Tempo',50000],['Bogor','Tempo',32000],['Solo','Lunas',12000],['Bogor',i===1?'Cek':'Lunas',41000]]
    :[['Ritel','Ayu',4+i],['Toko','Dita',0],['Ritel','Adit',0],['Ritel','Fani',12],['Toko','Cici',7]];
  const baru:Baris[]=d.map(r=>[...r]);
  baru[0]![2]=jual?43000:0; baru[1]![2]=jual?72000:13;
  if(jual)baru[4]![1]='Cek';
  return {
    nama:nama+' '+['Pagi','Siang','Malam'][i],data:tabel(jual?['Cabang','Status','Nilai',null,'Rekap']:['Tim','Nama','Menit',null,'Rekap'],...d),di:'E2',
    perintah:`Di E2, ${tujuan} dengan rumus.`,rumus,harap:hasil(d),jaga:['A1:C6','E1'],ubah:{C2:baru[0]![2],C3:baru[1]![2],...(jual?{B6:'Cek'}:{})},sesudah:hasil(baru),
    varian:{C2:jual?93000:8},fungsi:n===4?['SUM','SUMIF']:n===9?['SUMIF','COUNTIF']:[rumus.slice(1,rumus.indexOf('('))],
    arah:'Baris mana yang memenuhi syarat?',cara:aturan,salah:'=MAX(C2:C6)+100000',umpan:'E2 memakai angka ekstrem dan tambahan tetap. Gunakan '+pilihan[0]+'.',
  };
}
export function bersyarat(n:number){
  const [nama,tujuan,,,aturan,contoh,[benar,x,y]]=daftar[n]!;
  return seri('agregat-bersyarat',nama,tujuan,aturan,contoh,i=>soal(n,i),[
    'Cara mana yang sesuai untuk tugas berikut? '+tujuan+'.',benar,x,'Cara ini mengubah batas atau kelompok yang diminta.',y,'Hasilnya tidak menjawab pertanyaan pada kelompok yang diminta.']);
}
export const bogor:Hitung={
  nama:'Audit Bogor',data:tabel(['Cabang','Status','Nilai','Ambang','Rekap'],['Bogor','Lunas',62000,50000],['Bogor','Tempo',78000],['Bandung','Lunas',90000],['Bogor','Lunas',50000],['Bogor','Lunas',65000]),
  di:'E2',perintah:'Di E2, gunakan SUMIFS untuk penjualan Bogor berstatus Lunas dengan nilai di atas ambang D2.',
  rumus:'=SUMIFS(C2:C6,A2:A6,"Bogor",B2:B6,"Lunas",C2:C6,">"&D2)',fungsi:['SUMIFS'],rujuk:['D2'],harap:127000,jaga:['A1:E1','A2:D6'],
  ubah:{D2:62000},sesudah:65000,varian:{D2:47000},arah:'Tiga syarat apa yang harus benar sekaligus?',cara:'Mulai dari rentang nominal. Sambungkan teks operator > dengan alamat ambang memakai &.',
  salah:'=SUMIFS(C2:C6,A2:A6,"Bogor",B2:B6,"Lunas")',umpan:'Transaksi tepat di ambang ikut masuk. Tambahkan syarat nilai lebih besar dari D2.',
};
export const tim:Latihan={
  nama:'Rekap per tim',data:tabel(['Tim','Menit',null,'Divisi','Jumlah','Rata-rata'],['Toko',5,null,'Toko'],['Ritel',10,null,'Ritel'],['Toko',0],['Ritel',20],['Toko',7]),
  perintah:'Di E2:F3, hitung jumlah orang terlambat dan rata-rata menit positif per divisi dengan rumus. Gunakan label D2:D3.',
  aksi:[isi('E2','=COUNTIFS(A$2:A$6,D2,B$2:B$6,">0")'),isi('F2','=AVERAGEIFS(B$2:B$6,A$2:A$6,D2,B$2:B$6,">0")'),{t:'salin',dari:'E2:F2',ke:'E3:F3'}],
  cek:[tetap('A1:D6'),tetap('E1:F1'),{c:'nilai',di:'E2:F3',harap:[[2,6],[2,15]]},{c:'rumus',di:'E2:F3',rujuk:['D2:D3']},{c:'mutasi',di:'E2:F3',ubah:{B4:9,B5:0},harap:[[3,7],[1,10]]}],
  ganti:{B2:15,B3:12},arah:'Sudahkah tiap rumus memeriksa tim dan menit positif?',cara:'Gunakan COUNTIFS dan AVERAGEIFS. Kunci baris sumber, biarkan label tim bergerak.',
  jawaban:'Di E2 ketik `=COUNTIFS(A$2:A$6,D2,B$2:B$6,">0")`. Di F2 ketik `=AVERAGEIFS(B$2:B$6,A$2:A$6,D2,B$2:B$6,">0")`. Salin E2:F2 ke E3:F3.',
  keliru:[salah(isi('E2','=COUNTIF(A2:A6,D2)'),'syarat-kurang','Anggota tepat waktu masih ikut. Tambahkan syarat menit positif.','E2'),salah(isi('F2',6),'nilai-tempel','F2 belum membaca kolom menit. Gunakan fungsi rata-rata bersyarat.','F2')],
};
