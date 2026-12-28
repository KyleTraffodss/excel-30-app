import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { memo } from './dasbor';
import { praktik, type Panduan } from './terapan';
import { hitung } from './rumus';
import { visual } from './visual';

const tema:Panduan[]=[
  ['Audit data mentah','Cari ID ganda dan kode asing pada salinan. Catat baris yang perlu keputusan manusia.','Jika X tercatat dua kali, periksa apakah transaksi berulang atau duplikat input.','Apa tindakan pertama untuk duplikat?','Tandai dan telusuri','Langsung hapus semua','Tambahkan ke omzet dua kali'],
  ['Pembersihan dan gabungan','Rapikan spasi kode sebelum mencocokkannya dengan tabel produk. Tampilkan kode yang tidak dikenal untuk ditinjau.','Kunci dengan spasi di ujung harus dibersihkan sebelum dicocokkan.','Apa yang dilakukan saat produk tidak ditemukan?','Masukkan ke pengecualian','Beri harga nol diam-diam','Pilih produk paling mirip'],
  ['Margin usaha','Kurangi omzet dengan biaya untuk memperoleh laba. Bagi laba dengan omzet untuk rasio margin. Tangani nol secara eksplisit.','Omzet 80 dan biaya 60 memberi laba 20 serta margin 25%.','Jika omzet nol, bagaimana menampilkan margin?','Tandai belum dapat dihitung','Selalu 100%','Selalu 0%'],
  ['Dashboard akhir','Gunakan indikator yang telah direkonsiliasi. Bedakan grafik waktu dan perbandingan cabang dengan judul serta sumber yang tepat.','Bandingkan total semua cabang dengan seluruh periode sebelum melihat filter.','Apa yang harus diuji sebelum serah terima?','Total setelah filter direset','Warna tema saja','Jumlah ikon'],
  ['Pertahankan kesimpulan','Hubungkan setiap tindakan dengan angka yang bisa ditelusuri ke buku. Jelaskan apa yang belum diketahui.','Penurunan laba bisa diperiksa melalui biaya. Angka saja belum membuktikan penyebabnya.','Apa yang membedakan bukti dari dugaan?','Nilai serta sumber yang dapat diperiksa','Kata pasti','Grafik berwarna'],
];
function buat(n:number,i:number):Latihan{
  const nama=tema[n]![0]+' '+['A','B','C'][i];
  if(n===0)return hitung({nama,data:tabel(['ID','Audit'],['P1'],['P2'],[i===1?'P3':'P1']),di:'B2',perintah:'Gunakan rumus di B2 untuk menandai ID A2 sebagai Ganda jika berulang di A2:A4 atau Tunggal jika tidak.',
    rumus:'=IF(COUNTIF(A2:A4,A2)>1,"Ganda","Tunggal")',harap:i===1?'Tunggal':'Ganda',ubah:{A4:'P3'},sesudah:'Tunggal',varian:{A3:'P1'},jaga:['A1:B1','A2:A4'],rujuk:['A2:A4'],
    arah:'Berapa kali ID pertama muncul?',cara:'Gunakan COUNTIF lalu uji apakah jumlahnya melebihi satu.',salah:'=A2',umpan:'B2 berisi ID, belum status duplikat.'});
  if(n===1)return hitung({nama,data:tabel(['Kode','Hasil',null,'SKU','Produk'],['  '+['A','B','X'][i]+' ',null,null,'A','Kopi'],[null,null,null,'B','Teh']),di:'B2',
    perintah:'Di B2, bersihkan A2 dengan TRIM lalu ambil produk dari D2:E3 memakai XLOOKUP. Beri Asing jika hilang.',
    rumus:'=XLOOKUP(TRIM(A2),D2:D3,E2:E3,"Asing")',fungsi:['TRIM','XLOOKUP'],harap:['Kopi','Teh','Asing'][i]!,ubah:{A2:' B '},sesudah:'Teh',varian:{A2:' Z '},jaga:['A1:E1','A2','D2:E3'],
    arah:'Ada spasi sebelum dan sesudah kode?',cara:'Bersihkan kunci di dalam XLOOKUP. Tambah pesan cadangan.',salah:'=TRIM(A2)',umpan:'Kode bersih sudah ada. Ambil nama dari kolom produk.'});
  if(n===2){
    const biaya=50000+i*8000;
    return hitung({nama,data:tabel(['Omzet','Biaya','Margin'],[80000,biaya]),di:'C2',perintah:'Di C2, hitung margin sebagai pecahan laba terhadap omzet. Bila omzet nol, beri teks Cek.',
      rumus:'=IF(A2=0,"Cek",(A2-B2)/A2)',harap:(80000-biaya)/80000,ubah:{A2:0},sesudah:'Cek',varian:{A2:100000},jaga:['A1:C1','A2:B2'],rujuk:['A2:B2'],
      cek:[{c:'mutasi',di:'C2',ubah:{A2:100000,B2:60000},harap:0.4}],arah:'Berapa laba setelah biaya dan apa pembaginya?',cara:'Uji omzet nol. Dalam cabang lain, apit pengurangan dengan kurung.',
      salah:'=A2-B2',umpan:'C2 baru berisi laba nominal. Bagi dengan omzet bila penyebutnya sah.'});
  }
  if(n===3)return {...visual(8,i),nama};
  return memo(i,'Pembelaan','jelaskan satu saran, angka pendukung dan keterbatasannya','Periksa biaya Maret karena laba 2000. Sampel hanya empat bulan.');
}
const p=(n:number)=>praktik(n===3?'visual':n===4?'komunikasi':'model-laporan',tema[n]!,i=>buat(n,i),'Pertahankan data mentah di lembar tersendiri. Simpan salinan kerja, uji kembali, lalu bandingkan angka dan memo.');
const bukti:Latihan={
  nama:'Pemeriksaan akhir',data:tabel(['Kode','Omzet','Biaya','Audit','Laba',null,'SKU'],['A',24000,18000,null,null,null,'A'],['X',7000,3000,null,null,null,'B'],['B',18000,10000],[],['Memo'],[null,'=IF(LEN(TRIM(A7))>=12,1,0)']),
  perintah:'Di D2:D4 tandai SKU G2:G3 sebagai Valid atau Asing. Hitung laba valid di E2:E4, nol untuk asing. Tulis saran A7 minimal 12 karakter.',
  aksi:[isi('D2','=IF(COUNTIF(G$2:G$3,A2)>0,"Valid","Asing")'),isi('E2','=IF(D2="Valid",B2-C2,0)'),{t:'salin',dari:'D2:E2',ke:'D3:E4'},isi('A7','Periksa kode X sebelum memasukkan omzet 7000 ke laporan.')],
  ganti:{B2:30000,B4:20000},cek:[tetap('A1:C4'),tetap('D1:G1'),tetap('G2:G3'),tetap('B7'),{c:'nilai',di:'D2:E4',harap:[['Valid',6000],['Asing',0],['Valid',8000]]},{c:'rumus',di:'D2:E4'},
    {c:'mutasi',di:'D2:E4',ubah:{A3:'A',B2:28000,A4:'Z'},harap:[['Valid',10000],['Valid',4000],['Asing',0]]},
    {c:'nilai',di:'B7',harap:1},{c:'manual',rubrik:'Periksa apakah memo A7 menjelaskan kode asing, nominal dan tindak lanjut. Serahan ujian dinilai secara terpisah.'}],
  arah:'Transaksi mana yang aman masuk perhitungan?',cara:'Periksa kode terhadap master. Hitung laba hanya untuk status Valid. Tuliskan alasan memisahkan transaksi lain.',
  jawaban:'Isi D2 dengan `=IF(COUNTIF(G$2:G$3,A2)>0,"Valid","Asing")` dan E2 dengan `=IF(D2="Valid",B2-C2,0)`. Salin D2:E2 sampai baris 4. Di A7, sarankan pemeriksaan kode X sebelum omzet 7000 dimasukkan.',
  keliru:[salah(isi('D2','Valid'),'nilai-tempel','Status diketik tetap. Periksa kode terhadap master memakai rumus.','D2'),salah(isi('E3','=B3-C3'),'syarat-kurang','Laba kode asing ikut dihitung. Uji status sebelum mengurangi biaya.','E3')],
};
export default susun(30,'Periksa kesiapan laporan ritel dengan kasus kecil ini. Untuk menyerahkan proyek akhir, buka Ujian dan kerjakan satu varian lengkap. Bukti kelas dan penilaian ujian dicatat terpisah.',[p(0),p(1),p(2),p(3),p(4)],bukti,['Pengecualian apa yang memengaruhi angka akhir?', 'Bukti mana yang mendukung setiap saran?']);
