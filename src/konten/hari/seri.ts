import type { IdKompetensi } from '@/kontrak/konten';
import { kode, type Latihan, type Materi } from './awal';
import { hitung, type Hitung } from './rumus';

type Tiga<T> = [T,T,T];
export type Konsep = [tanya:string, benar:string, keliru:string, alasan:string, keliruLain:string, alasanLain:string];
type Contoh = [tanya:string, benar:string, alasan:string, keliru:string, alasan1:string, keliruLain:string, alasan2:string];
/** Soal pertama memeriksa konsep, soal kedua menerapkan konsep pada contoh lain. */
export function bahasan(kompetensi: IdKompetensi, nama:string, arti:string, prinsip:string, contoh:string,
  latihan:Tiga<Latihan>, konsep:Konsep, kasus:Contoh, excel?:string): Materi {
  return {
    kompetensi, tujuan:'Menerapkan ' + nama + ' pada kasus baru.', masalah:konsep[0],
    istilah:[nama,arti,'Di lembar contoh dan tahap latihan'], prinsip, contoh, latihan,
    kuis:[[konsep[0],konsep[1],prinsip,konsep[2],konsep[3],konsep[4],konsep[5]],kasus],
    excel:excel ?? 'Gunakan bilah rumus untuk memeriksa alamat. Sesuaikan pemisah argumen dengan pengaturan Excel.',
  };
}
export function deret<T>(a:T,b:T,c:T): Tiga<T> { return [a,b,c]; }
export function tiga<T>(buat:(i:number)=>T): Tiga<T> { return [buat(0),buat(1),buat(2)]; }
const mini = (data:Hitung['data']): NonNullable<Materi['dataKuis']>=>{
  const hasil: NonNullable<Materi['dataKuis']>=[];
  for(const [alamat,v] of Object.entries(data)){
    const baris=Number(alamat.slice(1))-1, kolom=alamat.charCodeAt(0)-65;
    while(hasil.length<=baris)hasil.push([]);
    const b=hasil[baris]!;
    while(b.length<=kolom)b.push(null);
    b[kolom]=v===null||typeof v==='number'||typeof v==='string'?v:String(v);
  }
  const lebar=Math.max(...hasil.map((b)=>b.length));
  hasil.forEach((b)=>{while(b.length<lebar)b.push(null);});
  return hasil;
};
export function seri(kompetensi: IdKompetensi, nama:string, arti:string, prinsip:string, contoh:string,
  buat:(i:number)=>Hitung, konsep:Konsep):Materi {
  const soal=buat(1);
  const m=bahasan(kompetensi,nama,arti,prinsip,contoh,tiga((i)=>hitung(buat(i))),konsep,
    [soal.perintah+' Rumus mana yang tepat?',kode(soal.rumus),soal.cara,kode(soal.salah),soal.umpan,
      'Ketik hasilnya sebagai nilai tetap','Nilai tetap tidak mengikuti perubahan masukan.']);
  m.dataKuis=mini(soal.data);
  return m;
}
