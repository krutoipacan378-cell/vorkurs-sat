import { parseSpr } from '../engine/grade.ts';
import { DOMAINS, RW_MODULES, SKILLS } from '../engine/skills.ts';
import type { Section } from '../engine/types.ts';
import type { BbItem, BbReport } from './store.ts';

/* Bluebook не отдаёт данные наружу, поэтому берём то, что ученик сам скачал или скопировал из My Practice.
   Точный формат страницы College Board не описывает и может поменять, поэтому разбор терпимый,
   а всё, в чём он не уверен, человек поправляет в таблице. */

export type Parsed = Omit<BbReport, 'id'>;

const SIZE = { rw: 27, math: 22 } as const;
const RW = /reading\s*(?:and|&)\s*writing|\br\s*&\s*w\b/i, MATH = /\bmath\b/i;
const secOf = (s: string): Section | undefined => (RW.test(s) ? 'rw' : MATH.test(s) ? 'math' : undefined);
const modOf = (s: string): 1 | 2 | undefined => { const m = s.match(/\bmodule\s*#?\s*([12])\b/i); return m ? (Number(m[1]) as 1 | 2) : undefined; };

/** Навык R&W по номеру: темы идут в одном порядке. В грамматике два навыка перемешаны, там это только догадка. */
export function guessSkill(n: number, module: 1 | 2): string {
  let sum = 0;
  for (const [id, k] of Object.entries(RW_MODULES[module])) if (n <= (sum += k)) return id;
  return 'rhs';
}

const flat = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, ' ').trim();
const skillNames = SKILLS.map((s) => [flat(s.en), s.id] as const).sort((a, b) => b[0].length - a[0].length);
const domainNames = DOMAINS.map((d) => [flat(d.en), d.id] as const);

interface Rec { n: number; section?: Section; module?: 1 | 2; cells: string[] }

const VERDICT = /\b(?:in)?correct\b|\bwrong\b|\bomitted\b|\bskipped\b|\bunanswered\b|\bnot answered\b|\bno answer\b/i;
const answersIn = (cells: string[]): string[] =>
  cells.flatMap((c) => c
    .replace(RW, ' ').replace(MATH, ' ').replace(/\bmodule\s*#?\s*\d\b/gi, ' ')
    .replace(/\b(?:the\s+)?(?:your|correct)\s+answer(?:\s+is)?\b/gi, ' ')
    .split(/[\s;:,|()]+/))
    .filter((t) => /^[A-D]$/.test(t) || (/\d/.test(t) && parseSpr(t) !== null));

function verdict(r: Rec): boolean | undefined {
  const text = r.cells.join(' ; ').replace(/\bcorrect\s+answers?\b/gi, ' ');
  if (/\bincorrect\b|\bwrong\b|\bomitted\b|\bskipped\b|\bunanswered\b|\bnot answered\b|\bno answer\b/i.test(text)) return false;
  if (/\bcorrect\b/i.test(text)) return true;
  const [a, b] = answersIn(r.cells);
  if (a === undefined || b === undefined) return undefined;
  return a === b || (parseSpr(a) !== null && parseSpr(b) !== null && Math.abs(parseSpr(a)! - parseSpr(b)!) < 1e-6);
}

export function parseReport(text: string, now = Date.now()): Parsed {
  const src = text.replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/\r/g, '');
  const lines = src.split('\n').map((l) => l.trim()).filter(Boolean);
  const cells: { t: string; first: boolean }[] = [];
  for (const l of lines) {
    let parts = l.split(/\t| {2,}|\s*\|\s*/).map((c) => c.trim()).filter(Boolean);
    // Строка одними пробелами: «7 Reading and Writing Module 1 B C Incorrect».
    const m = parts.length === 1 ? l.match(/^(\d{1,2})[.)]?\s+(.+)$/) : null;
    if (m && (secOf(m[2]!) || VERDICT.test(m[2]!) || /^[A-D]\s+[A-D]\b/.test(m[2]!))) parts = [m[1]!, m[2]!];
    parts.forEach((t, i) => cells.push({ t, first: i === 0 }));
  }

  const recs: Rec[] = [];
  let cur = null as Rec | null, sec: Section | undefined, mod: 1 | 2 | undefined;
  const closed = (r: Rec | null) => !r || VERDICT.test(r.cells.join(' ').replace(/\bcorrect\s+answers?\b/gi, ' ')) || answersIn(r.cells).length >= 2;
  for (const [i, { t, first }] of cells.entries()) {
    const label = t.match(/^(?:question|q)\s*#?\s*(\d{1,2})\b[.):]?\s*(.*)$/i), bare = t.match(/^(\d{1,2})[.)]?$/);
    const n = Number(label?.[1] ?? bare?.[1] ?? 0);
    const next = cells.slice(i + 1, i + 3).map((c) => c.t);
    const starts = n >= 1 && n <= 27 && (!!label || (first && next.some((c) => secOf(c) || modOf(c))) || (closed(cur) && first && (n === (cur?.n ?? 0) + 1 || n === 1)));
    if (starts) {
      const rest = label?.[2] ?? '', r: Rec = { n, section: secOf(rest) ?? sec, module: modOf(rest) ?? mod, cells: rest ? [rest] : [] };
      recs.push(r);
      cur = r;
      continue;
    }
    const s = secOf(t), m = modOf(t);
    // Заголовок таблицы модуля: относится ко всем следующим вопросам, а не к предыдущему.
    const header = first && s && closed(cur) && t.length < 60 && !VERDICT.test(t);
    if (header) { sec = s; mod = m; cur = null; continue; }
    if (first && m && !s && closed(cur) && t.length < 20) { mod = m; cur = null; continue; }
    if (!cur) continue;
    if (s) cur.section = s;
    if (m) cur.module = m;
    cur.cells.push(t);
  }

  const items: BbItem[] = [];
  const seen = new Set<string>();
  let last = null as { section: Section; module: 1 | 2; n: number } | null;
  for (const r of recs) {
    const ok = verdict(r), section: Section = r.section ?? last?.section ?? 'rw';
    if (ok === undefined || r.n > SIZE[section]) continue;
    // Модуль не подписан: номер начался заново, значит, это второй.
    const module: 1 | 2 = r.module ?? (last && last.section === section ? (r.n <= last.n ? 2 : last.module) : 1);
    last = { section, module, n: r.n };
    const key = `${section}${module}.${r.n}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const f = ` ${flat(r.cells.join(' '))} `;
    const skill = skillNames.find(([name, id]) => SKILLS.find((s) => s.id === id)!.section === section && f.includes(` ${name} `))?.[1];
    const domain = domainNames.find(([name]) => f.includes(` ${name} `))?.[1];
    items.push({
      section, module, n: r.n, ok,
      ...(skill ? { skill } : section === 'rw' && !ok ? { skill: guessSkill(r.n, module), guess: true } : {}),
      ...(domain && !skill && { domain }),
    });
  }
  items.sort((a, b) => (a.section === b.section ? a.module - b.module || a.n - b.n : a.section === 'rw' ? -1 : 1));

  const one = lines.join(' ');
  const scoreAfter = (label: RegExp, lo: number, hi: number) => {
    for (const m of one.matchAll(new RegExp(label.source, 'gi'))) {
      const tail = one.slice(m.index + m[0].length, m.index + m[0].length + 60);
      // «400–1600» рядом с баллом — это границы шкалы, а не балл.
      for (const x of tail.replace(/\d{3,4}\s*(?:[-–—]|to)\s*\d{3,4}/g, ' ').matchAll(/\b(\d{3,4})\b/g)) {
        const v = Number(x[1]);
        if (v >= lo && v <= hi && v % 10 === 0) return v;
      }
    }
    return undefined;
  };
  const total = scoreAfter(/total\s+score/, 400, 1600);
  let rw = scoreAfter(/reading\s*(?:and|&)\s*writing(?:\s+(?:section\s+)?score)?/, 200, 800), math = scoreAfter(/\bmath(?:\s+(?:section\s+)?score)?/, 200, 800);
  // Баллы секций обязаны сложиться в общий; иначе это случайные числа со страницы.
  if (total !== undefined && (rw === undefined || math === undefined || rw + math !== total)) rw = math = undefined;
  if (total === undefined) rw = math = undefined;

  const name = one.match(/\bpractice(?:\s+test)?\s*#?\s*(\d{1,2})\b/i);
  const date = one.match(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+20\d\d\b/i);
  const when = date ? Date.parse(date[0].replace('.', '')) : NaN;
  return {
    name: name ? `Practice ${name[1]}` : 'Bluebook',
    date: Number.isFinite(when) && when <= now ? when : now,
    items,
    ...(total !== undefined && { total }), ...(rw !== undefined && { rw }), ...(math !== undefined && { math }),
  };
}

export type Wrong = Record<'rw1' | 'rw2' | 'math1' | 'math2', string>;
/** Ручной ввод: только номера ошибок по модулям, «3, 7, 12-14». Пустое поле — без ошибок, прочерк — модуль не решал. */
export function fromWrongs(w: Wrong): { items: BbItem[]; bad: string[] } {
  const items: BbItem[] = [], bad: string[] = [];
  for (const section of ['rw', 'math'] as const)
    for (const module of [1, 2] as const) {
      const raw = w[`${section}${module}`].trim(), wrong = new Set<number>();
      if (/^[-–—]$/.test(raw)) continue;
      for (const p of raw.split(/[\s,;]+/).filter(Boolean)) {
        const m = p.match(/^(\d{1,2})(?:[-–](\d{1,2}))?$/), a = Number(m?.[1]), b = Number(m?.[2] ?? m?.[1]);
        if (!m || a < 1 || b > SIZE[section] || a > b) { bad.push(p); continue; }
        for (let n = a; n <= b; n++) wrong.add(n);
      }
      for (let n = 1; n <= SIZE[section]; n++) {
        const ok = !wrong.has(n);
        items.push({ section, module, n, ok, ...(!ok && section === 'rw' && { skill: guessSkill(n, module), guess: true }) });
      }
    }
  return { items, bad };
}

/** Текст из PDF: строки восстанавливаем по высоте, колонки по просветам. */
export async function pdfText(file: Blob): Promise<string> {
  const pdf = await import('pdfjs-dist');
  pdf.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  const task = pdf.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await task.promise;
  const out: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const { items } = await (await doc.getPage(p)).getTextContent();
    const rows: { y: number; cells: { x: number; w: number; s: string }[] }[] = [];
    for (const it of items) {
      if (!('str' in it) || !it.str.trim()) continue;
      const x = Number(it.transform[4]), y = Number(it.transform[5]);
      let row = rows.find((r) => Math.abs(r.y - y) < 3);
      if (!row) rows.push((row = { y, cells: [] }));
      row.cells.push({ x, w: it.width, s: it.str });
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) {
      r.cells.sort((a, b) => a.x - b.x);
      let line = '', end = -Infinity;
      for (const c of r.cells) {
        const gap = c.x - end;
        line += line ? (gap > 9 ? '\t' : gap > 1 ? ' ' : '') + c.s : c.s;
        end = c.x + c.w;
      }
      out.push(line);
    }
  }
  void task.destroy();
  return out.join('\n');
}
