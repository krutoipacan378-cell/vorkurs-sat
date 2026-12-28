import { useState } from 'react';
import { WORDS } from '../content/words.ts';
import { dayNo, dueCards } from '../engine/deck.ts';
import { skillById } from '../engine/skills.ts';
import { count, dayOf, nQuestions, pct } from '../lib/format.ts';
import type { SkillStat } from '../lib/stats.ts';
import { setData, type State } from '../lib/store.ts';
import { daysTo, examTime, isoDay, streak, week } from '../lib/today.ts';
import { dueWords, LESSON, started } from '../lib/words.ts';

/** Что сделать сегодня и сколько осталось до экзамена. */
export function Today({ s, weak }: { s: State; weak: SkillStat[] }) {
  const today = dayNo(Date.now()), due = dueCards(s.deck).length, words = dueWords(s.words).length, [, wordsDone] = s.days[today] ?? [0, 0];
  const mock = s.runs.findLast((r) => r.kind === 'full'), ago = mock ? today - dayNo(mock.finishedAt ?? mock.startedAt) : null;
  const rows = [
    due > 0 && { n: due, name: 'Повторить ошибки', note: 'Срок подошёл', to: '#/learn' },
    (words > 0 || (wordsDone < LESSON && started(s.words) < WORDS.length)) && { n: words || LESSON, name: words ? 'Повторить слова' : 'Выучить новые слова', note: 'Минут пять', to: '#/words' },
    weak[0] && { n: pct(weak[0].share), name: skillById[weak[0].id]!.ru, note: 'Самая слабая тема, начни с урока', to: `#/topic/${weak[0].id}` },
    (ago === null || ago >= 7) && { n: 98, name: 'Решить полный мок', note: ago === null ? 'Он покажет слабые темы' : `Прошлый был ${count(ago, 'день', 'дня', 'дней')} назад`, to: '#/' },
  ].filter((x) => !!x).slice(0, 3);
  const [q = 0, w = 0] = s.days[today] ?? [];
  const done = [q > 0 && nQuestions(q), w > 0 && count(w, 'слово', 'слова', 'слов')].filter(Boolean).join(' и ');
  return (
    <div className="band">
      <section className="field field-paper col-7 stack">
        <h2 className="h-block">Сегодня</h2>
        {rows.length ? <ul className="today">{rows.map((r) => <li key={r.name}><a className="today-row" href={r.to} onClick={r.to === '#/' ? (e) => { e.preventDefault(); const b = document.querySelector<HTMLElement>('.start-full .btn-go'); b?.scrollIntoView({ block: 'center' }); b?.focus(); } : undefined}><span className="today-n num">{r.n}</span><span><b>{r.name}</b><small>{r.note}</small></span></a></li>)}</ul> : <p className="text">На сегодня всё сделано.</p>}
        {done && <p className="note">Уже сделано: {done}.</p>}
      </section>
      <Exam s={s} />
    </div>
  );
}

function Exam({ s }: { s: State }) {
  const left = s.exam ? daysTo(s.exam) : null, [edit, setEdit] = useState(false), n = streak(s.days), days = week(s.days);
  const form = edit || left === null || left < 0;
  return (
    <section className="field field-plaster col-5 stack exam">
      {form ? (
        <>
          <h2 className="h-block">Когда экзамен?</h2>
          <form className="actions" onSubmit={(e) => { e.preventDefault(); const d = String(new FormData(e.currentTarget).get('exam') ?? ''); if (d) { setData(() => ({ exam: d })); setEdit(false); } }}>
            <input className="select exam-date" type="date" name="exam" aria-label="Дата экзамена" required min={isoDay(Date.now())} defaultValue={left !== null && left >= 0 ? s.exam : ''} /><button className="btn" type="submit">Сохранить</button>
            {edit && <button className="btn btn-text" type="button" onClick={() => { setData(() => ({ exam: undefined })); setEdit(false); }}>Убрать дату</button>}
          </form>
        </>
      ) : (
        <div className="exam-left">
          <h2 className="h-block num">{left === 0 ? 'SAT сегодня' : `${count(left!, 'день', 'дня', 'дней')} до SAT`}</h2>
          <p>{left === 0 ? 'Удачи!' : dayOf(examTime(s.exam!))} <button className="btn btn-text" type="button" onClick={() => setEdit(true)}>Изменить</button></p>
        </div>
      )}
      <div className="stack week-part">
        <p>{n ? `Занимаешься ${count(n, 'день', 'дня', 'дней')} подряд` : 'Реши хоть что-нибудь, и начнётся серия дней'}</p>
        <ol className="week">{days.map((d) => <li key={d.d} className={d.done ? 'is-done' : ''}><i aria-hidden="true" /><span>{d.name}<span className="sr-only">{d.done ? ', занимался' : ', не занимался'}</span></span></li>)}</ol>
      </div>
    </section>
  );
}
