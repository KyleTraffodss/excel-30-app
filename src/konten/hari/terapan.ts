import type { IdKompetensi } from '@/kontrak/konten';
import type { Latihan } from './awal';
import { bahasan, tiga } from './seri';

export type Panduan = readonly [nama:string,prinsip:string,contoh:string,tanya:string,benar:string,salah:string,lain:string];
export function praktik(kompetensi:IdKompetensi, [nama,prinsip,contoh,tanya,benar,salah,lain]:Panduan, latihan:(i:number)=>Latihan, excel:string){
  const set=tiga(latihan), l=set[1];
  return bahasan(kompetensi,nama,prinsip,prinsip,contoh,set,
    [tanya,benar,salah,'Periksa aturan berikut. '+prinsip,lain,'Bandingkan dengan contoh. '+contoh],
    [l.perintah+' Bagaimana caranya?',l.jawaban,l.cara,'Hapus seluruh data sumber','Sumber dibutuhkan untuk memeriksa hasil.','Ganti judul dengan kesimpulan','Mengganti judul tidak menjalankan langkah yang diminta.'],excel);
}
