import { useCallback, useEffect, useRef, useState, type KeyboardEvent as RKey, type PointerEvent as RPtr } from 'react';
import { finishModule } from '../engine/assemble.ts';
import { isCorrect, parseSpr, sprFits } from '../engine/grade.ts';
import { scoreRun } from '../engine/score.ts';
import { KEYS, type Answer, type Key, type ModuleRun, type Question, type TestRun } from '../engine/types.ts';
import { bank } from '../lib/bank.ts';
import { clock, count, nQuestions } from '../lib/format.ts';
import { finishRun, get, saveActive, see, seenSet, setActive } from '../lib/store.ts';
import { go } from './App.tsx';
import { Break } from './Break.tsx';
import { Figure } from './Figure.tsx';
import { Formulas } from './Formulas.tsx';
import { secName } from './Home.tsx';
import { addMark, cutMark, useMarks } from './marks.ts';
import { Icon, Sheet, css } from './parts.tsx';
import { Inline, Passage, Tex } from './Text.tsx';
import { Why } from './Why.tsx';

const DESMOS = 'https://www.desmos.com/testing/collegeboard/graphing';
const LOW = 300;
const NOTES = 'While researching a topic, a student has taken the following notes:';

const patch = (run: TestRun, f: (m: ModuleRun) => ModuleRun): TestRun => ({ ...run, modules: run.modules.map((m, i) => (i === run.current ? f(m) : m)) });
const mutate = (f: (m: ModuleRun) => ModuleRun, save = true) => { const r = get().active; if (r) setActive(patch(r, f), save); };

/** Закрывает модуль: либо следующий экран теста, либо запись в историю. */
function submit() {
  const run = get().active;
  if (!run || run.stage !== 'module') return;
  const next = finishModule(run, bank, seenSet());
  if (next.stage !== 'done') { setActive(next); return; }
  const done: TestRun = { ...next, score: scoreRun(next) };
  finishRun(done);
  go(`#/result/${done.id}`);
  setActive(null);
}

export function Test({ run }: { run: TestRun }) {
  return run.stage === 'break' ? <Break run={run} /> : <Module run={run} />;
}

export const moduleName = (run: TestRun, m: ModuleRun) => (run.kind === 'drill' ? drillName(run) : `${secName(m.section)}, модуль ${m.index}`);
const drillName = (run: TestRun) => (run.review ? 'Повторение ошибок' : 'Тренировка');

