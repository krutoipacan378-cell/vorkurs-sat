import { useEffect, useMemo, useRef, useState } from 'react';
import { LESSONS, type Lesson } from '../content/lessons.ts';
import { newSeed } from '../engine/rng.ts';
import { SKILLS, skillById } from '../engine/skills.ts';
import { KEYS, type Key, type Question } from '../engine/types.ts';
import { nQuestions, pct } from '../lib/format.ts';
import { skillStats } from '../lib/stats.ts';
import type { State } from '../lib/store.ts';
import { makeMath } from '../math/index.ts';
import { Figure } from './Figure.tsx';
import { domainOfSkill, Icon, Shape } from './parts.tsx';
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
function Try({ q, onMore }: { q: Question; onMore?: () => void }) {
  const [st, setSt] = useState<{ id: string; v: Key | 'show' } | null>(null), value = st?.id === q.id ? st.v : null, setValue = (v: Key | 'show') => setSt({ id: q.id, v }), math = q.section === 'math', why = useRef<HTMLDivElement>(null);
  // Кнопка, на которой стоял фокус, исчезает вместе с вариантами.
  useEffect(() => { if (value) why.current?.focus({ preventScroll: true }); }, [value]);
  // Клавиши A, B, C, D, как в тесте и в словах.
  useEffect(() => {
    if (value || !q.choices) return;
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest?.('input, select, textarea, dialog')) return;
      const i = ['KeyA', 'KeyB', 'KeyC', 'KeyD'].indexOf(e.code);
      if (i >= 0) setSt({ id: q.id, v: KEYS[i]! });
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [q, value]);
  return (
    <section className="lesson-try" aria-label="Попробуй">
      <div className="field field-plaster lesson-ask">
        <div className="stack stack-l">
          <h2 className="h-block">Попробуй</h2>
          <div lang="en">{math ? q.figure && <Figure fig={q.figure} math /> : <Source q={q} />}<div className="stem"><Inline math={math}>{q.stem}</Inline></div></div>
        </div>
        {onMore && <div><button className="btn" type="button" onClick={onMore}>Другие числа</button></div>}
      </div>
      <div className="field field-paper lesson-answer">
        {value ? <div ref={why} tabIndex={-1} role="group" aria-label="Разбор"><Why q={q} value={value === 'show' ? undefined : value} /></div> : q.choices ? (
          <ul className="choices" lang="en">{q.choices.map((c, i) => <li key={i}><button className="choice-pick" type="button" onClick={() => setValue(KEYS[i]!)}><span className="choice-letter">{KEYS[i]}</span><span><Inline math={math}>{c.text}</Inline></span></button></li>)}</ul>
        ) : <div className="actions"><button className="btn" type="button" onClick={() => setValue('show')}>Показать ответ</button></div>}
      </div>
    </section>
  );
}

export function Topic({ s, id }: { s: State; id: string }) {
  const k = skillById[id], lesson = LESSONS[id], [seed, setSeed] = useState(newSeed), [start, sheet] = useStart(s);
  const q = useMemo(() => (lesson?.tpl ? makeMath(lesson.tpl, seed) : lesson?.ex ? fromExample(id, lesson.ex) : null), [id, lesson, seed]);
  if (!k || !lesson) return <section className="field field-paper"><div className="empty"><h1 className="h-page">Такой темы нет</h1><a className="btn btn-go" href="#/learn">Все темы</a></div></section>;
  const by = Object.fromEntries(skillStats(s).map((x) => [x.id, x])), st = by[id]!, math = k.section === 'math', i = SKILLS.findIndex((x) => x.id === id), next = SKILLS[(i + 1) % SKILLS.length]!, nx = by[next.id]!;
  return (
    <>
      <section className={`field field-${math ? 'sky' : 'pink'} topic-top`}>
        <Shape domain={k.domain} fill={st.share} className={st.all.n ? '' : 'shape-empty'} />
        <p className="topic-share num">{st.all.n ? <><b>{pct(st.share)}</b> <span>верно, {nQuestions(st.all.n)}</span></> : <span>Ещё не решал. Фигура заполнится цветом, когда пойдут верные ответы.</span>}</p>
        <div className="stack stack-l topic-about">
          <div><h1 className="h-page">{k.ru}</h1><p className="note" lang="en">{domainOfSkill(id).en}, {k.en}</p></div>
          <p className="text"><Inline math>{lesson.about}</Inline></p>
          <div className="actions"><button className="btn btn-go" type="button" onClick={() => start(() => drill([id], 10, { instant: true }))}>Тренировать тему</button><a className="btn" href={`#/train/${id}`}>Настроить</a></div>
        </div>
      </section>
      <div className="band">
        <section className="field field-paper col-7 stack stack-l">
          <h2 className="h-block">Как решать</h2>
          <ol className="steps steps-big">{lesson.steps.map((x) => <li key={x} className="step"><p><Inline math>{x}</Inline></p></li>)}</ol>
        </section>
        <section className="field field-ink col-5 stack stack-l">
          <h2 className="h-block">Где ошибаются</h2>
          <ul className="traps">{lesson.traps.map((x) => <li key={x}><Icon name="close" /><span><Inline math>{x}</Inline></span></li>)}</ul>
        </section>
      </div>
      {q && <Try q={q} onMore={math ? () => setSeed(newSeed()) : undefined} />}
      <nav className="band" aria-label="Другие темы">
        <div className="field field-paper col-5 topic-back"><a className="btn btn-back" href="#/learn">Все темы</a></div>
        <div className={`field field-${next.section === 'math' ? 'sky' : 'pink'} col-7 topic-next`}><a className="btn btn-go" href={`#/topic/${next.id}`}>{next.ru}</a><Shape domain={next.domain} fill={nx.share} className={nx.all.n ? '' : 'shape-empty'} /></div>
      </nav>
      {sheet}
    </>
  );
}
