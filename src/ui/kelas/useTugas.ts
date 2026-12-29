import { useCallback, useEffect, useRef, useState } from 'react';
import type { Aksi } from '@/inti/aksi';
import { pecahLembar } from '@/inti/alamat';
import { Sesi } from '@/inti/sesi';
import type { KodeKeliru, Tugas } from '@/kontrak/konten';
import type { HasilPeriksa } from '@/kontrak/penilai';
import type { Percobaan } from '@/kontrak/progres';
import { periksa, siapkanBuku } from '@/penilai';
import { KendaliGrid } from '../grid/kendali';
import { hariLokal, idBaru, simpanan, useRegional } from '../simpan';

/** Yang ikut disimpan bersama lembar supaya percobaan berlanjut setelah halaman ditutup. */
interface Catatan { percobaan: string; versiTugas: number; varian: number | null; mulai: number; hint: number; cobaan: number; keliru: KodeKeliru[]; aktifMs: number; lulus: boolean; jejak: Aksi[]; pilihan?: string }
const catatanBaru = (t: Tugas, varian: number | null = null): Catatan => ({ percobaan: idBaru(), versiTugas: t.versi, varian, mulai: Date.now(), hint: 0, cobaan: 0, keliru: [], aktifMs: 0, lulus: false, jejak: [] });
const sahkan = (x: Record<string, unknown> | undefined, t: Tugas): Catatan | null => { const c = x as Partial<Catatan> | undefined; return c && typeof c.percobaan === 'string' && c.versiTugas === t.versi && Array.isArray(c.keliru) && Array.isArray(c.jejak) && !(typeof c.varian === 'number' && !t.varian?.[c.varian]) ? { ...catatanBaru(t), ...c } : null; };

/** Semua aksi terakhir ikut disimpan; perpindahan sel cukup beberapa yang terbaru. */
const ringkasJejak = (j: readonly Aksi[]): Aksi[] => { const mulai = j.length - 20; return j.filter((a, i) => a.t !== 'pilih' || i >= mulai).slice(-200); };

