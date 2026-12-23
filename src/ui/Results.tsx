import { useState } from 'react';
import { isCorrect } from '../engine/grade.ts';
import { correctIn } from '../engine/score.ts';
import { DOMAINS, skillById } from '../engine/skills.ts';
import { KEYS, type Answer, type ModuleRun, type Question, type TestRun } from '../engine/types.ts';
import { clock, dayOf, nQuestions } from '../lib/format.ts';
import { Figure } from './Figure.tsx';
import { secName } from './Home.tsx';
import { Icon, RangeNumber, Scale, Shape } from './parts.tsx';
import { Source } from './Test.tsx';
import { Inline, Tex } from './Text.tsx';

export const kindName = (r: TestRun) => ({ full: 'Полный мок', rw: 'Reading and Writing', math: 'Math', drill: 'Тренировка' })[r.kind];
export const wrongCount = (r: TestRun) => r.modules.reduce((s, m) => s + m.questions.length - correctIn(m), 0);

function Path({ ms }: { ms: ModuleRun[] }) {
  const [a, b] = ms;
  if (!a || !b) return null;
  const hard = b.route === 'hard', sa = `${correctIn(a)} из ${a.questions.length}`, sb = `${correctIn(b)} из ${b.questions.length}`;
  const step = (on: boolean, name: string) => <div className={`path-step ${on ? 'is-taken' : 'is-skipped'}`}>{on ? <><b>{name}</b><small className="num">{sb}</small></> : <span>{name}</span>}</div>;
  return (
    <div className="path" role="img" aria-label={`Модуль 1: ${sa}. Дальше ${hard ? 'сложный' : 'лёгкий'} модуль 2: ${sb}`}>
      <div className="path-step path-one"><b>Модуль 1</b><small className="num">{sa}</small></div>
      {step(hard, 'Сложный модуль 2')}{step(!hard, 'Лёгкий модуль 2')}
    </div>
  );
}

const neg = (s: string) => s.replace('-', '−');
const FILTERS = { wrong: 'Ошибки', marked: 'Помеченные', all: 'Все' } as const;

