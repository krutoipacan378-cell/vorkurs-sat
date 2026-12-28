import { useState } from 'react';
import { isCorrect } from '../engine/grade.ts';
import { correctIn } from '../engine/score.ts';
import { DOMAINS, skillById } from '../engine/skills.ts';
import type { Answer, ModuleRun, Question, TestRun } from '../engine/types.ts';
import { clock, count, dayOf, nQuestions } from '../lib/format.ts';
import { Figure } from './Figure.tsx';
import { secName } from './Home.tsx';
import { css, Icon, RangeNumber, Scale, Shape } from './parts.tsx';
import { Source } from './Test.tsx';
import { Inline } from './Text.tsx';
import { answerText, neg, Why } from './Why.tsx';

export const kindName = (r: TestRun) => ({ full: 'Полный мок', rw: 'Reading and Writing', math: 'Math', drill: r.review ? 'Работа над ошибками' : 'Тренировка' })[r.kind];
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

  // Полоска темпа открывает вопрос: он может быть скрыт фильтром.
  const show1 = (id: string) => { setOnly('all'); setOpen(id); requestAnimationFrame(() => { const row = document.getElementById(`q-${id}`)?.querySelector<HTMLElement>('.q-row'); row?.scrollIntoView({ block: 'center' }); row?.focus({ preventScroll: true }); }); };

  return (
    <>
      <section className="field field-yellow result-top">
        <div className="result-meta"><h1 className="h-part">{kindName(run)}, {dayOf(run.finishedAt ?? run.startedAt)}</h1>{r && <p>Верно {right} из {all.length}</p>}</div>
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
      {run.modules.some((m) => m.answers.some((a) => a.spent >= 1)) && <Pace run={run} onPick={show1} />}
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
                    <li key={id} id={`q-${id}`} className="q-item">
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

/** Темп: столбик на каждый вопрос, высота это время. */
function Pace({ run, onPick }: { run: TestRun; onPick: (id: string) => void }) {
  const xs = run.modules.flatMap((m) => m.questions.map((q, i) => ({ t: m.answers[i]?.spent ?? 0, ok: isCorrect(q, m.answers[i]?.value), done: !!m.answers[i]?.value, norm: m.limit / m.questions.length })));
  const wrongFast = xs.filter((x) => x.done && !x.ok && x.t < x.norm * 0.4).length, slow = xs.filter((x) => x.t > x.norm * 2).length, blank = xs.filter((x) => !x.done).length;
  const tip = [
    wrongFast > 1 && `${count(wrongFast, 'ошибка сделана', 'ошибки сделаны', 'ошибок сделано')} быстрее чем за 40% отведённого времени. Здесь поможет перечитать вопрос.`,
    slow > 1 && `На ${count(slow, 'вопрос', 'вопроса', 'вопросов')} ушло вдвое больше обычного. Застрял, пометь и иди дальше.`,
    blank > 0 && run.kind !== 'drill' && `Без ответа ${nQuestions(blank)}. Штрафа за ошибку нет, ставь хотя бы наугад.`,
  ].filter(Boolean);
  return (
    <section aria-label="Темп">
      <div className="field field-plaster pace-head">
        <h2 className="h-block">Темп</h2>
        <div className="pace-tips">{tip.length ? tip.map((t) => <p key={String(t)}>{t}</p>) : <p>Темп ровный. Нажми на столбик, чтобы открыть вопрос.</p>}</div>
        <div className="key"><span className="key-item"><i className="pace-key is-right" />Верно</span><span className="key-item"><i className="pace-key is-wrong" />Ошибка</span><span className="key-item"><i className="pace-key is-blank" />Без ответа</span><span className="key-item"><i className="pace-line" />Среднее время на вопрос</span></div>
      </div>
      <div className="pace-list">
        {run.modules.map((m, mi) => {
          const norm = m.limit / m.questions.length, used = m.answers.reduce((s, a) => s + a.spent, 0), top = Math.max(norm * 2, ...m.answers.map((a) => a.spent)), drill = run.kind === 'drill';
          return (
            <div key={mi} className={`field field-${drill ? 'plaster' : m.section === 'rw' ? 'pink' : 'sky'} pace-part`}>
              <p className="pace-time"><b>{drill ? 'Все вопросы' : `${m.section === 'rw' ? 'R&W' : 'Math'}, модуль ${m.index}`}</b><span className="num">{clock(used)}</span>{!drill && <span>из {clock(m.limit)}</span>}</p>
              <div className="pace" data-norm={clock(norm)} style={css({ '--norm': norm / top })}>
                {m.questions.map((q, i) => {
                  const a = m.answers[i] ?? { spent: 0 }, ok = isCorrect(q, a.value), id = `${mi}.${i}`;
                  return <button key={i} type="button" className={`pace-bar ${a.value ? (ok ? 'is-right' : 'is-wrong') : 'is-blank'}`} style={css({ '--h': a.spent / top })} title={`Вопрос ${i + 1}: ${clock(a.spent)}`} aria-label={`Вопрос ${i + 1}, ${a.value ? (ok ? 'верно' : 'ошибка') : 'без ответа'}, ${clock(a.spent)}`} onClick={() => onPick(id)} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Review({ q, a, m }: { q: Question; a: Answer; m: ModuleRun }) {
  const math = q.section === 'math';
  return (
    <div className="review">
      <div className="stack review-task">
        <div lang="en">{math ? q.figure && <Figure fig={q.figure} math /> : <Source q={q} />}<div className="stem"><Inline math={math}>{q.stem}</Inline></div></div>
        {a.spent > 0 && <p className="note">На вопрос ушло {clock(a.spent)}. В среднем на вопрос есть {clock(m.limit / m.questions.length)}.</p>}
        <p><a href={`#/topic/${q.skill}`}>Как решать такие вопросы</a></p>
      </div>
      <Why q={q} value={a.value} />
    </div>
  );
}
