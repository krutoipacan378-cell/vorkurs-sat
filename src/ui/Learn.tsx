import { WORDS } from '../content/words.ts';
import { dayNo, dueCards, STEPS } from '../engine/deck.ts';
import { DOMAINS } from '../engine/skills.ts';
import { count, nQuestions, pct } from '../lib/format.ts';
import { skillStats } from '../lib/stats.ts';
import type { State } from '../lib/store.ts';
import { dueWords, learned, started } from '../lib/words.ts';
import { Shape, css } from './parts.tsx';
import { review } from './start.ts';
import { useStart } from './useStart.tsx';

const REVIEW = 20;
const inDays = (n: number) => (n <= 1 ? 'завтра' : `через ${count(n, 'день', 'дня', 'дней')}`);

export function Learn({ s }: { s: State }) {
  const by = Object.fromEntries(skillStats(s).map((x) => [x.id, x]));
  const due = dueCards(s.deck), next = s.deck.length ? Math.min(...s.deck.map((c) => c.due)) - dayNo(Date.now()) : 0, n = Math.min(due.length, REVIEW);
  const words = dueWords(s.words).length, ready = learned(s.words), any = started(s.words);
  const [start, sheet] = useStart(s);
  return (
    <>
      <section className="field field-paper"><h1 className="h-page">Учить</h1></section>
      <div className="band">
        <section className="field field-ink col-6 stack stack-l learn-part">
          <div className="stack">
            <h2 className="h-block">Повторение ошибок</h2>
            {!s.deck.length ? <p className="text">Здесь собираются вопросы, в которых ты ошибся. Они возвращаются через {STEPS.slice(0, -1).join(', ')} и {STEPS.at(-1)} день, пока ответ не станет верным четыре раза подряд.</p>
              : due.length ? <><p className="learn-number num">{due.length}</p><p className="text">{count(due.length, 'ошибка ждёт', 'ошибки ждут', 'ошибок ждут')} повторения, всего в списке {s.deck.length}. В Math числа будут новые, тексты R&amp;W те же самые.</p></>
              : <p className="text">На сегодня всё повторено. В списке {count(s.deck.length, 'ошибка', 'ошибки', 'ошибок')}, следующая {inDays(next)}.</p>}
          </div>
          <div className="actions">
            {n > 0 ? <button className="btn btn-go" type="button" onClick={() => start(() => review(due, REVIEW))}>Повторить {nQuestions(n)}</button>
              : s.deck.length > 0 ? <button className="btn" type="button" onClick={() => start(() => review(s.deck, REVIEW))}>Повторить заранее</button>
              : <a className="btn btn-go" href="#/">Решить мок</a>}
          </div>
        </section>
        <section className="field field-pink col-6 stack stack-l learn-part">
          <div className="stack">
            <h2 className="h-block">Слова</h2>
            {any > 0 && <div className="resume-bar" style={css({ '--done': ready / WORDS.length })} role="img" aria-label={`Выучено ${ready} из ${WORDS.length}`} />}
            <p className="text">{any ? `Выучено ${ready} из ${WORDS.length}, начато ${any}. ${words ? `Пора повторить: ${words}.` : 'Повторять пока нечего, можно взять новые.'}` : `${WORDS.length} слов из текстов уровня SAT: значение, перевод и пример. По десять за раз, повторение по расписанию.`}</p>
          </div>
          <div className="actions"><a className="btn btn-go" href="#/words">{words ? 'Повторить слова' : 'Учить слова'}</a></div>
        </section>
      </div>
      <section className="field field-plaster actions actions-split">
        <div className="stack"><h2 className="h-block">Тренировка</h2><p className="text">Свой набор тем, сложность и число вопросов. Разбор сразу после ответа или в конце.</p></div>
        <a className="btn btn-go" href="#/train">Собрать тренировку</a>
      </section>
      <section className="field field-paper stack stack-l">
        <h2 className="h-block">30 тем</h2>
        <div className="topics">
          {DOMAINS.map((d) => (
            <div key={d.id}>
              <div className="topics-head"><Shape domain={d.id} /><h3 className="h-item">{d.ru}</h3></div>
              <ul>{d.skills.map((k) => <li key={k.id}><a className="topics-link" href={`#/topic/${k.id}`}><span>{k.ru}</span><span className="num">{by[k.id]!.all.n ? pct(by[k.id]!.share) : ''}</span></a></li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      {sheet}
    </>
  );
}
