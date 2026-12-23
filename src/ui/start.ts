import { NotEnough, startDrill, startTest } from '../engine/assemble.ts';
import { bank } from '../lib/bank.ts';
import { seenSet, setActive } from '../lib/store.ts';
import { go } from './App.tsx';

/** false — новых вопросов R&W не хватает. */
export function begin(kind: 'full' | 'rw' | 'math'): boolean {
  try { setActive(startTest(kind, bank, seenSet())); } catch (e) { if (e instanceof NotEnough) return false; throw e; }
  go('#/test');
  return true;
}
export function drill(skills: string[], n: number): boolean {
  try { setActive(startDrill(skills, n, bank, seenSet())); } catch (e) { if (e instanceof NotEnough) return false; throw e; }
  go('#/test');
  return true;
}
