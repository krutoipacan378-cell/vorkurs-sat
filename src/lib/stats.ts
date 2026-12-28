import { isCorrect } from '../engine/grade.ts';
import { DOMAINS, RW_MODULES, SKILLS } from '../engine/skills.ts';
import type { TestRun } from '../engine/types.ts';
import type { BbReport, Data } from './store.ts';

export interface Tally { ok: number; n: number }
export interface SkillStat { id: string; app: Tally; bb: Tally; all: Tally; share: number }

const FULL = { rw: 54, math: 44 } as const;
/** Сколько вопросов навыка обычно в целом тесте (два модуля). */
export const perTest: Record<string, number> = Object.fromEntries(
  DOMAINS.flatMap((d) => d.skills.map((s) => [s.id, d.quota ? (2 * d.quota) / d.skills.length : RW_MODULES[1][s.id]! + RW_MODULES[2][s.id]!])),
);

export function appTally(runs: TestRun[]): Record<string, Tally> {
  const t: Record<string, Tally> = {};
  for (const r of runs)
    for (const m of r.modules)
      m.questions.forEach((q, i) => {
        // Текст при повторении уже знаком: верный ответ на него о теме не говорит.
        if (r.review && q.section === 'rw') return;
        const a = m.answers[i];
        // До вопроса не дошли: о теме это ничего не говорит.
        if (!a?.seen && !a?.value) return;
        const x = (t[q.skill] ??= { ok: 0, n: 0 });
        x.n++;
        if (isCorrect(q, a.value)) x.ok++;
      });
  return t;
}

/** В отчёте Bluebook тема нужна только у ошибок. Верные ответы раскладываем по темам так, как они обычно распределены в тесте. */
export function bbTally(reports: BbReport[]): Record<string, Tally> {
  const t: Record<string, Tally> = {};
  for (const rep of reports)
    for (const sec of ['rw', 'math'] as const) {
      const items = rep.items.filter((i) => i.section === sec);
      if (!items.length) continue;
      for (const s of SKILLS.filter((s) => s.section === sec)) {
        const mine = items.filter((i) => i.skill === s.id), wrong = mine.filter((i) => !i.ok).length;
        const known = mine.filter((i) => i.ok && !i.guess).length + wrong;
        const n = Math.max(known, Math.round((perTest[s.id]! * items.length) / FULL[sec]));
        if (!n) continue;
        const x = (t[s.id] ??= { ok: 0, n: 0 });
        x.n += n; x.ok += n - wrong;
      }
    }
  return t;
}

const none: Tally = { ok: 0, n: 0 };
export function skillStats(d: Pick<Data, 'runs' | 'bb'>): SkillStat[] {
  const a = appTally(d.runs), b = bbTally(d.bb);
  return SKILLS.map((s) => {
    const app = a[s.id] ?? none, bb = b[s.id] ?? none, all = { ok: app.ok + bb.ok, n: app.n + bb.n };
    return { id: s.id, app, bb, all, share: all.n ? all.ok / all.n : 0 };
  });
}

/** Слабые темы: мало верных при достаточном числе ответов. Чем меньше ответов, тем осторожнее вывод. */
export function weakSkills(stats: SkillStat[], max = 4): SkillStat[] {
  const est = (s: SkillStat) => (s.all.ok + 1.4) / (s.all.n + 2);
  const pick = (min: number) => stats.filter((s) => s.all.n >= min && s.share < 0.8).sort((x, y) => est(x) - est(y)).slice(0, max);
  const strict = pick(4);
  return strict.length >= 2 ? strict : pick(2);
}
