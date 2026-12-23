import { Rng } from '../engine/rng.ts';
import { KEYS, type Choice, type Figure, type Level, type Question } from '../engine/types.ts';

export interface Frac {
  n: number;
  d: number;
}
export type Val = number | Frac | string;

export interface Draft {
  stem: string;
  figure?: Figure;
  answer: Val;
  alt?: number[];
  /** Неверные варианты с причиной ошибки. Пусто — вопрос только со своим ответом. */
  wrong?: [Val, string][];
  /** Можно ли задать как вопрос со своим ответом. */
  spr?: boolean;
  explain: string;
  /** Независимая проверка ответа: подстановка или перебор, не та же формула. */
  check: () => boolean;
}
export interface Template {
  id: string;
  skill: string;
  level: Level;
  gen: (r: Rng) => Draft;
}
export const T = (id: string, skill: string, level: Level, gen: (r: Rng) => Draft): Template => ({ id, skill, level, gen });

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const F = (n: number, d: number): number | Frac => {
  const g = gcd(n, d) * (d < 0 ? -1 : 1);
  return d / g === 1 ? n / g : { n: n / g, d: d / g };
};
export const val = (v: Val): number => (typeof v === 'number' ? v : typeof v === 'string' ? NaN : v.n / v.d);
export const eq = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));

const group = (s: string) => s.replace(/^(-?)(\d{4,})/, (_, m: string, d: string) => m + d.replace(/\B(?=(\d{3})+$)/g, '{,}'));
/** Число для формулы: без хвостов двоичной дроби, с разделителем тысяч. */
export const nt = (x: number): string => {
  const s = String(Number(x.toFixed(6)));
  const [i, f] = s.split('.');
  const big = Math.abs(x) >= 1000 ? group(i!) : i!;
  return f ? `${big}.${f}` : big;
};
/** Число для обычного текста. */
export const tt = (x: number): string => nt(x).replaceAll('{,}', ',');
export const tex = (v: Val): string =>
  typeof v === 'number' ? nt(v) : typeof v === 'string' ? v : `${v.n < 0 ? '-' : ''}\\dfrac{${nt(Math.abs(v.n))}}{${nt(v.d)}}`;

/** Многочлен по коэффициентам от старшего к младшему. */
export const poly = (cs: number[], x = 'x'): string => {
  let out = '';
  cs.forEach((c, i) => {
    if (c === 0) return;
    const p = cs.length - 1 - i;
    const a = Math.abs(c);
    const body = p === 0 ? nt(a) : `${a === 1 ? '' : nt(a)}${x}${p > 1 ? `^{${p}}` : ''}`;
    out += out ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
  });
  return out || '0';
};
export const lin = (a: number, b: number, x = 'x') => poly([a, b], x);
/** a·x + b·y в стандартной записи. */
export const lin2 = (a: number, b: number, x = 'x', y = 'y') => {
  const t = (c: number, v: string) => `${Math.abs(c) === 1 ? '' : nt(Math.abs(c))}${v}`;
  if (a === 0) return `${b < 0 ? '-' : ''}${t(b, y)}`;
  return `${a < 0 ? '-' : ''}${t(a, x)}${b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${t(b, y)}`}`;
};

const plain = (v: Val) => (typeof v === 'string' ? v : `$${tex(v)}$`);

/** Собирает вопрос из шаблона. Если варианты совпали, пробует следующий набор чисел. */
export function build(t: Template, seed: number, spr = false): Question {
  for (let k = 0; k < 80; k++) {
    const r = new Rng((seed + k * 7919) >>> 0);
    const d = t.gen(r);
    if (!d.stem) continue; // этот набор чисел не подошёл
    const base = {
      id: `${t.id}~${seed.toString(36)}`,
      section: 'math' as const,
      skill: t.skill,
      level: t.level,
      figure: d.figure,
      stem: d.stem,
      // «3 - (1)» и «(6)^2» → без лишних скобок у положительных чисел
      explain: d.explain.replace(/(?<![a-zA-Z0-9)}])\((\d+)\)/g, '$1'),
    };
    if (!d.wrong || (spr && d.spr)) {
      if (!fitsSpr(val(d.answer))) continue;
      return { ...base, answer: val(d.answer), alt: d.alt };
    }
    const seen = new Set([plain(d.answer)]);
    const wrong: [Val, string][] = [];
    for (const w of d.wrong) {
      const p = plain(w[0]);
      const dup = seen.has(p) || (typeof w[0] !== 'string' && (!Number.isFinite(val(w[0])) || eq(val(w[0]), val(d.answer))));
      if (dup || wrong.length === 3) continue;
      seen.add(p);
      wrong.push(w);
    }
    if (wrong.length < 3) continue;
    const all: { v: Val; c: Choice; ok: boolean }[] = [
      { v: d.answer, c: { text: plain(d.answer) }, ok: true },
      ...wrong.map(([v, why]) => ({ v, c: { text: plain(v), why }, ok: false })),
    ];
    const order = all.every((a) => typeof a.v !== 'string') ? all.sort((a, b) => val(a.v) - val(b.v)) : r.shuffle(all);
    return {
      ...base,
      choices: order.map((o) => o.c) as Question['choices'],
      answer: KEYS[order.findIndex((o) => o.ok)]!,
    };
  }
  throw new Error(`Шаблон ${t.id}: не удалось подобрать варианты`);
}

/** Свой ответ помещается в поле Digital SAT: 5 знаков, 6 вместе с минусом. */
export function fitsSpr(x: number): boolean {
  if (!Number.isFinite(x)) return false;
  if (String(Number(Math.abs(x).toFixed(8))).length <= 5) return true;
  return Math.abs(x) < 100;
}
