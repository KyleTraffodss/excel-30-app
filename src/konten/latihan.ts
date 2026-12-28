import type { IdKompetensi, Tugas } from '@/kontrak/konten';
import { buatTugas, tabel } from './hari/awal';
import { hitung } from './hari/rumus';

type Gerai = [nama: string, ...produk: string[]];
const usaha: Gerai[] = [
  ['Kedai kopi','Latte','Kopi susu','Espreso','Cokelat','Teh tarik'],
  ['Toko buku','Novel','Komik','Atlas','Kamus','Majalah'],
  ['Kios bunga','Mawar','Lili','Anggrek','Tulip','Melati'],
  ['Toko roti','Bolu','Donat','Baguet','Roti tawar','Kue sus'],
  ['Alat olahraga','Raket','Bola','Net','Matras','Bet'],
];
interface Kasus {
  nama: string; produk: string[]; jumlah: number[]; harga: number[]; data: ReturnType<typeof tabel>;
}
function kasus([nama, ...produk]: Gerai, i: number): Kasus {
  const jumlah = produk.map((_,j) => ((j * 5 + i * 3) % 13) + 2);
  const harga = produk.map((_,j) => (2 + i + ((j * 3 + i) % 8)) * 1000);
  const data = tabel(['Produk','Unit','Harga','Status',null,'Hasil'], ...produk.map((x,j) => [x,jumlah[j]!,harga[j]!,j % 2 ? 'Tempo' : 'Lunas']));
  return { nama, produk, jumlah, harga, data };
}
type Soal = [kompetensi: IdKompetensi, perintah: string, rumus: string, alternatifKeliru: string, pesan: string,
  hasil: (unit:number[], harga:number[])=>number|string, prinsip: string, contoh: string];
