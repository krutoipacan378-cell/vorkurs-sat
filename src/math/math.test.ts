import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { isCorrect } from '../engine/grade.ts';
import { Rng } from '../engine/rng.ts';
import { skillById } from '../engine/skills.ts';
import { TEMPLATES, makeMath } from './index.ts';
import { val } from './kit.ts';

const N = 400;
const strings = (q: ReturnType<typeof makeMath>) => [
  q.stem, q.explain, ...(q.choices ?? []).flatMap((c) => [c.text, c.why ?? '']),
  ...(q.figure?.type === 'table' ? [...q.figure.head, ...q.figure.rows.flat().map(String)] : []),
];

describe.each(TEMPLATES)('$id', (t) => {
  it('ответ подтверждён независимой проверкой, варианты разные', () => {
    let good = 0;
    for (let s = 0; s < N; s++) {
      const d = t.gen(new Rng(s * 104729));
      if (!d.stem) continue;
      good++;
      expect(d.check(), `seed ${s}: ${d.stem} → ${JSON.stringify(d.answer)}`).toBe(true);
    }
    expect(good, 'слишком мало годных наборов').toBeGreaterThan(N / 8);
    const texts = new Set<string>();
    for (let s = 0; s < N; s++) {
      const q = makeMath(t.id, s * 104729);
      texts.add(q.stem + JSON.stringify(q.figure ?? ''));
      if (q.choices) {
        expect(new Set(q.choices.map((c) => c.text)).size).toBe(4);
        expect(q.choices.filter((c) => c.why).length).toBe(3);
        expect(q.choices['ABCD'.indexOf(q.answer as string)]!.why).toBeUndefined();
      }
      const p = makeMath(t.id, s * 104729, true);
      if (!p.choices) {
        const typed = Number.isInteger(p.answer) ? String(p.answer) : sprText(p.answer as number);
        expect(isCorrect(p, typed), `${p.stem}: ${typed}`).toBe(true);
        expect(typed.replace('-', '').length, `${p.stem}: ${typed}`).toBeLessThanOrEqual(5);
      }
    }
    expect(texts.size, 'мало разных вопросов').toBeGreaterThan(9);
  });
  it('формулы собираются, нет мусора', () => {
    for (let s = 0; s < 60; s++)
      for (const x of strings(makeMath(t.id, s * 7907))) {
        expect(x).not.toMatch(/NaN|undefined|Infinity|\+ -|- -|\[object|\b0x\b|[^\d.]1x/);
        const bare = x.replaceAll('\\$', '');
        expect((bare.match(/\$\$/g) ?? []).length % 2).toBe(0);
        expect((bare.replaceAll('$$', '').match(/\$/g) ?? []).length % 2, x).toBe(0);
        for (const m of bare.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)) katex.renderToString(m[1] ?? m[2]!, { throwOnError: true, strict: false });
      }
  });
});

/** Как ученик записал бы ответ в поле на 5 знаков. */
function sprText(x: number): string {
  const short = String(Number(x.toFixed(8)));
  if (short.replace('-', '').length <= 5) return short;
  const a = Math.abs(x), whole = Math.trunc(a), places = 4 - String(whole).length;
  return (x < 0 ? '-' : '') + (Math.trunc(a * 10 ** places) / 10 ** places).toFixed(places);
}

it('навыки известны, у каждого навыка есть шаблоны', () => {
  expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
  const have = new Set(TEMPLATES.map((t) => t.skill));
  for (const s of Object.values(skillById)) if (s.section === 'math') expect(have.has(s.id), s.id).toBe(true);
  expect(val({ n: 1, d: 2 })).toBe(0.5);
});
