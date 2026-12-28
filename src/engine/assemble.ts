import { TEMPLATES, makeMath } from '../math/index.ts';
import { isCorrect } from './grade.ts';
import { newSeed, Rng } from './rng.ts';
import { DOMAINS, RW_MODULES, domainOf, skillById } from './skills.ts';
import type { Answer, Level, ModuleRun, Question, Route, Section, TestKind, TestRun } from './types.ts';

export const LIMITS = { rw: { n: 27, sec: 32 * 60 }, math: { n: 22, sec: 35 * 60 } } as const;
/** Доля верных в модуле 1, с которой второй модуль сложный. Порог College Board не публикует. */
export const HARD_FROM = 0.6;
export const BREAK_SEC = 600;
const SPR_PER_MODULE = 5;

/** Какая сложность нужна маршруту: доли лёгких, средних, трудных. */
const MIX: Record<Route, [number, number, number]> = { mixed: [0.3, 0.4, 0.3], easy: [0.55, 0.4, 0.05], hard: [0.05, 0.4, 0.55] };

const levels = (route: Route, n: number, r: Rng): Level[] => {
  const [e, , h] = MIX[route], ne = Math.round(e * n), nh = Math.round(h * n);
  return r.shuffle([...Array(ne).fill(1), ...Array(nh).fill(3), ...Array(Math.max(0, n - ne - nh)).fill(2)].slice(0, n) as Level[]);
};

function pickNear<T extends { level: Level }>(pool: T[], want: Level, r: Rng): T | undefined {
  if (!pool.length) return undefined;
  return r.pick(nearest(pool, want));
}

export class NotEnough extends Error {}

/** Модуль R&W: только непройденные вопросы, в порядке доменов. */
export function rwModule(bank: Question[], used: ReadonlySet<string>, index: 1 | 2, route: Route, r: Rng): Question[] {
  const free = bank.filter((q) => !used.has(q.id));
  if (free.length < LIMITS.rw.n) throw new NotEnough();
  const taken = new Set<string>(), out: Question[] = [];
  const want = levels(route, LIMITS.rw.n, r);
  const take = (ok: (q: Question) => boolean, lvl: Level) => {
    const q = pickNear(free.filter((q) => !taken.has(q.id) && ok(q)), lvl, r);
    if (q) { taken.add(q.id); out.push(q); }
    return !!q;
  };
  let i = 0;
  for (const [skill, n] of Object.entries(RW_MODULES[index]))
    for (let k = 0; k < n; k++) {
      const lvl = want[i++]!;
      // Навык закончился: берём соседний из того же домена, потом любой.
      if (!take((q) => q.skill === skill, lvl) && !take((q) => domainOf(q.skill).id === domainOf(skill).id, lvl)) take(() => true, lvl);
    }
  // Как в настоящем тесте: внутри навыка от лёгких к трудным, а в грамматике навыки перемешаны и порядок только по сложности.
  const order = Object.keys(RW_MODULES[index]), place = (q: Question) => (q.skill === 'fss' ? order.indexOf('bnd') : order.indexOf(q.skill));
  return r.shuffle(out).sort((a, b) => place(a) - place(b) || a.level - b.level);
}

/** Модуль Math: шаблоны не повторяются внутри теста, числа новые, трудные вопросы ближе к концу. */
export function mathModule(route: Route, usedTpl: ReadonlySet<string>, r: Rng, avoid: ReadonlySet<string> = new Set()): Question[] {
  const n = LIMITS.math.n, taken = new Set<string>(), out: { t: (typeof TEMPLATES)[number]; seed: number }[] = [];
  const want = levels(route, n, r);
  let i = 0;
  for (const d of DOMAINS.filter((d) => d.section === 'math')) {
    const skills = r.shuffle(d.skills.map((s) => s.id));
    for (let k = 0; k < d.quota!; k++) {
      const lvl = want[i++]!, skill = skills[k % skills.length]!;
      const free = TEMPLATES.filter((t) => !taken.has(t.id) && !usedTpl.has(t.id) && skillById[t.skill]!.domain === d.id);
      const all = free.filter((t) => t.skill === skill && t.level === lvl), rare = all.filter((t) => !avoid.has(t.id)), exact = rare.length ? rare : all;
      const t = exact.length ? r.pick(exact) : pickNear(free.length ? free : TEMPLATES.filter((t) => !taken.has(t.id) && skillById[t.skill]!.domain === d.id), lvl, r)!;
      taken.add(t.id);
      out.push({ t, seed: newSeedFrom(r) });
    }
  }
  const sorted = r.shuffle(out).sort((a, b) => a.t.level - b.t.level);
  const draft = sorted.map((o) => makeMath(o.t.id, o.seed));
  const canSpr = r.shuffle(sorted.map((_, j) => j).filter((j) => hasSpr(sorted[j]!.t.id))).slice(0, SPR_PER_MODULE);
  for (const j of canSpr) {
    const q = makeMath(sorted[j]!.t.id, sorted[j]!.seed, true);
    if (!q.choices) draft[j] = q;
  }
  return draft;
}
const newSeedFrom = (r: Rng) => r.int(0, 4294967295);
const sprCache = new Map<string, boolean>();
export const hasSpr = (id: string) => {
  if (!sprCache.has(id)) sprCache.set(id, !makeMath(id, 1, true).choices);
  return sprCache.get(id)!;
};

export const tplOf = (id: string) => id.split('~')[0]!;

