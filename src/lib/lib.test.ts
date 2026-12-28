import { describe, expect, it } from 'vitest';
import { finishModule, startDrill, startTest } from '../engine/assemble.ts';
import type { TestRun } from '../engine/types.ts';
import { bank } from './bank.ts';
import { fromWrongs, guessSkill, parseReport } from './bluebook.ts';
import { bbTally, skillStats, weakSkills } from './stats.ts';
import { empty, packData, readData } from './store.ts';

const LET = ['A', 'B', 'C', 'D'];
type Row = [sec: string, mod: number, n: number, key: string, mine: string, ok: boolean];
const rows = (): Row[] => {
  const out: Row[] = [];
  for (const [sec, size] of [['Reading and Writing', 27], ['Math', 22]] as const)
    for (const mod of [1, 2])
      for (let n = 1; n <= size; n++) {
        const ok = (n * 7 + mod) % 4 !== 0, spr = sec === 'Math' && n % 5 === 0;
        const key = spr ? `${n + 3}` : LET[n % 4]!;
        out.push([sec, mod, n, key, ok ? key : spr ? '2/3' : LET[(n + 1) % 4]!, ok]);
      }
  return out;
};
const wrongOf = (r: Row[]) => r.filter((x) => !x[5]).map((x) => `${x[0] === 'Math' ? 'math' : 'rw'}${x[1]}.${x[2]}`);
const check = (text: string) => {
  const p = parseReport(text, Date.parse('2026-12-20')), r = rows();
  expect(p.items).toHaveLength(98);
  expect(p.items.filter((i) => !i.ok).map((i) => `${i.section}${i.module}.${i.n}`)).toEqual(wrongOf(r));
  return p;
};

describe('отчёт Bluebook', () => {
  it('таблица с колонками через табуляцию', () => {
    const p = check(`SAT Practice 5\nDecember 14, 2026\nYour Total Score 1260 400–1600\nReading and Writing 640 200–800\nMath 620 200–800\nQuestion\tSection\tCorrect Answer\tYour Answer\n${rows().map((r) => `${r[2]}\t${r[0]}: Module ${r[1]}\t${r[3]}\t${r[4]}; ${r[5] ? 'Correct' : 'Incorrect'}\tReview`).join('\n')}`);
    expect(p).toMatchObject({ name: 'Practice 5', total: 1260, rw: 640, math: 620 });
    expect(new Date(p.date).getDate()).toBe(14);
  });
  it('каждая ячейка с новой строки, модуль не подписан', () => {
    check(rows().map((r) => `${r[2]}\n${r[0]}\n${r[3]}\n${r[4]}\n${r[5] ? 'Correct' : 'Incorrect'}\nReview`).join('\n'));
  });
  it('без слов «верно» и «неверно»: сравнивает два ответа', () => {
    check(rows().map((r) => `${r[2]}\t${r[0]}\t${r[3]}\t${r[4]}`).join('\n'));
  });
  it('заголовки модулей отдельно, строки через пробел', () => {
    let last = '';
    check(rows().map((r) => { const h = `${r[0]}, Module ${r[1]}`, head = h === last ? '' : `${h}\n`; last = h; return `${head}${r[2]} ${r[3]} ${r[4]} ${r[5] ? 'Correct' : 'Incorrect'}`; }).join('\n'));
  });
  it('Question N и подписи внутри', () => {
    check(rows().map((r) => `Question ${r[2]}\n${r[0]} Module ${r[1]}\nCorrect Answer: ${r[3]}\nYour Answer: ${r[4]}`).join('\n'));
  });
  it('пропуск — это ошибка, названия тем читает', () => {
    const p = parseReport('Question 4\tMath\tModule 2\tNonlinear functions\tB\tOmitted\nQuestion 5\tMath\tModule 2\tAlgebra\tC\tA');
    expect(p.items).toMatchObject([{ n: 4, module: 2, ok: false, skill: 'nlf' }, { n: 5, ok: false, domain: 'alg' }]);
  });
  it('посторонний текст не превращается в вопросы', () => {
    expect(parseReport('Привет! 12 декабря я решил 3 теста.\nMath is fun\n45\n').items).toEqual([]);
    expect(parseReport('').items).toEqual([]);
  });
  it('ручной ввод номеров', () => {
    const { items, bad } = fromWrongs({ rw1: '3, 7, 12-14', rw2: '-', math1: '22 99 x', math2: '' });
    expect(items).toHaveLength(27 + 22 + 22);
    expect(items.filter((i) => !i.ok).map((i) => i.n)).toEqual([3, 7, 12, 13, 14, 22]);
    expect(bad).toEqual(['99', 'x']);
  });
  it('навык по номеру вопроса', () => {
    expect([1, 6, 7, 8, 19, 27].map((n) => guessSkill(n, 1))).toEqual(['wic', 'tsp', 'ctc', 'cid', 'fss', 'rhs']);
    expect([5, 7, 8, 22, 26].map((n) => guessSkill(n, 2))).toEqual(['wic', 'tsp', 'ctc', 'fss', 'rhs']);
  });
});

describe('статистика', () => {
  const report = { id: 'b', name: 'x', date: 0, items: fromWrongs({ rw1: '16,17,18', rw2: '17', math1: '1,2', math2: '3' }).items.map((i) => (i.section === 'math' && !i.ok ? { ...i, skill: 'circ' } : i)) };
  it('ошибки из Bluebook попадают в слабые темы', () => {
    const t = bbTally([report]);
    expect(t.bnd).toEqual({ ok: 2, n: 6 });
    expect(t.circ).toEqual({ ok: 0, n: 3 });
    expect(weakSkills(skillStats({ runs: [], bb: [report] })).map((s) => s.id)).toEqual(expect.arrayContaining(['bnd', 'circ']));
  });
  it('без данных слабых тем нет', () => expect(weakSkills(skillStats(empty()))).toEqual([]));
});

describe('хранение', () => {
  const play = (r: TestRun): TestRun => {
    let run = r;
    while (run.stage !== 'done') {
      run = { ...run, modules: run.modules.map((m, i) => (i === run.current ? { ...m, answers: m.questions.map((q) => ({ value: String(q.answer), spent: 5, seen: true })) } : m)) };
      run = finishModule(run, bank, new Set());
    }
    return run;
  };
  it('мок сохраняется и читается без потерь, весит меньше 80 КБ', () => {
    const d = { ...empty(), runs: [play(startTest('full', bank, new Set()))] }, s = JSON.stringify(packData(d));
    expect(s.length).toBeLessThan(80_000);
    expect(readData(JSON.parse(s))).toEqual(JSON.parse(JSON.stringify(d)));
  });
  it('чужой файл отвергает, битые записи выбрасывает', () => {
    expect(readData({ a: 1 })).toBeNull();
    expect(readData([])).toBeNull();
    expect(readData({ v: 1, runs: [{ id: 'x' }, null], seen: [1, 'wic-01', 'wic-01'], bb: ['q'] })).toEqual({ ...empty(), seen: ['wic-01'] });
  });
  it('в тренировке сначала тексты, потом Math', () => {
    const qs = startDrill(['circ', 'wic', 'lin1', 'trn'], 12, bank, new Set()).modules[0]!.questions.map((q) => q.section);
    expect(qs).toEqual([...qs].sort((a, b) => (a === b ? 0 : a === 'rw' ? -1 : 1)));
  });
});
