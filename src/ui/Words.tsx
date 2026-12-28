import { useCallback, useEffect, useRef, useState } from 'react';
import { WORDS, wordById, type Pos, type Word } from '../content/words.ts';
import { newSeed, Rng } from '../engine/rng.ts';
import { KEYS } from '../engine/types.ts';
import { count } from '../lib/format.ts';
import { answerWord, get, LEARNED, type State } from '../lib/store.ts';
import { dueWords, learned, LESSON, pickWords, started, wordCard, type WordCard } from '../lib/words.ts';
import { css, Icon, Unit, Units, WordUnits } from './parts.tsx';

const POS: Record<Pos, string> = { v: 'глагол', adj: 'прилагательное', n: 'существительное', adv: 'наречие' };
const nWords = (n: number) => count(n, 'слово', 'слова', 'слов');
const Example = ({ w }: { w: Word }) => { const [a, b, c] = w.ex.split('*'); return <p className="word-example" lang="en">{a}<b>{b}</b>{c}</p>; };

interface Session { cards: WordCard[]; at: number; picked: string | null; /** Слова, в которых ошибся с первого раза. */ wrong: string[]; first: number }

export function Words({ s }: { s: State }) {
  const [ses, setSes] = useState<Session | null>(null), [q, setQ] = useState('');
  const next = useRef<HTMLButtonElement>(null), head = useRef<HTMLHeadingElement>(null);
  const due = dueWords(s.words).length, fresh = WORDS.length - started(s.words), size = Math.min(due, LESSON * 2) + Math.max(0, Math.min(fresh, LESSON - due));

  const begin = () => { const r = new Rng(newSeed()), cards = pickWords(get().words, r).map((w) => wordCard(w, r)); setSes({ cards, at: 0, picked: null, wrong: [], first: cards.length }); };
  const card = ses?.cards[ses.at], picked = ses?.picked ?? null;
  const pick = useCallback((id: string) => {
    if (!ses || !card || ses.picked) return;
    const ok = id === card.word.id;
    if (ses.at < ses.first) answerWord(card.word.id, ok);
    // Ошибка вернётся в конце занятия, пока не получится.
    setSes({ ...ses, picked: id, wrong: ok || ses.wrong.includes(card.word.id) ? ses.wrong : [...ses.wrong, card.word.id], cards: ok ? ses.cards : [...ses.cards, wordCard(card.word, new Rng(newSeed()))] });
  }, [ses, card]);
  const go = useCallback(() => setSes((x) => x && { ...x, at: x.at + 1, picked: null }), []);

  useEffect(() => { if (picked) { next.current?.focus({ preventScroll: true }); next.current?.scrollIntoView({ block: 'nearest' }); } }, [picked]);
  useEffect(() => { if (ses) { head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: 'nearest' }); } }, [ses?.at]);
  useEffect(() => {
    if (!card) return;
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = ['KeyA', 'KeyB', 'KeyC', 'KeyD'].indexOf(e.code);
      if (i >= 0 && !picked) { e.preventDefault(); pick(card.options[i]!.id); }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [card, picked, pick]);

  const known = learned(s.words), going = started(s.words) - known, find = q.trim().toLowerCase(), list = find ? WORDS.filter((w) => w.id.includes(find) || w.ru.includes(find)) : WORDS;
  if (ses && card) {
    const done = ses.at + (picked ? 1 : 0), ok = picked === card.word.id;
    return (
      <section className="word-card" aria-label="Занятие">
        <div className="field field-pink word-face">
          <div className="word-track">
            <h1 className="h-item">Слова</h1>
            <p className="note num">{ses.at < ses.first ? `${ses.at + 1} из ${ses.first}` : `Повтор ошибок, осталось ${ses.cards.length - ses.at}`}</p>
            <Units of={ses.cards.slice(0, ses.first).map((c, i) => ({ is: i === ses.at && !picked ? 'now' : i >= done ? undefined : ses.wrong.includes(c.word.id) ? 'miss' : 'full' }))} />
            <button className="btn btn-text" type="button" onClick={() => setSes(null)}>Закончить</button>
          </div>
          {card.ask === 'def' ? <><h2 className="word word-ask" lang="en" ref={head} tabIndex={-1} style={css({ '--len': card.word.id.length })}>{card.word.id}</h2><Example w={card.word} /></> : <h2 className="word-def word-ask" lang="en" ref={head} tabIndex={-1}>{card.word.def}</h2>}
        </div>
        <div className="field field-paper word-side">
          <p className="h-item">{card.ask === 'def' ? 'Что значит это слово?' : `Какое слово это значит? ${POS[card.word.pos][0]!.toUpperCase()}${POS[card.word.pos].slice(1)}.`}</p>
          <ul className="choices word-options" lang="en">
            {card.options.map((o, i) => {
              const right = !!picked && o.id === card.word.id, bad = picked === o.id && !right;
              return <li key={o.id}><button className={`choice-pick ${right ? 'is-right' : bad ? 'is-wrong' : ''}`} type="button" aria-disabled={!!picked} onClick={() => pick(o.id)}><span className="choice-letter">{right ? <Icon name="check" /> : bad ? <Icon name="close" /> : KEYS[i]}</span><span>{card.ask === 'def' ? o.def : o.id}</span></button></li>;
            })}
          </ul>
        </div>
        {picked && (
          <div className="field field-yellow word-answer" role="status">
            <p className="word-verdict"><span className="word-sign"><Icon name={ok ? 'check' : 'close'} /></span><span>{ok ? 'Верно. ' : 'Нет. '}<span lang="en">{card.word.id}</span></span></p>
            <p className="word-ru">{card.word.ru}</p>
            <button className="btn btn-go" type="button" ref={next} onClick={go}>Дальше</button>
            {card.ask === 'word' && <Example w={card.word} />}
          </div>
        )}
      </section>
    );
  }
  return (
    <>
      <div className="band">
        <section className="field field-pink col-7 stack stack-l words-side">
          <h1 className="h-page">Слова</h1>
          <WordUnits known={known} going={going} />
          <div className="stack">
            <p className="words-count"><Unit is="full" />Выучено {known} из {WORDS.length}{going > 0 && <>, <Unit is="half" />учишь {going}</>}.</p>
            <p className="text">Слово возвращается через 3, 7 и 21 день. Ошибся, вернётся завтра. Четыре верных ответа подряд, и оно выучено.</p>
          </div>
        </section>
        <section className="field field-paper col-5 stack stack-l words-main">
          {ses ? (
            <>
              <div className="stack">
                <h2 className="h-block" ref={head} tabIndex={-1}>С первого раза {ses.first - ses.wrong.length} из {ses.first}</h2>
                <Units of={ses.cards.slice(0, ses.first).map((c) => ({ is: ses.wrong.includes(c.word.id) ? 'miss' : 'full' }))} />
              </div>
              {ses.wrong.length > 0 && <List of={ses.wrong.map((id) => wordById.get(id)!)} words={s.words} />}
              <div className="actions">{size > 0 && <button className="btn btn-go" type="button" onClick={begin}>Ещё {nWords(size)}</button>}<button className="btn" type="button" onClick={() => setSes(null)}>Закончить</button></div>
            </>
          ) : (
            <>
              <div className="stack">
                <h2 className="h-block">{due ? `Пора повторить ${nWords(due)}` : fresh ? 'Повторять нечего, возьми новые' : 'На сегодня всё'}</h2>
                <p className="text">{size ? 'Выбери значение слова или слово по значению. Клавиши A, B, C, D тоже работают.' : 'Все слова уже в работе. Загляни завтра.'}</p>
              </div>
              {size > 0 && <div><button className="btn btn-go btn-lg" type="button" onClick={begin}>Начать, {nWords(size)}</button></div>}
            </>
          )}
        </section>
      </div>
      {!ses && (
        <section className="field field-plaster stack stack-l">
          <div className="actions actions-split"><h2 className="h-block">Все слова</h2><label className="word-find"><span className="note">Найти</span><input className="select" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
          {list.length ? <List of={list} words={s.words} /> : <p>Такого слова здесь нет.</p>}
        </section>
      )}
    </>
  );
}

const List = ({ of, words }: { of: Word[]; words: State['words'] }) => (
  <ul className="word-list">
    {of.map((w) => {
      const box = words[w.id]?.[0], is = box === undefined ? undefined : box === LEARNED ? 'full' : 'half';
      return <li key={w.id}><Unit is={is} /><b lang="en">{w.id}{is && <span className="sr-only" lang="ru">, {is === 'full' ? 'выучено' : 'учишь'}</span>}</b><span>{w.ru}</span><span lang="en">{w.def}</span></li>;
    })}
  </ul>
);
