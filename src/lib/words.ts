import { WORDS, type Word } from '../content/words.ts';
import { dayNo } from '../engine/deck.ts';
import type { Rng } from '../engine/rng.ts';
import { LEARNED, type Data } from './store.ts';

export const LESSON = 10;
export const learned = (words: Data['words']) => WORDS.filter((w) => words[w.id]?.[0] === LEARNED).length;
export const started = (words: Data['words']) => WORDS.filter((w) => words[w.id]).length;
export const dueWords = (words: Data['words'], now = Date.now()) => { const d = dayNo(now); return WORDS.filter((w) => words[w.id] && words[w.id]![1] <= d); };

/** Занятие: сначала то, что пора повторить, потом новые. */
export function pickWords(words: Data['words'], r: Rng, n = LESSON, now = Date.now()): Word[] {
  const due = dueWords(words, now).sort((a, b) => words[a.id]![1] - words[b.id]![1]).slice(0, n * 2);
  const fresh = r.shuffle(WORDS.filter((w) => !words[w.id])).slice(0, Math.max(0, n - due.length));
  return r.shuffle([...due, ...fresh]);
}

export interface WordCard { word: Word; /** Спрашиваем значение слова или слово по значению. */ ask: 'def' | 'word'; options: Word[] }
/** Четыре варианта той же части речи, без близких по смыслу. */
export function wordCard(word: Word, r: Rng): WordCard {
  const pool = WORDS.filter((w) => w.id !== word.id && (word.pos === 'n' || w.pos === word.pos) && !(word.near && w.near === word.near));
  const wrong: Word[] = [];
  // Два варианта из одной группы близких слов выдают друг друга.
  for (const w of r.shuffle(pool)) { if (wrong.length === 3) break; if (!w.near || !wrong.some((x) => x.near === w.near)) wrong.push(w); }
  return { word, ask: r.next() < 0.6 ? 'def' : 'word', options: r.shuffle([word, ...wrong]) };
}
