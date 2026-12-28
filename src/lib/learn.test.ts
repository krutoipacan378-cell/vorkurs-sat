import { describe, expect, it } from 'vitest';
import { LESSONS } from '../content/lessons.ts';
import { WORDS } from '../content/words.ts';
import { finishModule, startDrill, startTest, tplOf } from '../engine/assemble.ts';
import { cardId, dayNo, dueCards, startReview, step, updateDeck, type Card } from '../engine/deck.ts';
import { Rng } from '../engine/rng.ts';
import { SKILLS } from '../engine/skills.ts';
import type { TestRun } from '../engine/types.ts';
import { makeMath, TEMPLATES } from '../math/index.ts';
import { addMark, cutMark } from '../ui/marks.ts';
import { whole } from '../ui/Text.tsx';
import { bank } from './bank.ts';
import { appTally } from './stats.ts';
import { empty, LEARNED, packData, readData } from './store.ts';
import { daysTo, streak, week } from './today.ts';
import { dueWords, pickWords, wordCard } from './words.ts';

const DAY = 86_400_000, now = new Date(2027, 0, 10, 15).getTime(), today = dayNo(now);
const fill = (r: TestRun, ok: (i: number) => boolean): TestRun => ({ ...r, stage: 'done', finishedAt: now, modules: r.modules.map((m) => ({ ...m, answers: m.questions.map((q, i) => ({ spent: 9, seen: true, value: ok(i) ? String(q.answer) : q.choices ? 'ABCD'.replace(String(q.answer), '')[0]! : '-9999' })) })) });

describe('колода ошибок', () => {
  it('дни считаются по местному времени', () => {
    expect(dayNo(new Date(2027, 0, 10, 0, 1).getTime())).toBe(today);
    expect(dayNo(new Date(2027, 0, 10, 23, 59).getTime())).toBe(today);
    expect(dayNo(now + DAY)).toBe(today + 1);
  });
  it('ступени 1, 3, 7, 21, потом карточка уходит', () => {
    let c: { box: number; due: number } | null = step(0, today, false, today), t = today;
    const gaps: number[] = [];
    while (c) { gaps.push(c.due - t); t = c.due; c = step(c.box, c.due, true, t); }
    expect(gaps).toEqual([1, 3, 7, 21]);
    expect(step(2, today + 5, true, today)).toEqual({ box: 2, due: today + 5 });
    expect(step(3, today, false, today)).toEqual({ box: 0, due: today + 1 });
  });
  it('ошибки попадают в колоду, верные нет, повторение их двигает', () => {
    const run = fill(startDrill(['wic', 'circ'], 10, bank, new Set(), now, 5), (i) => i % 2 === 0);
    const deck = updateDeck([], run, now), wrong = new Set(run.modules[0]!.questions.filter((_, i) => i % 2).map(cardId));
    expect(new Set(deck.map((c) => c.id))).toEqual(wrong);
    expect(dueCards(deck, now)).toHaveLength(0);
    const due = dueCards(deck, now + DAY);
    expect(due).toHaveLength(deck.length);
    const rev = startReview(due, 20, bank, now + DAY, 7), qs = rev.modules[0]!.questions;
    expect(new Set(qs.map(cardId))).toEqual(wrong);
    expect(rev.instant && rev.review).toBe(true);
    const after = updateDeck(deck, fill(rev, () => true), now + DAY);
    expect(after.every((c) => c.box === 1 && c.due === today + 4)).toBe(true);
    // Знакомые тексты статистику не завышают.
    expect(Object.keys(appTally([fill(rev, () => true)]))).toEqual(['circ']);
  });
  it('исчезнувшие вопросы пропускаются', () => {
    const c = (id: string, section: 'rw' | 'math'): Card => ({ id, section, skill: 'wic', box: 0, due: 0 });
    expect(startReview([c('wic-01', 'rw'), c('нет', 'rw'), c('нет', 'math')], 9, bank).modules[0]!.questions).toHaveLength(1);
    expect(() => startReview([c('нет', 'rw')], 9, bank)).toThrow();
  });
});

describe('тренировка и новый мок', () => {
  it('сложность: берём самую близкую', () => {
    for (const lvl of [1, 2, 3] as const) expect(startDrill(['nlf', 'wic'], 10, bank, new Set(), now, 3, { level: lvl }).modules[0]!.questions.every((q) => q.level === lvl)).toBe(true);
  });
  it('шаблоны Math из прошлого мока повторяются заметно реже', () => {
    const play = (seed: number, avoid?: string[]) => {
      let r = startTest('math', bank, new Set(), now, seed, avoid);
      while (r.stage !== 'done') r = finishModule({ ...r, modules: r.modules.map((m, i) => (i === r.current ? { ...m, answers: m.questions.map((q) => ({ value: String(q.answer), spent: 1, seen: true })) } : m)) }, bank, new Set(), now);
      return r;
    };
    const tpls = (r: TestRun) => r.modules.flatMap((m) => m.questions.map((q) => tplOf(q.id)));
    let free = 0, kept = 0;
    for (let s = 1; s <= 12; s++) {
      const a = tpls(play(s)), old = new Set(a), b = play(s + 100, a);
      free += tpls(play(s + 100)).filter((t) => old.has(t)).length;
      kept += tpls(b).filter((t) => old.has(t)).length;
      expect(b.avoid).toBeUndefined();
    }
    expect(kept).toBeLessThan(free * 0.8);
  });
});

