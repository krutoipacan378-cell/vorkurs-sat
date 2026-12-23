import { useSyncExternalStore } from 'react';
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

export const packData = (d: Data): unknown => ({ v: 1, theme: d.theme, runs: d.runs.map((r) => mapQs(r, pack)), seen: d.seen, bb: d.bb });

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const okRun = (r: unknown): r is TestRun =>
  isObj(r) && typeof r.id === 'string' && typeof r.kind === 'string' && typeof r.startedAt === 'number' && Array.isArray(r.modules) && r.modules.length > 0 &&
  r.modules.every((m: unknown) => isObj(m) && Array.isArray(m.questions) && Array.isArray(m.answers) && m.questions.length === m.answers.length && m.questions.every((q: unknown) => isObj(q) && typeof q.skill === 'string' && 'answer' in q));
const okBb = (b: unknown): b is BbReport =>
  isObj(b) && typeof b.id === 'string' && typeof b.name === 'string' && typeof b.date === 'number' && Array.isArray(b.items) &&
  b.items.every((i: unknown) => isObj(i) && (i.section === 'rw' || i.section === 'math') && typeof i.n === 'number' && typeof i.ok === 'boolean');

export const empty = (): Data => ({ v: 1, theme: 'light', runs: [], seen: [], bb: [] });
/** Проверяет форму: копию могли поправить руками или взять не ту. null — это не наши данные. */
export function readData(raw: unknown): Data | null {
  if (!isObj(raw) || raw.v !== 1) return null;
  const list = (x: unknown) => (Array.isArray(x) ? x : []);
  return {
    v: 1,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    runs: list(raw.runs).filter(okRun).map((r) => mapQs(r, unpack)),
    seen: [...new Set(list(raw.seen).filter((x): x is string => typeof x === 'string'))],
    bb: list(raw.bb).filter(okBb),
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
  if (!write(KEY, JSON.stringify(packData(state)))) state = { ...state, full: true };
  emit();
}
/** save: false — только в памяти; так тикает таймер между сохранениями. */
export function setActive(active: TestRun | null, save = true) {
  state = { ...state, active };
  if (save && !write(ACTIVE, active && JSON.stringify(active))) state = { ...state, full: true };
  emit();
}
export const saveActive = () => write(ACTIVE, state.active && JSON.stringify(state.active));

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