function Module({ run }: { run: TestRun }) {
  const m = run.modules[run.current]!, n = m.questions.length, at = Math.min(m.at ?? 0, n - 1), q = m.questions[at]!, a: Answer = m.answers[at] ?? { spent: 0 };
  const math = q.section === 'math', left = m.left, low = left <= LOW && m.limit > LOW;
  const [nav, setNav] = useState(false), [hideTime, setHideTime] = useState(false), [calc, setCalc] = useState(false), [calcUsed, setCalcUsed] = useState(false);
  const [sheet, setSheet] = useState<'formulas' | 'review' | 'exit' | null>(null), [w, setW] = useState(44);
  const top = useRef<HTMLElement>(null), body = useRef<HTMLElement>(null), text = useRef<HTMLDivElement>(null), why = useRef<HTMLDivElement>(null);
  const picked = useMarks(text, a.marks, q.id), locked = !!a.checked, ask = !!run.instant && !locked && !!a.value;

  const closeNav = () => { setNav(false); document.querySelector<HTMLElement>('.nav-open')?.focus(); };
  const jump = useCallback((i: number) => { setNav(false); mutate((m) => ({ ...m, at: Math.min(m.questions.length - 1, Math.max(0, i)) })); }, []);
  const answer = useCallback((f: (a: Answer) => Answer) => mutate((m) => ({ ...m, answers: m.answers.map((x, i) => (i === (m.at ?? 0) ? f(x) : x)) })), []);
  const pick = useCallback((k: Key) => answer((a) => (a.checked ? a : { ...a, value: a.value === k ? undefined : k, crossed: a.crossed?.filter((c) => c !== k) })), [answer]);
  const check = useCallback(() => { answer((a) => ({ ...a, checked: true })); requestAnimationFrame(() => why.current?.focus()); }, [answer]);
  const cross = (k: Key) => answer((a) => (a.crossed?.includes(k) ? { ...a, crossed: a.crossed.filter((c) => c !== k) } : { ...a, crossed: [...(a.crossed ?? []), k], value: a.value === k ? undefined : a.value }));

  // Вопрос показан: в банке он больше не новый.
  useEffect(() => {
    see(q.id);
    if (!a.seen) answer((x) => ({ ...x, seen: true }));
    top.current?.scrollTo(0, 0); body.current?.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.id]);

  // Время считаем по часам, а не по числу тиков: в фоне браузер замедляет таймеры.
  useEffect(() => {
    let last = Date.now(), n = 0;
    const id = setInterval(() => {
      const now = Date.now(), d = (now - last) / 1000;
      last = now;
      // Большой провал означает, что компьютер спал: это время не списываем.
      if (d <= 0 || d > 120) return;
      // Пока человек читает разбор, часы стоят.
      mutate((m) => (m.answers[m.at ?? 0]?.checked ? m : { ...m, left: Math.max(0, m.left - d), answers: m.answers.map((x, i) => (i === (m.at ?? 0) ? { ...x, spent: x.spent + d } : x)) }), ++n % 5 === 0);
      const r = get().active, cur = r?.modules[r.current];
      if (cur && cur.left <= 0) submit();
    }, 1000);
    const keep = () => { saveActive(); };
    addEventListener('pagehide', keep);
    return () => { clearInterval(id); removeEventListener('pagehide', keep); saveActive(); };
  }, []);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || sheet || (e.target as HTMLElement).closest('input, textarea, select, [role=separator]')) return;
      const i = ['KeyA', 'KeyB', 'KeyC', 'KeyD'].indexOf(e.code);
      if (i >= 0 && q.choices) pick(KEYS[i]!);
      else if (e.key === 'Enter' && ask && (!(e.target as HTMLElement).closest('button, a') || (e.target as HTMLElement).closest('.is-selected > .choice-pick'))) check();
      else if (e.key === 'ArrowRight') { if (at < n - 1) jump(at + 1); else setSheet('review'); }
      else if (e.key === 'ArrowLeft') jump(at - 1);
      else if (e.key === 'Escape') { if (!nav) return; closeNav(); }
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [sheet, q, at, n, nav, ask, pick, jump, check]);

  const drag = (e: RPtr<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !body.current) return;
    const b = body.current.getBoundingClientRect();
    setW(Math.min(65, Math.max(30, ((e.clientX - b.left) / b.width) * 100)));
  };
  const resize = (e: RKey) => { const d = e.key === 'ArrowLeft' ? -3 : e.key === 'ArrowRight' ? 3 : 0; if (d) { e.preventDefault(); setW((w) => Math.min(65, Math.max(30, w + d))); } };
  const showCalc = calc && math, split = !math && (!!q.passage || !!q.figure);
  const name = moduleName(run, m);

  const question = (
    <div className="pane-in">
      <div className="q-head"><h2 className="q-number num"><span className="sr-only">Вопрос </span>{at + 1}</h2><button className="mark" type="button" aria-pressed={!!a.marked} onClick={() => answer((x) => ({ ...x, marked: !x.marked }))}><Icon name="flag" /><span>{a.marked ? 'Помечен' : 'Пометить'}</span></button></div>
      <div lang="en">
        {math && q.figure && <Figure fig={q.figure} math />}
        <div className="stem"><Inline math={math}>{q.stem}</Inline></div>
        {locked ? null : q.choices ? (
          <ul className="choices">
            {q.choices.map((c, i) => {
              const k = KEYS[i]!, on = a.value === k, x = !!a.crossed?.includes(k);
              return (
                <li key={k} className={`choice ${on ? 'is-selected' : ''} ${x ? 'is-crossed' : ''}`}>
                  <button className="choice-pick" type="button" aria-pressed={on} onClick={() => pick(k)}><span className="choice-letter">{k}</span><span className="choice-text"><Inline math={math}>{c.text}</Inline></span></button>
                  <button className="choice-cross" type="button" lang="ru" aria-label={`${x ? 'Вернуть' : 'Вычеркнуть'} вариант ${k}`} onClick={() => cross(k)}>{x ? <Icon name="undo" /> : k}</button>
                </li>
              );
            })}
          </ul>
        ) : <Spr key={q.id} value={a.value ?? ''} onChange={(v) => answer((x) => ({ ...x, value: v || undefined }))} onEnter={run.instant && a.value ? check : undefined} />}
      </div>
      {locked && (
        <div className="stack" ref={why} tabIndex={-1} role="group" aria-label="Разбор">
          <p className={`verdict ${isCorrect(q, a.value) ? 'is-right' : 'is-wrong'}`}><Icon name={isCorrect(q, a.value) ? 'check' : 'close'} />{isCorrect(q, a.value) ? 'Верно' : 'Ошибка'}</p>
          <Why q={q} value={a.value} />
        </div>
      )}
    </div>
  );

  return (
    <div className="test">
      <header className="test-bar">
        <h1 className="test-title">{run.kind === 'drill' ? drillName(run) : secName(m.section)}<small>{run.kind === 'drill' ? secName(q.section) : `Модуль ${m.index}`}</small></h1>
        <div className={`timer ${hideTime && !low ? 'is-hidden' : ''} ${low ? 'is-low' : ''}`} role="timer" aria-label={`Осталось ${clock(left)}`}>
          <span className="timer-time num">{clock(left)}</span>
          {locked ? <span className="timer-toggle timer-pause">Пауза</span> : !low && <button className="timer-toggle" type="button" onClick={() => setHideTime(!hideTime)}>{hideTime ? 'Показать время' : 'Скрыть'}</button>}
        </div>
        <div className="tools">
          {math && <button className="tool" type="button" aria-pressed={calc} onClick={() => { setCalc(!calc); setCalcUsed(true); }}><Icon name="calc" /><span>Desmos</span></button>}
          {math && <button className="tool" type="button" onClick={() => setSheet('formulas')}><Icon name="sheet" /><span>Формулы</span></button>}
          <button className="tool" type="button" onClick={() => setSheet('exit')}><Icon name="exit" /><span>Выйти</span></button>
        </div>
      </header>
      <p className="sr-only" aria-live="assertive">{low ? 'Осталось меньше пяти минут' : ''}</p>
      <main ref={body} className={`test-body ${split ? 'is-split' : ''} ${showCalc ? 'has-calc' : ''}`} style={showCalc ? css({ '--calc-w': `${w}%` }) : undefined}>
        {calcUsed && (
          <section className="calc" aria-label="Калькулятор" hidden={!showCalc}>
            <div className="calc-head"><h2 className="h-item">Desmos</h2><button className="calc-close" type="button" onClick={() => setCalc(false)} aria-label="Закрыть калькулятор"><Icon name="close" /></button></div>
            <iframe className="calc-live" src={DESMOS} title="Графический калькулятор Desmos" referrerPolicy="no-referrer" />
            <div className="calc-resize" role="separator" aria-orientation="vertical" aria-label="Ширина калькулятора" tabIndex={0} aria-valuenow={Math.round(w)} aria-valuemin={30} aria-valuemax={65}
              onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag} onKeyDown={resize} />
          </section>
        )}
        {split && <section className="pane" aria-label="Текст" lang="en" ref={top}><div className="pane-in" ref={text}><Source q={q} /></div></section>}
        <section className="pane" aria-label="Вопрос" ref={split ? undefined : top}>{question}</section>
      </main>
      <footer className="test-foot">
        <button className="btn btn-back" type="button" disabled={at === 0} onClick={() => jump(at - 1)}>Назад</button>
        <button className="nav-open num" type="button" aria-expanded={nav} aria-controls="navigator" onClick={() => setNav(!nav)}>{at + 1} из {n} <Icon name="up" /></button>
        <section className="navigator" id="navigator" aria-label="Вопросы модуля" hidden={!nav}>
          <div className="navigator-head"><h2 className="h-item">{name}</h2><button className="btn btn-icon" type="button" onClick={closeNav} aria-label="Закрыть"><Icon name="close" /></button></div>
          <Legend instant={run.instant} />
          <Cells m={m} at={at} onPick={jump} />
          <div><button className="btn" type="button" onClick={() => { setNav(false); setSheet('review'); }}>{run.kind === 'drill' ? 'Закончить тренировку' : 'Проверить и сдать'}</button></div>
        </section>
        {ask ? <button className="btn btn-go" type="button" onClick={check}>Ответить</button>
          : <button className="btn btn-go" type="button" onClick={() => (at < n - 1 ? jump(at + 1) : setSheet('review'))}>{at < n - 1 ? (run.instant && !locked ? 'Пропустить' : 'Дальше') : run.instant ? 'Закончить' : 'Проверить'}</button>}
      </footer>
      {picked && (
        <button className={`marker ${picked.below ? 'is-below' : ''}`} type="button" style={{ left: picked.x, top: picked.y }} onPointerDown={(e) => e.preventDefault()}
          onClick={() => { const { mark, on } = picked; answer((x) => ({ ...x, marks: on ? cutMark(x.marks ?? [], mark) : addMark(x.marks ?? [], mark) })); getSelection()?.removeAllRanges(); }}>
          {picked.on ? 'Убрать цвет' : 'Выделить'}
        </button>
      )}
      {sheet === 'formulas' && <Sheet title="Формулы" onClose={() => setSheet(null)}><Formulas /></Sheet>}
      {sheet === 'review' && <Review m={m} at={at} drill={run.kind === 'drill'} instant={run.instant} onPick={(i) => { setSheet(null); jump(i); }} onClose={() => setSheet(null)} />}
      {sheet === 'exit' && (
        <Sheet title="Выйти из теста?" onClose={() => setSheet(null)}>
          <p>Ответы сохранятся, таймер остановится. Продолжить можно с главной страницы.</p>
          <div className="actions"><button className="btn" type="button" onClick={() => setSheet(null)}>Остаться</button><a className="btn btn-back" href="#/">Выйти</a></div>
        </Sheet>
      )}
    </div>
  );
}

