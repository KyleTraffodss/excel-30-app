import type { BukuJSON } from '@/inti/model';
import type { HasilUjian, SerahanUjian, VarianUjian } from '@/kontrak/ujian';
import { bukuUjian, nilaiUjian, pilihVarian } from '@/ujian';
import { idBaru, simpanan } from '../simpan';

export const KUNCI = 'ujian:aktif';
export interface Paket { percobaan: string; varian: VarianUjian; produk: string; transaksi: string }
export interface Draf extends Paket {
  mode: HasilUjian['mode']; buku: BukuJSON; memo: string; sumber: SerahanUjian['sumber'];
  hasil: HasilUjian | null; riwayat: HasilUjian[];
}
export type Tinjau = Pick<HasilUjian,'percobaan'|'varian'|'total'|'butir'> & { waktu:string };
export interface Penilaian { id:string; poin:number; catatan:string }
export const pesanGalat = (e:unknown) => e instanceof Error ? e.message : 'Proses gagal. Coba lagi.';

async function api<T>(path:string, data?:unknown, token?:string):Promise<T> {
  const r=await fetch('/api/'+path,{
    method:data===undefined?'GET':'POST',cache:'no-store',signal:AbortSignal.timeout(45000),
    headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},
    body:data===undefined?undefined:JSON.stringify(data),
  });
  if(!r.headers.get('content-type')?.includes('application/json'))throw new Error('Server ujian belum tersedia. Gunakan mode mandiri di perangkat ini.');
  const value=await r.json();
  if(!r.ok)throw new Error(typeof value?.galat==='string'?value.galat:'Server ujian menolak permintaan.');
  return value;
}
export const sehat=()=>api<{ok:boolean;tinjauan:boolean}>('sehat');
export const antrean=(token:string)=>api<Tinjau[]>('ujian/tinjauan',undefined,token);
export const tinjau=(percobaan:string,penilai:string,butir:Penilaian[],token:string)=>api<HasilUjian>('ujian/tinjau',{percobaan,penilai,butir},token);
export const ambil=(id:string)=>api<Paket & {buku:BukuJSON|null;memo:string;hasil:HasilUjian|null}>('ujian/percobaan/'+encodeURIComponent(id));
export const simpanServer=(d:Draf)=>api<{ok:boolean}>('ujian/simpan',{percobaan:d.percobaan,buku:d.buku,memo:d.memo});
export async function nilai(d:Draf):Promise<HasilUjian>{
  const {percobaan,varian,buku,memo,sumber}=d;
  const x:SerahanUjian={percobaan,varian,buku,memo,sumber};
  return d.mode==='resmi'?api<HasilUjian>('ujian/kumpul',x):nilaiUjian(x,d,{mode:'mandiri'});
}
export async function simpan(d:Draf,segera=true):Promise<void>{
  const {buku,...lain}=d;
  await simpanan.simpanPekerjaan(KUNCI,buku,lain,segera);
}
export async function pulih():Promise<Draf|null>{
  const p=await simpanan.pekerjaan(KUNCI);
  if(!p)return null;
  const t=p.tambahan;
  if(!t||typeof t.percobaan!=='string'||typeof t.produk!=='string'||typeof t.transaksi!=='string'||typeof t.memo!=='string'
      ||!['A','B','C','D','E'].includes(String(t.varian))||!['resmi','mandiri'].includes(String(t.mode))
      ||!Array.isArray(t.riwayat))throw new Error('Draf ujian tidak dikenali. Pulihkan cadangan sebelum memulai lagi.');
  return {...t,buku:p.buku} as Draf;
}
async function csv(v:VarianUjian,nama:string):Promise<string>{
  const r=await fetch(`${import.meta.env.BASE_URL}ujian/${v}/${nama}.csv`);
  if(!r.ok||r.headers.get('content-type')?.includes('text/html'))throw new Error('Paket ujian belum tersedia. Hubungkan perangkat lalu coba lagi.');
  return r.text();
}
export async function mulai(mode:Draf['mode'],lama:Draf|null):Promise<Draf>{
  const riwayat=lama?.hasil?[...lama.riwayat,lama.hasil].slice(-15):lama?.riwayat??[];
  const hindari=riwayat.slice(-4).map(h=>h.varian);
  let paket:Paket;
  if(mode==='resmi')paket=await api<Paket>('ujian/mulai',{hindari});
  else {
    const varian=pilihVarian(hindari);
    const [produk,transaksi]=await Promise.all([csv(varian,'produk'),csv(varian,'transaksi')]);
    paket={percobaan:idBaru(),varian,produk,transaksi};
  }
  const buku=bukuUjian(paket.produk,paket.transaksi,paket.varian);
  return {...paket,buku,mode,riwayat,memo:'',hasil:null,sumber:'simulator'};
}
