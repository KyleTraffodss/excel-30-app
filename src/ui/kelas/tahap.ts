export const TAHAP = ['jelas', 'demo', 'a', 'b', 'c', 'kuis', 'selesai'] as const;
export type Tahap = (typeof TAHAP)[number];
export const NAMA_TAHAP: Record<Tahap, string> = { jelas: 'Penjelasan', demo: 'Contoh', a: 'Latihan bersama', b: 'Coba sendiri', c: 'Kasus baru', kuis: 'Kuis', selesai: 'Selesai' };
export const tahapSah = (t: string | undefined): t is Tahap => (TAHAP as readonly string[]).includes(t ?? '');
