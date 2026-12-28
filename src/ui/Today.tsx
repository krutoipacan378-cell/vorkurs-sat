import { useEffect, useRef, useState, type ReactNode } from 'react';
import { WORDS } from '../content/words.ts';
import { dayNo, dueCards } from '../engine/deck.ts';
import { skillById } from '../engine/skills.ts';
import { count, dayOf, nQuestions, pct } from '../lib/format.ts';
import type { SkillStat } from '../lib/stats.ts';
import { setData, type State } from '../lib/store.ts';
import { daysTo, examTime, isoDay, streak, week } from '../lib/today.ts';
import { dueWords, LESSON, started } from '../lib/words.ts';
import { css, Shape, Units, type Mark } from './parts.tsx';
import { review } from './start.ts';
import { useStart } from './useStart.tsx';

const MOCK: Mark[] = Array.from({ length: 98 }, (_, i) => ({ sq: i >= 54 }));
interface Row { field: 'ink' | 'pink' | 'yellow'; n: string | number; pic: ReactNode; name: string; note: string; to?: string; act?: () => void }

/** Что сделать сегодня и сколько осталось до экзамена. */
export function Today({ s, weak }: { s: State; weak: SkillStat[] }) {
  const today = dayNo(Date.now()), due = dueCards(s.deck).sort((a, b) => b.section.localeCompare(a.section)), words = dueWords(s.words).length, [q = 0, w = 0] = s.days[today] ?? [];
  const mock = s.runs.findLast((r) => r.kind === 'full'), ago = mock ? today - dayNo(mock.finishedAt ?? mock.startedAt) : null, bad = weak[0];
  const [start, sheet] = useStart(s);
  const toMock = () => { const b = document.querySelector<HTMLElement>('.start-full .btn-go'); b?.scrollIntoView({ block: 'center' }); b?.focus({ preventScroll: true }); };
  const rows = ([
    due.length > 0 && { field: 'ink', n: due.length, pic: <Units of={due.slice(0, 60).map((c) => ({ sq: c.section === 'math', is: 'full' }))} />, name: 'Повторить ошибки', note: due.length > 20 ? 'Сначала 20 самых старых' : 'Срок подошёл', act: () => start(() => review(due, 20)) },
    (words > 0 || (w < LESSON && started(s.words) < WORDS.length)) && { field: 'pink', n: words || LESSON, pic: <Units of={Array.from({ length: Math.min(60, words || LESSON) }, () => (words ? { is: 'half' } : {}))} />, name: words ? 'Повторить слова' : 'Выучить новые слова', note: 'Минут пять', to: '#/words' },
    bad && { field: 'ink', n: pct(bad.share), pic: <Shape domain={skillById[bad.id]!.domain} fill={bad.share} />, name: skillById[bad.id]!.ru, note: 'Самая слабая тема, начни с урока', to: `#/topic/${bad.id}` },
    (ago === null || ago >= 7) && { field: 'yellow', n: 98, pic: <Units of={MOCK} />, name: 'Решить полный мок', note: ago === null ? 'Он покажет слабые темы' : `Прошлый был ${count(ago, 'день', 'дня', 'дней')} назад`, act: toMock },
  ] as (Row | false | undefined)[]).filter((x) => !!x).slice(0, 3);
  const done = [q > 0 && nQuestions(q), w > 0 && count(w, 'слово', 'слова', 'слов')].filter(Boolean).join(' и ');
  return (
    <div className="band">
      <section className="today-part col-7">
        <div className="field field-paper today-head"><h2 className="h-block">Сегодня</h2>{done && <p className="note">Уже сделано: {done}.</p>}{!rows.length && <p className="text">На сегодня хватит. Завтра появится новое.</p>}</div>
        {rows.length > 0 && (
          <ul className="today">
            {rows.map((r) => {
              const inner = <><span className="today-n">{r.n}</span>{r.pic}<span><b>{r.name}</b><small>{r.note}</small></span></>, cls = `today-row field field-${r.field}`;
              return <li key={r.name}>{r.to ? <a className={cls} href={r.to}>{inner}</a> : <button className={cls} type="button" onClick={r.act}>{inner}</button>}</li>;
            })}
          </ul>
        )}
      </section>
      <Exam s={s} />
      {sheet}
    </div>
  );
}

function Exam({ s }: { s: State }) {
  const left = s.exam ? daysTo(s.exam) : null, [edit, setEdit] = useState(false), n = streak(s.days), days = week(s.days);
  const form = edit || left === null || left < 0, map = !form && left > 0 && left <= 112;
  // Форма и дата сменяют друг друга: фокус переносим сами, но не при открытии страницы.
  const box = useRef<HTMLElement>(null), was = useRef(form);
  useEffect(() => { if (was.current !== form) { was.current = form; box.current?.querySelector<HTMLElement>(form ? '.exam-date' : '.exam-edit')?.focus(); } }, [form]);
  const line = (
    <ol className="week">
      {days.map((d) => {
        const name = <span key="n">{d.name}<span className="sr-only">{d.done ? ', занимался' : ', не занимался'}</span></span>, cell = <i key="c" aria-hidden="true" />;
        return <li key={d.d} className={d.done ? 'is-done' : ''}>{map ? [name, cell] : [cell, name]}</li>;
      })}
    </ol>
  );
  return (
    <section className="field field-plaster col-5 exam" ref={box}>
      {form ? (
        <div className="stack">
          <h2 className="h-block">Когда экзамен?</h2>
          <form className="actions" onSubmit={(e) => { e.preventDefault(); const d = String(new FormData(e.currentTarget).get('exam') ?? ''); if (d) { setData(() => ({ exam: d })); setEdit(false); } }}>
            <input className="select exam-date" type="date" name="exam" aria-label="Дата экзамена" required min={isoDay(Date.now())} defaultValue={left !== null && left >= 0 ? s.exam : ''} /><button className="btn" type="submit">Сохранить</button>
            {edit && <button className="btn btn-text" type="button" onClick={() => { setData(() => ({ exam: undefined })); setEdit(false); }}>Убрать дату</button>}
          </form>
        </div>
      ) : (
        <div className="exam-left">
          <h2 className="h-block num">{left === 0 ? 'SAT сегодня' : <><span className="exam-n">{left}</span> {count(left, 'день', 'дня', 'дней').split(' ')[1]} до SAT</>}</h2>
          <p>{left === 0 ? 'Удачи!' : dayOf(examTime(s.exam!))} <button className="btn btn-text exam-edit" type="button" onClick={() => setEdit(true)}>Изменить</button></p>
        </div>
      )}
      <div className="stack week-part">
        <p>{n ? `Занимаешься ${count(n, 'день', 'дня', 'дней')} подряд` : 'Реши хоть что-нибудь, и начнётся серия дней'}</p>
        {map ? <div className="exam-map" style={css({ '--cols': 1 + Math.ceil(left / 7) })}>{line}<div className="exam-days" aria-hidden="true">{Array.from({ length: left }, (_, i) => <i key={i} />)}</div></div> : line}
      </div>
    </section>
  );
}
