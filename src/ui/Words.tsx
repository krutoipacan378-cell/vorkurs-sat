import { useCallback, useEffect, useRef, useState } from 'react';
import { WORDS, type Pos, type Word } from '../content/words.ts';
import { newSeed, Rng } from '../engine/rng.ts';
import { KEYS } from '../engine/types.ts';
import { count } from '../lib/format.ts';
import { answerWord, get, LEARNED, type State } from '../lib/store.ts';
import { dueWords, learned, LESSON, pickWords, started, wordCard, type WordCard } from '../lib/words.ts';
import { Icon, css } from './parts.tsx';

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
  useEffect(() => { if (ses?.at) { head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: 'nearest' }); } }, [ses?.at]);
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

  const known = learned(s.words), find = q.trim().toLowerCase(), list = find ? WORDS.filter((w) => w.id.includes(find) || w.ru.includes(find)) : WORDS;
  return (
    <>
      <div className="band">
        <section className="field field-pink col-4 stack stack-l words-side">
          <h1 className={ses ? 'h-block' : 'h-page'}>Слова</h1>
          <div className="stack">
            <div className="resume-bar" style={css({ '--done': known / WORDS.length })} role="img" aria-label={`Выучено ${known} из ${WORDS.length}`} />
            <p>Выучено {known} из {WORDS.length}{started(s.words) > known && `, учишь ${started(s.words) - known}`}.</p>
          </div>
          {!ses && <p className="text">Слово возвращается через 3, 7 и 21 день. Ошибся, вернётся завтра. Четыре верных ответа подряд, и оно выучено.</p>}
        </section>
        <section className="field field-paper col-8 stack stack-l words-main">
          {!ses ? (
            <>
              <h2 className="h-block">{due ? `Пора повторить ${nWords(due)}` : fresh ? 'Повторять нечего, возьми новые' : 'На сегодня всё'}</h2>
              <p className="text">{size ? 'Выбери значение слова или слово по значению. Клавиши A, B, C, D тоже работают.' : 'Все слова уже в работе. Загляни завтра.'}</p>
              {size > 0 && <div><button className="btn btn-go btn-lg" type="button" onClick={begin}>Начать, {nWords(size)}</button></div>}
            </>
          ) : !card ? (
            <>
              <h2 className="h-block" ref={head} tabIndex={-1}>С первого раза {ses.first - ses.wrong.length} из {ses.first}</h2>
              {ses.wrong.length > 0 && <ul className="word-list">{ses.wrong.map((id) => { const w = WORDS.find((x) => x.id === id)!; return <li key={id}><b lang="en">{w.id}</b><span>{w.ru}</span><span lang="en">{w.def}</span></li>; })}</ul>}
              <div className="actions">{size > 0 && <button className="btn btn-go" type="button" onClick={begin}>Ещё {nWords(size)}</button>}<button className="btn" type="button" onClick={() => setSes(null)}>Закончить</button></div>
            </>
          ) : (
            <>
              <p className="note num">{ses.at < ses.first ? `${ses.at + 1} из ${ses.first}` : 'Ещё раз то, где ошибся'}</p>
              <div className="stack">
                {card.ask === 'def' ? <><h2 className="word word-ask" lang="en" ref={head} tabIndex={-1}>{card.word.id}</h2><Example w={card.word} /></> : <h2 className="h-part word-ask" lang="en" ref={head} tabIndex={-1}>{card.word.def}</h2>}
                <p className="note">{card.ask === 'def' ? 'Что значит это слово?' : `Какое слово это значит? ${POS[card.word.pos][0]!.toUpperCase()}${POS[card.word.pos].slice(1)}.`}</p>
              </div>
              <ul className="choices word-options" lang="en">
                {card.options.map((o, i) => {
                  const right = !!picked && o.id === card.word.id, bad = picked === o.id && !right;
                  return <li key={o.id}><button className={`choice-pick ${right ? 'is-right' : bad ? 'is-wrong' : ''}`} type="button" aria-disabled={!!picked} onClick={() => pick(o.id)}><span className="choice-letter">{right ? <Icon name="check" /> : bad ? <Icon name="close" /> : KEYS[i]}</span><span>{card.ask === 'def' ? o.def : o.id}</span></button></li>;
                })}
              </ul>
              {picked && (
                <div className="stack word-answer" role="status">
                  <p className="h-item">{picked === card.word.id ? 'Верно. ' : 'Нет. '}<span lang="en">{card.word.id}</span>: {card.word.ru}</p>
                  {card.ask === 'word' && <Example w={card.word} />}
                  <div><button className="btn btn-go" type="button" ref={next} onClick={go}>Дальше</button></div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
      {!ses && (
        <section className="field field-plaster stack stack-l">
          <div className="actions actions-split"><h2 className="h-block">Все слова</h2><label className="word-find"><span className="note">Найти</span><input className="select" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
          {list.length ? <ul className="word-list">{list.map((w) => <li key={w.id}><b lang="en">{w.id}{s.words[w.id]?.[0] === LEARNED && <Icon name="check" />}</b><span>{w.ru}</span><span lang="en">{w.def}</span></li>)}</ul> : <p>Такого слова здесь нет.</p>}
        </section>
      )}
    </>
  );
}
