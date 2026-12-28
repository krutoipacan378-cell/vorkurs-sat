import { useSyncExternalStore } from 'react';
import { dayNo, step, updateDeck, type Card } from '../engine/deck.ts';
import type { Question, Section, TestRun } from '../engine/types.ts';
import { bank } from './bank.ts';

export interface BbItem {
  section: Section;
  module: 1 | 2;
  n: number;
  ok: boolean;
  skill?: string;
  /** Раздел известен, а навык нет. */
  domain?: string;
  /** Навык угадан по номеру вопроса. */
  guess?: boolean;
}
export interface BbReport {
  id: string;
  name: string;
  date: number;
  items: BbItem[];
  rw?: number;
  math?: number;
  total?: number;
}
export interface Data {
  v: 1;
  theme: 'light' | 'dark';
  runs: TestRun[];
  /** Вопросы R&W, которые уже показывали. */
  seen: string[];
  bb: BbReport[];
  /** Ошибки, которые надо повторить. */
  deck: Card[];
  /** Слова: ступень и день повторения. */
  words: Record<string, [box: number, due: number]>;
  /** Сколько сделано по дням: вопросы и слова. */
  days: Record<number, [questions: number, words: number]>;
  /** Дата экзамена, 2027-03-06. */
  exam?: string;
}
export interface State extends Data {
  active: TestRun | null;
  /** Браузер не дал сохранить. */
  full: boolean;
}

const KEY = 'vorkurs', ACTIVE = 'vorkurs.active';
const byId = new Map(bank.map((q) => [q.id, q]));

/** Вопросы R&W храним ссылкой на банк: иначе один мок занимал бы больше 100 КБ. */
type Packed = Question | { ref: string; skill: string; level: Question['level']; answer: Question['answer'] };
const pack = (q: Question): Packed => (q.section === 'rw' ? { ref: q.id, skill: q.skill, level: q.level, answer: q.answer } : q);
const unpack = (q: Packed): Question => {
  if (!('ref' in q)) return q;
  const b = byId.get(q.ref);
  if (b && b.answer === q.answer) return b;
  return {
    id: q.ref, section: 'rw', skill: q.skill, level: q.level, answer: q.answer, explain: 'Текст вопроса с тех пор переписан, остался только результат.',
    stem: 'Этот вопрос убран из банка.', choices: [{ text: 'A' }, { text: 'B' }, { text: 'C' }, { text: 'D' }],
  };
};
const mapQs = (r: TestRun, f: (q: never) => unknown): TestRun => ({ ...r, modules: r.modules.map((m) => ({ ...m, questions: m.questions.map(f as (q: Question) => Question) })) });

export const packData = (d: Data): unknown => ({ v: 1, theme: d.theme, runs: d.runs.map((r) => mapQs(r, pack)), seen: d.seen, bb: d.bb, deck: d.deck, words: d.words, days: d.days, ...(d.exam && { exam: d.exam }) });

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const okRun = (r: unknown): r is TestRun =>
  isObj(r) && typeof r.id === 'string' && typeof r.kind === 'string' && typeof r.startedAt === 'number' && Array.isArray(r.modules) && r.modules.length > 0 &&
  r.modules.every((m: unknown) => isObj(m) && Array.isArray(m.questions) && Array.isArray(m.answers) && m.questions.length === m.answers.length && m.questions.every((q: unknown) => isObj(q) && typeof q.skill === 'string' && 'answer' in q));
const okBb = (b: unknown): b is BbReport =>
  isObj(b) && typeof b.id === 'string' && typeof b.name === 'string' && typeof b.date === 'number' && Array.isArray(b.items) &&
  b.items.every((i: unknown) => isObj(i) && (i.section === 'rw' || i.section === 'math') && typeof i.n === 'number' && typeof i.ok === 'boolean');

const isCard = (c: unknown): c is Card => isObj(c) && typeof c.id === 'string' && (c.section === 'rw' || c.section === 'math') && typeof c.skill === 'string' && typeof c.box === 'number' && typeof c.due === 'number';
const isPair = (x: unknown): x is [number, number] => Array.isArray(x) && x.length === 2 && x.every((n) => typeof n === 'number');
const pairs = (x: unknown) => Object.fromEntries(Object.entries(isObj(x) ? x : {}).filter((e): e is [string, [number, number]] => isPair(e[1])));

