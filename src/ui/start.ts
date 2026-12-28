import { NotEnough, startDrill, startTest, tplOf, type DrillOptions } from '../engine/assemble.ts';
import { startReview, type Card } from '../engine/deck.ts';
import type { TestRun } from '../engine/types.ts';
import { bank } from '../lib/bank.ts';
import { get, seenSet, setActive } from '../lib/store.ts';
import { go } from './App.tsx';

/** false — новых вопросов R&W не хватает. */
function open(make: () => TestRun): boolean {
  try { setActive(make()); } catch (e) { if (e instanceof NotEnough) return false; throw e; }
  go('#/test');
  return true;
}
/** Задачи Math из двух последних моков: в новом они только на крайний случай. */
const recent = () => get().runs.filter((r) => r.kind !== 'drill').slice(-2).flatMap((r) => r.modules.flatMap((m) => (m.section === 'math' ? m.questions.map((q) => tplOf(q.id)) : [])));

export const begin = (kind: 'full' | 'rw' | 'math') => open(() => startTest(kind, bank, seenSet(), Date.now(), undefined, recent()));
export const drill = (skills: string[], n: number, o?: DrillOptions) => open(() => startDrill(skills, n, bank, seenSet(), Date.now(), undefined, o));
export const review = (cards: Card[], n: number) => open(() => startReview(cards, n, bank));