export function Results({ run }: { run?: TestRun }) {
  const [only, setOnly] = useState<keyof typeof FILTERS>(() => (run && wrongCount(run) === 0 ? 'all' : 'wrong')), [open, setOpen] = useState<string | null>(null);
  if (!run) return <section className="field field-paper"><div className="empty"><h1 className="h-page">Такой попытки нет</h1><p>Её удалили, или она сохранена в другом браузере.</p><a className="btn btn-go" href="#/history">К истории</a></div></section>;
  const all = run.modules.flatMap((m, mi) => m.questions.map((q, i) => ({ q, a: m.answers[i] ?? { spent: 0 }, i, m, mi, ok: isCorrect(q, m.answers[i]?.value) })));
  const right = all.filter((x) => x.ok).length, sc = run.score, r = sc?.total ?? sc?.rw ?? sc?.math;
  const show = { wrong: all.filter((x) => !x.ok), marked: all.filter((x) => x.a.marked), all };
  const bad: Record<string, number> = {};
  for (const x of show.wrong) bad[x.q.skill] = (bad[x.q.skill] ?? 0) + 1;
  const train = Object.entries(bad).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => k);
  const domains = DOMAINS.map((d) => { const xs = all.filter((x) => skillById[x.q.skill]?.domain === d.id); return { d, n: xs.length, ok: xs.filter((x) => x.ok).length }; }).filter((x) => x.n);

  return (
    <>
      <section className="field field-yellow result-top">
        <div className="result-meta"><h1 className="h-part">{kindName(run)}, {dayOf(run.finishedAt ?? run.startedAt)}</h1><p>Верно {right} из {all.length}</p></div>
        {r ? <><RangeNumber r={r} /><Scale r={r} min={sc?.total ? 400 : 200} max={sc?.total ? 1600 : 800} /><p className="note">Это оценка. Формулу перевода College Board не публикует, поэтому балл показан диапазоном. <a href="#/about">Как он считается</a></p></>
          : <p className="range-number" aria-label={`Верно ${right} из ${all.length}`}>{right}/{all.length}</p>}
      </section>
      {run.kind !== 'drill' && (
        <div className="band">
          {(['rw', 'math'] as const).filter((k) => sc?.[k]).map((k) => (
            <section key={k} className={`field field-${k === 'rw' ? 'pink' : 'sky'} ${sc?.total ? 'col-6' : 'col-12'} section-result`}>
              <h2 className="h-part">{sc?.total ? secName(k) : 'Путь по модулям'}</h2>
              {sc?.total && <><RangeNumber r={sc[k]!} medium /><Scale r={sc[k]!} min={200} max={800} /></>}
              <Path ms={run.modules.filter((m) => m.section === k)} />
            </section>
          ))}
        </div>
      )}
      <section aria-label="Результат по разделам">
        <div className="domains">
          {domains.map(({ d, n, ok }) => <div key={d.id} className="domain field-paper field"><Shape domain={d.id} fill={ok / n} /><div><p className="domain-score num">{ok} <small>из {n}</small></p><p>{d.ru}</p></div></div>)}
        </div>
      </section>
      <section className="field field-paper stack stack-l">
        <h2 className="h-block">Разбор</h2>
        <div className="actions actions-split">
          <div className="filter" role="group" aria-label="Какие вопросы показать">
            {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((k) => <button key={k} className="filter-btn num" type="button" aria-pressed={only === k} onClick={() => setOnly(k)}>{FILTERS[k]} {show[k].length}</button>)}
          </div>
          {train.length > 0 && <a className="btn btn-go" href={`#/train/${train.join(',')}`}>Тренировать эти темы</a>}
        </div>
        {!show[only].length && <p className="text">{only === 'wrong' ? 'Ни одной ошибки.' : 'Во время теста ничего не помечено.'}</p>}
        {run.modules.map((m, mi) => {
          const list = show[only].filter((x) => x.mi === mi);
          return list.length > 0 && (
            <div key={mi} className="stack">
              <h3 className="h-part">{run.kind === 'drill' ? nQuestions(list.length) : `${secName(m.section)}, модуль ${m.index}`}</h3>
              <ol className="q-list">
                {list.map(({ q, a, i, ok }) => {
                  const id = `${mi}.${i}`, on = open === id, state = a.value ? (ok ? 'Верно' : 'Ошибка') : a.seen ? 'Без ответа' : 'Не дошёл', key = typeof q.answer === 'number' ? answerText(q.answer) : q.answer;
                  return (
                    <li key={id} className="q-item">
                      <button className="q-row" type="button" aria-expanded={on} onClick={() => setOpen(on ? null : id)}>
                        <span className={`q-state num ${a.value ? (ok ? 'is-right' : 'is-wrong') : 'is-skipped'} ${a.marked ? 'is-marked' : ''}`}>{i + 1}</span>
                        <Shape domain={skillById[q.skill]!.domain} />
                        <span className="q-name">{skillById[q.skill]!.ru}<small>{state}{a.marked && ', помечен'}</small></span>
                        <span className="q-answer num">{ok ? `Ответ ${neg(a.value!)}` : a.value ? `${q.choices ? 'Ты выбрал' : 'Ты ввёл'} ${neg(a.value)}, верно ${neg(key)}` : `Верно ${neg(key)}`}</span>
                        <Icon name="up" />
                      </button>
                      {on && <Review q={q} a={a} m={m} />}
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </section>
    </>
  );
}

/** Бесконечная дробь в виде обыкновенной: 2,3333 → 7/3. */
export function answerText(x: number): string {
  if (Number.isInteger(x) || String(Math.abs(x)).length <= 5) return String(x);
  for (let d = 2; d < 1000; d++) { const n = x * d; if (Math.abs(n - Math.round(n)) < 1e-7) return `${Math.round(n)}/${d}`; }
  return x.toFixed(3);
}

function Review({ q, a, m }: { q: Question; a: Answer; m: ModuleRun }) {
  const math = q.section === 'math';
  return (
    <div className="review">
      <div className="stack review-task">
        <div lang="en">{math ? q.figure && <Figure fig={q.figure} math /> : <Source q={q} />}<div className="stem"><Inline math={math}>{q.stem}</Inline></div></div>
        {a.spent > 0 && <p className="note">На вопрос ушло {clock(a.spent)}. В среднем на вопрос есть {clock(m.limit / m.questions.length)}.</p>}
      </div>
      {q.choices ? (
        <ul className="why">
          {q.choices.map((c, i) => {
            const k = KEYS[i]!, right = q.answer === k, mine = a.value === k;
            return (
              <li key={k} className={`why-item ${right ? 'is-right' : mine ? 'is-yours' : ''}`}>
                <span className="choice-letter">{k}</span>
                <div className="why-text" lang="en"><Inline math={math}>{c.text}</Inline></div>
                <div className="why-note">{(right || mine) && <span className="why-tag">{right ? (mine ? 'Верно, это твой ответ. ' : 'Верный ответ. ') : 'Твой ответ. '}</span>}<Inline math={math}>{(right ? q.explain : c.why) ?? ''}</Inline></div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="stack">
          <p className="h-part">Верный ответ: <Tex>{answerText(q.answer as number).replace(/^(-?)(\d+)\/(\d+)$/, '$1\\tfrac{$2}{$3}')}</Tex></p>
          {a.value && <p>{isCorrect(q, a.value) ? 'Ты ввёл то же число.' : `Ты ввёл ${neg(a.value)}.`}</p>}
          <div className="why-note"><Inline math>{q.explain}</Inline></div>
        </div>
      )}
    </div>
  );
}
