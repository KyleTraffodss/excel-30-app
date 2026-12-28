import type { ReactNode } from 'react';
import { keLokal, type Regional } from '@/inti/leksikal';
import { useRegional } from '../simpan';

function baris(t: string, r: Regional): ReactNode[] {
  return t.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((x, i) => {
    if (x.startsWith('`')) { const s = x.slice(1, -1); return <code key={i}>{s.startsWith('=') ? keLokal(s, r) : s}</code>; }
    return x.startsWith('**') ? <strong key={i}>{x.slice(2, -2)}</strong> : x;
  });
}
/** Markah ringan konten: `kode`, **tebal**, baris baru = paragraf. Rumus tampil sesuai regional. */
export function Teks({ children, sebaris }: { children: string; sebaris?: boolean }) {
  const r = useRegional(); if (sebaris) return <>{baris(children, r)}</>;
  return <>{children.split('\n').filter(Boolean).map((p, i) => <p key={i}>{baris(p, r)}</p>)}</>;
}
