import { susun, tabel } from './awal';
import { hitung } from './rumus';
import { seri } from './seri';

const tugas=[
  ['TRIM','rapikan spasi ganda serta spasi di kedua ujung','=TRIM(A2)','TRIM merapatkan spasi biasa di tengah dan membuang spasi tepi.','`=TRIM("  Sari  Dewi ")` menghasilkan Sari Dewi.','Spasi biasa','Nomor telepon'],
  ['CLEAN','hapus karakter baris baru dalam kode pelanggan','=CLEAN(A2)','CLEAN menghapus karakter kontrol. Bila dua kata harus tetap terpisah, ganti pemisah lebih dahulu.','Kode AB diikuti baris baru lalu CD menjadi ABCD.','Karakter kontrol','Semua huruf besar'],
  ['SUBSTITUTE','ganti semua karakter | dengan satu spasi','=SUBSTITUTE(A2,"|"," ")','Sebutkan teks asal, karakter lama, lalu penggantinya. Periksa hasil pemisahan kata.','`=SUBSTITUTE("A-B","-"," ")` menghasilkan A B.','Pemisah lama','Panjang karakter'],
  ['TEXTJOIN','gabungkan A2:C2 memakai koma dan spasi, abaikan kosong','=TEXTJOIN(", ",TRUE,A2:C2)','TEXTJOIN meminta pemisah, pilihan untuk mengabaikan kosong, dan rentang teks.','Dua bagian Solo dan Jawa dengan pemisah koma spasi menjadi Solo, Jawa.','TRUE untuk melewati kosong','FALSE untuk melewati kosong'],
  ['Duplikat','tulis Ganda bila A2 muncul lebih dari sekali di A2:A4, selain itu Unik','=IF(COUNTIF(A2:A4,A2)>1,"Ganda","Unik")','Setelah pembersihan, hitung berapa kali kunci muncul. Tandai untuk ditinjau sebelum menghapus baris.','Jika ID X muncul dua kali, `=COUNTIF(D2:D4,"X")` memberi 2.','Periksa jumlah kemunculan','Langsung hapus semua nama sama'],
] as const;
function p(n:number){
  const [nama,tujuan,rumus,cara,contoh,benar,x]=tugas[n]!;
  return seri('pembersihan',nama,tujuan,cara,contoh,i=>{
    const a=['Mawar','Melati','Bakung'][i]!,b=['Biru','Putih','Ungu'][i]!;
    const data=(s:string)=>[`  ${s}   ${b}  `,s+'\n'+b,s+'|'+b,s,s][n]!;
    const hasil=(s:string)=>[s+' '+b,s+b,s+' '+b,s+', '+b,s===a?'Ganda':'Unik'][n]!;
    return {nama:nama+' '+a,data:tabel(['Sumber','Blok','Kota','Hasil'],[data(a),null,b],['Lain'],[a]),di:'D2',
      perintah:'Di D2, '+tujuan+' dengan rumus dari sumber.',rumus,harap:hasil(a),ubah:{A2:data('Padi')},sesudah:hasil('Padi'),varian:{A2:data('Dahlia')},
      fungsi:[n===4?'COUNTIF':nama],jaga:['A1:C4','D1'],arah:'Apa karakter atau pola yang mengganggu data?',cara,salah:'=A2',umpan:'D2 baru menyalin sumber. Terapkan fungsi pembersihan atau pemeriksaan.'};
  },['Apa yang penting untuk '+nama+'?',benar,x,'Tindakan ini tidak sesuai kebutuhan pembersihan.','Mengganti data asli','Simpan sumber agar perubahan bisa diaudit.']);
}
const bukti=hitung({
  nama:'Alamat akhir',data:tabel(['Jalan','Kota','Hasil'],['  Jl.|Mawar  \n','  Bogor ']),di:'C2',
  perintah:'Rapikan spasi dan hapus baris baru, ganti | dengan spasi, lalu gabungkan jalan dan kota di C2 dengan koma spasi memakai rumus.',
  rumus:'=TEXTJOIN(", ",TRUE,TRIM(CLEAN(SUBSTITUTE(A2,"|"," "))),TRIM(CLEAN(B2)))',harap:'Jl. Mawar, Bogor',ubah:{A2:'  Gang|Satu \n',B2:' Tegal '},sesudah:'Gang Satu, Tegal',
  varian:{A2:' Jl.|Dua  ',B2:'  Solo '},jaga:['A1:C1','A2:B2'],arah:'Bagian mana yang perlu dibersihkan sebelum digabung?',cara:'Gunakan SUBSTITUTE, CLEAN dan TRIM di dalam TEXTJOIN.',
  salah:'=TEXTJOIN(", ",TRUE,A2:B2)',umpan:'Pemisah | dan spasi berlebih masih terbawa. Bersihkan tiap bagian dahulu.',
});
export default susun(16,'Daftar alamat dari dua sumber berisi spasi dan baris baru. Buat salinan siap kirim dengan menjaga catatan asli.',[p(0),p(1),p(2),p(3),p(4)],bukti,['Kapan penghapusan baris baru bisa menyatukan dua kata?', 'Apakah dua nama sama selalu orang yang sama?']);