export function Source({ q }: { q: Question }) {
  return (
    <>
      {q.figure && <Figure fig={q.figure} math={q.section === 'math'} />}
      {q.passage2 ? <><h3 className="passage-name">Text 1</h3><Passage>{q.passage!}</Passage><h3 className="passage-name passage-name-2">Text 2</h3><Passage>{q.passage2}</Passage></> : q.passage && <Passage>{q.skill === 'rhs' && q.passage.startsWith('•') ? `${NOTES}\n${q.passage}` : q.passage}</Passage>}
    </>
  );
}

const Legend = ({ instant }: { instant?: boolean }) => (
  <div className="legend">
    <span className="legend-item"><i className="nav-cell is-current" />Сейчас</span>
    {instant ? <><span className="legend-item"><i className="nav-cell is-answered" />Верно</span><span className="legend-item"><i className="nav-cell is-answered is-wrong" />Ошибка</span></> : <span className="legend-item"><i className="nav-cell is-answered" />Есть ответ</span>}
    <span className="legend-item"><i className="nav-cell" />Нет ответа</span>
    <span className="legend-item"><i className="nav-cell is-marked" />Помечен</span>
  </div>
);
const Cells = ({ m, at, onPick }: { m: ModuleRun; at: number; onPick: (i: number) => void }) => (
  <div className="nav-grid">
    {m.answers.map((a, i) => { const ok = isCorrect(m.questions[i]!, a.value), state = a.checked ? (ok ? 'верно' : 'ошибка') : a.value ? 'есть ответ' : 'нет ответа'; return (
      <button key={i} type="button" className={`nav-cell num ${a.value ? 'is-answered' : ''} ${a.checked && !ok ? 'is-wrong' : ''} ${a.marked ? 'is-marked' : ''} ${i === at ? 'is-current' : ''}`} aria-current={i === at ? 'step' : undefined}
        aria-label={`Вопрос ${i + 1}, ${state}${a.marked ? ', помечен' : ''}`} onClick={() => onPick(i)}>{i + 1}</button>
    ); })}
  </div>
);

