import { isi, salah, tetap, type Latihan } from './awal';
import { hitung } from './rumus';
import { visual } from './visual';

export function indikator(i:number):Latihan {
  const data=visual(6,i).data;
  return hitung({nama:'Indikator '+['Omzet','Laba','Margin','Proyek','Akhir'][i],data:{...data,F1:'Indikator'},di:'F2',
    perintah:['Di F2, hitung total omzet dengan SUM.','Di F2, hitung total laba dengan SUM.','Di F2, hitung margin berupa total laba dibagi total omzet sebagai pecahan.'][i%3]!,
    rumus:['=SUM(B2:B5)','=SUM(D2:D5)','=SUM(D2:D5)/SUM(B2:B5)'][i%3]!,
    fungsi:['SUM'],harap:[67000+i*1000,16000,16000/(67000+i*1000)][i%3]!,
    ubah:{B2:18000,D2:8000},sesudah:[75000,21000,21000/75000][i%3]!,varian:{D4:5000},jaga:['A1:D5'],
    arah:'Apakah indikator mewakili penjualan, keuntungan atau rasio?',cara:'Gunakan SUM pada kolom nominal. Untuk margin, bagi total laba dengan total penjualan.',
    salah:'=COUNT(B2:B5)',umpan:'COUNT memberi banyak catatan. Ringkas nominal sesuai indikator.'});
}
export function memo(i:number,judul:string,tugas:string,contoh:string):Latihan {
  const data=visual(6,i).data;
  return {nama:judul+' '+['Agen','Kios','Gerai','Proposal','Manajer'][i],data:{...data,A7:'Catatan',B7:'Panjang cukup',B8:'=IF(LEN(TRIM(A8))>=12,1,0)'},
    perintah:'Di A8, '+tugas+' Minimal 12 karakter. Isi ditinjau manusia.',aksi:[isi('A8',contoh)],
    cek:[tetap('A1:D5'),tetap('B8'),{c:'nilai',di:'B8',harap:1},{c:'manual',rubrik:tugas+' Periksa relevansi dan ketepatan bukti pada A8.'}],
    ganti:{B2:11000},arah:'Siapa yang membaca dan keputusan apa yang diperlukan?',cara:'Hubungkan temuan dengan konteks pembaca. Sampaikan tindakan dan batas bukti.',
    jawaban:'Contoh isian A8 untuk data awal. '+contoh,keliru:[salah(isi('A8','OK'),'lain','Catatan terlalu pendek untuk ditinjau. Sebutkan pembaca atau bukti dan tindakan.','A8')]};
}
export function dasbor(i:number):Latihan {
  const l=visual(8,i);
  const omzet=67000+i*1000;
  l.nama='Dashboard '+['Latihan','Serahan','Ujian','Audit','Akhir'][i];
  l.data={...l.data,A7:'Omzet',A8:'Laba',A9:'Peringkat',A12:'Saran 1',A14:'Saran 2',
    B13:'=IF(LEN(TRIM(A13))>=12,1,0)',B15:'=IF(LEN(TRIM(A15))>=12,1,0)'};
  l.perintah='Pivot SUM Omzet per Cabang F1, Slicer Cabang reset, tren garis, PivotChart kolom. Isi B7:B8, peringkat A10:B11 dan saran A13,A15.';
  l.aksi.push(isi('B7','=SUM(B2:B5)'),isi('B8','=SUM(D2:D5)'),isi('A10','=SORT(F2:G3,2,-1)'),
    isi('A13','Uji tambahan stok di Solo. Omzetnya 42000, tertinggi pada sampel.'),isi('A15','Periksa biaya Maret. Laba hanya 2000 meski omzet mencapai 15000.'));
  l.cek.push(tetap('B13'),tetap('B15'),{c:'nilai',di:'B7:B8',harap:[omzet,16000]},{c:'rumus',di:'B7:B8'},
    {c:'mutasi',di:'B7:B8',ubah:{B2:20000,D2:7000},harap:[77000,20000]},
    {c:'nilai',di:'A10:B11',harap:[['Solo',42000],['Bogor',25000+1000*i]]},{c:'rumus',di:'A10',fungsi:[['SORT']]},
    {c:'nilai',di:'B13',harap:1},{c:'nilai',di:'B15',harap:1},
    {c:'manual',rubrik:'Tinjau keterbacaan dashboard serta dua saran berbeda di A13 dan A15. Setiap saran minimal 12 karakter, disertai angka dan tindakan yang proporsional.'});
  l.arah='Buat dua grafik berjudul, garis A1:B5 dan kolom dari pivot. Pilih Bogor di penyaring lalu kosongkan. Tulis dua saran dengan angka, masing-masing minimal 12 karakter.';
  l.cara='Hitung total omzet dan laba di B7 dan B8. Gunakan SORT pada hasil pivot tanpa judul atau total untuk peringkat menurun mulai A10.';
  l.jawaban+=' Isi B7 dengan `=SUM(B2:B5)`, B8 dengan `=SUM(D2:D5)` dan A10 dengan `=SORT(F2:G3,2,-1)`. Contoh A13, uji stok Solo yang beromzet 42000. Contoh A15, telaah biaya Maret karena laba hanya 2000.';
  l.keliru.push(salah(isi('B7',omzet),'nilai-tempel','Omzet di B7 masih tetap. Pakai rumus agar total mengikuti perubahan transaksi.','B7'));
  return l;
}
