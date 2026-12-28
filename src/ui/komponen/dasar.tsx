import { useEffect, useId, useRef, type ButtonHTMLAttributes, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { Ikon, type NamaIkon } from './ikon';

export { Ikon, type NamaIkon };
const gabung = (...k: (string | false | undefined)[]): string => k.filter(Boolean).join(' ');

type Rupa = 'biasa' | 'utama' | 'polos' | 'bahaya';
interface PropsTombol extends ButtonHTMLAttributes<HTMLButtonElement> { rupa?: Rupa; ikon?: NamaIkon; besar?: boolean; /** hanya ikon; `aria-label` wajib diisi */ hanyaIkon?: boolean }
export function Tombol({ rupa = 'biasa', ikon, besar, hanyaIkon, className, children, type = 'button', ...sisa }: PropsTombol) {
  return <button type={type} className={gabung('tombol', rupa !== 'biasa' && rupa, besar && 'besar', hanyaIkon && 'tombol-ikon', className)} {...(hanyaIkon && sisa['aria-label'] ? { title: sisa['aria-label'] } : {})} {...sisa}>{ikon && <Ikon nama={ikon} />}{children}</button>;
}
/** Tautan berpenampilan tombol. `ke` memakai rute hash, mis. `/peta`. */
export function TombolTaut({ ke, rupa = 'biasa', ikon, besar, className, children, ...sisa }: { ke: string; rupa?: Rupa; ikon?: NamaIkon; besar?: boolean } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href={`#${ke}`} className={gabung('tombol', rupa !== 'biasa' && rupa, besar && 'besar', className)} {...sisa}>{ikon && <Ikon nama={ikon} />}{children}</a>;
}
export function Panel({ judul, aksi, children, className }: { judul?: string; aksi?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return <section className={gabung('panel tumpuk', className)} {...(judul ? { 'aria-labelledby': id } : {})}>{judul && <div className="antara"><h2 id={id}>{judul}</h2>{aksi}</div>}{children}</section>;
}
export function Judul({ children, keterangan, aksi }: { children: ReactNode; keterangan?: ReactNode; aksi?: ReactNode }) {
  return <header className="antara"><div className="tumpuk rapat"><h1>{children}</h1>{keterangan && <p className="redup">{keterangan}</p>}</div>{aksi}</header>;
}
/** Pesan berstatus. Status juga dibedakan lewat ikon, bukan warna saja. */
export function Pesan({ jenis = 'info', children, umumkan, className }: { jenis?: 'info' | 'sukses' | 'bahaya' | 'peringatan'; children: ReactNode; /** bacakan oleh pembaca layar */ umumkan?: boolean; className?: string }) {
  return <div className={gabung('pesan', jenis, className)} {...(umumkan ? { role: jenis === 'bahaya' ? 'alert' : 'status' } : {})}><Ikon nama={jenis} /><div>{children}</div></div>;
}
/** Dialog modal bawaan peramban: fokus terjaga di dalam, Esc menutup, fokus kembali saat ditutup. */
export function Dialog({ buka, judul, onTutup, children, aksi, lebar }: { buka: boolean; judul: string; onTutup: () => void; children: ReactNode; aksi?: ReactNode; lebar?: boolean }) {
  const r = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => { const d = r.current; if (!d) return; if (buka && !d.open) { if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); } else if (!buka && d.open) d.close(); }, [buka]);
  return (
    <dialog ref={r} className={gabung('dialog', lebar && 'lebar')} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onTutup(); }} onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { if (e.target === r.current) { const k = r.current.getBoundingClientRect(); if (e.clientX < k.left || e.clientX > k.right || e.clientY < k.top || e.clientY > k.bottom) onTutup(); } }}>
      {buka && <><div className="dialog-kepala"><h2 id={id}>{judul}</h2><Tombol rupa="polos" hanyaIkon ikon="silang" aria-label="Tutup" onClick={onTutup} /></div><div className="dialog-isi">{children}{aksi && <div className="dialog-aksi">{aksi}</div>}</div></>}
    </dialog>
  );
}
export function Memuat({ teks = 'Memuat…' }: { teks?: string }) { return <div className="memuat" role="status">{teks}</div>; }
export function BilahMaju({ nilai, maks, label }: { nilai: number; maks: number; label: string }) {
  return <div className="bilah-maju" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={maks} aria-valuenow={nilai}><i style={{ width: `${maks ? Math.min(100, (nilai / maks) * 100) : 0}%` }} /></div>;
}
