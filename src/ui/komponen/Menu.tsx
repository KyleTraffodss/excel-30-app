import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Menu/popover: di dekat jangkar pada layar lebar, lembar bawah pada HP. */
export function Menu({ di, onTutup, label, children, peran = 'menu' }: { di: { x: number; y: number; atas?: number }; onTutup: () => void; label: string; children: ReactNode; peran?: 'menu' | 'dialog' | 'listbox' }) {
  const r = useRef<HTMLDivElement>(null), [pos, setPos] = useState<{ left: number; top: number } | null>(null), tutup = useRef(onTutup);
  useEffect(() => { tutup.current = onTutup; });
  useLayoutEffect(() => {
    const e = r.current!, w = e.offsetWidth, h = e.offsetHeight; const bawahMuat = di.y + h <= innerHeight - 8;
    setPos({ left: Math.max(8, Math.min(di.x, innerWidth - w - 8)), top: bawahMuat ? di.y : Math.max(8, (di.atas ?? di.y) - h) });
  }, [di.x, di.y, di.atas]);
  useEffect(() => {
    const asal = document.activeElement as HTMLElement | null, el = r.current!;
    (el.querySelector<HTMLElement>('[data-awal]') ?? el.querySelector<HTMLElement>('button:not(:disabled), input, a'))?.focus({ preventScroll: true });
    const luar = (e: PointerEvent): void => { if (!el.contains(e.target as Node)) { e.preventDefault(); e.stopPropagation(); tutup.current(); } };
    document.addEventListener('pointerdown', luar, true);
    return () => { document.removeEventListener('pointerdown', luar, true); if (el.contains(document.activeElement) || document.activeElement === document.body) asal?.focus({ preventScroll: true }); };
  }, []);
  return createPortal(
    <div ref={r} className="menu" role={peran} aria-label={label} style={pos ? { '--x': `${pos.left}px`, '--y': `${pos.top}px` } as React.CSSProperties : { visibility: 'hidden' }}
      onKeyDown={(e) => {
        e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); onTutup(); return; }
        if (e.key === 'Tab' && peran !== 'dialog') { e.preventDefault(); onTutup(); return; }
        const n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!n || (e.target as HTMLElement).matches('input[type="text"], select')) return;
        e.preventDefault(); const b = [...r.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input')]; b[(b.indexOf(document.activeElement as HTMLElement) + n + b.length) % b.length]?.focus();
      }}>{children}</div>, document.body);
}
export const dekat = (e: Element): { x: number; y: number; atas: number } => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.bottom + 4, atas: r.top - 4 }; };
