import { F, T, eq, gcd, lin, lin2, nt, poly, tex, tt, val, type Draft, type Template } from './kit.ts';

/* Типы заданий, которые есть в открытых спецификациях College Board и в разборах официальных тестов,
   но которых не было в первых ста шаблонах: чтение графиков, сдвиги, неизвестные константы, многошаговые единицы. */

const skip = (): Draft => ({ stem: '', answer: '', wrong: [], explain: '', check: () => true });
const m1 = (k: number, s: string) => (k === 1 ? s : k === -1 ? `-${s}` : `${nt(k)}${s}`);
const pt = (x: number, y: number) => `$(${nt(x)}, ${nt(y)})$`;
const br = (x: number) => (x < 0 ? `(${x})` : `${x}`);
const sq = (v: string, h: number) => (h === 0 ? `${v}^2` : `(${lin(1, -h, v)})^2`);
const curve = (f: (x: number) => number, a: number, b: number): [number, number][] => Array.from({ length: 61 }, (_, i) => { const x = a + ((b - a) * i) / 60; return [x, f(x)]; });
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const more: Template[] = [
  // ---------- Алгебра ----------
  T('lin1-part', 'lin1', 1, (r) => {
    const c = r.pick([
      ['A gym charges a sign-up fee and a fixed amount for each month of membership.', 'months', 'The sign-up fee, in dollars', 'The amount charged for each month, in dollars', 'The total amount paid, in dollars', 'The number of months of membership'],
      ['A caterer charges a delivery fee and a fixed amount for each meal ordered.', 'meals', 'The delivery fee, in dollars', 'The amount charged for each meal, in dollars', 'The total amount paid, in dollars', 'The number of meals ordered'],
      ['A locksmith charges a travel fee and a fixed amount for each lock installed.', 'locks', 'The travel fee, in dollars', 'The amount charged for each lock, in dollars', 'The total amount paid, in dollars', 'The number of locks installed'],
    ] as const);
    const fee = r.int(4, 12) * 5, k = r.int(6, 24), n = r.int(3, 14), askFee = r.pick([true, false]);
    return {
      stem: `${c[0]} The equation $${fee} + ${k}n = ${fee + k * n}$ represents this situation for one customer, where $n$ is the number of ${c[1]}. What does the number $${askFee ? fee : k}$ represent?`,
      answer: askFee ? c[2] : c[3],
      wrong: [[askFee ? c[3] : c[2], askFee ? `Это множитель при $n$, то есть $${k}$.` : `Это слагаемое без $n$, то есть $${fee}$.`], [c[4], `Это правая часть, $${fee + k * n}$.`], [c[5], 'Это $n$.']],
      explain: askFee ? `$${fee}$ не умножается на $n$, значит, платится один раз.` : `$${k}$ умножается на $n$, значит, это цена за единицу.`,
      check: () => (fee + k * (n + 1)) - (fee + k * n) === k && fee + k * 0 === fee,
    };
  }),
  T('lin2-graph', 'lin2', 1, (r) => {
    const q = r.pick([1, 2, 3]), p = r.not(-4, 4, 0), b = r.not(-4, 4, 0);
    if (gcd(p, q) !== 1 || Math.abs(p / q) === 1) return skip();
    const m = F(p, q), eqn = (s: ReturnType<typeof F>, c: number) => { const v = val(s); return `$y = ${typeof s === 'number' ? m1(s, 'x') : `${v < 0 ? '-' : ''}\\dfrac{${Math.abs(s.n)}}{${s.d}}x`} ${c < 0 ? '-' : '+'} ${Math.abs(c)}$`; };
    return {
      stem: 'The graph of a line in the $xy$-plane is shown. Which equation defines the line?',
      figure: { type: 'plot', x: [-6, 6], y: [-6, 6], step: [2, 2], xLabel: '$x$', yLabel: '$y$', lines: [[[-6, val(m) * -6 + b], [6, val(m) * 6 + b]]], points: [[0, b], [q, p + b]].filter(([, y]) => Math.abs(y!) <= 6) as [number, number][] },
      answer: eqn(m, b),
      wrong: [[eqn(F(q, p), b), 'Наклон перевёрнут: нужно изменение $y$ поделить на изменение $x$.'], [eqn(F(-p, q), b), 'Знак наклона неверный: посмотри, растёт прямая или падает.'], [eqn(m, -b), `Прямая пересекает ось $y$ в точке $(0, ${b})$.`]],
      explain: `Ось $y$ прямая пересекает в $${b}$. От $(0, ${b})$ до $(${q}, ${p + b})$ сдвиг вправо $${q}$ и по вертикали $${p}$: наклон $${tex(m)}$.`,
      check: () => eq(val(m) * q + b, p + b) && !eq(val(F(q, p)), val(m)),
    };
  }),
  T('lin2-axis', 'lin2', 2, (r) => {
    const a = r.int(3, 9), b = r.int(10, 25), k = r.int(3, 9), C = a * b * k;
    if (gcd(a, b) !== 1) return skip();
    const c = r.pick([['small bags', 'large bags', 'A club raises money by selling small bags and large bags of popcorn', 'sold'], ['student tickets', 'adult tickets', 'A theater raises money by selling student tickets and adult tickets', 'sold'], ['mugs', 'plates', 'A potter raises money by selling mugs and plates', 'sold']] as const);
    const y = C / b, x = C / a;
    return {
      stem: `${c[2]}. The equation $${a}x + ${b}y = ${nt(C)}$ represents the combinations of $x$ ${c[0]} and $y$ ${c[1]} that would raise exactly \\$${tt(C)}. In the $xy$-plane, what is the best interpretation of the $y$-intercept of the graph of this equation?`,
      answer: `If no ${c[0]} are sold, ${y} ${c[1]} must be sold.`,
      wrong: [[`If no ${c[1]} are sold, ${x} ${c[0]} must be sold.`, 'Это пересечение с осью $x$: там $y = 0$.'], [`Each of the ${c[1]} costs \\$${b}.`, `Это смысл коэффициента $${b}$, а не точки на графике.`], [`If no ${c[0]} are sold, ${x} ${c[1]} must be sold.`, `Поделено на $${a}$ вместо $${b}$.`]],
      explain: `На оси $y$ всегда $x = 0$. Тогда $${b}y = ${nt(C)}$ и $y = ${y}$.`,
      check: () => a * 0 + b * y === C && a * x === C && x !== y,
    };
  }),
  T('lin2-const', 'lin2', 3, (r) => {
    const x0 = r.int(2, 9), k = r.not(2, 9, 0), b = r.not(-8, 8, 0), y0 = r.not(-9, 9, 0), c = k * x0 + b * y0;
    if (c === 0 || c % k !== 0 || c / k === x0) return skip();
    return {
      stem: `In the $xy$-plane, the graph of $kx ${b < 0 ? '-' : '+'} ${m1(Math.abs(b), 'y')} = ${c}$, where $k$ is a constant, passes through the point $(${x0}, ${y0})$. What is the $x$-coordinate of the $x$-intercept of the graph?`,
      answer: c / k, spr: true,
      wrong: [[k, 'Это само $k$, а нужна точка пересечения с осью $x$.'], [F(c, b), 'Это пересечение с осью $y$.'], [x0, 'Это координата данной точки.'], [-c / k, 'Ошибка в знаке.']],
      explain: `Подставь точку: $${x0}k ${b * y0 < 0 ? '-' : '+'} ${Math.abs(b * y0)} = ${c}$, $k = ${k}$. На оси $x$ $y = 0$: $${k}x = ${c}$, $x = ${c / k}$.`,
      check: () => k * (c / k) + b * 0 === c && k * x0 + b * y0 === c,
    };
  }),
  T('linf-graph', 'linf', 2, (r) => {
    // Шаг сетки равен скорости: обе точки лежат на узлах, и график читается точно.
    const m = r.pick([2, 5, 10]), t = r.int(8, 14), b = m * t, seen = r.int(4, t - 3);
    const c = r.pick([['water in a tank, in liters,', 'the tank be empty'], ['charge left in a battery, in units,', 'the battery have no charge left'], ['sand left in a truck, in cubic feet,', 'the truck be empty']] as const);
    return {
      stem: `The graph shows the amount $y$ of ${c[0]} during the first ${seen} minutes after it began to decrease. If the amount continues to decrease at the same rate, how many minutes after it began to decrease will ${c[1]}?`,
      figure: { type: 'plot', x: [0, seen], y: [0, b], step: [1, m], xLabel: '$x$', yLabel: '$y$', lines: [[[0, b], [seen, b - m * seen]]], points: [[0, b], [seen, b - m * seen]] },
      answer: t, spr: true,
      wrong: [[t - seen, `Это время после последней точки, а отсчёт идёт с начала.`], [seen, 'Здесь график обрывается, но количество ещё не ноль.'], [b, 'Это начальное количество.'], [t + seen, 'Время уже показанного участка прибавлено лишний раз.']],
      explain: `За $${seen}$ мин количество упало с $${b}$ до $${b - m * seen}$, то есть по $${m}$ в минуту. $${b} \\div ${m} = ${t}$.`,
      check: () => b - m * t === 0 && b - m * seen > 0,
    };
  }),
  T('linf-hidden', 'linf', 3, (r) => {
    const a = r.not(-6, 6, 0), b = r.not(-9, 9, 0), k = r.int(2, 5), xs = [1, 2, 4], g = (x: number) => k * (a * x + b);
    return {
      stem: `For the linear function $f$, the table shows three values of $x$ and their corresponding values of $g(x)$, where $g(x) = ${k}f(x)$. What is the $y$-coordinate of the $y$-intercept of the graph of $y = f(x)$ in the $xy$-plane?`,
      figure: { type: 'table', head: ['$x$', '$g(x)$'], rows: xs.map((x) => [`$${x}$`, `$${g(x)}$`]) },
      answer: b, spr: true,
      wrong: [[k * b, 'Это пересечение для $g$, а нужно для $f$.'], [a, 'Это наклон $f$.'], [k * a, 'Это наклон $g$.'], [k * k * b, `На $${k}$ надо делить, а не умножать.`], [-b, 'Ошибка в знаке.']],
      explain: `Наклон $g$: $\\dfrac{${g(2)} - ${br(g(1))}}{2 - 1} = ${k * a}$, поэтому $g(0) = ${g(1)} - ${br(k * a)} = ${k * b}$. $f(0) = ${k * b} \\div ${k} = ${b}$.`,
      check: () => xs.every((x) => g(x) / k === a * x + b) && g(0) / k === b,
    };
  }),
  T('sys-graph', 'sys', 1, (r) => {
    const x = r.int(-4, 4), y = r.int(-4, 4), a = r.pick([1, 2, -1]), b = r.pick([-2, -3, 3, -1].filter((z) => z !== a));
    if (x === y || x === 0 || y === 0) return skip();
    const l = (m: number): [number, number][] => [[-6, m * (-6 - x) + y], [6, m * (6 - x) + y]];
    return {
      stem: 'The graph of a system of two linear equations in the $xy$-plane is shown. What is the solution $(x, y)$ to the system?',
      figure: { type: 'plot', x: [-6, 6], y: [-6, 6], step: [1, 1], xLabel: '$x$', yLabel: '$y$', lines: [l(a), l(b)] },
      answer: pt(x, y),
      wrong: [[pt(y, x), 'Координаты переставлены: сначала $x$, потом $y$.'], [pt(-x, y), 'Знак $x$ неверный.'], [pt(x, -y), 'Знак $y$ неверный.'], [pt(0, y), 'Это точка на оси $y$.']],
      explain: `Решение системы — точка, где прямые пересекаются: $x = ${x}$, $y = ${y}$.`,
      check: () => l(a).every(([u, v]) => eq(v - y, a * (u - x))) && l(b).every(([u, v]) => eq(v - y, b * (u - x))) && a !== b,
    };
  }),
  T('sys-mix', 'sys', 2, (r) => {
    const p = r.int(1, 4) * 5, q = r.int(8, 16) * 5, t = r.int(p / 5 + 1, q / 5 - 1) * 5, n = r.int(2, 12) * 10, x = (n * (q - t)) / (q - p);
    if (!Number.isInteger(x) || x === n / 2) return skip();
    const c = r.pick(['salt solution', 'sugar solution', 'cleaning solution']);
    return {
      stem: `A chemist combines $x$ liters of a ${p}% ${c} with $y$ liters of a ${q}% ${c} to make ${n} liters of a ${t}% solution. What is the value of $x$?`,
      answer: x, spr: true,
      wrong: [[n - x, `Это $y$, объём раствора ${q}%.`], [n / 2, 'Поровну было бы, если бы итог лежал ровно посередине.'], [F(n * t, 100), 'Это количество чистого вещества в смеси.'], [F(n * p, 100), `Это ${p}% от всего объёма.`]],
      explain: `$x + y = ${n}$ и $${nt(p / 100)}x + ${nt(q / 100)}y = ${nt((n * t) / 100)}$. Подставь $y = ${n} - x$: $${nt((q - p) / 100)}x = ${nt((n * (q - t)) / 100)}$, $x = ${x}$.`,
      check: () => eq(p * x + q * (n - x), t * n) && x > 0 && x < n,
    };
  }),
  T('ineq-triangle', 'ineq', 2, (r) => {
    const a = r.int(4, 15), b = r.int(a + 2, a + 14);
    if (b - a === a) return skip();
    return {
      stem: `A triangle has one side with a length of ${a} units and another side with a length of ${b} units. Which inequality represents all possible lengths $x$, in units, of the third side?`,
      answer: `$${b - a} < x < ${a + b}$`,
      wrong: [[`$${a} < x < ${b}$`, 'Третья сторона не обязана лежать между двумя данными.'], [`$x > ${b - a}$`, 'Нет верхней границы: слишком длинная сторона не замкнёт треугольник.'], [`$x < ${a + b}$`, 'Нет нижней границы: слишком короткая сторона не достанет.'], [`$${b - a} \\le x \\le ${a + b}$`, 'На границе треугольник сплющивается в отрезок.']],
      explain: `Сторона меньше суммы двух других и больше их разности: $${b} - ${a} < x < ${b} + ${a}$.`,
      check: () => [b - a + 0.5, a + b - 0.5].every((x) => a + b > x && a + x > b) && !(a + (b - a) > b),
    };
  }),
  T('ineq-write', 'ineq', 1, (r) => {
    const c = r.pick([['An elevator can hold a maximum of', 'pounds', 'A crew loads boxes that weigh', 'pounds each', 'boxes', 'cart'], ['A shelf can hold a maximum of', 'kilograms', 'A clerk places cans that weigh', 'kilograms each', 'cans', 'crate']] as const);
    const w = r.int(3, 12), base = r.int(3, 12) * 10, max = base + w * r.int(8, 40);
    return {
      stem: `${c[0]} ${max} ${c[1]}. ${c[2]} ${w} ${c[3]}, along with one ${c[5]} that weighs ${base} ${c[1]}. Which inequality represents this situation, where $n$ is the number of ${c[4]}?`,
      answer: `$${w}n + ${base} \\le ${nt(max)}$`,
      wrong: [[`$${w}n + ${base} \\ge ${nt(max)}$`, 'Maximum — это «не больше», а не «не меньше».'], [`$${base}n + ${w} \\le ${nt(max)}$`, `На $n$ умножается вес одной штуки, то есть $${w}$.`], [`$${w}n - ${base} \\le ${nt(max)}$`, 'Отдельный вес прибавляется к грузу, а не вычитается.']],
      explain: `Все штуки весят $${w}n$, отдельно ещё $${base}$. Вместе не больше $${nt(max)}$.`,
      check: () => { const n = Math.floor((max - base) / w); return w * n + base <= max && w * (n + 1) + base > max; },
    };
  }),
  T('ineq-table', 'ineq', 3, (r) => {
    const a = r.int(2, 5), b = r.not(-6, 6, 0), xs = [2, 4, 6], up = r.pick([true, false]);
    const row = (d: number[]) => `$${xs.map((x, i) => `(${x}, ${a * x + b + (up ? 1 : -1) * d[i]!})`).join(',\\ ')}$`;
    const g = r.pick([[1, 2, 3], [2, 5, 1], [3, 1, 4]]);
    return {
      stem: `$$y ${up ? '>' : '<'} ${lin(a, b)}$$ For which of the following sets are all three points $(x, y)$ solutions to the given inequality?`,
      answer: row(g),
      wrong: [[row([0, 0, 0]), 'Точки лежат на самой прямой, а знак строгий.'], [row(g.map((x) => -x)), 'Все точки по другую сторону прямой.'], [row([g[0]!, 0, -g[2]!]), 'Подходит только первая точка.']],
      explain: `На прямой при $x = ${xs.join(', ')}$ стоят $${xs.map((x) => a * x + b).join(', ')}$. Все три $y$ должны быть ${up ? 'больше' : 'меньше'}.`,
      check: () => g.every((d) => d > 0),
    };
  }),

  // ---------- Продвинутая алгебра ----------
  T('expr-group', 'expr', 2, (r) => {
    const a = r.not(-7, 7, 0), c = r.int(2, 9);
    if (c === Math.abs(a)) return skip();
    return {
      stem: `Which of the following is a factor of $${poly([1, a, c, a * c])}$?`,
      answer: `$x^2 + ${c}$`,
      wrong: [[`$${lin(1, -a)}$`, `Множитель есть, но с другим знаком: $${lin(1, a)}$.`], [`$x^2 - ${c}$`, `При группировке остаётся $x^2 + ${c}$.`], [`$x^2 ${a < 0 ? '-' : '+'} ${Math.abs(a)}$`, `$${a}$ стоит в скобке первой степени.`]],
      explain: `Группируем: $x^2(${lin(1, a)}) + ${c}(${lin(1, a)}) = (x^2 + ${c})(${lin(1, a)})$.`,
      check: () => [-2.3, 0.4, 3.1].every((x) => eq(x ** 3 + a * x * x + c * x + a * c, (x * x + c) * (x + a))),
    };
  }),
  T('expr-twok', 'expr', 3, (r) => {
    const a = r.int(2, 5), b = r.int(a + 1, 9), p = r.int(2, 7), q = r.int(p + 1, 9), k1 = a * q + b * p, k2 = b * q + a * p;
    if (k1 === k2) return skip();
    const two = (x: number, y: number) => `$${Math.min(x, y)}$ and $${Math.max(x, y)}$`;
    return {
      stem: `The equation $(ax + ${p})(bx + ${q}) = ${a * b}x^2 + kx + ${p * q}$ is true for all values of $x$, where $a$, $b$, and $k$ are constants. If $a + b = ${a + b}$, what are the two possible values of $k$?`,
      answer: two(k1, k2),
      wrong: [[two(a, b), 'Это значения $a$ и $b$.'], [two(a * p, b * q), 'Это два слагаемых, а $k$ — их сумма.'], [two(a * b, p * q), 'Это крайние коэффициенты.'], [two(a + b, p + q), 'Числа сложены, а нужны произведения.']],
      explain: `$ab = ${a * b}$ и $a + b = ${a + b}$, значит, это $${a}$ и $${b}$ в любом порядке. $k = ${q}a + ${p}b$: $${q} \\cdot ${a} + ${p} \\cdot ${b} = ${k1}$ или $${q} \\cdot ${b} + ${p} \\cdot ${a} = ${k2}$.`,
      check: () => ([[a, b, k1], [b, a, k2]] as const).every(([u, v, k]) => u * v === a * b && eq((u * 1.7 + p) * (v * 1.7 + q), a * b * 1.7 ** 2 + k * 1.7 + p * q)),
    };
  }),
  T('expr-rootmul', 'expr', 3, (r) => {
    const n = r.pick([2, 3, 4, 5]), m = r.pick([2, 3, 4, 5].filter((z) => z !== n)), a = r.int(1, 4), b = r.int(1, 4);
    if (gcd(a, n) > 1 || gcd(b, m) > 1) return skip();
    const root = (k: number, e: number) => `\\sqrt${k === 2 ? '' : `[${k}]`}{x${e === 1 ? '' : `^{${e}}`}}`, ans = F(a * m + b * n, n * m);
    return {
      stem: `The expression $${root(n, a)} \\cdot ${root(m, b)}$, where $x > 0$, is equivalent to $x^k$. What is the value of $k$?`,
      answer: ans, spr: true,
      wrong: [[F(a * b, n * m), 'Дроби перемножены, а показатели при умножении складывают.'], [F(a + b, n + m), 'Числители и знаменатели сложены отдельно.'], [F(n * b + m * a, n + m), 'Знаменатель должен быть общим, а не суммой.'], [a + b, 'Корни потеряны.']],
      explain: `$x^{${a}/${n}} \\cdot x^{${b}/${m}}$: показатели складываем, $\\dfrac{${a}}{${n}} + \\dfrac{${b}}{${m}} = ${tex(ans)}$.`,
      check: () => eq(Math.pow(2.3 ** a, 1 / n) * Math.pow(2.3 ** b, 1 / m), 2.3 ** val(ans)),
    };
  }),
  T('expr-expform', 'expr', 3, (r) => {
    const b = r.int(2, 5), c = r.int(2, 3), a = r.int(2, 9), k = b ** c;
    return {
      stem: `Which expression is equivalent to $${a}(${b})^{${c}x + 1}$?`,
      answer: `$${a * b}(${k})^{x}$`,
      wrong: [[`$${a}(${k})^{x + 1}$`, `Лишний множитель: в показателе $+1$ относится к основанию $${b}$, а не $${k}$.`], [`$${a * b}(${b * c})^{x}$`, `$${b}^{${c}}$ — это $${k}$, а не $${b * c}$.`], [`$${a * b}^{${c}x + 1}$`, 'Множитель перед степенью нельзя внести в основание.'], [`$${a + b}(${k})^{x}$`, `$${b}^1$ — множитель, а не слагаемое.`]],
      explain: `$${b}^{${c}x + 1} = ${b} \\cdot (${b}^{${c}})^x = ${b} \\cdot ${k}^x$. Вместе с $${a}$: $${a * b}(${k})^x$.`,
      check: () => [0, 1, 2].every((x) => a * b ** (c * x + 1) === a * b * k ** x),
    };
  }),
  T('nleq-disc', 'nleq', 3, (r) => {
    const b = r.pick([5, 7, 9, 11, 13, 6, 8, 10, 12, 14]), a = r.pick([1, 1, 2]), lim = (b * b) / (4 * a), none = r.pick([true, false]);
    const ans = none ? Math.floor(lim) + 1 : Math.ceil(lim) - 1;
    return {
      stem: `$$${a === 1 ? '' : a}x^2 - ${b}x + c = 0$$ In the given equation, $c$ is an integer constant. The equation has ${none ? 'no real solutions' : 'two distinct real solutions'}. What is the ${none ? 'least' : 'greatest'} possible value of $c$?`,
      answer: ans, spr: true,
      wrong: [[none ? ans - 1 : ans + 1, none ? 'При таком $c$ решения ещё есть.' : 'При таком $c$ двух решений уже нет.'], [b * b, `Не поделено на $${4 * a}$.`], [b, 'Дискриминант не посчитан.'], [Math.floor((b * b) / 2) + 1, 'В дискриминанте $4ac$, а не $2ac$.']],
      explain: `Дискриминант $${b * b} - ${4 * a}c$ должен быть ${none ? 'меньше' : 'больше'} нуля: $c ${none ? '>' : '<'} ${nt(lim)}$. ${none ? 'Наименьшее' : 'Наибольшее'} целое — $${ans}$.`,
      check: () => { const n = (c: number) => Math.sign(b * b - 4 * a * c); return none ? n(ans) < 0 && n(ans - 1) >= 0 : n(ans) > 0 && n(ans + 1) <= 0; },
    };
  }),
  T('nleq-product', 'nleq', 1, (r) => {
    const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 5), d = c * r.int(2, 6);
    if (a === b || d / c === a || d / c === b) return skip();
    return {
      stem: `$$(x + ${a})(x + ${b})(${c}x - ${d}) = 0$$ What is the positive solution to the given equation?`,
      answer: d / c, spr: true,
      wrong: [[d, `Не поделено на $${c}$.`], [a, `Здесь решение $-${a}$.`], [b, `Здесь решение $-${b}$.`], [F(c, d), 'Поделено наоборот.']],
      explain: `Произведение равно нулю, когда один из множителей ноль. Положительный корень даёт только последний: $${c}x = ${d}$, $x = ${d / c}$.`,
      check: () => c * (d / c) - d === 0 && d > 0,
    };
  }),
  T('nleq-inner', 'nleq', 3, (r) => {
    const a = r.int(2, 4), h = r.int(1, 9), p = r.int(1, 5), q = p + r.int(1, 6), lo = F(p + h, a), hi = F(q + h, a);
    return {
      stem: `$$(${a}x - ${h})^2 - ${p + q}(${a}x - ${h}) + ${p * q} = 0$$ What is the greater solution to the given equation?`,
      answer: hi, spr: true,
      wrong: [[q, `Это значение скобки $${a}x - ${h}$, а не $x$.`], [lo, 'Это меньшее решение.'], [F(q - h, a), `$${h}$ переносится с плюсом.`], [q + h, `Не поделено на $${a}$.`]],
      explain: `Обозначь скобку $u$: $u^2 - ${p + q}u + ${p * q} = 0$, $u = ${p}$ или $${q}$. Больший $x$: $${a}x - ${h} = ${q}$, $x = ${tex(hi)}$.`,
      check: () => { const u = a * val(hi) - h; return eq(u * u - (p + q) * u + p * q, 0) && val(hi) > val(lo); },
    };
  }),
  T('nleq-graph', 'nleq', 2, (r) => {
    const x1 = r.int(-3, 0), x2 = x1 + r.int(2, 4), m = r.pick([1, -1, 2]), h = r.int(x1, x2), f0 = (x: number) => (x - x1) * (x - x2), k = r.int(-3, 3);
    // Парабола y = линейная + (x − x1)(x − x2): пересечения ровно в x1 и x2.
    const L = (x: number) => m * (x - h) + k, f = (x: number) => f0(x) + L(x);
    if ([L(x1), L(x2)].some((y) => Math.abs(y) > 5) || x1 === L(x1) || x2 === L(x2) || Math.min(...curve(f, x1, x2).map((p) => p[1])) < -6) return skip();
    return {
      stem: 'The graphs of a linear equation and a quadratic equation in the $xy$-plane are shown. The system of these two equations has two solutions $(x, y)$. Which of them has the greater value of $x$?',
      figure: { type: 'plot', x: [-6, 6], y: [-6, 6], step: [1, 1], xLabel: '$x$', yLabel: '$y$', lines: [[[-6, L(-6)], [6, L(6)]], curve(f, x1 - 3, x2 + 3)] },
      answer: pt(x2, L(x2)),
      wrong: [[pt(x1, L(x1)), 'Это тоже решение, но $x$ здесь меньше.'], [pt(L(x2), x2), 'Координаты переставлены.'], [pt(0, f(0)), 'Это точка параболы на оси $y$, прямая через неё не проходит.'], [pt(x2, L(x2) + 1), 'Эта точка не лежит на графиках.'], [pt(x2, L(x2) - 1), 'Эта точка не лежит на графиках.']].filter(([p]) => !(p === pt(0, f(0)) && (x1 === 0 || x2 === 0))) as [string, string][],
      explain: `Графики пересекаются в двух точках: ${pt(x1, L(x1))} и ${pt(x2, L(x2))}. Больший $x$ у второй.`,
      check: () => eq(f(x2), L(x2)) && eq(f(x1), L(x1)) && x2 > x1,
    };
  }),
  T('nlf-graph', 'nlf', 1, (r) => {
    const a = r.int(-4, -1), b = r.int(1, 4), s = r.pick([1, -1]), f = (x: number) => s * (x - a) * (x - b);
    if (Math.abs(f((a + b) / 2)) > 7 || a === -b) return skip();
    return {
      stem: 'The graph of $y = f(x)$ is shown. Which of the following could define the function $f$?',
      figure: { type: 'plot', x: [-7, 7], y: [-8, 8], step: [1, 2], xLabel: '$x$', yLabel: '$y$', lines: [curve(f, a - 3, b + 3)], points: [[a, 0], [b, 0]] },
      answer: `$f(x) = ${s < 0 ? '-' : ''}(${lin(1, -a)})(${lin(1, -b)})$`,
      wrong: [[`$f(x) = ${s < 0 ? '-' : ''}(${lin(1, a)})(${lin(1, b)})$`, 'Знаки в скобках противоположны корням.'], [`$f(x) = ${s < 0 ? '' : '-'}(${lin(1, -a)})(${lin(1, -b)})$`, 'Ветви смотрят в другую сторону.'], [`$f(x) = ${s < 0 ? '' : '-'}(${lin(1, a)})(${lin(1, b)})$`, 'И знаки корней, и направление ветвей неверны.']],
      explain: `График пересекает ось $x$ в $${a}$ и $${b}$, значит, множители $(${lin(1, -a)})$ и $(${lin(1, -b)})$. Ветви ${s > 0 ? 'вверх, коэффициент положительный' : 'вниз, коэффициент отрицательный'}.`,
      check: () => eq(f(a), 0) && eq(f(b), 0) && Math.sign(f(b + 1)) === s,
    };
  }),
  T('nlf-expgraph', 'nlf', 2, (r) => {
    const a = r.int(2, 7), b = r.int(2, 5), f = (x: number) => a * b ** x;
    if (f(2) > 100 || a === b) return skip();
    const st = f(2) > 40 ? 10 : 5, top = Math.ceil(f(2) / st) * st;
    return {
      stem: `The graph of the exponential function $f$ in the $xy$-plane is shown, where $y = f(x)$. The graph passes through $(0, ${a})$, $(1, ${a * b})$, and $(2, ${a * b * b})$. Which equation defines $f$?`,
      figure: { type: 'plot', x: [-2, 3], y: [0, top], step: [1, st], xLabel: '$x$', yLabel: '$y$', lines: [curve(f, -2, 2.02)], points: [[0, a], [1, a * b], [2, a * b * b]] },
      answer: `$f(x) = ${a}(${b})^x$`,
      wrong: [[`$f(x) = ${b}(${a})^x$`, 'Начальное значение и основание перепутаны.'], [`$f(x) = (${a * b})^x$`, `При $x = 0$ получится $1$, а не $${a}$.`], [`$f(x) = ${m1(a * b - a, 'x')} + ${a}$`, 'Это прямая: от точки к точке она росла бы на одно и то же число.']],
      explain: `$f(0) = ${a}$ — множитель впереди. Каждый шаг по $x$ умножает $y$ на $${b}$, это основание.`,
      check: () => f(0) === a && f(1) === a * b && f(2) === a * b * b,
    };
  }),
  T('nlf-trans', 'nlf', 3, (r) => {
    const h = r.not(-5, 5, 0), k = r.not(-9, 9, 0), a = r.int(1, 3), p = r.not(-4, 4, 0), q = r.not(-6, 6, 0), y = a * (p - h) ** 2 + k + q;
    if (p === h) return skip();
    const def = `${a === 1 ? '' : a}${sq('x', h)} ${k < 0 ? '-' : '+'} ${Math.abs(k)}`;
    return {
      stem: `The function $f$ is defined by $f(x) = ${def}$, and the function $g$ is defined by $g(x) = f(${lin(1, p)}) ${q < 0 ? '-' : '+'} ${Math.abs(q)}$. What is the $y$-coordinate of the $y$-intercept of the graph of $y = g(x)$ in the $xy$-plane?`,
      answer: y, spr: true,
      wrong: [[a * h * h + k + q, `Сдвиг по $x$ забыт: нужно $f(${p})$, а не $f(0)$.`], [y - q, `Забыто $${q}$ в конце.`], [a * (-p - h) ** 2 + k + q, `Подставлено $f(${-p})$ вместо $f(${p})$.`], [k + q, 'Это $y$ вершины графика $g$.']],
      explain: `$g(0) = f(${p}) ${q < 0 ? '-' : '+'} ${Math.abs(q)}$. $f(${p}) = ${a === 1 ? '' : `${a} \\cdot `}${br(p - h)}^2 ${k < 0 ? '-' : '+'} ${Math.abs(k)} = ${y - q}$, всего $${y}$.`,
      check: () => { const f = (x: number) => a * x * x - 2 * a * h * x + a * h * h + k; return eq(f(0 + p) + q, y); },
    };
  }),
  T('nlf-compose', 'nlf', 2, (r) => {
    const a = r.int(2, 5), b = r.not(-6, 6, 0), c = r.not(-9, 9, 0), x = r.not(-3, 4, 0), u = a * x + b, v = u * u + c;
    return {
      stem: `The functions $f$ and $g$ are defined by $f(x) = ${lin(a, b)}$ and $g(x) = x^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}$. What is the value of $g(f(${x}))$?`,
      answer: v, spr: true,
      wrong: [[a * (x * x + c) + b, `Это $f(g(${x}))$: порядок обратный.`], [u, `Это только $f(${x})$.`], [u * (x * x + c), 'Функции перемножены, а нужно подставить одну в другую.'], [u * 2 + c, 'Квадрат заменён умножением на 2.'], [v - 2 * c, 'Ошибка в знаке последнего слагаемого.']],
      explain: `Сначала внутренняя: $f(${x}) = ${u}$. Потом $g(${u}) = ${br(u)}^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${v}$.`,
      check: () => eq(a * a * x * x + 2 * a * b * x + b * b + c, v),
    };
  }),
  T('nlf-period', 'nlf', 3, (r) => {
    const n = r.pick([2, 3, 4, 6]), p = r.int(2, 9), a = r.int(2, 12) * 100, per = 12 / n, g = nt(1 + p / 100);
    const c = r.pick(['The balance of an account', 'The number of subscribers to a newsletter', 'The value of a stamp collection, in dollars,']);
    return {
      stem: `${c} is ${tt(a)} now and increases by ${p}% every ${n} months. Which expression gives the value $t$ years from now?`,
      answer: `$${nt(a)}(${g})^{${per}t}$`,
      wrong: [[`$${nt(a)}(${g})^{\\frac{t}{${per}}}$`, `Периодов в году $${per}$: на это число умножают, а не делят.`], [`$${nt(a)}(${g})^{${n}t}$`, `$${n}$ — длина периода в месяцах, а не число периодов в году.`], [`$${nt(a)}(${nt(1 + (p * per) / 100)})^{t}$`, 'Проценты нельзя просто сложить: каждый следующий берётся от большей суммы.'], [`$${nt(a)}(${g})^{12t}$`, 'Так было бы при росте каждый месяц.']],
      explain: `Периодов в году $12 \\div ${n} = ${per}$, за $t$ лет их $${per}t$. Каждый умножает на $${g}$.`,
      check: () => { let v = a; for (let i = n; i <= 24; i += n) v *= 1 + p / 100; return eq(v, a * (1 + p / 100) ** (per * 2)); },
    };
  }),
  T('nlf-part', 'nlf', 1, (r) => {
    const p = r.int(3, 30), down = r.pick([true, false]), a = r.int(3, 40) * 50, g = nt(down ? 1 - p / 100 : 1 + p / 100), v = nt(down ? 100 - p : 100 + p);
    const c = r.pick([['the value, in dollars, of a painting', 'years after it was bought', 'value of the painting', 'year'], ['the number of bacteria in a dish', 'hours after an experiment began', 'number of bacteria', 'hour'], ['the number of visitors to a website', 'weeks after it opened', 'number of visitors', 'week']] as const);
    const w = down ? 'decreases' : 'increases', o = down ? 'increases' : 'decreases';
    return {
      stem: `The function $f(t) = ${nt(a)}(${g})^t$ models ${c[0]} $t$ ${c[1]}. Which statement is the best interpretation of $${g}$ in this context?`,
      answer: `Each ${c[3]}, the ${c[2]} ${w} by ${p}%.`,
      wrong: [[`Each ${c[3]}, the ${c[2]} ${w} by ${v}%.`, `$${g}$ — это ${v}% от прошлого значения, а изменение составляет ${p}%.`], [`Each ${c[3]}, the ${c[2]} ${o} by ${p}%.`, `Множитель ${down ? 'меньше' : 'больше'} 1, значение ${down ? 'падает' : 'растёт'}.`], [`Each ${c[3]}, the ${c[2]} ${w} by ${g}.`, 'Это множитель, а не прибавка.']],
      explain: `Каждый шаг умножает на $${g}$, то есть получается ${v}% прошлого значения: ${down ? 'минус' : 'плюс'} ${p}%.`,
      check: () => eq((a * Number(g) - a) / a, (down ? -p : p) / 100),
    };
  }),
  T('nlf-table', 'nlf', 2, (r) => {
    const xs = [-3, -1, 2, 5], z = r.pick(xs), ys = xs.map((x) => (x === z ? 0 : r.not(-9, 9, 0)));
    if (ys.includes(-z) || new Set(ys).size < 4) return skip();
    const at0 = r.not(-9, 9, 0);
    const other = xs.filter((x) => x !== z && x !== -z);
    return {
      stem: `The table shows some values of $x$ and their corresponding values of $p(x)$, where $p$ is a polynomial function. Which of the following must be a factor of $p(x)$?`,
      figure: { type: 'table', head: ['$x$', '$p(x)$'], rows: [...xs.map((x, i) => [x, ys[i]!] as const), [0, at0] as const].sort((a, b) => a[0] - b[0]).map(([x, y]) => [`$${x}$`, `$${y}$`]) },
      answer: `$${lin(1, -z)}$`,
      wrong: [[`$${lin(1, z)}$`, `При $x = ${z}$ эта скобка не ноль.`], [`$${lin(1, -other[0]!)}$`, `$p(${other[0]})$ не равно нулю.`], [`$${lin(1, -at0)}$`, `$${at0}$ — это $p(0)$, а не корень.`], [`$${lin(1, -other[1]!)}$`, `$p(${other[1]})$ не равно нулю.`]],
      explain: `$p(${z}) = 0$, значит, $p(x)$ делится на $${lin(1, -z)}$.`,
      check: () => ys[xs.indexOf(z)] === 0 && ys.filter((y) => y === 0).length === 1,
    };
  }),
  T('nlf-axis', 'nlf', 3, (r) => {
    const p = r.int(-8, 3), q = p + r.int(2, 6) * 2, v = r.not(-20, 20, 0), a = r.pick([1, 2, 3]), h = (p + q) / 2, y = a * (p - h) ** 2 + v;
    if (Math.abs(y) > 99 || h === 0) return skip();
    return {
      stem: `The function $f$ is quadratic, and the minimum value of $f(x)$ is $${v}$. If $f(${p}) = ${y}$ and $f(${q}) = ${y}$, what is the value of $f(${h + 1})$?`,
      answer: a + v, spr: true,
      wrong: [[v, `Минимум достигается при $x = ${h}$, а не при $${h + 1}$.`], [y, `Такое значение только при $x = ${p}$ и $x = ${q}$.`], [a === 1 ? v + 2 : v + 1, 'Коэффициент при квадрате не найден.'], [a, `Забыт минимум $${v}$.`], [y - a, 'Отсчёт идёт от минимума, а не от данной точки.']],
      explain: `Ось симметрии посередине: $x = ${h}$. $f(x) = a${sq('x', h)} ${v < 0 ? '-' : '+'} ${Math.abs(v)}$. Из $f(${p}) = ${y}$: $${(p - h) ** 2}a = ${y - v}$, $a = ${a}$. $f(${h + 1}) = ${a} ${v < 0 ? '-' : '+'} ${Math.abs(v)} = ${a + v}$.`,
      check: () => { const f = (x: number) => a * x * x - 2 * a * h * x + a * h * h + v; return f(p) === y && f(q) === y && f(h + 1) === a + v; },
    };
  }),

  // ---------- Данные ----------
  T('ratio-energy', 'ratio', 2, (r) => {
    const w = r.int(2, 30) * 50, h = r.int(2, 10), d = r.pick([10, 20, 30]), c = r.pick([10, 12, 15, 20, 25]), kwh = (w * h * d) / 1000, cost = (kwh * c) / 100;
    if (eq(cost, d) || String(cost).length > 5) return skip();
    return {
      stem: `A device uses ${tt(w)} watts of power and runs for ${h} hours each day. Electricity costs \\$${(c / 100).toFixed(2)} per kilowatt-hour. What is the cost, in dollars, of running the device for ${d} days? (1 kilowatt = 1,000 watts)`,
      answer: cost, spr: true,
      wrong: [[kwh, 'Это киловатт-часы, осталось умножить на цену.'], [Number((cost / d).toFixed(4)), 'Это цена за один день.'], [Number((cost / h).toFixed(4)), `Забыто, что устройство работает $${h}$ ч в день.`], [cost * 10, 'Ошибка при переводе ватт в киловатты.']],
      explain: `$${nt(w / 1000)}$ кВт $\\cdot ${h}$ ч $\\cdot ${d}$ дн. $= ${nt(kwh)}$ кВт·ч. $${nt(kwh)} \\cdot ${nt(c / 100)} = ${nt(cost)}$.`,
      check: () => eq(((w / 1000) * h * (c / 100)) * d, cost),
    };
  }),
  T('ratio-chain', 'ratio', 3, (r) => {
    const n = r.int(2, 9), s = r.pick([4, 5, 6, 8, 10, 12]), ml = r.pick([250, 330, 500, 750]), per = (3600 / s) * n, L = (per * ml) / 1000;
    if (gcd(n, s) > 1 || !Number.isInteger(L)) return skip();
    return {
      stem: `A machine fills ${n} bottles every ${s} seconds. Each bottle holds ${ml} milliliters. At this rate, how many liters does the machine use in 1 hour? (1 liter = 1,000 milliliters)`,
      answer: L, spr: true,
      wrong: [[L / 60, 'Это за минуту.'], [per, 'Это число бутылок, а не литры.'], [Number(((3600 * n * ml) / 1000).toFixed(3)), `Не учтено, что ${n} бутылок занимают ${s} с, а не одну.`], [(3600 / s) * (ml / 1000), `За ${s} с наполняется ${n} бутылок, а не одна.`]],
      explain: `В часе $3{,}600 \\div ${s} = ${nt(3600 / s)}$ циклов, это $${nt(per)}$ бутылок. $${nt(per)} \\cdot ${nt(ml / 1000)} = ${nt(L)}$ л.`,
      check: () => eq(((L * 1000) / ml / 3600) * s, n),
    };
  }),
  T('pct-over', 'pct', 3, (r) => {
    const p = r.int(11, 39) * 10, m = r.int(2, 24) * 5, more = r.pick([true, false]), k = more ? 1 + p / 100 : p / 100, ans = Number((m * k).toFixed(4));
    return {
      stem: `The number $n$ is ${more ? `${p}% greater than` : `${p}% of`} the number $m$. If $m = ${m}$, what is the value of $n$?`,
      answer: ans, spr: true,
      wrong: [[Number((m * (more ? p / 100 : 1 + p / 100)).toFixed(4)), more ? `Это ${p}% от $m$, а нужно на ${p}% больше: прибавь само $m$.` : `Это на ${p}% больше, а сказано просто «${p}% of».`], [m + p, 'Проценты прибавлены как число.'], [Number((m * (1 + p / 1000)).toFixed(4)), 'Ошибка в запятой.'], [Number((m / k).toFixed(4)), 'Поделено вместо умножения.']],
      explain: more ? `На ${p}% больше — это $100\\% + ${p}\\% = ${100 + p}\\%$. $${nt(k)} \\cdot ${m} = ${nt(ans)}$.` : `${p}% — это множитель $${nt(k)}$. $${nt(k)} \\cdot ${m} = ${nt(ans)}$.`,
      check: () => eq(more ? ((ans - m) / m) * 100 : (ans / m) * 100, p),
    };
  }),
  T('one-bar', 'one', 2, (r) => {
    const labels = [0, 1, 2, 3, 4], f = labels.map(() => r.int(1, 9)), n = f.reduce((a, b) => a + b, 0);
    if (n % 2 === 0) return skip();
    const all = labels.flatMap((x, i) => Array<number>(f[i]!).fill(x)), med = all[(n - 1) / 2]!, mode = labels[f.indexOf(Math.max(...f))]!;
    if ((med === 2 && mode === 2) || f.filter((k) => k === Math.max(...f)).length > 1) return skip();
    const c = r.pick([['books read last month', 'students'], ['pets', 'households'], ['goals scored', 'games']] as const);
    return {
      stem: `The bar graph shows the distribution of the number of ${c[0]} for ${n} ${c[1]}. What is the median number of ${c[0]}?`,
      figure: { type: 'bar', yLabel: `Number of ${c[1]}`, labels: labels.map(String), series: [{ values: f }] },
      answer: med, spr: true,
      wrong: [[mode, 'Это самое частое значение, а не среднее по порядку.'], [2, 'Это середина подписей, а не середина данных.'], [f[med]!, 'Это высота столбца, а не значение.'], [(n + 1) / 2, 'Это номер среднего значения по порядку.'], [med + 1, 'До среднего значения этот столбец не доходит.'], [Math.max(...f), 'Это высота самого большого столбца.']],
      explain: `Всего $${n}$ значений, медиана стоит на ${(n + 1) / 2}-м месте. Складывай столбцы слева, пока не дойдёшь до него: это столбец $${med}$.`,
      check: () => f.slice(0, med).reduce((a, b) => a + b, 0) < (n + 1) / 2 && f.slice(0, med + 1).reduce((a, b) => a + b, 0) >= (n + 1) / 2,
    };
  }),
  T('one-weighted', 'one', 3, (r) => {
    // Размеры u : v, разница средних кратна u + v: тогда общее среднее целое.
    const u = r.int(1, 4), v = r.int(1, 4), g = r.int(4, 9), a = u * g, b = v * g, t = r.pick([-3, -2, -1, 1, 2, 3]), mb = r.int(66, 84), ma = mb + (u + v) * t, all = mb + u * t;
    if (gcd(u, v) > 1 || a === b || ma > 98 || ma < 50) return skip();
    return {
      stem: `In one class, the mean score of ${a} students on a test was ${ma}. In another class, the mean score of ${b} students on the same test was ${mb}. What was the mean score of all ${a + b} students?`,
      answer: all, spr: true,
      wrong: [[(ma + mb) / 2, 'Классы разного размера, среднее двух средних не подходит.'], [ma + mb, 'Средние сложены.'], [Math.round((a * mb + b * ma) / (a + b)) === all ? all + 1 : Math.round((a * mb + b * ma) / (a + b)), 'Числа учеников перепутаны местами.'], [Math.max(ma, mb), 'Это среднее только одного класса.']],
      explain: `Сумма баллов: $${a} \\cdot ${ma} + ${b} \\cdot ${mb} = ${nt(a * ma + b * mb)}$. $${nt(a * ma + b * mb)} \\div ${a + b} = ${all}$.`,
      check: () => eq(mean([...Array<number>(a).fill(ma), ...Array<number>(b).fill(mb)]), all),
    };
  }),
  T('one-outlier', 'one', 3, (r) => {
    const s = r.int(12, 40), mid = s + r.int(3, 4), xs = [s, s + r.int(1, 2), mid, mid, s + r.int(5, 6), s + r.int(7, 8)], out = s + r.int(35, 70);
    const all = [...xs, out], md = (z: number[]) => { const q = [...z].sort((a, b) => a - b), i = q.length >> 1; return q.length % 2 ? q[i]! : (q[i - 1]! + q[i]!) / 2; };
    return {
      stem: `$$${all.join(',\\; ')}$$ The list shows the number of customers in a shop on each of 7 days. If the value ${out} is removed from the list, how do the mean and the median change?`,
      answer: 'The mean decreases, and the median stays the same.',
      wrong: [['Both the mean and the median decrease.', 'Два средних по порядку числа равны, медиана не сдвигается.'], ['The mean stays the same, and the median decreases.', 'Наоборот: среднее зависит от каждого числа, а медиана только от середины.'], ['Both the mean and the median stay the same.', 'Без самого большого числа сумма на одно значение падает заметно сильнее.']],
      explain: `Медиана была $${md(all)}$ и осталась $${md(xs)}$. Среднее было больше, потому что $${out}$ тянуло его вверх.`,
      check: () => md(all) === md(xs) && mean(xs) < mean(all),
    };
  }),
  T('two-above', 'two', 1, (r) => {
    const m = r.int(1, 3), b = r.int(2, 8), xs = [1, 2, 3, 4, 5, 6, 7, 8, 9], d = xs.map(() => r.pick([-3, -2, 2, 3])), up = d.filter((z) => z > 0).length;
    const pts = xs.map((x, i): [number, number] => [x, m * x + b + d[i]! * (0.4 + m * 0.3)]), top = Math.ceil((m * 10 + b + 3) / 5) * 5;
    if (up === xs.length - up || up < 2 || up > 7 || pts.some((p) => p[1] < 0.5)) return skip();
    const above = r.pick([true, false]), ans = above ? up : xs.length - up;
    return {
      stem: `The scatterplot shows the relationship between two variables, $x$ and $y$, for a data set with ${xs.length} values. A line of best fit is also shown. For how many of the ${xs.length} values is the actual value of $y$ ${above ? 'greater' : 'less'} than the value predicted by the line of best fit?`,
      figure: { type: 'plot', x: [0, 10], y: [0, top], step: [1, 5], xLabel: '$x$', yLabel: '$y$', points: pts, lines: [[[0, b], [10, m * 10 + b]]] },
      answer: ans, spr: true,
      wrong: [[xs.length - ans, `Это точки ${above ? 'ниже' : 'выше'} прямой.`], [xs.length, 'Это все точки.'], [ans + 1 === xs.length - ans ? ans + 2 : ans + 1, 'Одна точка посчитана лишний раз.'], [ans - 1 === xs.length - ans ? ans - 2 : ans - 1, 'Одна точка пропущена.']],
      explain: `Прямая — это предсказание. Точек ${above ? 'выше' : 'ниже'} прямой $${ans}$.`,
      check: () => pts.filter(([x, y]) => (above ? y > m * x + b : y < m * x + b)).length === ans,
    };
  }),
  T('two-resid', 'two', 3, (r) => {
    const m = r.pick([1.5, 2, 2.5, 3]), b = r.int(2, 12), x = r.int(2, 9) * 2, e = r.not(-6, 6, 0), y = m * x + b + e;
    const c = r.pick([['the age, in years, of a tree', 'its height, in feet', 'tree', 'height'], ['the number of hours of practice', 'the number of points scored', 'player', 'number of points'], ['the length, in pages, of a report', 'the time, in minutes, needed to read it', 'report', 'reading time']] as const);
    return {
      stem: `A line of best fit for a data set relating $x$, ${c[0]}, and $y$, ${c[1]}, is given by $y = ${m}x + ${b}$. For one ${c[2]} in the data set, $x = ${x}$ and $y = ${nt(y)}$. By how much is the actual value of $y$ ${e > 0 ? 'greater' : 'less'} than the value predicted by the line?`,
      answer: Math.abs(e), spr: true,
      wrong: [[m * x + b, 'Это само предсказание.'], [y, 'Это настоящее значение.'], [Math.abs(y - m * x), `Забыто слагаемое $${b}$.`], [Math.abs(y - x), 'Вычтен $x$, а нужно вычесть предсказанный $y$.'], [Math.abs(e) + b, `Слагаемое $${b}$ учтено с неверным знаком.`]],
      explain: `Предсказание: $${m} \\cdot ${x} + ${b} = ${nt(m * x + b)}$. Разница: $|${nt(y)} - ${nt(m * x + b)}| = ${Math.abs(e)}$.`,
      check: () => eq(y - e, m * x + b),
    };
  }),
  T('two-growth', 'two', 2, (r) => {
    const n = r.int(3, 40) * 10, p = r.int(2, 15), exp = r.pick([true, false]), down = r.pick([true, false]);
    const c = r.pick([['The number of members of a club', 'year', 'members'], ['The amount of a chemical in a pond, in grams,', 'day', 'grams'], ['The number of pages on a website', 'month', 'pages']] as const);
    const kind = (e: boolean, d: boolean) => `${d ? 'Decreasing' : 'Increasing'} ${e ? 'exponential' : 'linear'}`;
    return {
      stem: `${c[0]} is ${n} now. Each ${c[1]}, it ${down ? 'decreases' : 'increases'} by ${exp ? `${p}% of its value the ${c[1]} before` : `${p} ${c[2]}`}. Which type of function best models this relationship over time?`,
      answer: kind(exp, down),
      wrong: [[kind(!exp, down), exp ? 'Процент берётся каждый раз от нового числа, поэтому изменение не постоянное.' : `Каждый раз меняется на одно и то же число, $${p}$: это прямая.`], [kind(exp, !down), 'Направление перепутано.'], [kind(!exp, !down), 'Неверны и направление, и вид функции.']],
      explain: exp ? `Одинаковый процент — это умножение на одно и то же число: экспонента.` : 'Одинаковая прибавка или убыль — прямая.',
      check: () => { const s = down ? -1 : 1, f = (v: number) => (exp ? v * (1 + (s * p) / 100) : v + s * p), a = f(n), b = f(a); return exp ? eq(a / n, b / a) : eq(a - n, b - a); },
    };
  }),
  T('prob-add', 'prob', 3, (r) => {
    const q = r.int(3, 8), p = r.int(1, q - 1), red = r.int(2, 14), tot = r.int(red + 3, 40);
    // Добавляем x красных: (red + x)/(tot + x) = p/q.
    const x = (p * tot - q * red) / (q - p);
    if (gcd(p, q) > 1 || !Number.isInteger(x) || x < 2 || x > 40) return skip();
    return {
      stem: `A box contains ${tot} marbles, ${red} of which are red. Only red marbles are then added to the box, and the probability of selecting a red marble at random becomes $\\dfrac{${p}}{${q}}$. How many red marbles were added?`,
      answer: x, spr: true,
      wrong: [[red + x, 'Это все красные шары вместе с прежними.'], [tot + x, 'Это все шары в коробке.'], [F(p * tot, q), 'Забыто, что общее число шаров тоже выросло.'], [F(p * tot - q * red, q), 'Забыто, что добавленные шары входят и в общее число.'], [x + 1, 'Ошибка на единицу: проверь подстановкой.']],
      explain: `$\\dfrac{${red} + x}{${tot} + x} = \\dfrac{${p}}{${q}}$. Тогда $${q}(${red} + x) = ${p}(${tot} + x)$ и $x = ${x}$.`,
      check: () => eq((red + x) / (tot + x), p / q),
    };
  }),
  T('infr-size', 'infr', 3, (r) => {
    const n = r.int(2, 9) * 50, p = r.int(25, 70), e = r.int(3, 8), k = r.pick([3, 4, 5]);
    const c = r.pick(['voters in one county', 'subscribers to one magazine', 'students at one university']);
    return {
      stem: `A researcher surveyed ${n} ${c} selected at random and estimated that ${p}% of all ${c} support a proposal, with an associated margin of error of ${e}%. A second researcher surveys ${tt(n * k)} ${c} selected at random in the same way. Which of the following is most likely true of the second survey?`,
      answer: `Its margin of error will be less than ${e}%.`,
      wrong: [[`Its margin of error will be greater than ${e}%.`, 'Чем больше выборка, тем точнее оценка.'], [`Its estimate will be greater than ${p}%.`, 'Размер выборки не сдвигает оценку в одну сторону.'], [`Its estimate will be exactly ${p}%.`, 'Другая случайная выборка почти никогда не даст ровно то же число.']],
      explain: `Случайная выборка в $${k}$ раз больше, поэтому погрешность меньше.`,
      check: () => Math.sqrt((p * (100 - p)) / (n * k)) < Math.sqrt((p * (100 - p)) / n),
    };
  }),

  // ---------- Геометрия ----------
  T('area-sphere', 'area', 2, (r) => {
    const s = r.int(1, 6) * 3, V = (4 * s ** 3) / 3, byD = r.pick([true, false]);
    return {
      stem: `A sphere has a ${byD ? `diameter of ${2 * s}` : `radius of ${s}`} centimeters. The volume of the sphere, in cubic centimeters, is $k\\pi$, where $k$ is a constant. What is the value of $k$?`,
      answer: V, spr: true,
      wrong: [[s ** 3, 'Забыт множитель $\\frac{4}{3}$.'], [4 * s * s, 'Это площадь поверхности.'], [(4 * (2 * s) ** 3) / 3, 'Вместо радиуса взят диаметр.'], [(4 * s * s) / 3, 'Радиус надо возвести в куб.']],
      explain: `${byD ? `Радиус $${s}$. ` : ''}$\\frac{4}{3} \\cdot ${s}^3 = ${nt(V)}$.`,
      check: () => { let v = 0; const N = 4000; for (let i = 0; i < N; i++) { const z = -s + (2 * s * (i + 0.5)) / N; v += (s * s - z * z) * ((2 * s) / N); } return Math.abs(v - V) < V * 1e-5; },
    };
  }),
  T('area-prism', 'area', 3, (r) => {
    const a = r.int(2, 9), h = r.int(2, 14), V = a * a * h, S = 2 * a * a + 4 * a * h;
    if (a === h) return skip();
    return {
      stem: `A right rectangular prism has a square base with side length ${a} inches. The volume of the prism is ${tt(V)} cubic inches. What is the surface area, in square inches, of the prism?`,
      answer: S, spr: true,
      wrong: [[4 * a * h, 'Забыты два основания.'], [a * a + 4 * a * h, 'Оснований два, а не одно.'], [6 * a * a, 'Это поверхность куба, а высота здесь другая.'], [h, 'Это высота.'], [2 * a * a + 2 * a * h, 'Боковых граней четыре.']],
      explain: `Высота $${nt(V)} \\div ${a * a} = ${h}$. Два основания: $${2 * a * a}$, четыре боковые грани: $${4 * a * h}$. Вместе $${S}$.`,
      check: () => { const faces = [[a, a], [a, a], [a, h], [a, h], [a, h], [a, h]]; return faces.reduce((s, [x, y]) => s + x! * y!, 0) === S && a * a * h === V; },
    };
  }),
  T('area-density', 'area', 3, (r) => {
    const e = r.int(2, 9), d = r.pick([0.5, 2, 3, 4, 5, 8]), M = e ** 3 * d;
    const c = r.pick(['wood', 'plastic', 'stone', 'metal']);
    return {
      stem: `A solid cube of ${c} has a mass of ${tt(M)} grams. The density of the ${c} is ${d} grams per cubic centimeter. What is the length, in centimeters, of one edge of the cube?`,
      answer: e, spr: true,
      wrong: [[e ** 3, 'Это объём, осталось извлечь кубический корень.'], [e * e, 'Это площадь одной грани.'], [Number((M * d).toFixed(3)), 'Массу делят на плотность, а не умножают.'], [Number((e ** 3 / 3).toFixed(3)), 'Кубический корень — не деление на 3.']],
      explain: `Объём $${nt(M)} \\div ${d} = ${e ** 3}$ см³. Ребро $\\sqrt[3]{${e ** 3}} = ${e}$.`,
      check: () => eq(e * e * e * d, M),
    };
  }),
  T('ang-vertical', 'ang', 1, (r) => {
    const x = r.int(8, 30), a = r.int(2, 5), c = r.int(1, a - 1), b = r.not(-20, 30, 0), d = a * x + b - c * x, ang = a * x + b;
    if (d === 0 || ang < 20 || ang > 160 || ang === 90 || Math.abs(d) > 90) return skip();
    return {
      stem: `Two lines intersect, forming two pairs of vertical angles. In one of these pairs, the measures of the angles are $(${lin(a, b)})°$ and $(${lin(c, d)})°$. What is the value of $x$?`,
      answer: x, spr: true,
      wrong: [[ang, 'Это величина угла, а не $x$.'], [F(180 - b - d, a + c), 'Вертикальные углы равны, а не дают в сумме $180°$.'], [F(90 - b - d, a + c), 'Эти углы не дополняют друг друга до $90°$.'], [180 - ang, 'Это соседний угол.']],
      explain: `Вертикальные углы равны: $${lin(a, b)} = ${lin(c, d)}$. $${m1(a - c, 'x')} = ${d - b}$, $x = ${x}$.`,
      check: () => a * x + b === c * x + d,
    };
  }),
  T('ang-nested', 'ang', 3, (r) => {
    const k = r.pick([[2, 1], [3, 1], [3, 2], [4, 1], [5, 2], [4, 3], [5, 3]] as const), u = r.int(2, 6), s = r.int(2, 7), AD = k[1] * u, DB = (k[0] - k[1]) * u, DE = k[1] * s, BC = k[0] * s;
    if (AD === DB && DE === DB) return skip();
    return {
      stem: `In the figure, $\\overline{DE}$ is parallel to $\\overline{BC}$. If $AD = ${AD}$, $DB = ${DB}$, and $DE = ${DE}$, what is the length of $\\overline{BC}$?`,
      figure: { type: 'geo', w: 280, h: 190, polys: [[[120, 25], [35, 160], [245, 160]]], segs: [[77.5, 92.5, 182.5, 92.5]], labels: [[120, 11, '$A$'], [21, 168, '$B$'], [259, 168, '$C$'], [62, 90, '$D$'], [197, 90, '$E$']] },
      answer: BC, spr: true,
      wrong: [[F(DE * DB, AD), 'Отношение взято к $DB$, а стороне $DE$ соответствует отрезок $AD$ внутри целой стороны $AB$.'], [DE + DB, 'Стороны подобных треугольников умножают, а не прибавляют.'], [F(DE * AD, AD + DB), 'Отношение перевёрнуто.'], [AD + DB, 'Это $AB$.'], [2 * DE, 'Так было бы, если бы $D$ была серединой.']],
      explain: `Треугольники $ADE$ и $ABC$ подобны. $AB = ${AD} + ${DB} = ${AD + DB}$, поэтому $BC = ${DE} \\cdot \\dfrac{${AD + DB}}{${AD}} = ${BC}$.`,
      check: () => eq(BC / DE, (AD + DB) / AD),
    };
  }),
  T('ang-poly', 'ang', 2, (r) => {
    const a = r.int(6, 14) * 10, b = r.int(5, 15) * 10 - 5, c = r.int(5, 14) * 10, d = 360 - a - b - c;
    if (d < 30 || d > 170 || [a, b, c].includes(d)) return skip();
    return {
      stem: `The measures of three interior angles of a quadrilateral are $${a}°$, $${b}°$, and $${c}°$. What is the measure, in degrees, of the fourth interior angle?`,
      answer: d, spr: true,
      wrong: [[Math.abs(180 - a), 'Это смежный с первым углом.'], [540 - a - b - c, 'Это сумма для пятиугольника.'], [90, 'Углы четырёхугольника не обязаны быть прямыми.'], [360 - a - b, 'Третий угол забыт.']],
      explain: `Четырёхугольник делится на два треугольника: сумма углов $360°$. $360 - ${a} - ${b} - ${c} = ${d}$.`,
      check: () => a + b + c + d === 2 * 180,
    };
  }),
  T('trig-equi', 'trig', 3, (r) => {
    const s = r.int(2, 12) * 2, back = r.pick([true, false]), h = s / 2;
    const rt = (k: ReturnType<typeof F>) => (typeof k === 'number' ? `$${m1(k, '\\sqrt{3}')}$` : `$\\dfrac{${m1(k.n, '\\sqrt{3}')}}{${k.d}}$`);
    return back ? {
      stem: `The height of an equilateral triangle is $${m1(h, '\\sqrt{3}')}$ centimeters. What is the perimeter, in centimeters, of the triangle?`,
      answer: 3 * s, spr: true,
      wrong: [[s, 'Это одна сторона.'], [3 * h, 'Половина стороны принята за сторону.'], [s * h, 'Это часть формулы площади.'], [6 * s, 'Сторона удвоена лишний раз.']],
      explain: `Высота делит треугольник на два с углами $30°$, $60°$, $90°$: половина стороны $${h}$, сторона $${s}$. Периметр $3 \\cdot ${s} = ${3 * s}$.`,
      check: () => eq(Math.sqrt(s * s - (s / 2) ** 2), h * Math.sqrt(3)),
    } : {
      stem: `The perimeter of an equilateral triangle is ${3 * s} centimeters. What is the height, in centimeters, of the triangle?`,
      answer: rt(h),
      wrong: [[rt(s), 'Это в два раза больше: высота выходит из середины стороны.'], [`$${h}$`, 'Это половина стороны, а не высота.'], [rt(F(s, 3)), 'В этом треугольнике высота — длинный катет, на $\\sqrt{3}$ умножают.'], [rt(3 * h), 'Взят весь периметр вместо стороны.']],
      explain: `Сторона $${s}$. Высота — катет напротив $60°$ при гипотенузе $${s}$: $${h}\\sqrt{3}$.`.replace('$1\\sqrt', '$\\sqrt'),
      check: () => eq(Math.sqrt(s * s - (s / 2) ** 2), h * Math.sqrt(3)),
    };
  }),
  T('trig-diag', 'trig', 2, (r) => {
    const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const), k = r.int(1, 4), w = a * k, l = b * k, d = c * k, area = r.pick([true, false]);
    return {
      stem: `A rectangle has a width of ${w} meters and a diagonal of ${d} meters. What is the ${area ? 'area, in square meters,' : 'perimeter, in meters,'} of the rectangle?`,
      answer: area ? w * l : 2 * (w + l), spr: true,
      wrong: [[area ? w * d : 2 * (w + d), 'Диагональ принята за длину.'], [area ? 2 * (w + l) : w * l, area ? 'Это периметр.' : 'Это площадь.'], [area ? F(w * l, 2) : w + l, area ? 'Это половина прямоугольника, треугольник.' : 'Сложены только две стороны из четырёх.'], [l, 'Это длина, нужен ещё один шаг.']],
      explain: `Длина: $\\sqrt{${d}^2 - ${w}^2} = ${l}$. ${area ? `Площадь $${w} \\cdot ${l} = ${w * l}$` : `Периметр $2(${w} + ${l}) = ${2 * (w + l)}$`}.`,
      check: () => w * w + l * l === d * d,
    };
  }),
  T('trig-similar', 'trig', 3, (r) => {
    const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const), k = r.int(2, 6), sin = r.pick([true, false]);
    const [n, o] = sin ? [a, b] : [b, a];
    return {
      stem: `Triangle $ABC$ is similar to triangle $DEF$, where $A$ corresponds to $D$ and angles $C$ and $F$ are right angles. The lengths of the sides of triangle $ABC$ are $BC = ${a * k}$, $AC = ${b * k}$, and $AB = ${c * k}$. What is the value of $\\${sin ? 'sin' : 'cos'} D$?`,
      answer: F(n, c), spr: true,
      wrong: [[F(o, c), sin ? 'Это косинус: нужен противолежащий катет.' : 'Это синус: нужен прилежащий катет.'], [F(a, b), 'Это тангенс.'], [F(b, a), 'Это тангенс другого угла.'], [F(c, n), 'Дробь перевёрнута.']],
      explain: `Углы $A$ и $D$ равны, размер треугольника на синус и косинус не влияет. ${sin ? 'Против угла $A$' : 'К углу $A$ прилежит'} ${sin ? 'лежит' : 'катет'} $${sin ? 'BC' : 'AC'} = ${n * k}$, гипотенуза $${c * k}$: $${tex(F(n, c))}$.`,
      check: () => { const A = Math.atan2(a * k, b * k); return eq(sin ? Math.sin(A) : Math.cos(A), n / c); },
    };
  }),
  T('circ-move', 'circ', 2, (r) => {
    const h = r.not(-8, 8, 0), k = r.not(-8, 8, 0), R = r.int(2, 9), d = r.int(2, 7), dir = r.pick(['up', 'down', 'left', 'right'] as const);
    const H = h + (dir === 'right' ? d : dir === 'left' ? -d : 0), K = k + (dir === 'up' ? d : dir === 'down' ? -d : 0), hor = H !== h;
    const c = (x: number, y: number, q: number) => `$${sq('x', x)} + ${sq('y', y)} = ${q}$`;
    return {
      stem: `The graph of ${c(h, k, R * R)} in the $xy$-plane is a circle. The circle is translated ${d} units ${dir}. Which equation represents the resulting circle?`,
      answer: c(H, K, R * R),
      wrong: [[c(hor ? 2 * h - H : h, hor ? k : 2 * k - K, R * R), 'Сдвиг сделан в обратную сторону.'], [c(hor ? h : h + (K - k), hor ? k + (H - h) : k, R * R), 'Сдвинута не та координата.'], [c(H, K, (R + d) ** 2), 'При сдвиге радиус не меняется.'], [c(h, k, R * R + d), 'Правая часть — квадрат радиуса, сдвиг её не трогает.']],
      explain: `Центр был $(${h}, ${k})$, стал $(${H}, ${K})$. В уравнении координаты центра стоят с противоположным знаком, радиус прежний.`,
      check: () => { const p = [h + R, k], q = [p[0]! + H - h, p[1]! + K - k]; return eq((q[0]! - H) ** 2 + (q[1]! - K) ** 2, R * R); },
    };
  }),
  T('circ-diam', 'circ', 3, (r) => {
    const h = r.int(-5, 5), k = r.int(-5, 5), dx = r.int(1, 6), dy = r.int(1, 6), R2 = dx * dx + dy * dy;
    return {
      stem: `In the $xy$-plane, the points $(${h - dx}, ${k - dy})$ and $(${h + dx}, ${k + dy})$ are the endpoints of a diameter of a circle. An equation of the circle is $(x - h)^2 + (y - k)^2 = c$, where $h$, $k$, and $c$ are constants. What is the value of $c$?`,
      answer: R2, spr: true,
      wrong: [[4 * R2, 'Это квадрат диаметра, а нужен квадрат радиуса.'], [2 * R2, 'Квадрат диаметра делят на 4, а не на 2.'], [dx + dy, 'Катеты надо возвести в квадрат.'], [h + k, 'Это сумма координат центра.']],
      explain: `Центр посередине: $(${h}, ${k})$. До конца диаметра $${dx}$ по горизонтали и $${dy}$ по вертикали: $c = r^2 = ${dx}^2 + ${dy}^2 = ${R2}$.`,
      check: () => eq(((2 * dx) ** 2 + (2 * dy) ** 2) / 4, R2),
    };
  }),
  T('circ-inscribed', 'circ', 2, (r) => {
    const a = r.int(12, 80), c = 2 * a, back = r.pick([true, false]);
    if (c === 90 || a === 60 || a === 45) return skip();
    return {
      stem: `Points $A$, $B$, and $C$ lie on a circle with center $O$, and $C$ lies on the major arc $AB$. The measure of angle $${back ? 'ACB' : 'AOB'}$ is $${back ? a : c}°$. What is the measure, in degrees, of angle $${back ? 'AOB' : 'ACB'}$?`,
      answer: back ? c : a, spr: true,
      wrong: [[back ? F(a, 2) : 2 * c, 'Отношение перевёрнуто: центральный угол вдвое больше вписанного.'], [back ? a : c, 'Эти углы не равны: вершина одного в центре, другого на окружности.'], [180 - (back ? a : c), 'Эти углы не дополняют друг друга до $180°$.'], [360 - (back ? c : 2 * c), 'Это дуга с другой стороны.']],
      explain: `Углы опираются на одну дугу $AB$: центральный вдвое больше вписанного. ${back ? `$2 \\cdot ${a} = ${c}$` : `$${c} \\div 2 = ${a}$`}.`,
      check: () => { const t = (c * Math.PI) / 180, A = [1, 0], B = [Math.cos(t), Math.sin(t)], C = [Math.cos(t / 2 + Math.PI), Math.sin(t / 2 + Math.PI)], u = [A[0]! - C[0]!, A[1]! - C[1]!], v = [B[0]! - C[0]!, B[1]! - C[1]!]; return Math.abs((Math.acos((u[0]! * v[0]! + u[1]! * v[1]!) / (Math.hypot(u[0]!, u[1]!) * Math.hypot(v[0]!, v[1]!))) * 180) / Math.PI - a) < 1e-6; },
    };
  }),
  T('circ-torad', 'circ', 2, (r) => {
    const d = r.int(2, 23) * 15, a = F(d, 180);
    if (d === 180) return skip();
    const p = (v: ReturnType<typeof F>) => (typeof v === 'number' ? `$${m1(v, '\\pi')}$` : `$\\dfrac{${m1(v.n, '\\pi')}}{${v.d}}$`);
    return {
      stem: `The measure of an angle is $${d}°$. What is the measure of the angle, in radians?`,
      answer: p(a),
      wrong: [[p(F(d, 360)), 'Полный круг — это $2\\pi$, а $\\pi$ — это $180°$.'], [p(F(d, 90)), 'На $90°$ приходится $\\frac{\\pi}{2}$.'], [p(F(180, d)), 'Дробь перевёрнута.'], [p(F(2 * d, 180)), 'Лишний множитель 2.']],
      explain: `$180° = \\pi$, поэтому $${d}° = \\dfrac{${d}}{180}\\pi = ${p(a).slice(1, -1)}$.`,
      check: () => eq(val(a) * 180, d),
    };
  }),
  T('sys-shop', 'sys', 1, (r) => {
    const a = r.int(2, 9), b = r.int(a + 2, 18), x = r.int(3, 20), y = r.int(3, 20), c = r.pick([['notebooks', 'folders'], ['apples', 'melons'], ['pens', 'markers']] as const);
    if (x === y) return skip();
    const S = (p: string, q: string) => `$\\begin{aligned} ${p} \\\\ ${q} \\end{aligned}$`;
    return {
      stem: `A customer bought $x$ ${c[0]} for \\$${a} each and $y$ ${c[1]} for \\$${b} each. The customer bought ${x + y} items in all and paid a total of \\$${a * x + b * y}. Which system of equations represents this situation?`,
      answer: S(`x + y &= ${x + y}`, `${lin2(a, b)} &= ${a * x + b * y}`),
      wrong: [[S(`x + y &= ${a * x + b * y}`, `${lin2(a, b)} &= ${x + y}`), 'Количество и стоимость перепутаны местами.'], [S(`x + y &= ${x + y}`, `${lin2(b, a)} &= ${a * x + b * y}`), 'Цены поставлены не к тем товарам.'], [S(`xy &= ${x + y}`, `${lin2(a, b)} &= ${a * x + b * y}`), 'Количества складывают, а не перемножают.']],
      explain: `Штук всего: $x + y = ${x + y}$. Денег: $${lin2(a, b)} = ${a * x + b * y}$.`,
      check: () => !eq(b * x + a * y, a * x + b * y),
    };
  }),
];
