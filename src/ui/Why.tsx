import { isCorrect } from '../engine/grade.ts';
import { KEYS, type Question } from '../engine/types.ts';
import { Inline, Tex } from './Text.tsx';

export const neg = (s: string) => s.replace('-', '−');

/** Бесконечная дробь в виде обыкновенной: 2,3333 → 7/3. */
export function answerText(x: number): string {
  if (Number.isInteger(x) || String(Math.abs(x)).length <= 5) return String(x);
  for (let d = 2; d < 1000; d++) { const n = x * d; if (Math.abs(n - Math.round(n)) < 1e-7) return `${Math.round(n)}/${d}`; }
  return x.toFixed(3);
}

/** Разбор: каждый вариант с объяснением или верное число. */
export function Why({ q, value }: { q: Question; value?: string }) {
  const math = q.section === 'math';
  if (!q.choices)
    return (
      <div className="stack">
        <p className="h-part">Верный ответ: <Tex>{answerText(q.answer as number).replace(/^(-?)(\d+)\/(\d+)$/, '$1\\tfrac{$2}{$3}')}</Tex></p>
        {value && <p>{isCorrect(q, value) ? 'Ты ввёл то же число.' : `Ты ввёл ${neg(value)}.`}</p>}
        <div className="why-note"><Inline math>{q.explain}</Inline></div>
      </div>
    );
  return (
    <ul className="why">
      {q.choices.map((c, i) => {
        const k = KEYS[i]!, right = q.answer === k, mine = value === k;
        return (
          <li key={k} className={`why-item ${right ? 'is-right' : mine ? 'is-yours' : ''}`}>
            <span className="choice-letter">{k}</span>
            <div className="why-text" lang="en"><Inline math={math}>{c.text}</Inline></div>
            <div className="why-note">{(right || mine) && <span className="why-tag">{right ? (mine ? 'Верно, это твой ответ. ' : 'Верный ответ. ') : 'Твой ответ. '}</span>}<Inline math={math}>{(right ? q.explain : c.why) ?? ''}</Inline></div>
          </li>
        );
      })}
    </ul>
  );
}
