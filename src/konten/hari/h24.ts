import { susun, tabel } from './awal';
import { hitung, type Hitung } from './rumus';
import { seri } from './seri';

const materi=[
  ['UNIQUE','ambil daftar kota unik menurut kemunculan pertama','=UNIQUE(A2:A5)','UNIQUE mengembalikan setiap nilai berbeda sekali. Siapkan ruang di bawah sel rumus.','Dari B, A, B hasilnya B lalu A.','Satu dari setiap nilai','Hanya nilai tanpa duplikat sama sekali'],
  ['FILTER','ambil semua kota berstatus Aktif, termasuk ulangan','=FILTER(A2:A5,B2:B5="Aktif","Kosong")','Gunakan kondisi sepanjang data sumber. FILTER hanya mengambil baris yang memenuhi syarat.','`=FILTER(D2:D5,E2:E5>0,"Kosong")` mengambil D untuk nilai E positif.','Jumlah baris yang sama','Rentang kondisi lebih pendek'],
  ['SORT','urutkan semua kota menaik, termasuk ulangan','=SORT(A2:A5)','SORT membuat salinan terurut. Urutan tabel asli tetap tersedia.','Daftar C, A, B menjadi A, B, C.','Salinan hasil terurut','Sumber diganti'],
  ['Area spill','hapus penghalang D3 lalu buat daftar unik kota dari A2:A5','=UNIQUE(A2:A5)','Rumus larik mengisi sel di sekitarnya. Kosongkan penghalang lalu ketik rumus di satu sel pertama.','Jika hasil berisi tiga kota mulai F3, kosongkan F3:F5 sebelum memasukkan rumus di F3.','Kosongkan area hasil','Salin rumus ke setiap baris'],
  ['Hasil kosong','ambil kota berstatus Cuti dan tampilkan Nihil bila tidak ada','=FILTER(A2:A5,B2:B5="Cuti","Nihil")','Isi argumen terakhir FILTER dengan pesan yang muncul jika tidak ada baris sesuai.','`=FILTER(D2:D6,E2:E6="Ya","Belum ada")` menampilkan pesan saat kosong.','Pesan di argumen terakhir','Hapus seluruh sumber'],
  ['Daftar akhir','buat daftar kota Aktif yang unik dan diurutkan naik','=SORT(UNIQUE(FILTER(A2:A5,B2:B5="Aktif","Nihil")))','Saring dahulu, hilangkan duplikat lalu urutkan hasilnya.','Jika status Aktif memuat C, A, C maka hasil akhir A, C.','Saring, unik, urut','Urutkan saja'],
] as const;
function soal(n:number,i:number):Hitung{
  const [nama,tujuan,rumus,cara]=materi[n]!,kota=['Solo','Tegal','Medan'][i]!;
  const hasil=(revisi:boolean)=> {
    const a=[kota,'Bogor',revisi?'Aceh':kota,'Depok'];
    return [[...new Set(a)],[a[0]!,a[2]!,a[3]!],[...a].sort(),[...new Set(a)],revisi?['Bogor']:['Nihil'],[...new Set([a[0]!,a[2]!,a[3]!])].sort()][n]!;
  };
  const data=tabel(['Kota','Status',null,'Hasil'],[kota,'Aktif'],['Bogor','Nonaktif'],[kota,'Aktif'],['Depok','Aktif']);
  if(n===3)data.D3='Kosongkan saya';
  return {nama:nama+' '+kota,data,di:'D2',perintah:'Di D2, '+tujuan+' memakai rumus.',rumus,harap:hasil(false),ubah:{A4:'Aceh',B3:'Cuti'},sesudah:hasil(true),varian:{A2:'Palangkaraya'},
    jaga:['A1:B5','D1'],fungsi:[['UNIQUE'],['FILTER'],['SORT'],['UNIQUE'],['FILTER'],['SORT','UNIQUE','FILTER']][n],
    arah:'Berapa baris yang akan muncul? Apakah ruang di bawahnya kosong?',cara,salah:'=A2&"?"',umpan:'D2 baru membaca satu sel. Gunakan fungsi larik pada rentang penuh.'};
}
function p(n:number){
  const [nama,tujuan,,,contoh,benar,x]=materi[n]!;
  const m=seri('larik-dinamis',nama,tujuan,materi[n]![3],contoh,i=>soal(n,i),['Apa prinsip '+nama+'?',benar,x,'Perhatikan bentuk hasil dan sumber data.','Ketik hasil tetap','Daftar harus diperbarui otomatis.']);
  if(n===3)m.latihan.forEach(l=>{l.aksi.unshift({t:'hapusIsi',di:'D3'});l.jawaban='Hapus isi D3. '+l.jawaban;});
  return m;
}
export default susun(24,'Tim layanan pelanggan memerlukan daftar kota aktif yang mengikuti perubahan data. Sumber asli tetap dipakai untuk audit.',[p(0),p(1),p(2),p(3),p(4)],hitung(soal(5,0)),['Mengapa menyaring lebih dahulu?', 'Apa yang harus diperiksa saat hasil tidak bisa meluas?']);
