import { describe, expect, it } from 'vitest';
import { simulasi, tantangan } from '@/konten/latihan';
import { Sesi } from '@/inti/sesi';
import { jalankanSolusi, periksa, siapkanBuku } from '@/penilai';

const semua = [...tantangan,...simulasi.flatMap((sim)=>sim.tahap)];
describe('bank latihan',()=>{
  it('memiliki seratus tantangan dan sepuluh simulasi dengan kasus berbeda',()=>{
    expect(tantangan).toHaveLength(100);
    expect(simulasi).toHaveLength(10);
    expect(simulasi.every((s)=>s.tahap.length===3)).toBe(true);
    expect(new Set(semua.map((t)=>t.id)).size).toBe(130);
    expect(new Set(semua.map((t)=>JSON.stringify([t.buku.lembar,t.perintah]).replace(/\d+/g,'#'))).size).toBe(130);
  });
  for (const t of semua) it(t.id,()=>{
    expect(t.perintah.length).toBeLessThanOrEqual(140);
    expect(t.hint).toHaveLength(5);
    expect(periksa(t,new Sesi(siapkanBuku(t))).lulus).toBe(false);
    for(const varian of [undefined,0]){
      const r = periksa(t,jalankanSolusi(t,varian),{varian});
      expect(r.lulus,JSON.stringify(r.utama)).toBe(true);
      expect(r.belumDinilai).toBe(0);
    }
    for(const k of t.keliru){
      const s = new Sesi(siapkanBuku(t));
      for(const a of k.aksi)expect(s.jalankan(a).ok).toBe(true);
      const r=periksa(t,s);
      expect(r.lulus,k.umpan).toBe(false);
      expect(r.utama?.pesan).toBe(k.umpan);
    }
  });
});