export function newModule(section: Section, index: 1 | 2, route: Route, questions: Question[], limit: number): ModuleRun {
  return { section, index, route, questions, answers: questions.map((): Answer => ({ spent: 0 })), left: limit, limit, done: false };
}

export const routeAfter = (m: ModuleRun): Route =>
  m.questions.filter((q, i) => isCorrect(q, m.answers[i]?.value)).length / m.questions.length >= HARD_FROM ? 'hard' : 'easy';

/** План теста: какие секции по порядку. */
export const sectionsOf = (kind: TestKind): Section[] => (kind === 'full' ? ['rw', 'math'] : kind === 'drill' ? [] : [kind]);

function make(section: Section, index: 1 | 2, route: Route, bank: Question[], seen: ReadonlySet<string>, prev: ModuleRun[], r: Rng, avoid?: string[]) {
  const lim = LIMITS[section];
  if (section === 'rw') {
    const used = new Set(seen);
    prev.forEach((m) => m.questions.forEach((q) => used.add(q.id)));
    return newModule('rw', index, route, rwModule(bank, used, index, route, r), lim.sec);
  }
  const usedTpl = new Set(prev.flatMap((m) => m.questions.map((q) => tplOf(q.id))));
  return newModule('math', index, route, mathModule(route, usedTpl, r, new Set(avoid)), lim.sec);
}

export function startTest(kind: 'full' | 'rw' | 'math', bank: Question[], seen: ReadonlySet<string>, now = Date.now(), seed = newSeed(), avoid?: string[]): TestRun {
  const r = new Rng(seed), first = sectionsOf(kind)[0]!;
  // Второго модуля тоже должно хватить, иначе тест оборвётся на середине.
  if (first === 'rw' && bank.filter((q) => !seen.has(q.id)).length < LIMITS.rw.n * 2) throw new NotEnough();
  return { id: `t${now.toString(36)}`, kind, startedAt: now, modules: [make(first, 1, 'mixed', bank, seen, [], r, avoid)], current: 0, stage: 'module', ...(avoid?.length && { avoid }) };
}

/** Закрывает текущий модуль и готовит следующий шаг. */
export function finishModule(run: TestRun, bank: Question[], seen: ReadonlySet<string>, now = Date.now(), seed = newSeed()): TestRun {
  const r = new Rng(seed), modules = run.modules.map((m, i) => (i === run.current ? { ...m, done: true } : m)), m = modules[run.current]!;
  const base = { ...run, modules };
  const end = (): TestRun => { const { avoid: _, ...rest } = base; return { ...rest, stage: 'done', finishedAt: now }; };
  if (run.kind === 'drill') return end();
  if (m.index === 1) {
    const next = make(m.section, 2, routeAfter(m), bank, seen, modules, r, run.avoid);
    return { ...base, modules: [...modules, next], current: run.current + 1, stage: 'break', breakLeft: 0 };
  }
  const secs = sectionsOf(run.kind), nextSec = secs[secs.indexOf(m.section) + 1];
  if (!nextSec) return end();
  const next = make(nextSec, 1, 'mixed', bank, seen, modules, r, run.avoid);
  return { ...base, modules: [...modules, next], current: run.current + 1, stage: 'break', breakLeft: BREAK_SEC };
}

export interface DrillOptions { level?: Level; instant?: boolean }
/** Самые близкие к нужной сложности; без пожелания годятся все. */
const nearest = <T extends { level: Level }>(xs: T[], want?: Level) => {
  if (!want || !xs.length) return xs;
  const best = Math.min(...xs.map((x) => Math.abs(x.level - want)));
  return xs.filter((x) => Math.abs(x.level - want) === best);
};

/** Тренировка слабых тем: поровну из каждого навыка, Math бесконечен, R&W — только новые вопросы. */
export function startDrill(skills: string[], n: number, bank: Question[], seen: ReadonlySet<string>, now = Date.now(), seed = newSeed(), { level, instant }: DrillOptions = {}): TestRun {
  const r = new Rng(seed), qs: Question[] = [], taken = new Set<string>(), usedTpl = new Map<string, number>();
  for (let i = 0, miss = 0; qs.length < n && miss < skills.length; i++) {
    const skill = skills[i % skills.length]!;
    if (skillById[skill]!.section === 'math') {
      const pool = nearest(TEMPLATES.filter((t) => t.skill === skill), level), least = Math.min(...pool.map((t) => usedTpl.get(t.id) ?? 0));
      const t = r.pick(pool.filter((t) => (usedTpl.get(t.id) ?? 0) === least));
      usedTpl.set(t.id, least + 1);
      qs.push(makeMath(t.id, newSeedFrom(r), hasSpr(t.id) && r.next() < 0.25));
      miss = 0;
    } else {
      const pool = nearest(bank.filter((q) => q.skill === skill && !seen.has(q.id) && !taken.has(q.id)), level);
      if (!pool.length) { miss++; continue; }
      const q = r.pick(pool);
      taken.add(q.id); qs.push(q); miss = 0;
    }
  }
  if (!qs.length) throw new NotEnough();
  // Сначала все тексты, потом вся математика: иначе экран скачет между двумя видами.
  qs.sort((a, b) => (a.section === b.section ? 0 : a.section === 'rw' ? -1 : 1));
  const sec = qs.reduce((s, q) => s + (q.section === 'rw' ? 71 : 95), 0);
  const section = qs[0]!.section;
  return { id: `d${now.toString(36)}`, kind: 'drill', startedAt: now, modules: [newModule(section, 1, 'mixed', qs, sec)], current: 0, stage: 'module', skills, ...(instant && { instant }) };
}