const total = (a:number[])=>a.reduce((n,x)=>n+x,0);
const rata = (a:number[])=>total(a)/a.length;
const harga = 'Gunakan kolom C untuk harga dan B untuk banyak unit.';
const batas = 'Periksa batas rentang. Semua lima produk harus disertakan.';
const gabung = 'Periksa operator dan letak pembilang serta penyebut.';
function soal(k: Kasus): Soal[] {
  const p = k.produk, pertama = p[0]!, kedua = p[1]!, terakhir = p[4]!;
  return [
    ['aritmetika',`Hitung omzet ${pertama}.`,'=B2*C2','=B2+C2',gabung,(u,h)=>u[0]!*h[0]!, 'Kalikan unit terjual dengan harga per unit.', 'Dua tas seharga 30000 menghasilkan omzet 60000.'],
    ['aritmetika',`Hitung beda harga ${kedua} dikurangi ${pertama}.`,'=C3-C2','=C2-C3',gabung,(_,h)=>h[1]!-h[0]!, 'Tulis lebih dulu harga yang akan dikurangi.', 'Selisih harga 10 terhadap 14 adalah −4.'],
    ['aritmetika',`Hitung harga ${terakhir} setelah diskon 20%.`,'=C6*(1-20%)','=C6*20%','Yang diminta harga setelah diskon.',(_,h)=>h[4]!*0.8, 'Kalikan harga dengan satu dikurangi tingkat diskon.', 'Setelah diskon 10%, barang 20000 berharga 18000.'],
    ['agregat','Jumlahkan semua unit terjual.','=SUM(B2:B6)','=SUM(B2:B5)',batas,u=>total(u),'Jumlahkan seluruh nilai pada kolom unit.', 'Untuk tiga baris di E2:E4, pakai `=SUM(E2:E4)`.'],
    ['agregat','Hitung harga rata-rata tanpa pembobotan.','=AVERAGE(C2:C6)','=SUM(C2:C6)', 'Jumlah harga belum dibagi banyaknya produk.',(_,h)=>rata(h),'Ambil rata-rata harga setiap produk satu kali.', 'Rata-rata 3, 4 dan 8 adalah 5.'],
    ['agregat','Cari jumlah unit terkecil di antara produk.','=MIN(B2:B6)','=MAX(B2:B6)','Periksa arah nilai ekstrem.',u=>Math.min(...u),'Pilih fungsi yang mencari nilai terkecil.', 'Dari 18 dan 12, nilai minimum 12.'],
    ['agregat','Cari harga tertinggi.','=MAX(C2:C6)','=MIN(C2:C6)','Periksa arah nilai ekstrem.',(_,h)=>Math.max(...h),'Bandingkan harga semua produk dalam rentang.', 'Di antara 4 dan 9, nilai maksimum 9.'],
    ['aritmetika',`Hitung porsi unit ${pertama} terhadap seluruh unit sebagai pecahan.`,'=B2/SUM(B2:B6)','=B2/COUNT(B2:B6)','Pembagi harus berupa total unit.',u=>u[0]!/total(u),'Bagi jumlah untuk produk pilihan dengan total semua unit.', 'Jika 3 dari 12, porsinya 0,25.'],
    ['logika',`Beri label Laris jika unit ${kedua} minimal 10, selain itu Biasa.`,'=IF(B3>=10,"Laris","Biasa")','=IF(B3>=10,"Biasa","Laris")','Periksa urutan keluaran IF.',u=>u[1]!>=10?'Laris':'Biasa','Gunakan kondisi inklusif. Hasil saat benar berada di argumen kedua.', '`=IF(D2>=3,"Banyak","Sedikit")` memasukkan 3 ke Banyak.'],
    ['logika-majemuk',`Labeli ${pertama} Utama jika unit minimal 5 dan harga minimal 5000, selain itu Reguler.`,'=IF(AND(B2>=5,C2>=5000),"Utama","Reguler")','=IF(AND(B2>=5,C2>=5000),"Reguler","Utama")','Dua syarat harus terpenuhi untuk label Utama.',(u,h)=>u[0]!>=5&&h[0]!>=5000?'Utama':'Reguler','Gabungkan dua syarat wajib dengan AND lalu gunakan hasilnya dalam IF.', '`=AND(D2>0,E2>0)` meminta dua nilai positif.'],
    ['agregat-bersyarat','Jumlahkan unit berstatus Lunas.','=SUMIF(D2:D6,"Lunas",B2:B6)','=SUMIF(D2:D6,"Tempo",B2:B6)','Status yang dijumlahkan tertukar.',u=>u[0]!+u[2]!+u[4]!, 'Cocokkan status di D, jumlahkan unit di B.', '`=SUMIF(A2:A4,"Ya",F2:F4)` menjumlahkan F saat A berisi Ya.'],
    ['agregat-bersyarat','Hitung berapa produk yang terjual minimal 8 unit.','=COUNTIF(B2:B6,">=8")','=COUNTIF(B2:B6,">=100")','Tinjau angka ambang di dalam kriteria.',u=>u.filter(x=>x>=8).length,'Gunakan COUNTIF dengan kriteria angka dalam tanda petik.', '`=COUNTIF(E2:E5,">=3")` juga menghitung angka 3.'],
    ['agregat-bersyarat','Hitung rata-rata harga produk berstatus Tempo.','=AVERAGEIF(D2:D6,"Tempo",C2:C6)','=SUMIF(D2:D6,"Tempo",C2:C6)','Hasil harus dibagi jumlah produk yang cocok.',(_,h)=>(h[1]!+h[3]!)/2,'Gunakan kolom status sebagai rentang kriteria lalu harga sebagai rentang rata-rata.', '`=AVERAGEIF(A2:A4,"Tim",F2:F4)` merata-ratakan baris Tim.'],
    ['agregat-bersyarat','Jumlahkan unit Lunas dengan harga minimal 4000.','=SUMIFS(B2:B6,D2:D6,"Lunas",C2:C6,">=4000")','=SUM(B2:B6)','Dua kriteria belum diterapkan.',(u,h)=>total(u.filter((_,j)=>j%2===0&&h[j]!>=4000)), 'SUMIFS dimulai dengan rentang jumlah lalu pasangan rentang dan kriteria.', '`=SUMIFS(F2:F4,A2:A4,"A",E2:E4,">0")` menggabungkan dua syarat.'],
    ['teks',`Ambil tiga karakter awal nama ${kedua} dalam huruf asli.`,'=LEFT(A3,3)','=LEFT(A3,1)','Periksa panjang potongan.',()=>kedua.slice(0,3),'Gunakan LEFT dari awal teks.', '`=LEFT("Biru",2)` menghasilkan Bi.'],
    ['teks',`Hitung panjang nama ${terakhir}, termasuk spasi.`,'=LEN(A6)','=LEN(A6)+1','LEN sudah menghitung semua karakter.',()=>terakhir.length,'Gunakan LEN langsung pada teks asli.', 'Panjang A B adalah tiga karakter.'],
    ['lookup',`Ambil harga ${kedua} dengan VLOOKUP persis.`,`=VLOOKUP("${kedua}",A2:C6,3,FALSE)`,`=VLOOKUP("${kedua}",A2:C6,2,FALSE)`,harga,(_,h)=>h[1]!, 'Kolom produk ada di kiri. Nomori kolom keluaran dari kiri tabel.', '`=VLOOKUP("A",D2:E5,2,FALSE)` mengambil nilai E untuk A.'],
    ['lookup',`Cari jumlah unit ${pertama} dengan XLOOKUP.`,`=XLOOKUP("${pertama}",A2:A6,B2:B6)`,`=XLOOKUP("${pertama}",A2:A6,C2:C6)`,harga,u=>u[0]!,'Pisahkan rentang untuk menemukan produk dan rentang unit yang dikembalikan.', '`=XLOOKUP("A",D2:D4,E2:E4)` mengembalikan nilai E.'],
    ['lookup-lanjut',`Cari harga ${terakhir} memakai INDEX dan MATCH persis.`,`=INDEX(C2:C6,MATCH("${terakhir}",A2:A6,0))`,`=INDEX(B2:B6,MATCH("${terakhir}",A2:A6,0))`,harga,(_,h)=>h[4]!,'Temukan posisi produk dengan MATCH lalu ambil harga pada posisi itu.', '`=INDEX(F2:F4,MATCH("B",E2:E4,0))` mengambil F untuk B.'],
    ['model-laporan','Hitung total omzet dari seluruh produk. Gunakan SUMPRODUCT.','=SUMPRODUCT(B2:B6,C2:C6)','=SUM(B2:B6)*SUM(C2:C6)','Kalikan tiap pasangan unit dan harga sebelum menjumlahkan.',(u,h)=>total(u.map((n,j)=>n*h[j]!)), 'SUMPRODUCT mengalikan pasangan data sebaris lalu menjumlahkan hasil.', 'Untuk 2 × 6 dan 3 × 4, totalnya 24.'],
  ];
}
function buat(k: Kasus, urut: number, id: string, jenis: 'tantangan'|'simulasi'): Tugas {
  const [kompetensi, tugas, rumus, salah, umpan, hit, prinsip, contoh] = soal(k)[urut]!;
  const delta = (offset:number) => {
    const u = k.jumlah.map((n,i)=>offset + 2*i + n), h = k.harga.map((n,i)=>n + (offset + i)*1000);
    const ubah = Object.fromEntries(u.flatMap((v,i) => [['B'+(i+2),v],['C'+(i+2),h[i]!]]));
    return { ubah, hasil:hit(u,h) };
  };
  const uji = delta(8), fungsi = [16,17,18,19].includes(urut) ? [['VLOOKUP'],['XLOOKUP'],['INDEX','MATCH'],['SUMPRODUCT']][urut-16] : undefined;
  const rujuk = urut===14?['A3']:urut===15?['A6']:undefined;
  const l = hitung({ nama:k.nama, data:k.data, di:'F2', perintah:'Di F2, gunakan rumus. ' + tugas,
    rumus, salah, umpan, fungsi, rujuk, harap:hit(k.jumlah,k.harga), ubah:uji.ubah, sesudah:uji.hasil, varian:delta(2).ubah, jaga:['A1:D6','F1'],
    arah:'Kolom mana yang perlu dibaca untuk menjawab pertanyaan ini?',cara:prinsip + ' Letakkan hasil di F2.' });
  const t = buatTugas(id, jenis, { kompetensi, prinsip, contoh },l);
  t.judul = k.nama + ' • ' + tugas;
  delete t.prediksi;
  return t;
}

