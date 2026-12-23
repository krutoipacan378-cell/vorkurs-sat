import type { Question } from '../engine/types.ts';
import raw from '../content/rw.json';

/** Банк R&W собирает scripts/bank.mjs: здесь только вопросы, которые прошли слепую проверку. */
export const bank = raw as unknown as Question[];
