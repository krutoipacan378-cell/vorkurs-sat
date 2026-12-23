// Не выдаёт ли верный ответ себя длиной: node scripts/bias.mjs [-v]
import { loadAll } from './bank.mjs';
const r = {};
for (const q of loadAll()) {
  if (['wic', 'bnd', 'fss', 'trn'].includes(q.skill)) continue;
  const l = q.choices.map((c) => c.text.length), me = l['ABCD'.indexOf(q.answer)], rank = l.filter((x) => x > me).length;
  (r[q.skill] ??= [0, 0, 0, 0])[rank]++;
  if (process.argv[2] && rank === 0) console.log(q.id, me, l.join(' '));
}
console.log('место верного по длине (1-е, 2-е, 3-е, 4-е):', r);
