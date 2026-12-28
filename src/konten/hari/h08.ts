import { isi, kode, salah, susun, tetap, type Latihan } from './awal';
import { bahasan, tiga, type Konsep } from './seri';

type Pola = 'relatif'|'baris'|'kolom'|'sel'|'matriks';
const rumus = { relatif:'=A2*B2', baris:'=A2*B$1', kolom:'=$A2*B1', sel:'=A2*$B$1', matriks:'=$A2*B$1' };
function kurs(p:Pola,nama:string,n:number):Latihan {
  const f = rumus[p], angka = [n,n+3,n+7], tarif = [12000,14500,16000];
  const awal=p==='relatif'?'C2':'B2', baris=p==='kolom'?1:3, kolom=p==='relatif'||p==='baris'||p==='sel'?1:3;
  const area=awal+':'+(kolom===3?'D':awal[0])+(baris+1);
  const data:Latihan['data'] = p==='relatif'?{A1:'Harga',B1:'Kurs',C1:'Rupiah',A2:n,A3:n+3,A4:n+7,B2:12000,B3:14500,B4:16000}
    :{A1:'Harga',A2:n,...(baris>1?{A3:n+3,A4:n+7}:{}),B1:12000,...(kolom>1?{C1:14500,D1:16000}:{})};
  const hasil=(a:number,b:number)=>angka.slice(0,baris).map((v,i)=>tarif.slice(0,kolom).map((t,j)=>(i===0?a:v)*(p==='relatif'?(i===0?b:tarif[i]!):j===0?b:t)));
  const isiArea = (r:string) => [isi(awal,r), ...(kolom===3?[{t:'salin' as const,dari:'B2',ke:'C2:D2'}]:[]),
    ...(baris>1?[{t:'salin' as const,dari:kolom===3?'B2:D2':awal,ke:kolom===3?'B3:D4':awal[0]+'3:'+awal[0]+'4'}]:[])];
  const cara=kolom===3?'Salin ke kanan sampai D2.'+(baris>1?' Salin B2:D2 ke dua baris di bawahnya.':''):'Pilih seluruh kolom hasil, termasuk rumus pertama, lalu Isi ke bawah.';
  return {
    nama,data, perintah:`Kalikan harga A dengan ${p==='relatif'?'kurs B sebaris':'kurs di baris 1'}. Isi ${area} dengan pola ${p==='sel'?'kunci seluruh B1':p==='kolom'?'kunci kolom A':p==='baris'?'kunci baris kurs':p==='relatif'?'relatif':'dua arah'}.`,
    aksi:isiArea(f), ganti:{A2:n+5}, cek:[tetap('A1:A'+(baris+1)),tetap(p==='relatif'?'B1:B4':kolom===3?'B1:D1':'B1'),
      {c:'nilai',di:area,harap:hasil(n,12000)},{c:'rumus',di:area,seragam:true},
      {c:'mutasi',di:area,ubah:{A2:n+1,[p==='relatif'?'B2':'B1']:13000},harap:hasil(n+1,13000)}],
    arah:'Bagian alamat mana yang tetap saat rumus disalin?',cara, jawaban:`Ketik ${kode(f)} di ${awal}. ${cara}`,
    keliru:[salah(isi(awal,n*12000),'nilai-tempel','Nilai pertama tertulis tetap. Awali dengan tanda sama dengan.',awal),
      salah(isiArea(p==='relatif'?'=$A$2*$B$2':'=A2*B1'),'referensi-bergeser','Periksa apakah sumber harga dan kurs di ujung area masih sesuai. Kunci hanya bagian yang harus tetap.',area)],
  };
}

function materi(p:Pola, istilah:string, aturan:string, contoh:string, konsep:Konsep, soal:string, benar:string, x:string, y:string){
  return bahasan('referensi',istilah,aturan,aturan,contoh,tiga(i=>kurs(p,['Busana','Kamera','Komponen'][i]+' '+p,3+i*2)),konsep,
    [soal,kode(benar),aturan,kode(x),'Periksa bagian alamat yang diawali tanda dolar.',kode(y),'Periksa arah penyalinan dan jumlah langkah.'],
    'Gunakan F4 saat menyunting referensi di Excel Windows untuk berganti pola penguncian. Tanda $ juga bisa diketik langsung.');
}
export default susun(8,'Harga barang impor dicatat dalam mata uang asal. Bandingkan hasil konversi dengan tiga kurs latihan. Angka ini khusus untuk simulasi.',[
  materi('relatif','Referensi relatif','Alamat tanpa tanda dolar mengikuti perpindahan rumus.','Salin `=D2` satu baris ke bawah untuk memperoleh `=D3`.',
    ['Kapan kedua alamat perlu bergerak?', 'Tiap baris punya dua nilai sendiri','Kurs hanya ada di B1','Kurs harus tetap.','Hanya ada satu harga tetap','Harga perlu dikunci.'],'`=C6` disalin satu baris ke bawah?','=C7','=D6','=C6'),
  materi('baris','Kunci baris','Letakkan $ sebelum nomor agar baris tetap saat disalin.','`=C$2` tetap menunjuk baris 2 setelah disalin ke bawah.',
    ['Penanda yang menjaga baris 4?', 'A$4','$A4','Kolom yang terkunci.','A4','Tidak ada pengunci.'],'`=G$3` disalin dua baris ke bawah?','=G$3','=G$5','=I$3'),
  materi('kolom','Kunci kolom','Letakkan $ sebelum huruf agar kolom tetap saat disalin.','`=$C7` tetap menunjuk C saat disalin ke kanan.',
    ['Cara menjaga kolom D?', '$D9','D$9','Itu mengunci baris.','D9','Keduanya relatif.'],'`=$B7` disalin dua kolom ke kanan?','=$B7','=$D7','=$B9'),
  materi('sel','Referensi absolut','Kunci huruf dan nomor untuk menjaga satu parameter yang dipakai bersama.','`=$F$3` menunjuk sel yang sama ke mana pun disalin.',
    ['Pola untuk satu tarif tetap?', '$C$2','C$2','Kolom masih bisa bergeser.','$C2','Baris masih bisa bergeser.'],'`=$A$5` disalin ke kanan lalu ke bawah?','=$A$5','=$B$6','=$A$6'),
  materi('matriks','Referensi campuran','Gunakan harga pada kolom tetap dan kurs pada baris tetap. Isi ke kanan lalu ke bawah.','Pada tabel yang mulai E4, gunakan `=$D4*E$3`.',
    ['Apa yang bergerak pada $A2?', 'Nomor baris','Huruf kolom','Kolom A dikunci.','Keduanya','Hanya baris relatif.'],'`=$A2*B$1` disalin satu ke kanan dan satu ke bawah?','=$A3*C$1','=$B3*C$2','=$A2*B$1'),
],kurs('matriks','Perbandingan akhir',11),['Mengapa dua tanda dolar ada di posisi berbeda?', 'Apa yang terjadi pada hasil jika satu kurs berubah?']);