export interface KerjaTugas {
  kendali: KendaliGrid; hint: number; cobaan: number; lulus: boolean; varian: number | null; hasil: HasilPeriksa | null; /** hasil masih menggambarkan lembar saat ini */ segar: boolean;
  /** dua kesalahan sejenis */ macet: boolean; bisaBatalUlang: boolean; konflik: boolean;
  periksa(): void; bukaHint(): void; ulangi(): void; batalUlang(): void; varianBaru(): void; tunjukkanSolusi(): void; tutupKonflik(): void; simpanSekarang(): void;
}
interface Isi { c: KendaliGrid; catat: Catatan }
export function useTugas(tugas: Tugas, konteks: Percobaan['konteks'] = 'pelajaran'): KerjaTugas | null {
  const regional = useRegional(), id = `${konteks === 'ulasan' ? 'ulasan' : 'tugas'}:${tugas.id}`;
  const [isi, setIsi] = useState<Isi | null>(null), [hasil, setHasil] = useState<{ h: HasilPeriksa; versi: number } | null>(null), [lama, setLama] = useState<Isi | null>(null), [konflik, setKonflik] = useState(false), [putar, setPutar] = useState(0), [, segarkan] = useState(0);
  const ref = useRef<Isi | null>(null), mulaiAktif = useRef(0);
  const buka = useCallback((buku: ReturnType<typeof siapkanBuku>, catat: Catatan): Isi => {
    const s = new Sesi(buku, { regional, jejak: catat.jejak });
    if (catat.pilihan && /^[A-Z]+[1-9]\d*(?::[A-Z]+[1-9]\d*)?$/.test(catat.pilihan)) s.jalankan({ t: 'pilih', di: catat.pilihan });
    else if (tugas.mulaiDi) { const p = pecahLembar(tugas.mulaiDi); if (!p.lembar || p.lembar === s.lembar.nama) s.jalankan({ t: 'pilih', di: p.alamat }); }
    return { c: new KendaliGrid(s), catat };
  }, [regional, tugas]);
  const pasang = useCallback((x: Isi): void => { ref.current = x; setIsi(x); setHasil(null); }, []);
  const kiniMs = (): number => { const t = performance.now(), d = document.visibilityState === 'visible' ? t - mulaiAktif.current : 0; mulaiAktif.current = t; return d; };
  const simpan = useCallback((segera = false): void => {
    const x = ref.current; if (!x) return; x.catat = { ...x.catat, aktifMs: x.catat.aktifMs + (x.catat.lulus ? (kiniMs(), 0) : kiniMs()), jejak: ringkasJejak(x.c.sesi.jejak), pilihan: x.c.sesi.pilihan.area };
    void simpanan.simpanPekerjaan(id, x.c.sesi.keBuku(), { ...x.catat }, segera);
  }, [id]);

  useEffect(() => { let hidup = true; void simpanan.pekerjaan(id).catch(() => null).then((p) => { if (!hidup) return; const lamaC = sahkan(p?.tambahan, tugas); mulaiAktif.current = performance.now(); const ulang = konteks === 'ulasan' && lamaC?.lulus;
    const varian = konteks === 'ulasan' && tugas.varian?.length ? ((lamaC?.varian ?? -1) + 1) % tugas.varian.length : null;
    pasang(p && lamaC && !ulang ? buka(p.buku, lamaC) : buka(siapkanBuku(tugas, varian ?? undefined), catatanBaru(tugas, varian))); }); return () => { hidup = false; }; }, [id, tugas, buka, pasang, putar, konteks]);
  useEffect(() => simpanan.saatKonflik((x) => { if (x === id) { ref.current = null; setKonflik(true); setPutar((n) => n + 1); } }), [id]);
  useEffect(() => { const s = isi?.c.sesi; if (!s) return; return s.dengar(() => { if (s.jejak.at(-1)?.t !== 'pilih') { simpan(); segarkan((n) => n + 1); } }); }, [isi, simpan]);
  useEffect(() => {
    const f = (): void => { if (document.visibilityState === 'hidden') { const x = ref.current; if (x) { const t = performance.now(); if (!x.catat.lulus) x.catat = { ...x.catat, aktifMs: x.catat.aktifMs + t - mulaiAktif.current }; mulaiAktif.current = t; if (x.c.sesi.jejak.length) simpan(true); } } else mulaiAktif.current = performance.now(); };
    document.addEventListener('visibilitychange', f); return () => { document.removeEventListener('visibilitychange', f); const x = ref.current; if (x) { x.c.selesai(); if (x.c.sesi.jejak.length || x.catat.hint) simpan(true); } };
  }, [simpan]);

  if (!isi) return null;
  const { c, catat } = isi, s = c.sesi;
  const ubah = (u: Partial<Catatan>): Catatan => { const x = ref.current!; x.catat = { ...x.catat, ...u }; setIsi({ ...x }); ref.current = x; return x.catat; };
  const lapor = (lulus: boolean): void => { const k = ref.current!.catat; void simpanan.catat({ id: k.percobaan, tugas: tugas.id, versiTugas: tugas.versi, varian: k.varian, kompetensi: tugas.kompetensi, konteks, mulai: k.mulai, selesai: Date.now(), hariLokal: hariLokal(), lulus, hint: k.hint, cobaan: k.cobaan, keliru: k.keliru, aktifMs: Math.round(k.aktifMs) }); };
  const versiIsi = s.jejak.filter((a) => a.t !== 'pilih').length, akhir = catat.keliru.slice(-2);
  const baru = (varian: number | null): void => { c.selesai(); setLama(ref.current); pasang(buka(siapkanBuku(tugas, varian ?? undefined), catatanBaru(tugas, varian))); simpan(true); };
  return {
    kendali: c, hint: catat.hint, cobaan: catat.cobaan, lulus: catat.lulus, varian: catat.varian, hasil: hasil?.h ?? null, segar: !!hasil && hasil.versi === versiIsi, macet: !catat.lulus && akhir.length === 2 && akhir[0] === akhir[1], bisaBatalUlang: lama !== null, konflik,
    periksa: () => {
      if (!c.selesai() || ref.current!.catat.lulus) return; const n = s.jejak.filter((a) => a.t !== 'pilih').length;
      if (hasil && !hasil.h.lulus && hasil.versi === n && !tugas.cek.some((x) => x.c === 'pilihan')) return; // klik ganda tanpa perubahan bukan percobaan baru
      const v = ref.current!.catat.varian, h = periksa(tugas, s, v === null ? {} : { varian: v }); simpan(); const k = ref.current!.catat;
      ubah({ cobaan: k.cobaan + 1, lulus: h.lulus, keliru: h.lulus ? k.keliru : [...k.keliru, h.utama?.kode ?? 'lain'] }); setHasil({ h, versi: n }); setLama(null); if (h.lulus) lapor(true); simpan(true);
    },
    bukaHint: () => { if (catat.hint < 5) { ubah({ hint: catat.hint + 1 }); simpan(true); } },
    ulangi: () => baru(ref.current!.catat.varian),
    batalUlang: () => { if (lama) { c.batal(); pasang(lama); setLama(null); simpan(true); } },
    varianBaru: () => { const n = tugas.varian?.length ?? 0; if (n) { const v = catat.varian; baru(v === null ? 0 : (v + 1) % n); setLama(null); } },
    tunjukkanSolusi: () => { c.batal(); ubah({ hint: 5 }); lapor(false); const v = catat.varian, x = buka(siapkanBuku(tugas, v ?? undefined), { ...ref.current!.catat }); setLama({ c, catat: ref.current!.catat }); for (const a of tugas.solusi.aksi) x.c.sesi.jalankan(a); pasang(x); simpan(true); },
    tutupKonflik: () => setKonflik(false), simpanSekarang: () => simpan(true),
  };
}
