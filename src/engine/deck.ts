import { hasSpr, newModule, NotEnough, tplOf } from './assemble.ts';
import { isCorrect } from './grade.ts';
import { newSeed, Rng } from './rng.ts';
import type { Question, Section, TestRun } from './types.ts';
import { makeMath, TEMPLATES } from '../math/index.ts';

/* Работа над ошибками. Ошибка попадает в колоду и возвращается через 1, 3, 7 и 21 день.
   Верный ответ двигает её дальше, новая ошибка возвращает в начало. Вопрос R&W приходит тот же самый,
   в Math возвращается тот же тип задачи с другими числами. */

export interface Card {
  /** Для R&W номер вопроса, для Math шаблон. */
  id: string;
  section: Section;
  skill: string;
  box: number;
  /** День, начиная с которого пора повторить. */
  due: number;
}
export const STEPS = [1, 3, 7, 21] as const;

/** Номер дня по местному времени. */
export const dayNo = (t: number) => Math.floor((t - new Date(t).getTimezoneOffset() * 60_000) / 86_400_000);

export const cardId = (q: Pick<Question, 'id' | 'section'>) => (q.section === 'math' ? tplOf(q.id) : q.id);

/** Двигает карточку после ответа. Не вовремя повторённая верно остаётся на месте. */
export function step(box: number, due: number, ok: boolean, today: number): { box: number; due: number } | null {
  if (!ok) return { box: 0, due: today + STEPS[0] };
  if (due > today) return { box, due };
  const next = box + 1;
  return next >= STEPS.length ? null : { box: next, due: today + STEPS[next]! };
}

export function updateDeck(deck: Card[], run: TestRun, now = run.finishedAt ?? Date.now()): Card[] {
  const today = dayNo(now), map = new Map(deck.map((c) => [c.id, c]));
  // Одна задача в тесте могла встретиться дважды: ошибка важнее.
  const res = new Map<string, { q: Question; ok: boolean }>();
  for (const m of run.modules)
    m.questions.forEach((q, i) => {
      const a = m.answers[i];
      if (!a?.seen && !a?.value) return;
      const id = cardId(q), ok = isCorrect(q, a.value), was = res.get(id);
      res.set(id, { q, ok: ok && (was?.ok ?? true) });
    });
  for (const [id, { q, ok }] of res) {
    const c = map.get(id);
    if (!c && ok) continue;
    const s = step(c?.box ?? 0, c?.due ?? today, ok, today);
    if (s) map.set(id, { id, section: q.section, skill: q.skill, ...s });
    else map.delete(id);
  }
  return [...map.values()];
}

export const dueCards = (deck: Card[], now = Date.now()) => { const d = dayNo(now); return deck.filter((c) => c.due <= d); };

const TPL = new Set(TEMPLATES.map((t) => t.id));
/** Повторение: сначала то, что ждёт дольше всего. */
export function startReview(cards: Card[], n: number, bank: Question[], now = Date.now(), seed = newSeed()): TestRun {
  const r = new Rng(seed), byId = new Map(bank.map((q) => [q.id, q])), qs: Question[] = [];
  for (const c of [...cards].sort((a, b) => a.due - b.due || a.box - b.box)) {
    if (qs.length >= n) break;
    if (c.section === 'rw') { const q = byId.get(c.id); if (q) qs.push(q); }
    else if (TPL.has(c.id)) qs.push(makeMath(c.id, r.int(0, 4294967295), hasSpr(c.id) && r.next() < 0.25));
  }
  if (!qs.length) throw new NotEnough();
  qs.sort((a, b) => (a.section === b.section ? 0 : a.section === 'rw' ? -1 : 1));
  const sec = qs.reduce((s, q) => s + (q.section === 'rw' ? 71 : 95), 0);
  return {
    id: `r${now.toString(36)}`, kind: 'drill', startedAt: now, current: 0, stage: 'module', skills: [...new Set(qs.map((q) => q.skill))],
    review: true, instant: true, modules: [newModule(qs[0]!.section, 1, 'mixed', qs, sec)],
  };
}
