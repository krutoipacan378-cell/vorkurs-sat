import { describe, expect, it } from 'vitest';
import { LIMITS, NotEnough, finishModule, startDrill, startTest, tplOf } from './assemble.ts';
import { isCorrect, parseSpr } from './grade.ts';
import { Rng } from './rng.ts';
import { scoreRun } from './score.ts';
import { DOMAINS, RW_MODULES, domainOf } from './skills.ts';
import type { Key, Level, ModuleRun, Question, TestRun } from './types.ts';

const c = { text: 'x' };
const fake = (n: number): Question[] =>
  Object.entries(RW_MODULES[1]).flatMap(([skill, k]) =>
    Array.from({ length: Math.round(((k + RW_MODULES[2][skill]!) / 2) * n) }, (_, i): Question => ({
      id: `${skill}-${i}`, section: 'rw', skill, level: ((i % 3) + 1) as Level, stem: 's', choices: [c, c, c, c], answer: 'ABCD'[i % 4] as Key, explain: '',
    })),
  );
const fill = (run: TestRun, p: (q: Question, i: number) => boolean): TestRun => ({
  ...run,
  modules: run.modules.map((m, k) => (k !== run.current ? m : {
    ...m,
    answers: m.questions.map((q, i) => ({ spent: 1, value: p(q, i) ? String(q.answer) : typeof q.answer === 'string' ? (q.answer === 'A' ? 'B' : 'A') : '99999' })),
  })),
});
const play = (kind: 'full' | 'rw' | 'math', p: (q: Question, i: number, r: Rng) => boolean, seed = 5) => {
  const bank = fake(10), r = new Rng(seed);
  let run = startTest(kind, bank, new Set(), 1, seed);
  while (run.stage !== 'done') run = finishModule(fill({ ...run, stage: 'module' }, (q, i) => p(q, i, r)), bank, new Set(), 2, seed + run.current + 1);
  return run;
};

describe('формат теста', () => {
  it('полный мок: 27+27+22+22, правильное время', () => {
    const run = play('full', () => true);
    expect(run.modules.map((m) => [m.section, m.questions.length, m.limit])).toEqual([
      ['rw', 27, 1920], ['rw', 27, 1920], ['math', 22, 2100], ['math', 22, 2100],
    ]);
  });
  it('перерыв 10 минут только между секциями', () => {
    const bank = fake(10);
    let run = finishModule(startTest('full', bank, new Set(), 1, 1), bank, new Set(), 2, 2);
    expect([run.stage, run.breakLeft]).toEqual(['break', 0]);
    run = finishModule({ ...run, stage: 'module' }, bank, new Set(), 2, 3);
    expect([run.stage, run.breakLeft, run.modules[2]!.section]).toEqual(['break', 600, 'math']);
  });
  it('второй модуль зависит от первого', () => {
    expect(play('full', () => true).modules.map((m) => m.route)).toEqual(['mixed', 'hard', 'mixed', 'hard']);
    expect(play('full', () => false).modules.map((m) => m.route)).toEqual(['mixed', 'easy', 'mixed', 'easy']);
    const avg = (m: ModuleRun) => m.questions.reduce((s, q) => s + q.level, 0) / m.questions.length;
    for (const k of [1, 3]) expect(avg(play('full', () => true).modules[k]!)).toBeGreaterThan(avg(play('full', () => false).modules[k]!) + 0.6);
  });
  it('порог: 17 из 27 — сложный, 16 — лёгкий', () => {
    expect(play('rw', (_, i) => i < 17).modules[1]!.route).toBe('hard');
    expect(play('rw', (_, i) => i < 16).modules[1]!.route).toBe('easy');
  });
  it('внутри теста нет повторов ни вопросов, ни шаблонов; квоты доменов соблюдены', () => {
    for (let s = 1; s < 60; s++) {
      const run = play('full', (_q, _i, r) => r.next() < 0.6, s);
      const ids = run.modules.flatMap((m) => m.questions.map((q) => tplOf(q.id)));
      expect(new Set(ids).size).toBe(ids.length);
      for (const m of run.modules)
        for (const d of DOMAINS.filter((d) => d.section === m.section)) expect(m.questions.filter((q) => domainOf(q.skill).id === d.id).length).toBe(d.quota ?? d.skills.reduce((a, k) => a + RW_MODULES[m.index][k.id]!, 0));
      const spr = run.modules[2]!.questions.filter((q) => !q.choices).length;
      expect(spr).toBeGreaterThanOrEqual(4);
      expect(spr).toBeLessThanOrEqual(6);
    }
  });
});

