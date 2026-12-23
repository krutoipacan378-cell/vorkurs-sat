/** Повторяемый генератор случайных чисел (mulberry32). */
export class Rng {
  private a: number;
  constructor(seed: number) {
    this.a = seed >>> 0;
  }
  next(): number {
    this.a = (this.a + 0x6d2b79f5) >>> 0;
    let t = this.a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Целое от a до b включительно. */
  int(a: number, b: number): number {
    return a + Math.floor(this.next() * (b - a + 1));
  }
  /** Целое от a до b, кроме перечисленных. */
  not(a: number, b: number, ...bad: number[]): number {
    for (let i = 0; i < 500; i++) {
      const v = this.int(a, b);
      if (!bad.includes(v)) return v;
    }
    throw new Error('Rng.not: нет подходящего числа');
  }
  pick<T>(xs: readonly T[]): T {
    return xs[Math.floor(this.next() * xs.length)]!;
  }
  sign(): 1 | -1 {
    return this.next() < 0.5 ? 1 : -1;
  }
  shuffle<T>(xs: readonly T[]): T[] {
    const r = [...xs];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [r[i], r[j]] = [r[j]!, r[i]!];
    }
    return r;
  }
}

export const newSeed = () => Math.floor(Math.random() * 4294967296);
