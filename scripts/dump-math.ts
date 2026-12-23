// Печатает по одному примеру каждого шаблона, чтобы вычитать глазами: node scripts/dump-math.ts [seed]
import { TEMPLATES, makeMath } from '../src/math/index.ts';
const seed = Number(process.argv[2] ?? 12345);
for (const t of TEMPLATES) {
  const q = makeMath(t.id, seed);
  console.log(`[${t.id} L${t.level}] ${q.stem.replace(/\n+/g, ' / ')}${q.figure?.type === 'table' ? ` <<${q.figure.rows.map((r) => r.join(',')).join('|')}>>` : ''}`);
  if (q.choices) console.log('  ' + q.choices.map((c, i) => `${'ABCD'[i]}${'ABCD'[i] === q.answer ? '*' : ''}) ${c.text}${c.why ? ` {${c.why}}` : ''}`).join('\n  '));
  console.log(`  => ${q.explain}`);
}
