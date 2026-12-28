import { useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { alamat } from '@/inti/alamat';
import type { Arah, KendaliGrid } from './kendali';
import { apakahRumus, warnai } from './rumus';
import { teksSunting } from './sajian';

const PANAH: Record<string, [number, number, Arah]> = { ArrowDown: [1, 0, 'bawah'], ArrowUp: [-1, 0, 'atas'], ArrowRight: [0, 1, 'kanan'], ArrowLeft: [0, -1, 'kiri'] };
/** Tombol saat sebuah sel sedang disunting; dipakai sama oleh editor di sel dan bilah rumus. */
function tekan(e: React.KeyboardEvent<HTMLTextAreaElement>, c: KendaliGrid): void {
  const s = c.sunting; if (!s || e.nativeEvent.isComposing) return;
  const ctrl = e.ctrlKey || e.metaKey, p = PANAH[e.key]; const cegah = (): void => { e.preventDefault(); e.stopPropagation(); };
  e.stopPropagation();
  if (c.saran) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { cegah(); c.pilihSaran(c.saran.pilih + (e.key === 'ArrowDown' ? 1 : -1)); return; }
    if (e.key === 'Tab' || e.key === 'Enter') { cegah(); c.pakaiSaran(); return; }
    if (e.key === 'Escape') { cegah(); c.tutupSaran(); return; }
  }
  if (e.key === 'Enter' && e.altKey) { cegah(); c.sisip('\n'); }
  else if (e.key === 'Enter') { cegah(); c.selesai(ctrl ? null : e.shiftKey ? 'atas' : 'bawah'); }
  else if (e.key === 'Tab') { cegah(); c.selesai(e.shiftKey ? 'kiri' : 'kanan'); }
  else if (e.key === 'Escape') { cegah(); c.batal(); }
  else if (e.key === 'F4') { cegah(); c.f4(); }
  else if (e.key === 'F2') { cegah(); c.ubahMode(); }
  else if (ctrl && (e.key === ';' || e.code === 'Semicolon')) { cegah(); c.tanggalHariIni(); }
  else if (p && s.mode === 'masuk' && !e.altKey) {
    if (c.bisaTunjuk) { cegah(); c.tunjukGerak(p[0], p[1], { perluas: e.shiftKey, lompat: ctrl }); }
    else if (!apakahRumus(s.teks)) { cegah(); c.selesai(p[2]); } else c.ubahMode('sunting');
  }
}
export function MasukanRumus({ c, tempat, id, label, bacaSaja }: { c: KendaliGrid; tempat: 'sel' | 'bilah'; id?: string; label: string; bacaSaja?: boolean }) {
  const r = useRef<HTMLTextAreaElement>(null), s = c.sunting, aktif = s?.tempat === tempat, { b, k } = c.aktif;
  const teks = s ? s.teks : teksSunting(c.l, b, k, c.sesi.regional), { potongan } = warnai(teks, c.sesi.regional);
  const kursor = useRef(s); useLayoutEffect(() => { kursor.current = c.sunting; });
  useLayoutEffect(() => { const e = r.current; if (!aktif || !e) return; const n = c.sunting!; e.focus({ preventScroll: true }); e.setSelectionRange(n.awal, n.akhir); }, [c, aktif, c.mintaKursor]);
  const saran = aktif && c.saran;
  return (
    <span className={`masukan-rumus ${tempat}`}>
      <span className="cermin" aria-hidden="true">{potongan.map((p, i) => <span key={i} className={p.kelas}>{p.teks}</span>)}{'\u200b'}</span>
      <textarea ref={r} id={id} rows={1} value={teks} aria-label={label} readOnly={bacaSaja} spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" enterKeyHint="done" data-gramm="false"
        {...(tempat === 'bilah' ? {} : { tabIndex: -1 })}
        role="combobox" aria-autocomplete="list" aria-expanded={!!saran} {...(saran ? { 'aria-controls': 'saran-fungsi', 'aria-activedescendant': `saran-${saran.pilih}` } : {})} aria-invalid={!!(aktif && s.galat)} {...(aktif && s.galat ? { 'aria-errormessage': 'galat-isian' } : {})}
        onFocus={() => { if (!bacaSaja && c.sunting?.tempat !== tempat) flushSync(() => { c.mulai({ tempat }); }); }}
        onChange={(e) => { if (!c.sunting) c.mulai({ tempat }); c.ketik(e.target.value, e.target.selectionStart, e.target.selectionEnd); }}
        onSelect={(e) => { if (c.sunting?.tempat === tempat && e.currentTarget.value === c.sunting.teks) c.kursor(e.currentTarget.selectionStart, e.currentTarget.selectionEnd); }}
        onKeyDown={(e) => tekan(e, c)} onPointerDown={(e) => e.stopPropagation()} onCopy={(e) => e.stopPropagation()} onCut={(e) => e.stopPropagation()} onPaste={(e) => e.stopPropagation()} />
      <span className="khusus-pembaca">{tempat === 'bilah' ? `Isi sel ${alamat(b, k)}` : ''}</span>
    </span>
  );
}