describe('уроки', () => {
  it('есть у каждой темы, пример для Math собирается', () => {
    for (const k of SKILLS) {
      const l = LESSONS[k.id]!;
      expect(l, k.id).toBeDefined();
      expect(l.steps.length).toBeGreaterThanOrEqual(3);
      expect(l.traps.length).toBeGreaterThanOrEqual(3);
      if (k.section === 'math') { expect(TEMPLATES.find((t) => t.id === l.tpl)?.skill, k.id).toBe(k.id); expect(makeMath(l.tpl!, 1).stem).toBeTruthy(); }
      else { expect(new Set(l.ex!.options).size).toBe(4); expect(l.ex!.why).toBeTruthy(); }
    }
    expect(Object.keys(LESSONS)).toHaveLength(SKILLS.length);
  });
});

describe('слова', () => {
  it('список без повторов и дыр', () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
    for (const w of WORDS) { expect(['v', 'adj', 'n', 'adv']).toContain(w.pos); expect(w.ex.split('*'), w.id).toHaveLength(3); expect(w.ru && w.def, w.id).toBeTruthy(); expect(w.def.toLowerCase().split(/\W+/), w.id).not.toContain(w.id); }
  });
  it('четыре разных варианта, близких по смыслу среди них нет', () => {
    const r = new Rng(1);
    for (const w of WORDS) {
      const c = wordCard(w, r), rest = c.options.filter((o) => o.id !== w.id);
      expect(rest).toHaveLength(3);
      expect(new Set(c.options.map((o) => o.def)).size).toBe(4);
      expect(rest.some((o) => o.near && o.near === w.near)).toBe(false);
    }
  });
  it('сначала повторение, потом новые', () => {
    const words = { abate: [1, today], abolish: [0, today - 3], adhere: [2, today + 4], novel: [LEARNED, today + 80] } as Record<string, [number, number]>;
    expect(dueWords(words, now).map((w) => w.id)).toEqual(['abate', 'abolish']);
    const ids = pickWords(words, new Rng(3), 10, now).map((w) => w.id);
    expect(ids).toHaveLength(10);
    expect(ids).toEqual(expect.arrayContaining(['abate', 'abolish']));
    expect(ids).not.toContain('adhere');
  });
});

describe('сегодня', () => {
  it('серия не рвётся, пока день не кончился', () => {
    expect(streak({ [today - 1]: [5, 0], [today - 2]: [0, 3] }, now)).toBe(2);
    expect(streak({ [today]: [1, 0], [today - 1]: [5, 0], [today - 3]: [9, 9] }, now)).toBe(2);
    expect(streak({ [today - 2]: [5, 0] }, now)).toBe(0);
  });
  it('неделя кончается сегодняшним днём', () => {
    // 10 января 2027 года воскресенье.
    expect(week({ [today]: [1, 0] }, now).map((d) => d.name).join()).toBe('пн,вт,ср,чт,пт,сб,вс');
    expect(week({ [today]: [1, 0] }, now).at(-1)!.done).toBe(true);
  });
  it('дни до экзамена', () => { expect(daysTo('2027-01-10', now)).toBe(0); expect(daysTo('2027-03-13', now)).toBe(62); });
});

describe('выделение текста', () => {
  it('сливает соседние и вырезает кусок', () => {
    expect(addMark([[0, 5], [10, 20]], [4, 12])).toEqual([[0, 20]]);
    expect(addMark([[10, 20]], [0, 5])).toEqual([[0, 5], [10, 20]]);
    expect(cutMark([[0, 20]], [5, 8])).toEqual([[0, 5], [8, 20]]);
    expect(cutMark([[5, 8]], [0, 20])).toEqual([]);
  });
});

describe('формулы', () => {
  it('короткая скобка не рвётся, функции и дроби не тронуты', () => {
    expect(whole('(x - 3)^2 + f(2)')).toBe('{(x - 3)}^2 + f{(2)}');
    expect(whole('\\sin(x) + \\left(a\\right)')).toBe('\\sin(x) + \\left(a\\right)');
  });
});

describe('старые данные', () => {
  it('колода и дни собираются из истории, новые поля переживают запись', () => {
    const run = fill(startDrill(['wic'], 4, bank, new Set(), now, 5), () => false), old = { ...(packData({ ...empty(), runs: [run] }) as Record<string, unknown>) };
    delete old.deck; delete old.words; delete old.days;
    const d = readData(JSON.parse(JSON.stringify(old)))!;
    expect(d.deck).toHaveLength(4);
    expect(d.days).toEqual({ [today]: [4, 0] });
    const full = { ...d, words: { abate: [1, 5] as [number, number] }, exam: '2027-03-13' };
    expect(readData(JSON.parse(JSON.stringify(packData(full))))).toEqual(JSON.parse(JSON.stringify(full)));
    expect(readData({ v: 1, exam: 'завтра', deck: [1, {}], words: { a: 1 }, days: 3 })).toEqual(empty());
  });
});
