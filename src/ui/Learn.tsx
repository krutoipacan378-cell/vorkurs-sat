import { WORDS } from '../content/words.ts';
import { dayNo, dueCards, STEPS } from '../engine/deck.ts';
import { DOMAINS } from '../engine/skills.ts';
import { count, nQuestions, pct } from '../lib/format.ts';
import { skillStats } from '../lib/stats.ts';
import type { State } from '../lib/store.ts';
import { dueWords, learned, started } from '../lib/words.ts';
import { css, domainShape, Shape, Unit, Units, WordUnits, type Mark } from './parts.tsx';
import { review } from './start.ts';
import { useStart } from './useStart.tsx';

const REVIEW = 20;
const inDays = (n: number) => (n <= 1 ? 'завтра' : `через ${count(n, 'день', 'дня', 'дней')}`);

export function Learn({ s }: { s: State }) {
  const by = Object.fromEntries(skillStats(s).map((x) => [x.id, x]));
  const today = dayNo(Date.now()), due = dueCards(s.deck), all = s.deck.length, next = all ? Math.min(...s.deck.map((c) => c.due)) - today : 0, n = Math.min(due.length, REVIEW);
  const words = dueWords(s.words).length, ready = learned(s.words), any = started(s.words);
  const [start, sheet] = useStart(s);
  // Сначала то, что ждёт сегодня; внутри круги R&W, потом квадраты Math.
  const marks: Mark[] = s.deck.map((c) => ({ sq: c.section === 'math', is: c.due <= today ? 'full' as const : undefined })).sort((a, b) => Number(!!b.is) - Number(!!a.is) || Number(a.sq) - Number(b.sq));
  return (
    <>
      <div className="learn-top">
        <section className="field field-paper"><h1 className="h-page">Учить</h1></section>
        <section className="field field-ink learn-part learn-due">
          <h2 className="h-block">Повторение ошибок</h2>
          {all > 0 && <div className="learn-count"><p className="learn-number">{due.length}</p><Units of={marks} many={all > 60} /></div>}
          <div className="stack stack-l">
            {!all ? <p className="text">Здесь собираются вопросы, в которых ты ошибся. Они возвращаются через {STEPS.slice(0, -1).join(', ')} и {STEPS.at(-1)} день, пока ответ не станет верным четыре раза подряд.</p>
              : due.length ? <p className="text">{count(due.length, 'ошибка ждёт', 'ошибки ждут', 'ошибок ждут')} повторения, всего в списке {all}. В <Unit sq />Math числа будут новые, тексты <Unit />R&amp;W те же самые.</p>
              : <p className="text">На сегодня всё повторено. В списке {count(all, 'ошибка', 'ошибки', 'ошибок')}, следующая {inDays(next)}.</p>}
            <div className="actions">
              {n > 0 ? <button className="btn btn-go btn-lg" type="button" onClick={() => start(() => review(due, REVIEW))}>Повторить {nQuestions(n)}</button>
                : all > 0 ? <button className="btn" type="button" onClick={() => start(() => review(s.deck, REVIEW))}>Повторить заранее</button>
                : <a className="btn btn-go" href="#/">Решить мок</a>}
            </div>
          </div>
        </section>
        <section className="field field-pink learn-part">
          <h2 className="h-block">Слова</h2>
          <WordUnits known={ready} going={any - ready} />
          <div className="stack stack-l">
            <p className="text">{any ? <><Unit is="full" />Выучено {ready} из {WORDS.length}, <Unit is="half" />учишь {any - ready}. {words ? `Пора повторить: ${words}.` : 'Повторять пока нечего, можно взять новые.'}</> : `${count(WORDS.length, 'слово', 'слова', 'слов')} из текстов уровня SAT: значение, перевод и пример. По десять за раз, повторение по расписанию.`}</p>
            <div className="actions"><a className="btn btn-go" href="#/words">{words ? 'Повторить слова' : 'Учить слова'}</a></div>
          </div>
        </section>
      </div>
      <section className="field field-plaster actions actions-split">
        <div className="stack"><h2 className="h-block">Тренировка</h2><p className="text">Свой набор тем, сложность и число вопросов. Разбор сразу после ответа или в конце.</p></div>
        <a className="btn btn-go" href="#/train">Собрать тренировку</a>
      </section>
      <section>
        <div className="field field-paper"><h2 className="h-block">30 тем</h2></div>
        <div className="topics">
          {DOMAINS.map((d) => (
            <div key={d.id} className={`field field-${d.section === 'rw' ? 'pink' : 'sky'} topics-part`}>
              <div className="topics-head"><Shape domain={d.id} {...domainShape(by, d)} /><h3 className="h-item">{d.ru}</h3></div>
              <ul>{d.skills.map((k) => { const x = by[k.id]!; return <li key={k.id}><a className={`topics-link ${x.all.n ? '' : 'is-new'}`} style={css({ '--share': x.share.toFixed(3) })} href={`#/topic/${k.id}`}><span>{k.ru}</span><span className="num">{x.all.n ? pct(x.share) : ''}</span></a></li>; })}</ul>
            </div>
          ))}
        </div>
      </section>
      {sheet}
    </>
  );
}