describe('порядок R&W', () => {
  it('домены по порядку; в грамматике навыки перемешаны, а сложность растёт', () => {
    const order = DOMAINS.map((d) => d.id);
    let mixed = 0;
    for (let s = 1; s < 30; s++)
      for (const m of play('rw', () => true, s).modules) {
        const at = m.questions.map((q) => order.indexOf(domainOf(q.skill).id));
        expect(at).toEqual([...at].sort((a, b) => a - b));
        const sec = m.questions.filter((q) => domainOf(q.skill).id === 'sec');
        expect(sec.map((q) => q.level)).toEqual(sec.map((q) => q.level).sort());
        if (sec.findIndex((q) => q.skill === 'fss') < sec.findLastIndex((q) => q.skill === 'bnd')) mixed++;
      }
    expect(mixed).toBeGreaterThan(20);
  });
});

describe('банк R&W', () => {
  it('пройденные вопросы не возвращаются', () => {
    const bank = fake(6), seen = new Set<string>();
    for (let t = 0; t < 3; t++) {
      let run = startTest('rw', bank, seen, t, t + 1);
      run = finishModule(run, bank, seen, t, t + 9);
      for (const m of run.modules) for (const q of m.questions) expect(seen.has(q.id)).toBe(false);
      for (const m of run.modules) for (const q of m.questions) seen.add(q.id);
    }
    expect(seen.size).toBe(162);
    expect(() => startTest('rw', bank, seen)).toThrow(NotEnough);
    expect(startTest('math', bank, seen).modules[0]!.questions.length).toBe(LIMITS.math.n);
  });
  it('тренировка берёт только нужные темы', () => {
    const run = startDrill(['wic', 'nleq', 'circ'], 12, fake(3), new Set(), 1, 3), qs = run.modules[0]!.questions;
    expect(qs.length).toBe(12);
    expect(new Set(qs.map((q) => q.skill))).toEqual(new Set(['wic', 'nleq', 'circ']));
    expect(finishModule(run, [], new Set()).stage).toBe('done');
  });
});

describe('свой ответ', () => {
  const q = (answer: number): Question => ({ id: '', section: 'math', skill: 'lin1', level: 1, stem: '', answer, explain: '' });
  it.each([
    [2 / 3, ['2/3', '.6666', '.6667', '0.666', '0.667', '4/6'], ['.66', '0.67', '.667', '0.6', '3/2']],
    [-1 / 3, ['-1/3', '-.3333', '-0.333'], ['1/3', '-.33', '-0.3', '-']],
    [3.5, ['3.5', '7/2', '3.50', ' 3.5 '], ['3', '4', '3,5']],
    [12, ['12', '12.0', '24/2'], ['', 'abc', '12/0', '1.2']],
    [35 / 3, ['35/3', '11.66', '11.67'], ['11.6', '11.7', '12']],
  ])('%s', (a, ok, bad) => {
    for (const s of ok) expect(isCorrect(q(a), s), s).toBe(true);
    for (const s of bad) expect(isCorrect(q(a), s), s).toBe(false);
  });
  it('мусор не разбирается', () => expect(['1/0', '--1', '1/2/3', '.', '1e3'].map(parseSpr)).toEqual([null, null, null, null, null]));
});

describe('балл', () => {
  const mid = (r: { low: number; high: number }) => (r.low + r.high) / 2;
  it('всегда диапазон в границах шкалы', () => {
    for (let s = 1; s < 40; s++) {
      const sc = scoreRun(play('full', (_q, _i, r) => r.next() < s / 40, s))!;
      for (const x of [sc.rw!, sc.math!]) {
        expect(x.high - x.low).toBeGreaterThanOrEqual(40);
        expect(x.low).toBeGreaterThanOrEqual(200);
        expect(x.high).toBeLessThanOrEqual(800);
      }
      expect(sc.total!.high - sc.total!.low).toBeGreaterThanOrEqual(50);
      expect(sc.total!.high).toBeLessThanOrEqual(1600);
    }
  });
  it('растёт с числом верных, крайние случаи разумны', () => {
    const at = (p: number) => {
      let t = 0;
      for (let s = 1; s <= 12; s++) t += mid(scoreRun(play('math', (_q, _i, r) => r.next() < p, s))!.math!);
      return t / 12;
    };
    const xs = [0, 0.25, 0.45, 0.6, 0.75, 0.9, 1].map(at);
    console.log('Math: 0,25,45,60,75,90,100% верных →', xs.map(Math.round).join(', '));
    for (let i = 1; i < xs.length; i++) expect(xs[i]!).toBeGreaterThan(xs[i - 1]!);
    expect(xs[0]!).toBeLessThan(300);
    expect(xs.at(-1)!).toBeGreaterThan(740);
  });
});
