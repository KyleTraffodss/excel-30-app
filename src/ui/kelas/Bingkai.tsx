import { useState, type ReactNode } from 'react';
import { Ikon } from '../komponen/dasar';
import { useSempit } from '../grid/kait';

export interface Laci { id: string; nama: string; ikon: 'info' | 'petunjuk'; isi: ReactNode; tanda?: string }
const KUNCI = 'excel30-lebar-panel', jepit = (n: number): number => Math.max(260, Math.min(560, n)), awal = (): number => { try { return jepit(Number(localStorage.getItem(KUNCI)) || 340); } catch { return 340; } };
/**
 * Tata letak ruang belajar. Desktop: panel | grid. HP: kalimat tugas, grid, lalu laci bergantian di bawah.
 * Grid tidak pernah dilepas saat laci dibuka, jadi pilihan sel bertahan.
 */
export function Bingkai({ perintah, tambahan, umpan, laci, grid, aksi, laciAwal = null }: { perintah: ReactNode; tambahan?: ReactNode; umpan?: ReactNode; laci: Laci[]; grid: ReactNode; aksi: ReactNode; laciAwal?: string | null }) {
  const sempit = useSempit(), [lebar, setLebar] = useState(awal), [buka, setBuka] = useState<string | null>(laciAwal), atur = (n: number): void => { const x = jepit(n); setLebar(x); try { localStorage.setItem(KUNCI, String(x)); } catch { /* preferensi tampilan saja */ } };
  const terbuka = laci.find((l) => l.id === buka);
  return (
    <div className={`ruang-belajar${sempit ? ' sempit' : ''}`} style={{ '--lebar-panel': `${lebar}px` } as React.CSSProperties}>
      <section className="panel-tugas" aria-label="Petunjuk pelajaran">
        <div className="perintah">{perintah}</div>
        {!sempit && <>{umpan}{tambahan}{laci.map((l) => <details key={l.id} className="laci" open={l.id === 'petunjuk' || laciAwal === l.id}><summary><Ikon nama={l.ikon} />{l.nama}{l.tanda && <small>{l.tanda}</small>}</summary><div className="tumpuk rapat">{l.isi}</div></details>)}</>}
      </section>
      {!sempit && <div className="pemisah" role="separator" aria-orientation="vertical" aria-label="Lebar panel petunjuk" aria-valuemin={260} aria-valuemax={560} aria-valuenow={lebar} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); atur(lebar + (e.key === 'ArrowRight' ? 20 : -20)); } }}
        onPointerDown={(e) => { const x0 = e.clientX, w0 = lebar, el = e.currentTarget; el.setPointerCapture(e.pointerId); const g = (v: PointerEvent): void => atur(w0 + v.clientX - x0), u = (): void => { el.removeEventListener('pointermove', g); el.removeEventListener('pointerup', u); }; el.addEventListener('pointermove', g); el.addEventListener('pointerup', u); }} />}
      <div className="tempat-grid">{grid}</div>
      {sempit && <div className="bawah-hp">{terbuka ? <section className="laci-hp" aria-label={terbuka.nama}><div className="antara"><h2>{terbuka.nama}</h2><button type="button" className="tombol polos tombol-ikon" aria-label={`Tutup ${terbuka.nama.toLowerCase()}`} onClick={() => setBuka(null)}><Ikon nama="silang" /></button></div>{terbuka.isi}</section> : umpan && <div className="umpan-hp">{umpan}</div>}</div>}
      <div className="bilah-aksi">
        {sempit && <div className="deret-laci">{laci.map((l) => <button type="button" key={l.id} aria-pressed={buka === l.id} onClick={() => setBuka(buka === l.id ? null : l.id)}><Ikon nama={l.ikon} />{l.nama}</button>)}</div>}
        {aksi}
      </div>
    </div>
  );
}
