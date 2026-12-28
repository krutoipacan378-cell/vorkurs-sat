// Банк R&W. Исходники — bank/src/*.txt, вердикты слепой проверки — bank/verdicts/*.json.
//   node scripts/bank.mjs blind [N]  — пачки по N вопросов без ключа и пояснений для решателей (только непроверенные)
//   node scripts/bank.mjs build      — собрать src/content/rw.json из вопросов, прошедших проверку
//   node scripts/bank.mjs report     — что отсеяно и почему
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = (...p) => join(ROOT, 'bank', ...p);
const STEMS = {
  wic: 'Which choice completes the text with the most logical and precise word or phrase?',
  bnd: 'Which choice completes the text so that it conforms to the conventions of Standard English?',
  fss: 'Which choice completes the text so that it conforms to the conventions of Standard English?',
  trn: 'Which choice completes the text with the most logical transition?',
};
const SKILLS = new Set(['wic', 'tsp', 'ctc', 'cid', 'cet', 'ceq', 'inf', 'bnd', 'fss', 'trn', 'rhs']);
const SALT = { rhs: [40, 'S9'], fss: [56, 'S11'] };
const sha = (s) => createHash('sha256').update(s).digest('hex');

export function parse(text, file = '') {
  return text.split(/^=== /m).slice(1).map((chunk) => {
    const [head, ...lines] = chunk.replace(/\r/g, '').split('\n');
    const [id, level] = head.split('|').map((s) => s.trim());
    const fail = (m) => { throw new Error(`${file} ${id}: ${m}`); };
    const q = { id, skill: id.split('-')[0], level: Number(level), opts: [] };
    let cur = null;
    for (const line of lines) {
      const m = line.match(/^(P1|P2|P|Q|F): ?(.*)$/), o = line.match(/^([+-]) (.+?) \|\| (.+)$/);
      if (m) { cur = m[1]; q[cur] = m[2]; }
      else if (o) { cur = null; q.opts.push({ ok: o[1] === '+', text: o[2], why: o[3].trim() }); }
      else if (cur) q[cur] += `\n${line}`;
      else if (line.trim()) fail(`непонятная строка «${line}»`);
    }
    if (!SKILLS.has(q.skill)) fail('неизвестный навык');
    if (![1, 2, 3].includes(q.level)) fail('уровень');
    if (q.opts.length !== 4 || q.opts.filter((o) => o.ok).length !== 1) fail('нужно 4 варианта и один верный');
    if (new Set(q.opts.map((o) => o.text)).size !== 4) fail('варианты повторяются');
    const passage = (q.P ?? q.P1 ?? '').trim(), stem = (q.Q ?? STEMS[q.skill] ?? '').trim();
    if (!passage || !stem) fail('нет текста или вопроса');
    if (q.skill === 'ctc' && !q.P2) fail('нет второго текста');
    if (q.skill === 'ceq' && !q.F) fail('нет данных');
    // Порядок вариантов постоянный, но от автора не зависит. SALT выравнивает буквы там, где они случайно легли неровно.
    const key = (o) => sha((SALT[q.skill]?.[0] <= Number(id.split('-')[1]) ? SALT[q.skill][1] : '') + id + o.text);
    const opts = [...q.opts].sort((a, b) => (key(a) < key(b) ? -1 : 1));
    const item = {
      id, skill: q.skill, level: q.level, passage, ...(q.P2 && { passage2: q.P2.trim() }), ...(q.F && { figure: JSON.parse(q.F) }), stem,
      choices: opts.map((o) => ({ text: o.text, ...(!o.ok && { why: o.why }) })), answer: 'ABCD'[opts.findIndex((o) => o.ok)], explain: opts.find((o) => o.ok).why,
    };
    item.hash = sha(JSON.stringify(blind(item))).slice(0, 12);
    return item;
  });
}
const blind = (q) => ({ id: q.id, passage: q.passage, passage2: q.passage2, figure: q.figure, stem: q.stem, choices: Object.fromEntries(q.choices.map((c, i) => ['ABCD'[i], c.text])) });

export function loadAll() {
  const items = readdirSync(dir('src')).filter((f) => f.endsWith('.txt')).sort().flatMap((f) => parse(readFileSync(dir('src', f), 'utf8'), f));
  const ids = new Set();
  for (const q of items) { if (ids.has(q.id)) throw new Error(`${q.id}: повтор`); ids.add(q.id); }
  return items;
}
export function loadVerdicts() {
  const v = new Map();
  mkdirSync(dir('verdicts'), { recursive: true });
  for (const f of readdirSync(dir('verdicts')).filter((f) => f.endsWith('.json')).sort())
    for (const x of JSON.parse(readFileSync(dir('verdicts', f), 'utf8'))) v.set(`${x.id}:${x.hash}`, x);
  return v;
}
/** null — вопрос принят, иначе причина отказа. */
export function reject(q, v) {
  if (!v) return 'не проверен';
  if (v.answer !== q.answer) return `решатель выбрал ${v.answer}, ключ ${q.answer}`;
  if (v.also?.length) return `подходит ещё ${v.also.join(', ')}`;
  return null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2] ?? 'build', items = loadAll(), verdicts = loadVerdicts(), of = (q) => verdicts.get(`${q.id}:${q.hash}`);
  if (cmd === 'blind') {
    const n = Number(process.argv[3] ?? 18), todo = items.filter((q) => !of(q));
    // Вперемешку по навыкам, чтобы решатель не привыкал к одному типу.
    todo.sort((a, b) => (sha(`mix${a.id}`) < sha(`mix${b.id}`) ? -1 : 1));
    mkdirSync(dir('work'), { recursive: true });
    const tag = process.argv[4] ?? 'a';
    let k = 0;
    for (let i = 0; i < todo.length; i += n) {
      k++;
      writeFileSync(dir('work', `${tag}${String(k).padStart(2, '0')}.json`), JSON.stringify(todo.slice(i, i + n).map((q) => ({ hash: q.hash, ...blind(q) })), null, 1));
    }
    console.log(`${todo.length} вопросов, ${k} пачек в bank/work`);
  } else {
    const ok = items.filter((q) => !reject(q, of(q))), bad = items.filter((q) => reject(q, of(q)));
    if (cmd === 'build') {
      mkdirSync(join(ROOT, 'src/content'), { recursive: true });
      writeFileSync(join(ROOT, 'src/content/rw.json'), JSON.stringify(ok.map(({ hash, ...q }) => ({ section: 'rw', ...q }))));
    } else for (const q of bad) console.log(`${q.id}: ${reject(q, of(q))}${of(q)?.note ? ` — ${of(q).note}` : ''}`);
    const by = {};
    for (const q of ok) ((by[q.skill] ??= [0, 0, 0])[q.level - 1]++);
    console.log(`Принято ${ok.length} из ${items.length}`, by);
  }
}
