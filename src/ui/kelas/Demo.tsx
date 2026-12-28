import { useMemo, useState } from 'react';
import { pecahLembar } from '@/inti/alamat';
import { Sesi } from '@/inti/sesi';
import type { Pelajaran } from '@/kontrak/konten';
import { Tombol } from '../komponen/dasar';
import { Teks } from '../komponen/Teks';
import { KendaliGrid, RuangKerja } from '../grid/RuangKerja';
import { useRegional } from '../simpan';
import { Bingkai } from './Bingkai';

/** Putar langkah demo di sesi terpisah; mundur dan ulang membangun kembali dari awal. */
export function Demo({ demo, onSelesai, teksSelesai }: { demo: Pelajaran['demo']; onSelesai: () => void; teksSelesai: string }) {
  const r = useRegional(), [i, setI] = useState(0), [ditebak, setDitebak] = useState<number | null>(null), n = demo.langkah.length, l = demo.langkah[i]!, tanya = !!l.tanya && ditebak !== i;
  const c = useMemo(() => { const s = new Sesi(demo.buku, { regional: r }); demo.langkah.slice(0, tanya ? i : i + 1).forEach((x) => { if (x.aksi) s.jalankan(x.aksi); }); const k = new KendaliGrid(s); k.bacaSaja = true; return k; }, [demo, r, i, tanya]);
  const p = !tanya && l.sorot ? pecahLembar(l.sorot) : null, sorot = p ? [{ area: p.alamat, jenis: 'demo' as const, ...(p.lembar ? { lembar: p.lembar } : {}) }] : [];
  return <Bingkai laci={[]} perintah={<div aria-live="polite" className="tumpuk rapat"><p className="kecil redup">Langkah {i + 1} dari {n}</p><div className="kalimat">{tanya ? <Teks>{l.tanya!}</Teks> : <Teks>{l.kata}</Teks>}</div>{tanya && <p className="kecil redup">Tebak dulu, lalu buka jawabannya.</p>}</div>}
    grid={<RuangKerja kendali={c} sorot={sorot} label="Contoh" />}
    aksi={<div className="deret kanan"><Tombol rupa="polos" ikon="lagi" className="ulangi" aria-label="Ulang dari langkah pertama" disabled={i === 0} onClick={() => { setDitebak(null); setI(0); }}><span>Ulang</span></Tombol><Tombol disabled={i === 0} onClick={() => { setI(i - 1); }}>Mundur</Tombol>{tanya ? <Tombol rupa="utama" onClick={() => setDitebak(i)}>Lihat jawabannya</Tombol> : i < n - 1 ? <Tombol rupa="utama" onClick={() => setI(i + 1)}>Langkah berikut</Tombol> : <Tombol rupa="utama" onClick={onSelesai}>{teksSelesai}</Tombol>}</div>} />;
}
