import { useMemo, useState } from 'react';
import { LESSONS, type Lesson } from '../content/lessons.ts';
import { newSeed } from '../engine/rng.ts';
import { SKILLS, skillById } from '../engine/skills.ts';
import { KEYS, type Key, type Question } from '../engine/types.ts';
import { nQuestions, pct } from '../lib/format.ts';
import { skillStats } from '../lib/stats.ts';
import type { State } from '../lib/store.ts';
import { makeMath } from '../math/index.ts';
import { Figure } from './Figure.tsx';
import { Shape, domainOfSkill } from './parts.tsx';
import { drill } from './start.ts';
import { Source } from './Test.tsx';
import { Inline } from './Text.tsx';
import { useStart } from './useStart.tsx';
import { Why } from './Why.tsx';

const fromExample = (skill: string, x: NonNullable<Lesson['ex']>): Question => ({
  id: `ex-${skill}`, section: 'rw', skill, level: 1, passage: x.text, stem: x.ask, choices: x.options.map((text) => ({ text })) as Question['choices'], answer: KEYS[x.right]!, explain: x.why,
  ...(skill === 'ctc' && { passage: x.text.split('\n\n')[0]!.replace(/^Text 1: /, ''), passage2: x.text.split('\n\n')[1]!.replace(/^Text 2: /, '') }),
});

/** Пример, который можно решить прямо в уроке. */
function Try({ q }: { q: Question }) {
  const [value, setValue] = useState<Key | 'show' | null>(null), math = q.section === 'math';
  return (
    <div className="lesson-try">
      <div lang="en">{math ? q.figure && <Figure fig={q.figure} math /> : <Source q={q} />}<div className="stem"><Inline math={math}>{q.stem}</Inline></div></div>
      {value ? <Why q={q} value={value === 'show' ? undefined : value} /> : q.choices ? (
        <ul className="choices" lang="en">{q.choices.map((c, i) => <li key={i}><button className="choice-pick" type="button" onClick={() => setValue(KEYS[i]!)}><span className="choice-letter">{KEYS[i]}</span><span><Inline math={math}>{c.text}</Inline></span></button></li>)}</ul>
      ) : <div className="actions"><button className="btn" type="button" onClick={() => setValue('show')}>Показать ответ</button></div>}
    </div>
  );
}

export function Topic({ s, id }: { s: State; id: string }) {
  const k = skillById[id], lesson = LESSONS[id], [seed, setSeed] = useState(newSeed), [start, sheet] = useStart(s);
  const q = useMemo(() => (lesson?.tpl ? makeMath(lesson.tpl, seed) : lesson?.ex ? fromExample(id, lesson.ex) : null), [id, lesson, seed]);
  if (!k || !lesson) return <section className="field field-paper"><div className="empty"><h1 className="h-page">Такой темы нет</h1><a className="btn btn-go" href="#/learn">Все темы</a></div></section>;
  const st = skillStats(s).find((x) => x.id === id)!, math = k.section === 'math', i = SKILLS.findIndex((x) => x.id === id), next = SKILLS[(i + 1) % SKILLS.length]!;
  return (
    <>
      <section className={`field field-${math ? 'sky' : 'pink'} topic-top`}>
        <Shape domain={k.domain} fill={st.share} className={st.all.n ? '' : 'shape-empty'} />
        <div className="stack">
          <div><h1 className="h-page">{k.ru}</h1><p className="note" lang="en">{domainOfSkill(id).en}, {k.en}</p></div>
          <p className="text"><Inline math>{lesson.about}</Inline></p>
          <p className="num"><b>{st.all.n ? `Верно ${pct(st.share)}, ${nQuestions(st.all.n)}` : 'Ещё не решал'}</b></p>
          <div className="actions"><button className="btn btn-go" type="button" onClick={() => start(() => drill([id], 10, { instant: true }))}>Тренировать тему</button><a className="btn" href={`#/train/${id}`}>Настроить</a></div>
        </div>
      </section>
      <div className="band">
        <section className="field field-paper col-7 stack stack-l">
          <h2 className="h-block">Как решать</h2>
          <ol className="steps">{lesson.steps.map((x) => <li key={x} className="step"><p><Inline math>{x}</Inline></p></li>)}</ol>
        </section>
        <section className="field field-plaster col-5 stack stack-l">
          <h2 className="h-block">Где ошибаются</h2>
          <ul className="traps">{lesson.traps.map((x) => <li key={x}><Inline math>{x}</Inline></li>)}</ul>
        </section>
      </div>
      {q && (
        <section className="field field-paper stack stack-l">
          <div className="actions actions-split"><h2 className="h-block">Попробуй</h2>{math && <button className="btn" type="button" onClick={() => setSeed(newSeed())}>Другие числа</button>}</div>
          <Try key={q.id} q={q} />
        </section>
      )}
      <nav className="field field-plaster actions actions-split" aria-label="Другие темы"><a className="btn btn-back" href="#/learn">Все темы</a><a className="btn btn-go" href={`#/topic/${next.id}`}>{next.ru}</a></nav>
      {sheet}
    </>
  );
}