function Review({ m, at, drill, instant, onPick, onClose }: { m: ModuleRun; at: number; drill: boolean; instant?: boolean; onPick: (i: number) => void; onClose: () => void }) {
  const none = m.answers.filter((a) => !a.value).length, marked = m.answers.filter((a) => a.marked).length;
  return (
    <Sheet title={drill ? 'Закончить тренировку?' : 'Сдать модуль?'} onClose={onClose}>
      <p>{none ? `Без ответа ${nQuestions(none)}. Штрафа за ошибку нет, лучше угадать.` : 'На все вопросы есть ответ.'}{marked > 0 && ` Помечено: ${marked}.`}{!drill && ` Осталось ${clock(m.left)}, вернуться в модуль потом нельзя.`}</p>
      <Legend instant={instant} />
      <Cells m={m} at={at} onPick={onPick} />
      <div className="actions actions-split"><button className="btn btn-back" type="button" onClick={onClose}>К вопросам</button><button className="btn btn-go" type="button" onClick={submit}>{drill ? 'Закончить' : 'Сдать модуль'}</button></div>
    </Sheet>
  );
}

function Spr({ value, onChange, onEnter }: { value: string; onChange: (v: string) => void; onEnter?: () => void }) {
  const v = parseSpr(value), bad = value !== '' && value !== '-' && v === null;
  const set = (raw: string) => { const s = raw.replace(/[−–]/g, '-').replace(',', '.').replace(/[^\d./-]/g, ''); if (sprFits(s)) onChange(s); };
  const frac = value.match(/^(-?)(\d+)\/(\d+)$/);
  return (
    <div className="spr" lang="ru">
      <label htmlFor="spr">Твой ответ</label>
      <input className="spr-input" id="spr" inputMode="text" autoComplete="off" value={value} onChange={(e) => set(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onEnter?.(); }} aria-invalid={bad} aria-describedby="spr-help" />
      <p className={`spr-preview ${bad ? 'error' : ''}`} aria-live="polite">{bad ? (/^-?\d+\/$/.test(value) ? 'Допиши знаменатель.' : 'Такой ответ не прочитать.') : v === null ? '' : <>Так ответ прочитает проверка: <Tex>{frac ? `${frac[1]}\\tfrac{${frac[2]}}{${frac[3]}}` : value}</Tex></>}</p>
      <p className="note" id="spr-help">До {count(5, 'знака', 'знаков', 'знаков')}, с минусом до 6. Дробь пиши через косую черту: 7/3. Смешанные числа переводи в неправильную дробь.</p>
    </div>
  );
}
