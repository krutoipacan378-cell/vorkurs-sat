import { useState } from 'react';
import { DOMAINS, skillById } from '../engine/skills.ts';
import { bank } from '../lib/bank.ts';
import { count, nQuestions, pct } from '../lib/format.ts';
import { skillStats, weakSkills } from '../lib/stats.ts';
import type { Level } from '../engine/types.ts';
import type { State } from '../lib/store.ts';
import { domainShape, Icon, Shape } from './parts.tsx';
import { drill } from './start.ts';
import { useStart } from './useStart.tsx';

const LEVELS = [[undefined, 'Любые'], [1, 'Лёгкие'], [2, 'Средние'], [3, 'Сложные']] as const;

export function Train({ s, preset }: { s: State; preset: string[] }) {
  const stats = skillStats(s), byId = Object.fromEntries(stats.map((x) => [x.id, x]));
  const [picked, setPicked] = useState(() => { const ok = preset.filter((p) => skillById[p]); return ok.length ? ok : weakSkills(stats).map((x) => x.id); });
  const [n, setN] = useState(10), [level, setLevel] = useState<Level>(), [instant, setInstant] = useState(true), [start, sheet] = useStart(s);
  const seen = new Set(s.seen), fresh = (id: string) => bank.filter((q) => q.skill === id && !seen.has(q.id)).length;
  const hasMath = picked.some((p) => skillById[p]!.section === 'math'), rwLeft = picked.filter((p) => skillById[p]!.section === 'rw').reduce((a, p) => a + fresh(p), 0);
  const real = hasMath ? n : Math.min(n, rwLeft);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <>
      <section className="field field-ink train-top">
        <div className="stack">
          <h1 className="h-page">Тренировка</h1>
          <p className="text" aria-live="polite">{picked.length ? <>{picked.length > 1 && `${count(picked.length, 'тема', 'темы', 'тем')}: `}{picked.slice(0, 4).map((p, i) => `${i ? ', ' : ''}${skillById[p]!.ru}`)}{picked.length > 4 && ` и ещё ${picked.length - 4}`}.</> : 'Отметь темы ниже. Можно сразу несколько.'}</p>
          {picked.length > 0 && <div><button className="btn btn-text train-clear" type="button" onClick={() => setPicked([])}>Снять выбор</button></div>}
        </div>
        <div className="stack">
          <div className="filter" role="group" aria-label="Сложность">{LEVELS.map(([l, name]) => <button key={name} type="button" className="filter-btn" aria-pressed={level === l} onClick={() => setLevel(l)}>{name}</button>)}</div>
          <div className="filter" role="group" aria-label="Когда показать разбор">{([[true, 'Разбор сразу'], [false, 'Разбор в конце']] as const).map(([v, name]) => <button key={name} type="button" className="filter-btn" aria-pressed={instant === v} onClick={() => setInstant(v)}>{name}</button>)}</div>
          <div className="filter" role="group" aria-label="Сколько вопросов">{[5, 10, 20, 30].map((k) => <button key={k} type="button" className="filter-btn num" aria-pressed={n === k} onClick={() => setN(k)}>{k}</button>)}</div>
          <div className="actions"><button className="btn btn-go btn-lg" type="button" disabled={!real} onClick={() => start(() => drill(picked, n, { level, instant }))}>{real ? `Начать, ${nQuestions(real)}` : picked.length ? 'Новых вопросов нет' : 'Выбери тему'}</button></div>
          {real > 0 && real < n && <p className="note">По этим темам осталось только {nQuestions(real)}, которых ты ещё не видел.</p>}
        </div>
      </section>
      <div className="skills">
        {(['rw', 'math'] as const).map((sec) => (
          <div key={sec} className={`field field-${sec === 'rw' ? 'pink' : 'sky'}`}>
            <h2 className="h-block skills-name">{sec === 'rw' ? 'Reading and Writing' : 'Math'}</h2>
            {DOMAINS.filter((d) => d.section === sec).map((d) => (
              <section key={d.id} className="skill-group">
                <div className="skill-group-head"><Shape domain={d.id} {...domainShape(byId, d)} /><h3 className="h-item">{d.ru}</h3></div>
                <div className="picks">
                  {d.skills.map((k) => {
                    const st = byId[k.id]!, left = sec === 'rw' ? fresh(k.id) : null;
                    return (
                      <button key={k.id} type="button" className="pick" aria-pressed={picked.includes(k.id)} disabled={left === 0} onClick={() => toggle(k.id)}>
                        <span>{k.ru}<small lang="en">{k.en}</small></span>
                        <span className="pick-side num">{st.all.n > 0 && <span>{pct(st.share)}</span>}{left !== null && <small>{left ? `новых ${left}` : 'всё решено'}</small>}{picked.includes(k.id) && <Icon name="check" />}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ))}
      </div>
      {sheet}
    </>
  );
}