export const tantangan: Tugas[] = usaha.flatMap((u,i)=>{
  const k=kasus(u,i);
  return soal(k).map((_,j)=>buat(k,j,'t-'+String(20*i+j+1).padStart(3,'0'),'tantangan'));
});
const tes: [Gerai,string,number[]][] = [
  [['Gerai es','Leci','Jeruk','Mangga','Kelapa','Alpukat'],'Rekap kasir',[0,3,19]],
  [['Percetakan','Poster','Brosur','Stiker','Spanduk','Label'],'Harga promosi',[1,2,6]],
  [['Bengkel','Oli','Busi','Kampas','Baut','Ban'],'Audit piutang',[10,12,13]],
  [['Gudang','Dus','Plastik','Lakban','Palet','Tali'],'Pantau volume',[5,11,7]],
  [['Kios sepatu','Sneaker','Boot','Sandal','Pantofel','Selop'],'Pemilihan stok',[8,9,11]],
  [['Klinik','Masker','Kapas','Perban','Plester','Kasa'],'Pencarian produk',[16,17,18]],
  [['Dapur','Beras','Bawang','Cabai','Tomat','Garam'],'Rencana belanja',[4,6,19]],
  [['Elektronik','Kamera','Ponsel','Monitor','Radio','Kabel'],'Indeks katalog',[14,15,18]],
  [['Toko musik','Gitar','Bass','Biola','Drum','Piano'],'Penjualan kredit',[12,10,19]],
  [['Butik','Kemeja','Rok','Jaket','Kaos','Jas'],'Laporan pemilik',[17,13,9]],
];
export const simulasi = tes.map(([u,nama,pilih],i)=>{
  const k = kasus(u,i+5), id='sim-'+String(i+1).padStart(2,'0');
  return { id, judul:k.nama + ' • ' + nama, tahap:pilih.map((n,j)=>buat(k,n,id+'-'+(j+1),'simulasi')) };
});
