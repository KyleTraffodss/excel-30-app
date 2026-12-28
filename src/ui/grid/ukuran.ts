/** Posisi piksel baris/kolom dengan tinggi campuran dan baris tersembunyi. */
export class Sumbu {
  readonly awal: Float64Array;
  constructor(readonly n: number, readonly dasar: number, khusus: Record<number, number>, sembunyi: readonly number[] = []) {
    const a = new Float64Array(n + 1), h = new Set(sembunyi);
    for (let i = 0; i < n; i++) a[i + 1] = a[i]! + (h.has(i) ? 0 : (khusus[i] ?? dasar));
    this.awal = a;
  }
  di(i: number): number { return this.awal[Math.max(0, Math.min(i, this.n))]!; }
  ukuran(i: number): number { return i >= 0 && i < this.n ? this.awal[i + 1]! - this.awal[i]! : 0; }
  get total(): number { return this.awal[this.n]!; }
  /** Indeks yang memuat piksel `px` (dijepit ke rentang sah, melompati yang tersembunyi). */
  cari(px: number): number {
    let lo = 0, hi = this.n - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.awal[m]! <= px) lo = m; else hi = m - 1; }
    while (lo > 0 && this.ukuran(lo) === 0) lo--;
    return lo;
  }
}