export const answeredIn = (r: TestRun) => r.modules.reduce((s, m) => s + m.answers.filter((a) => a.value).length, 0);
export const empty = (): Data => ({ v: 1, theme: 'light', runs: [], seen: [], bb: [], deck: [], words: {}, days: {} });
/** Проверяет форму: копию могли поправить руками или взять не ту. null — это не наши данные. */
export function readData(raw: unknown): Data | null {
  if (!isObj(raw) || raw.v !== 1) return null;
  const list = (x: unknown) => (Array.isArray(x) ? x : []);
  const runs = list(raw.runs).filter(okRun).map((r) => mapQs(r, unpack)), when = (r: TestRun) => r.finishedAt ?? r.startedAt;
  // Раньше колоды и дней не было: собираем их из истории.
  const past = () => runs.toSorted((a, b) => when(a) - when(b)).reduce<Card[]>((d, r) => updateDeck(d, r, when(r)), []);
  const pastDays = () => { const d: Data['days'] = {}; for (const r of runs) (d[dayNo(when(r))] ??= [0, 0])[0] += answeredIn(r); return d; };
  return {
    v: 1,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    runs,
    seen: [...new Set(list(raw.seen).filter((x): x is string => typeof x === 'string'))],
    bb: list(raw.bb).filter(okBb),
    deck: Array.isArray(raw.deck) ? raw.deck.filter(isCard) : past(),
    words: pairs(raw.words),
    days: isObj(raw.days) ? pairs(raw.days) : pastDays(),
    ...(typeof raw.exam === 'string' && /^\d{4}-\d\d-\d\d$/.test(raw.exam) && { exam: raw.exam }),
  };
}

const disk = typeof localStorage === 'undefined' ? null : localStorage;
function load(): State {
  let data = empty(), active: TestRun | null = null;
  const raw = disk?.getItem(KEY);
  if (raw)
    try {
      const d = readData(JSON.parse(raw));
      if (!d) throw new Error('чужой формат');
      data = d;
    } catch {
      // Не затираем то, что не смогли прочитать.
      try { disk?.setItem(`${KEY}.broken`, raw); } catch { /* места нет */ }
    }
  try {
    const a: unknown = JSON.parse(disk?.getItem(ACTIVE) ?? 'null');
    if (okRun(a) && a.stage !== 'done') active = a;
  } catch { /* начатого теста нет */ }
  return { ...data, active, full: false };
}

let state = load();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const get = () => state;
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, get);

function write(key: string, value: string | null): boolean {
  try {
    if (value === null) disk?.removeItem(key);
    else disk?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
export function setData(f: (d: Data) => Partial<Data>) {
  state = { ...state, ...f(state) };
  // Место могло освободиться: старую попытку удалили.
  state = { ...state, full: !write(KEY, JSON.stringify(packData(state))) };
  emit();
}
/** save: false — только в памяти; так тикает таймер между сохранениями. */
export function setActive(active: TestRun | null, save = true) {
  state = { ...state, active };
  if (save && !write(ACTIVE, active && JSON.stringify(active))) state = { ...state, full: true };
  emit();
}
export const saveActive = () => write(ACTIVE, state.active && JSON.stringify(state.active));

/** Законченный тест: история, колода ошибок и счётчик дня. */
export function finishRun(run: TestRun) {
  setData((d) => ({ runs: [...d.runs, run], deck: updateDeck(d.deck, run), days: bump(d.days, answeredIn(run), 0) }));
}
const bump = (days: Data['days'], q: number, w: number): Data['days'] => { const t = dayNo(Date.now()), [a, b] = days[t] ?? [0, 0]; return { ...days, [t]: [a + q, b + w] }; };

/** Выученное слово остаётся с далёкой датой, чтобы не считаться новым. */
export const LEARNED = 9;
export function answerWord(id: string, ok: boolean) {
  const today = dayNo(Date.now());
  setData((d) => {
    const [box, due] = d.words[id] ?? [0, today], s = step(box, due, ok, today);
    return { words: { ...d.words, [id]: s ? [s.box, s.due] : [LEARNED, today + 90] }, days: bump(d.days, 0, 1) };
  });
}

export function see(id: string) {
  if (byId.has(id) && !state.seen.includes(id)) setData((d) => ({ seen: [...d.seen, id] }));
}
export const seenSet = () => new Set(state.seen);
export const freshRw = (s: Pick<Data, 'seen'>) => { const seen = new Set(s.seen); return bank.filter((q) => !seen.has(q.id)).length; };

if (typeof window !== 'undefined') {
  // Другая вкладка что-то сохранила: берём её версию, но тест, открытый здесь, не трогаем.
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== ACTIVE && e.key !== null) return;
    const next = load();
    state = location.hash.startsWith('#/test') ? { ...next, active: state.active } : next;
    emit();
  });
}
