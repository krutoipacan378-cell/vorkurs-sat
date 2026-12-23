import { isCorrect } from './grade.ts';
import type { ModuleRun, Range, TestRun } from './types.ts';

/**
 * Оценка балла. Формула College Board закрыта, поэтому считаем по открытой модели (3PL):
 * у каждого вопроса своя сложность, у выбора из четырёх есть шанс угадать. Для каждого уровня
 * подготовки получаем вероятность ровно таких ответов и берём середину распределения плюс-минус разброс.
 */
const B = { 1: -1.2, 2: 0, 3: 1.25 } as const;
const A = 1.25;

export function sectionRange(modules: ModuleRun[]): Range {
  let sum = 0, m1 = 0, m2 = 0;
  for (let t = -4; t <= 4.001; t += 0.05) {
    let log = (-t * t) / (2 * 1.5 * 1.5);
    for (const m of modules)
      m.questions.forEach((q, i) => {
        const c = q.choices ? 0.2 : 0.02;
        const p = c + (1 - c) / (1 + Math.exp(-A * (t - B[q.level])));
        log += Math.log(isCorrect(q, m.answers[i]?.value) ? p : 1 - p);
      });
    const w = Math.exp(log);
    sum += w; m1 += w * t; m2 += w * t * t;
  }
  const mean = m1 / sum, sd = Math.sqrt(Math.max(0, m2 / sum - mean * mean));
  const scale = (t: number) => 500 + 108 * t;
  const clip = (x: number) => Math.min(800, Math.max(200, Math.round(x / 10) * 10));
  // Полуширина не меньше 30: у настоящего SAT погрешность секции примерно такая.
  const half = Math.max(30, 108 * sd * 0.8);
  const mid = scale(mean);
  const r = { low: clip(mid - half), high: clip(mid + half) };
  if (r.high - r.low < 40) return r.high >= 800 ? { low: 760, high: 800 } : { low: r.low, high: Math.min(800, r.low + 40) };
  return r;
}

export const correctIn = (m: ModuleRun) => m.questions.filter((q, i) => isCorrect(q, m.answers[i]?.value)).length;

export function scoreRun(run: TestRun): TestRun['score'] {
  if (run.kind === 'drill') return undefined;
  const of = (s: 'rw' | 'math') => {
    const ms = run.modules.filter((m) => m.section === s);
    return ms.length ? sectionRange(ms) : undefined;
  };
  const rw = of('rw'), math = of('math');
  // Ошибки секций независимы, поэтому общий диапазон уже простой суммы границ.
  const total = rw && math ? join(rw, math) : undefined;
  return { rw, math, total };
}

function join(a: Range, b: Range): Range {
  const mid = (a.low + a.high + b.low + b.high) / 2, half = Math.hypot(a.high - a.low, b.high - b.low) / 2;
  const clip = (x: number) => Math.min(1600, Math.max(400, Math.round(x / 10) * 10));
  return { low: clip(mid - half), high: clip(mid + half) };
}
