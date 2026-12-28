import { susun, tabel } from './awal';
import { hitung, type Hitung } from './rumus';
import { seri } from './seri';

const sumber=tabel(['Kota','Biasa','Kilat'],['Solo',8000,15000],['Bogor',12000,18000],['Medan',23000,31000]);
const cari='INDEX(Tarif!B2:C4,MATCH(E2,Tarif!A2:A4,0),MATCH(F2,Tarif!B1:C1,0))';
const topik=[
  ['INDEX','ambil ongkir posisi baris E2 dan kolom F2','=INDEX(B2:C4,E2,F2)','INDEX mengambil nilai dari perpotongan nomor baris dan kolom relatif dalam area.','`=INDEX(D3:F6,1,2)` mengambil E3.','Posisi relatif','Nomor baris lembar'],
  ['MATCH','cari posisi kota E2 di A2:A4 secara persis','=MATCH(E2,A2:A4,0)','Gunakan 0 untuk pencocokan persis. Posisi pertama diberi nomor 1.','`=MATCH("X",D2:D4,0)` mengembalikan 2 jika X di D3.','Posisi baris kota','Harga kota'],
  ['Dua arah','ambil ongkir kota E2 dan layanan F2 dengan INDEX dan MATCH','='+cari.replaceAll('Tarif!',''),'Pakai MATCH pertama untuk kota dan kedua untuk layanan. Masukkan keduanya ke INDEX.','Jika baris 2 bertemu kolom 3, `=INDEX(D2:F5,2,3)` memilih F3.','Dua posisi','Satu posisi saja'],
  ['Antarlembar','ambil ongkir kota E2 dan layanan F2 dari lembar Tarif dengan INDEX dan MATCH','='+cari,'Awali setiap rentang sumber dengan nama lembar dan tanda seru. Biarkan kunci pencarian di lembar aktif.','`=Tarif!B3` mengambil nilai B3 pada lembar Tarif.','Tanda seru','Titik dua'],
  ['Audit harga','tulis Cocok jika G2 sama dengan tarif kota E2 dan layanan F2 dari lembar Tarif, selain itu Cek','=IF(G2='+cari+',"Cocok","Cek")','Bandingkan nilai tagihan dengan harga acuan secara langsung. Periksa juga kasus berbeda harga.','`=IF(A2=B2,"Cocok","Cek")` memisahkan tagihan yang perlu ditinjau.','Bandingkan harga','Bandingkan warna'],
] as const;
function buat(n:number,i:number):Hitung {
  const [nama,tugas,rumus,cara]=topik[n]!,k=i%3, kota=['Solo','Bogor','Medan'][k]!, cepat=i%2===0;
  const tarif=(cepat?[15000,18000,31000]:[8000,12000,23000])[k]!;
  const data={...(n<3?sumber:{}),E1:n===0?'Baris':'Kota',F1:n===0?'Kolom':'Layanan',E2:n===0?k+1:kota,F2:n===0?(cepat?2:1):cepat?'Kilat':'Biasa',G1:'Tagihan',G2:15000,H1:'Hasil'};
  return {nama:nama+' '+['Barat','Timur','Utara','Selatan'][i],di:'H2',data,perintah:'Di H2, '+tugas+' memakai rumus.',rumus,
    harap:n===1?k+1:n===4?tarif===15000?'Cocok':'Cek':tarif,ubah:n===0?{E2:3,F2:1}:{E2:'Medan',F2:'Biasa',G2:23000},sesudah:n===1?3:n===4?'Cocok':23000,
    varian:n===0?{E2:1,F2:1}:{E2:'Bogor',F2:'Kilat'},jaga:n<3?['A1:G4','H1']:['A1:G4','H1','Tarif!A1:C4'],
    arah:'Di mana judul layanan dan daftar kota?',cara,salah:'=G2+7',umpan:'G2 hanya angka pembanding. Ambil nilai dari matriks ongkir.',fungsi:n===1?['MATCH']:n===0?['INDEX']:['INDEX','MATCH']};
}
function p(n:number){
  const [nama,tujuan,,,contoh,benar,x]=topik[n]!;
  const m=seri('lookup-lanjut',nama,tujuan,topik[n]![3],contoh,i=>buat(n,i),['Apa yang perlu digunakan untuk '+nama+'?',benar,x,'Periksa tujuan alamat dan posisi.','Jumlahkan seluruh tabel','Hanya satu perpotongan yang dicari.']);
  if(n>=3){m.latihan.forEach(l=>{l.lain={Tarif:sumber};});m.kuis[1][0]+=' Tarif memuat kota di A2:A4 dan layanan di B1:C1.';}
  return m;
}
const bukti=hitung(buat(3,3));bukti.lain={Tarif:sumber};
export default susun(20,'Tim ekspedisi mencocokkan tagihan dengan tarif yang ditentukan kota dan kecepatan layanan. Buka tab Tarif saat data sumber berada di lembar kedua.',[p(0),p(1),p(2),p(3),p(4)],bukti,['Bagaimana menghindari judul ikut dalam area harga?', 'Bagaimana menguji saat layanan ditukar?']);
