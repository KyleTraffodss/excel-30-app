/** Ikon garis buatan sendiri, kisi 24. */
const P = {
  beranda: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6', peta: 'M4 6h3M10 6h10M4 12h3M10 12h10M4 18h3M10 18h10', lembar: 'M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v14',
  sasaran: 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8M17 4h3v3', proyek: 'M3 7h7l2 2h9v11H3zM3 7V4h6l2 3', ujian: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5', pustaka: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
  kesalahan: 'M5 4h14v16H5zM9 9l6 6M15 9l-6 6', ulasan: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5M12 8v4.5l3 2', analitik: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', pencapaian: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8',
  profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0', pengaturan: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', bantuan: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.6v.4', lainnya: 'M5 12h.01M12 12h.01M19 12h.01', menu: 'M4 7h16M4 12h16M4 17h16',
  centang: 'M4.5 12.5l5 5L19.5 7', silang: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', kanan: 'M9 5l7 7-7 7', kiri: 'M15 5l-7 7 7 7', bawah: 'M5 9l7 7 7-7', atas: 'M5 15l7-7 7 7',
  urungkan: 'M9 6L4 11l5 5M4 11h10a6 6 0 0 1 0 12h-2', ulangi: 'M15 6l5 5-5 5M20 11H10a6 6 0 0 0 0 12h2', putar: 'M7 5l12 7-12 7z', jeda: 'M8 5v14M16 5v14', lagi: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5',
  petunjuk: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.2 1.1 2.2h5c0-1 .5-1.7 1.1-2.2A6 6 0 0 0 12 3z', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.6v.4', peringatan: 'M12 4l9 16H3zM12 10v4M12 16.8v.4', sukses: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l2.8 2.8L16 9.5', bahaya: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6', simpan: 'M6 19a4 4 0 0 1-.6-8A6.5 6.5 0 0 1 18 11.5a3.8 3.8 0 0 1 0 7.5zM9.5 14l2 2 3.5-3.5',
  tebal: 'M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z', miring: 'M10 4h8M6 20h8M14 4l-4 16', garisBawah: 'M7 4v7a5 5 0 0 0 10 0V4M6 20h12', kiriRata: 'M4 6h16M4 10h10M4 14h16M4 18h10', tengahRata: 'M4 6h16M7 10h10M4 14h16M7 18h10', kananRata: 'M4 6h16M10 10h10M4 14h16M10 18h10',
  batas: 'M4 4h16v16H4zM12 4v16M4 12h16', isian: 'M6 11l6-6 7 7-6 6a2 2 0 0 1-3 0l-4-4a2 2 0 0 1 0-3zM12 5L9.5 2.5M20.5 15.5c1 1.4 1.5 2.3 1.5 3a1.6 1.6 0 0 1-3.2 0c0-.7.6-1.600 1.700-3z', warnaTeks: 'M6 16l6-13 6 13M8.300 11.500h7.400M4 21h16', gabung: 'M4 5h16v14H4zM8 12h8M10 9.500L7.500 12 10 14.500M14 9.500l2.500 2.500-2.500 2.500', salin: 'M9 9h11v11H9zM5 15H4V4h11v1', potong: 'M7 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM7 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 8l11 9M9 16l11-9', tempel: 'M8 5H5v16h14V5h-3M8 3h8v4H8z', hapus: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  urutNaik: 'M7 4v16M4 17l3 3 3-3M13 6h4M13 11h5.500M13 16h7', urutTurun: 'M7 4v16M4 17l3 3 3-3M13 6h7M13 11h5.500M13 16h4', saring: 'M4 5h16l-6.500 7.500V19l-3 1.500v-8z', tabel: 'M3 5h18v14H3zM3 9.500h18M3 14.200h18M12 9.500V19', beku: 'M4 4h16v16H4zM9 4v16M4 9h16M12 13h5', daftar: 'M4 6h16v5H4zM15 7.700l1.500 1.600L18 7.700M4 15h16M4 19h10', keyboard: 'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10', isiBawah: 'M5 4h14v6H5zM12 13v8M8.500 17.500L12 21l3.500-3.500', cari: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.300 15.300L20 20', layar: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', wizard: 'M4 20L14 10M16 4v4M14 6h4M20 11v3M18.500 12.500h3',
} as const;
export type NamaIkon = keyof typeof P;
const ISI = new Set<NamaIkon>(['putar']);
const TEBAL = new Set<NamaIkon>(['lainnya', 'keyboard']);
export function Ikon({ nama, label }: { nama: NamaIkon; label?: string }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill={ISI.has(nama) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={nama === 'lainnya' ? 3 : TEBAL.has(nama) ? 2 : 1.8} strokeLinecap="round" strokeLinejoin="round" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <path d={P[nama]} />
    </svg>
  );
}
