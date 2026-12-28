import { pecahLembar, uraiArea } from '@/inti/alamat';
import type { Grafik } from '@/inti/model';
import { keTeks } from '@/inti/nilai';
import type { KendaliGrid } from './kendali';

const warna = ['#127053','#2d64af','#bf6518','#6f409d','#ab354d','#407885'];
const cat = (i: number): string => warna[i % warna.length]!;
const format = new Intl.NumberFormat('id', { maximumFractionDigits: 2 });

/** Baca ulang rentang pivot saat saringan, bidang atau jumlah kategori berubah. */
export function GambarGrafik({ c, g }: { c: KendaliGrid; g: Grafik }) {
  const p = c.l.meta.pivot.find((x) => x.id === g.pivot);
  const a = p?.area && uraiArea(p.area);
  function baca(teks: string) {
    const ref = pecahLembar(teks), r = uraiArea(ref.alamat), l = ref.lembar ? c.sesi.mesin.cariLembar(ref.lembar) : c.l;
    if (!l || !r) return [];
    const hasil = [];
    for (let b = r.b1; b <= Math.min(r.b2, l.maksB, r.b1 + 9999); b++)
      if (!l.meta.barisSembunyi.includes(b)) hasil.push(l.nilai(b, r.k1));
    return hasil;
  }
  let nama = baca(g.kategori).map(keTeks);
  let seri = g.seri.map((s) => ({ nama: s.nama, nilai: baca(s.nilai) }));
  if (p && a) {
    const kolom = (k: number) => Array.from({ length: Math.max(0, a.b2 - a.b1 - 1) }, (_, i) => c.l.nilai(a.b1 + i + 1, k));
    nama = kolom(a.k1).map(keTeks);
    seri = [];
    for (let k = a.k1 + Math.max(1, p.baris.length); k <= a.k2 - (p.kolom.length ? p.nilai.length : 0); k++)
      seri.push({ nama: keTeks(c.l.nilai(a.b1, k)), nilai: kolom(k) });
  }
  if (!nama.length || !seri.length) return <p>{g.judul} · Tidak ada data yang tampil.</p>;
  const lingkaran = g.jenis === 'lingkaran', batang = g.jenis === 'batang';
  if (lingkaran) seri = seri.slice(0, 1);
  let min = 0, maks = 0;
  for (const s of seri) for (const x of s.nilai) if (typeof x === 'number') { min = Math.min(min, x); maks = Math.max(maks, x); }
  const total = seri[0]!.nilai.reduce<number>((a, n) => a + (typeof n === 'number' ? n : 0), 0);
  if (lingkaran && (min < 0 || total <= 0)) return <p>{g.judul} · Diagram lingkaran perlu angka positif.</p>;
  const jarak = Math.max(70, seri.length * 38), panjang = Math.max(340, jarak * nama.length);
  const langkah = panjang / nama.length, lebar = langkah * 0.76 / seri.length;
  const posisi = (v: number): number => (v - min) * 160 / (maks - min || 1);
  const nol = posisi(0);
  let awal = 0;
  return <figure style={{ margin: 0, minWidth: 0 }}>
    <figcaption><b>{g.judul}</b> · {g.sumbuY || seri[0]!.nama}{g.sumbuX && ' menurut ' + g.sumbuX}</figcaption>
    <div style={{ maxWidth: '100%', overflow: 'auto', maxHeight: 320 }} tabIndex={0} role="region" aria-label={'Grafik ' + g.judul}>
      {lingkaran ? <svg viewBox="0 0 200 200" width="100%" height="190" role="img" aria-label={g.judul}>
        {seri[0]!.nilai.map((x, i) => {
          if (typeof x !== 'number' || !x) return null;
          const mulai = awal, persen = x * 100 / total;
          awal += persen;
          return <circle key={i} cx="100" cy="100" r="64" fill="none" stroke={cat(i)} strokeWidth="52" pathLength="100" transform="rotate(-90 100 100)" strokeDasharray={persen + ' 100'} strokeDashoffset={-mulai}><title>{nama[i]} · {format.format(persen)}%</title></circle>;
        })}
      </svg> :
      <svg width={batang ? 365 : panjang + 30} height={batang ? panjang + 20 : 230} role="img" aria-label={g.judul}>
        {batang ? <line x1={110 + nol} x2={110 + nol} y1="0" y2={panjang} stroke="currentColor" /> :
          <line x1={10} x2={panjang + 10} y1={185 - nol} y2={185 - nol} stroke="currentColor" />}
        {nama.map((n, i) => <text fontSize={11} fill="currentColor" textAnchor={batang ? 'end' : 'middle'} key={i}
          x={batang ? 100 : 10 + (i + .5) * langkah} y={batang ? (i + .5) * langkah : 217}>{n.slice(0, batang ? 15 : 10)}<title>{n}</title></text>)}
        {seri.map((s, j) => <g key={j} fill={cat(j)}>
          {s.nilai.map((v, i) => {
            if (typeof v !== 'number' || i >= nama.length) return null;
            const z = posisi(v), tinggi = Math.abs(z - nol), antar = langkah * (i + .12) + lebar * j;
            const x = 10 + langkah * (i + .5), y = 185 - z, lalu = s.nilai[i - 1];
            return <g key={i}>
              <title>{nama[i]} · {s.nama} · {format.format(v)}</title>
              {g.jenis === 'garis' ? <>
                {typeof lalu === 'number' && <line x1={x - langkah} x2={x} y1={185 - posisi(lalu)} y2={y} stroke={cat(j)} strokeWidth={2} />}
                <circle cx={x} cy={y} r={4} /></> :
                batang ? <rect x={110 + Math.min(nol,z)} y={antar} width={tinggi} height={lebar - 2} /> :
                  <rect x={10 + antar} y={185 - Math.max(nol,z)} height={tinggi} width={lebar - 2} />}
              {g.labelData && <text fill="currentColor" fontSize="10" textAnchor={batang ? 'start' : 'middle'}
                x={batang ? 280 : g.jenis === 'garis' ? x : 10 + antar + lebar / 2} y={batang ? antar + lebar / 2 : y + (v < 0 ? 12 : -8)}>{format.format(v)}</text>}
            </g>;
          })}
        </g>)}
      </svg>}
    </div>
    <div className="deret" style={{ flexWrap: 'wrap' }}>{(lingkaran ? nama : seri.map((x) => x.nama)).map((n, i) =>
      <small key={i}><span style={{ color: cat(i) }}>●</span> {n}{lingkaran && g.labelData && ' · ' + format.format(Number(seri[0]!.nilai[i]) || 0)}</small>)}</div>
    <details><summary>Data grafik</summary><div style={{ overflow: 'auto', maxHeight: 180 }}><table>
      <thead><tr><th>{g.sumbuX || 'Kategori'}</th>{seri.map((s, j) => <th key={j}>{s.nama}</th>)}</tr></thead>
      <tbody>{nama.map((n, i) => <tr key={i}><th>{n}</th>{seri.map((s, j) => <td key={j}>{keTeks(s.nilai[i] ?? null)}</td>)}</tr>)}</tbody>
    </table></div></details>
  </figure>;
}
