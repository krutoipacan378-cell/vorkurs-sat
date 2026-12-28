import { dayNo } from '../engine/deck.ts';
import type { Data } from './store.ts';

const did = (days: Data['days'], d: number) => (days[d]?.[0] ?? 0) + (days[d]?.[1] ?? 0) > 0;

/** Сколько дней подряд человек занимался. Сегодняшний день ещё не закончен и серию не рвёт. */
export function streak(days: Data['days'], now = Date.now()): number {
  let d = dayNo(now), n = 0;
  if (!did(days, d)) d--;
  while (did(days, d)) { n++; d--; }
  return n;
}
const NAMES = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
/** Последние семь дней, сегодня последний. */
export const week = (days: Data['days'], now = Date.now()) =>
  Array.from({ length: 7 }, (_, i) => { const d = dayNo(now) - 6 + i; return { d, name: NAMES[(((d + 4) % 7) + 7) % 7]!, done: did(days, d) }; });

export const examTime = (exam: string) => new Date(`${exam}T12:00`).getTime();
export const daysTo = (exam: string, now = Date.now()) => dayNo(examTime(exam)) - dayNo(now);
export const isoDay = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
