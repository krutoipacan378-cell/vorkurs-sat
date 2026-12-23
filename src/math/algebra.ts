import { F, T, eq, gcd, lin, lin2, nt, tex, tt, val, type Template } from './kit.ts';

export const algebra: Template[] = [
  // ---------- Линейные уравнения ----------
  T('lin1-solve', 'lin1', 1, (r) => {
    const a = r.int(3, 12), x = r.not(-9, 14, 0, 1), b = r.not(-20, 25, 0), c = a * x + b;
    return {
      stem: `If $${lin(a, b)} = ${nt(c)}$, what is the value of $x$?`,
      answer: x, spr: true,
      wrong: [[F(c + b, a), 'Свободный член перенесён без смены знака.'], [c - b, 'Забыто деление на коэффициент при $x$.'], [-x, 'Потерян знак.'], [x + 1, 'Ошибка в вычислении.']],
      explain: `Вычитаем $${nt(b)}$ из обеих частей: $${a}x = ${nt(c - b)}$. Делим на $${a}$: $x = ${x}$.`,
      check: () => a * x + b === c,
    };
  }),
  T('lin1-value', 'lin1', 1, (r) => {
    const a = r.int(2, 9), k = r.int(2, 5), x = r.int(2, 12), b = r.int(1, 15), m = r.not(-9, 9, 0), c = a * x + b, ans = k * a * x + m;
    return {
      stem: `If $${lin(a, b)} = ${nt(c)}$, what is the value of $${lin(k * a, m)}$?`,
      answer: ans, spr: true,
      wrong: [[x, `Это значение $x$, а спрашивают $${lin(k * a, m)}$.`], [k * c + m, `Умножено на $${k}$ до того, как вычли $${b}$.`], [k * a * x, `Забыто слагаемое $${m}$.`], [k * c, 'Умножена вся правая часть.']],
      explain: `$${a}x = ${c - b}$. Умножаем на $${k}$: $${k * a}x = ${k * (c - b)}$. Тогда $${lin(k * a, m)} = ${ans}$. Сам $x$ искать не нужно.`,
      check: () => { const x0 = (c - b) / a; return eq(k * a * x0 + m, ans); },
    };
  }),
  T('lin1-both', 'lin1', 2, (r) => {
    const a = r.int(3, 9), c = r.not(2, 8, a), x = r.not(-8, 9, 0), b = r.not(-7, 7, 0), d = a * (x + b) - c * x;
    return {
      stem: `$$${a}(${lin(1, b)}) = ${lin(c, d)}$$\n\nWhat value of $x$ is the solution to the given equation?`,
      answer: x, spr: true,
      wrong: [[F(d - b, a - c), `Скобка раскрыта неверно: $${a}$ умножили только на $x$.`], [-x, 'Потерян знак при переносе.'], [F(d + a * b, a - c), `Слагаемое $${a * b}$ перенесено без смены знака.`], [F(d - a * b, a + c), 'Коэффициенты при $x$ сложены вместо вычитания.']],
      explain: `Раскрываем скобки: $${lin(a, a * b)} = ${lin(c, d)}$. Собираем $x$ слева: $${lin(a - c, 0)} = ${nt(d - a * b)}$, откуда $x = ${x}$.`,
      check: () => a * (x + b) === c * x + d,
    };
  }),
  T('lin1-frac', 'lin1', 2, (r) => {
    const b = r.int(2, 6), d = r.not(3, 9, b), k = r.int(2, 6) * r.sign();
    // (x+a)/b = (x+c)/d = k
    const x = r.int(-8, 12), a = b * k - x, c = d * k - x;
    return {
      stem: `$$\\frac{${lin(1, a)}}{${b}} = \\frac{${lin(1, c)}}{${d}}$$\n\nWhat value of $x$ satisfies the given equation?`,
      answer: x, spr: true,
      wrong: [[-x, 'Потерян знак.'], [F(b * a - d * c, d - b), 'Перемножено не крест-накрест.'], [k, 'Это значение каждой дроби, а не $x$.'], [x + d - b, 'Ошибка при переносе.']],
      explain: `Умножаем крест-накрест: $${d}(${lin(1, a)}) = ${b}(${lin(1, c)})$, то есть $${lin(d, d * a)} = ${lin(b, b * c)}$. Отсюда $${lin(d - b, 0)} = ${nt(b * c - d * a)}$ и $x = ${x}$.`,
      check: () => eq((x + a) / b, (x + c) / d),
    };
  }),
  T('lin1-nosol', 'lin1', 3, (r) => {
    const a = r.int(2, 7), b = r.not(-9, 9, 0), m = r.int(2, 6), c = r.not(-20, 20, 0, a * b), k = a + m;
    return {
      stem: `$$${a}(${lin(1, b)}) + ${m}x = kx ${c < 0 ? '-' : '+'} ${Math.abs(c)}$$\n\nIn the given equation, $k$ is a constant. The equation has no solution. What is the value of $k$?`,
      answer: k, spr: true,
      wrong: [[a, `Не учтено слагаемое $${m}x$.`], [m, `Не учтён $x$ из скобки.`], [a * m, 'Коэффициенты перемножены, а их надо сложить.'], [-k, 'Потерян знак.']],
      explain: `Слева $${lin(k, a * b)}$. Решений нет, когда коэффициенты при $x$ равны, а свободные члены разные. $${nt(a * b)} \\ne ${nt(c)}$, значит $k = ${k}$.`,
      check: () => a * b !== c && [0, 1, 5].every((x) => eq(a * (x + b) + m * x - k * x, a * b)),
    };
  }),
  T('lin1-inf', 'lin1', 3, (r) => {
    const a = r.int(2, 6), b = r.not(-6, 8, 0), c = r.not(-9, 9, 0), k = r.int(2, 4), ans = k * (a * b + c);
    return {
      stem: `$$${k * a}x + p = ${k}\\left(${a}(${lin(1, b)}) ${c < 0 ? '-' : '+'} ${Math.abs(c)}\\right)$$\n\nIn the given equation, $p$ is a constant. The equation has infinitely many solutions. What is the value of $p$?`,
      answer: ans, spr: true,
      wrong: [[a * b + c, `Забыт общий множитель $${k}$.`], [k * a * b + c, `Множитель $${k}$ применён только к первому слагаемому.`], [k * a * b, `Потеряно слагаемое $${c}$.`], [k * (b + c), `Скобка $(${lin(1, b)})$ не умножена на $${a}$.`]],
      explain: `Бесконечно много решений бывает, когда части совпадают полностью. Справа: $${k}(${lin(a, a * b + c)}) = ${lin(k * a, ans)}$. Значит, $p = ${nt(ans)}$.`,
      check: () => [-3, 0, 2, 7].every((x) => eq(k * a * x + ans, k * (a * (x + b) + c))),
    };
  }),
  T('lin1-word', 'lin1', 1, (r) => {
    const [who, unit, thing] = r.pick([['A plumber', 'hour', 'visit'], ['A bike shop', 'day', 'rental'], ['A photographer', 'hour', 'session'], ['A tutor', 'hour', 'home visit']] as const);
    const fee = r.int(3, 12) * 5, rate = r.int(4, 15) * 3, h = r.int(3, 9), tot = fee + rate * h;
    return {
      stem: `${who} charges a one-time fee of \\$${fee} plus \\$${rate} per ${unit} for each ${thing}. If the total charge for one ${thing} was \\$${tt(tot)}, for how many ${unit}s was the customer charged?`,
      answer: h, spr: true,
      wrong: [[F(tot + fee, rate), 'Разовый платёж прибавлен, а его надо вычесть.'], [h + 1, 'Ошибка в вычислении.'], [h - 1, 'Ошибка в вычислении.'], [h + 2, 'Ошибка в вычислении.']],
      explain: `$${fee} + ${rate}h = ${nt(tot)}$, поэтому $${rate}h = ${nt(tot - fee)}$ и $h = ${h}$.`,
      check: () => { let s = fee, i = 0; while (s < tot) { s += rate; i++; } return s === tot && i === h; },
    };
  }),

  // ---------- Прямые ----------
  T('lin2-slope', 'lin2', 1, (r) => {
    const x1 = r.int(-6, 4), dx = r.int(2, 7), dy = r.not(-9, 9, 0, dx, -dx), y1 = r.int(-7, 9), x2 = x1 + dx, y2 = y1 + dy;
    return {
      stem: `In the $xy$-plane, line $\\ell$ passes through the points $(${x1}, ${y1})$ and $(${x2}, ${y2})$. What is the slope of line $\\ell$?`,
      answer: F(dy, dx), spr: true,
      wrong: [[F(dx, dy), 'Перевёрнута дробь: делить надо изменение $y$ на изменение $x$.'], [F(-dy, dx), 'Точки взяты в разном порядке сверху и снизу.'], [F(-dx, dy), 'Это наклон перпендикулярной прямой.']],
      explain: `$\\dfrac{${y2} - (${y1})}{${x2} - (${x1})} = \\dfrac{${dy}}{${dx}}${gcd(dy, dx) > 1 ? ` = ${tex(F(dy, dx))}` : ''}$.`,
      check: () => eq(y1 + val(F(dy, dx)) * (x2 - x1), y2),
    };
  }),
  T('lin2-meaning', 'lin2', 1, (r) => {
    const [a, b] = [r.int(3, 9), r.int(11, 18)], t = a * r.int(4, 9) + b * r.int(3, 7);
    const c = r.pick([['notebooks', 'binders', 'A school store sold', 'dollars', 'price'], ['small boxes', 'large boxes', 'A truck is loaded with', 'pounds', 'weight'], ['short videos', 'long videos', 'A student edited', 'minutes', 'length']] as const);
    const ask = r.pick([0, 1] as const), v = ask ? b : a, name = c[ask], o = ask ? a : b;
    return {
      stem: `${c[2]} $x$ ${c[0]} and $y$ ${c[1]}, for a total of ${t} ${c[3]}. The equation $${lin2(a, b)} = ${t}$ represents this situation. What is the best interpretation of $${v}$ in this context?`,
      answer: `The ${c[4]}, in ${c[3]}, of each of the ${name}`,
      wrong: [[`The number of ${name}`, `Количество обозначено буквой $${ask ? 'y' : 'x'}$, а не числом $${v}$.`], [`The total ${c[4]}, in ${c[3]}, of all the ${name}`, `Общая сумма — это $${v}${ask ? 'y' : 'x'}$.`], [`The ${c[4]}, in ${c[3]}, of each of the ${c[ask ? 0 : 1]}`, `Этой величине соответствует число $${o}$.`]],
      explain: `В слагаемом $${v}${ask ? 'y' : 'x'}$ буква — количество, а множитель $${v}$ — величина на одну штуку.`,
      check: () => v !== o,
    };
  }),
  T('lin2-perp', 'lin2', 2, (r) => {
    const p = r.int(2, 5), q = r.pick([1, 3, 7].filter((z) => gcd(z, p) === 1)), k = r.not(-3, 3, 0), y0 = r.int(-8, 8), b = r.not(-9, 9, 0);
    // данная: y = -(p/q)x + b; перпендикулярная: y = (q/p)x + ans через (p k, y0)
    const x0 = p * k, ans = y0 - q * k;
    return {
      stem: `Line $j$ is defined by $y = -\\dfrac{${p}}{${q}}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$. Line $k$ is perpendicular to line $j$ in the $xy$-plane and passes through the point $(${x0}, ${y0})$. What is the $y$-coordinate of the $y$-intercept of line $k$?`.replace(/\\dfrac\{(\d+)\}\{1\}/, '$1'),
      answer: ans, spr: true,
      wrong: [[F(y0 * q + p * x0, q), 'Взят наклон самой прямой $j$: это параллельная прямая.'], [y0 + q * k, 'Наклон взят с неверным знаком.'], [b, 'Это пересечение прямой $j$ с осью $y$.'], [y0, 'Точка не лежит на оси $y$.']],
      explain: `Наклон перпендикуляра обратный и с другим знаком: $${tex(F(q, p))}$. Подставляем точку: $${y0} = ${tex(F(q, p))} \\cdot (${x0}) + c$, откуда $c = ${ans}$.`,
      check: () => { const m = (y0 - ans) / x0; return eq(m * (-p / q), -1); },
    };
  }),
  T('lin2-parallel', 'lin2', 2, (r) => {
    const a = r.int(2, 9), b = r.not(2, 9, a), c = r.int(5, 40), x1 = b * r.not(-3, 3, 0), y1 = r.int(-6, 9), x2 = x1 + b * r.int(1, 3), y2 = y1 - (a * (x2 - x1)) / b;
    return {
      stem: `In the $xy$-plane, line $m$ is parallel to the line $${lin2(a, b)} = ${c}$. Line $m$ passes through the points $(${x1}, ${y1})$ and $(${x2}, d)$. What is the value of $d$?`,
      answer: y2, spr: true,
      wrong: [[y1 + (a * (x2 - x1)) / b, 'Потерян минус у наклона.'], [F(y1 * a - b * (x2 - x1), a), 'Перевёрнута дробь наклона.'], [F(y1 * a + b * (x2 - x1), a), 'Взят наклон перпендикулярной прямой.'], [y1, 'Прямая не горизонтальна.']],
      explain: `Наклон прямой $${lin2(a, b)} = ${c}$ равен $${tex(F(-a, b))}$. От первой точки ко второй $x$ растёт на $${x2 - x1}$, значит $y$ меняется на $${tex(F(-a, b))} \\cdot ${x2 - x1} = ${y2 - y1}$. $d = ${y2}$.`,
      check: () => eq(a * x1 + b * y1, a * x2 + b * y2),
    };
  }),
  T('lin2-table', 'lin2', 3, (r) => {
    const m = r.not(-5, 5, 0, 1, -1), xi = r.not(-7, 9, 0), s = r.int(1, 4), h = r.int(2, 4), xs = [xi + s, xi + s + h, xi + s + 2 * h], ys = xs.map((x) => m * (x - xi));
    return {
      stem: `The table shows three values of $x$ and their corresponding values of $y$. There is a linear relationship between $x$ and $y$. The graph of this relationship in the $xy$-plane crosses the $x$-axis at $(a, 0)$. What is the value of $a$?`,
      figure: { type: 'table', head: ['$x$', '$y$'], rows: xs.map((x, i) => [`$${x}$`, `$${ys[i]}$`]) },
      answer: xi, spr: true,
      wrong: [[-m * xi, 'Это пересечение с осью $y$.'], [-xi, 'Потерян знак.'], [m, 'Это наклон прямой.'], [xs[0]! - h, 'Сделан один шаг таблицы назад, но $y$ там ещё не ноль.']],
      explain: `Наклон: $\\dfrac{${ys[1]} - (${ys[0]})}{${xs[1]} - (${xs[0]})} = ${m}$. От точки $(${xs[0]}, ${ys[0]})$ до $y = 0$: $x = ${xs[0]} - \\dfrac{${ys[0]}}{${m}} = ${xi}$.`,
      check: () => { const k = (ys[2]! - ys[0]!) / (xs[2]! - xs[0]!); return eq(ys[1]! + k * (xi - xs[1]!), 0); },
    };
  }),
  T('lin2-shift', 'lin2', 3, (r) => {
    const m = r.int(2, 6), xi = r.not(-6, 6, 0), d = m * r.int(1, 4), b = -m * xi + d;
    return {
      stem: `The graph of $y = ${lin(m, b)}$ in the $xy$-plane is translated down $${d}$ units. What is the $x$-coordinate of the $x$-intercept of the resulting graph?`,
      answer: xi, spr: true,
      wrong: [[F(-b, m), 'Сдвиг не учтён.'], [F(-(b + d), m), 'График сдвинут вверх, а не вниз.'], [b - d, 'Это пересечение с осью $y$.'], [-xi, 'Потерян знак.']],
      explain: `После сдвига вниз: $y = ${lin(m, b - d)}$. При $y = 0$: $x = ${xi}$.`,
      check: () => m * xi + b - d === 0,
    };
  }),

  // ---------- Линейные функции ----------
  T('linf-eval', 'linf', 1, (r) => {
    const a = r.not(-9, 9, 0, 1, -1), b = r.not(-15, 15, 0), x = r.not(-6, 8, 0, 1), y = a * x + b;
    return {
      stem: `The function $f$ is defined by $f(x) = ${lin(a, b)}$. What is the value of $f(${x})$?`,
      answer: y, spr: true,
      wrong: [[a * x - b, 'Свободный член взят с другим знаком.'], [a + x + b, 'Коэффициент сложен с $x$, а не умножен.'], [-a * x + b, 'Потерян знак при умножении.'], [a * (x + b), `Умножено и число $${b}$.`]],
      explain: `$f(${x}) = ${a}\\cdot(${x}) ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${y}$.`,
      check: () => { let s = b; for (let i = 0; i < Math.abs(x); i++) s += x > 0 ? a : -a; return s === y; },
    };
  }),
  T('linf-two', 'linf', 2, (r) => {
    const m = r.not(-7, 8, 0, 1), b = r.int(-12, 15), p = r.int(1, 4), q = p + r.int(2, 5), t = q + r.int(2, 8), f = (x: number) => m * x + b;
    return {
      stem: `For the linear function $f$, $f(${p}) = ${f(p)}$ and $f(${q}) = ${f(q)}$. What is the value of $f(${t})$?`,
      answer: f(t), spr: true,
      wrong: [[f(q) + (t - q), 'Наклон принят за $1$.'], [m * t, 'Забыт свободный член.'], [f(p) + f(q), 'Значения сложены, но $f$ так не работает.'], [f(t) + m, 'Лишний шаг.'], [f(t) - m, 'Не хватает одного шага.']],
      explain: `Наклон $\\dfrac{${f(q)} - (${f(p)})}{${q} - ${p}} = ${m}$. От $x = ${q}$ до $x = ${t}$ ещё $${t - q}$: $${f(q)} + ${m < 0 ? `(${m})` : m} \\cdot ${t - q} = ${f(t)}$.`,
      check: () => eq((f(t) - f(p)) / (t - p), (f(q) - f(p)) / (q - p)),
    };
  }),
  T('linf-meaning', 'linf', 1, (r) => {
    const [noun, unit, verb, letter] = r.pick([['water in a tank', 'gallons', 'is drained', 'G'], ['charge left in a battery', 'watt-hours', 'is used', 'C'], ['sand in a hopper', 'kilograms', 'is poured out', 'S']] as const);
    const m = r.int(3, 18), b = m * r.int(12, 30), first = r.pick([true, false]);
    return {
      stem: `The function $${letter}(t) = ${nt(b)} - ${m}t$ gives the amount of ${noun}, in ${unit}, $t$ minutes after it starts to be emptied. What is the best interpretation of $${first ? nt(b) : m}$ in this context?`,
      answer: first ? `The amount, in ${unit}, at the start` : `The amount, in ${unit}, that ${verb} each minute`,
      wrong: [
        [first ? `The amount, in ${unit}, that ${verb} each minute` : `The amount, in ${unit}, at the start`, first ? `Это смысл числа $${m}$.` : `Это смысл числа $${nt(b)}$.`],
        ['The number of minutes until it is empty', `Время до опустошения равно $${nt(b)} \\div ${m} = ${b / m}$ минут.`],
        [`The amount, in ${unit}, left after $${m}$ minutes`, `Остаток через $${m}$ минут пришлось бы вычислять: $${letter}(${m}) = ${nt(b - m * m)}$.`],
      ],
      explain: first ? `При $t = 0$ получается $${letter}(0) = ${nt(b)}$ — начальное количество.` : `Каждую минуту значение уменьшается на $${m}$ — это скорость расхода.`,
      check: () => b - m * 0 === b && b - m * 1 === b - m,
    };
  }),
  T('linf-build', 'linf', 2, (r) => {
    const inc = r.int(1, 5), base = r.int(8, 25) * 4, n = r.int(5, 15), start = r.int(2, 6);
    const c = r.pick([['A gym', 'members', 'month'], ['A library', 'online subscribers', 'week'], ['A garden club', 'volunteers', 'season']] as const);
    const step = inc * 3, b = base - step * start;
    const f = (a: number, k: number) => `$f(x) = ${lin(a, k)}$`;
    return {
      stem: `${c[0]} had ${base} ${c[1]} at the end of ${c[2]} ${start}. The number of ${c[1]} increased by ${step} each ${c[2]} after that. Which function $f$ gives the number of ${c[1]} at the end of ${c[2]} $x$, where $x \\ge ${start}$?`,
      answer: f(step, b),
      wrong: [[f(step, base), `Число $${base}$ относится к $x = ${start}$, а не к $x = 0$.`], [f(step, base + step * start), 'Поправка на начальный номер взята с неверным знаком.'], [f(base, step), 'Перепутаны начальное количество и прирост.'], [f(step, b + n), 'Не проходит через начальную точку.']],
      explain: `Прирост $${step}$ — наклон. При $x = ${start}$ должно быть $${base}$: $${step} \\cdot ${start} + b = ${base}$, $b = ${b}$.`,
      check: () => step * start + b === base && step * (start + 1) + b === base + step,
    };
  }),
  T('linf-step', 'linf', 3, (r) => {
    const m = r.not(-6, 7, 0, 1), c = r.int(2, 6), d = m * c, p = r.int(2, 6), v = r.int(-10, 20), k = r.int(3, 7), ans = v + m * k;
    return {
      stem: `The function $f$ is linear. For all values of $x$, $f(x + ${c}) - f(x) = ${d}$. If $f(${p}) = ${v}$, what is the value of $f(${p + k})$?`,
      answer: ans, spr: true,
      wrong: [[v + d, `Это $f(${p + c})$.`], [v + d * k, `Прирост $${d}$ приходится на каждые $${c}$ по $x$, а не на $1$.`], [v + k, 'Наклон принят за $1$.'], [m * (p + k), 'Не учтено начальное значение.']],
      explain: `На каждые $${c}$ по $x$ приходится прирост $${d}$, значит наклон $${m}$. $f(${p + k}) = ${v} + ${m < 0 ? `(${m})` : m} \\cdot ${k} = ${ans}$.`,
      check: () => { const b = v - m * p, f = (x: number) => m * x + b; return f(10 + c) - f(10) === d && f(p) === v && f(p + k) === ans; },
    };
  }),

  // ---------- Системы ----------
  T('sys-sub', 'sys', 1, (r) => {
    const x = r.not(-5, 9, 0), m = r.int(2, 6), y = m * x, a = r.int(1, 5), b = r.int(1, 4), c = a * x + b * y;
    const ask = r.pick(['x', 'y'] as const), ans = ask === 'x' ? x : y;
    return {
      stem: `$$\\begin{aligned} y &= ${m}x \\\\ ${lin2(a, b)} &= ${c} \\end{aligned}$$\n\nThe solution to the given system of equations is $(x, y)$. What is the value of $${ask}$?`,
      answer: ans, spr: true,
      wrong: [[ask === 'x' ? y : x, `Это значение $${ask === 'x' ? 'y' : 'x'}$.`], [-ans, 'Потерян знак.'], [x + y, 'Это сумма $x + y$.'], [F(c, a + b), `Вместо $y$ подставлен $x$ без множителя $${m}$.`]],
      explain: `Подставляем $y = ${m}x$: $${lin2(a, b).replace('y', `(${m}x)`)} = ${c}$, то есть $${a + b * m}x = ${c}$ и $x = ${x}$, $y = ${y}$.`,
      check: () => y === m * x && a * x + b * y === c,
    };
  }),
  T('sys-solve', 'sys', 2, (r) => {
    const x = r.not(-6, 9, 0), y = r.not(-6, 9, 0, x), a = r.int(2, 6), b = r.int(2, 5), c = r.int(2, 6) , d = -r.int(1, 5);
    const e = a * x + b * y, f = c * x + d * y;
    return {
      stem: `$$\\begin{aligned} ${lin2(a, b)} &= ${e} \\\\ ${lin2(c, d)} &= ${f} \\end{aligned}$$\n\nIf $(x, y)$ is the solution to the given system of equations, what is the value of $x + y$?`,
      answer: x + y, spr: true,
      wrong: [[x, 'Это только $x$.'], [y, 'Это только $y$.'], [x - y, 'Это разность, а не сумма.'], [x * y, 'Это произведение.']],
      explain: `Уравниваем коэффициенты при $y$: первое уравнение умножаем на $${-d}$, второе на $${b}$ и складываем: $${-d * a + b * c}x = ${-d * e + b * f}$, $x = ${x}$. Тогда $y = ${y}$, сумма $${x + y}$.`,
      check: () => { const D = a * d - b * c; return D !== 0 && eq((e * d - b * f) / D + (a * f - e * c) / D, x + y); },
    };
  }),
  T('sys-combo', 'sys', 2, (r) => {
    const x = r.int(-4, 9), y = r.not(-4, 9, x), a = r.int(2, 7), b = r.int(1, 6), c = r.int(1, 6), d = r.int(2, 7);
    const e = a * x + b * y, f = c * x + d * y, p = a + c, q = b + d;
    return {
      stem: `$$\\begin{aligned} ${lin2(a, b)} &= ${e} \\\\ ${lin2(c, d)} &= ${f} \\end{aligned}$$\n\nThe solution to the given system of equations is $(x, y)$. What is the value of $${lin2(p, q)}$?`,
      answer: e + f, spr: true,
      wrong: [[e - f, 'Уравнения вычтены, а нужно сложить.'], [x + y, 'Это $x + y$ без коэффициентов.'], [e * f, 'Правые части перемножены.'], [e + f + p, 'Ошибка в вычислении.'], [e, 'Это правая часть первого уравнения.']],
      explain: `Коэффициенты в вопросе — суммы коэффициентов уравнений. Складываем уравнения: $${lin2(p, q)} = ${e} + ${f < 0 ? `(${f})` : f} = ${e + f}$.`,
      check: () => p * x + q * y === e + f,
    };
  }),
  T('sys-word', 'sys', 2, (r) => {
    const [ev, A, B] = r.pick([['a school play', 'student tickets', 'adult tickets'], ['a bake sale', 'cookies', 'muffins'], ['a craft fair', 'bracelets', 'necklaces']] as const);
    const p = r.int(3, 7), q = p + r.int(2, 6), a = r.int(25, 90), b = r.not(15, 70, a), n = a + b, t = p * a + q * b;
    return {
      stem: `At ${ev}, ${A} sold for \\$${p} each and ${B} sold for \\$${q} each. A total of ${n} ${A} and ${B} were sold for \\$${tt(t)}. How many ${A} were sold?`,
      answer: a, spr: true,
      wrong: [[b, `Это количество второго товара (${B}).`], [n / 2, 'Предположено, что обоих поровну.'], [F(t, p + q), 'Общая сумма поделена на сумму цен.'], [a + q, 'Ошибка в вычислении.']],
      explain: `$a + b = ${n}$, $${p}a + ${q}b = ${nt(t)}$. Если бы все стоили \\$${q}, вышло бы \\$${tt(q * n)}: лишние \\$${tt(q * n - t)} дают $a = ${q * n - t} \\div ${q - p} = ${a}$.`,
      check: () => { let c = 0, s = -1; for (let i = 0; i <= n; i++) if (p * i + q * (n - i) === t) { c++; s = i; } return c === 1 && s === a; },
    };
  }),
  T('sys-nosol', 'sys', 3, (r) => {
    const a = r.int(2, 7), b = r.not(2, 9, a), k = r.pick([2, 3, 4, -2, -3]), c = r.int(3, 20), f = r.not(-30, 40, k * c, 0), ans = k * a;
    return {
      stem: `$$\\begin{aligned} ${lin2(a, b)} &= ${c} \\\\ px ${k * b < 0 ? '-' : '+'} ${Math.abs(k * b)}y &= ${f} \\end{aligned}$$\n\nIn the given system of equations, $p$ is a constant. If the system has no solution, what is the value of $p$?`,
      answer: ans, spr: true,
      wrong: [[a, `Коэффициенты при $y$ отличаются в $${k}$ раза, это надо учесть.`], [-ans, 'Потерян знак.'], [F(a, k), 'Поделено вместо умножения.'], [a + k * b - b, 'К коэффициенту прибавлена разность, а нужно отношение.']],
      explain: `Прямые параллельны, когда коэффициенты пропорциональны: $\\dfrac{p}{${a}} = \\dfrac{${k * b}}{${b}} = ${k}$, поэтому $p = ${ans}$. Правые части в той же пропорции не стоят, значит прямые не совпадают.`,
      check: () => a * k * b - b * ans === 0 && k * c !== f,
    };
  }),
  T('sys-inf', 'sys', 3, (r) => {
    const a = r.int(2, 6), b = r.not(-7, 7, 0), c = r.int(2, 9), k = r.int(2, 5), ans = k * b + k * c;
    return {
      stem: `$$\\begin{aligned} ${lin2(a, b)} &= ${c} \\\\ ${k * a}x + my &= n \\end{aligned}$$\n\nIn the given system of equations, $m$ and $n$ are constants. The system has infinitely many solutions. What is the value of $m + n$?`,
      answer: ans, spr: true,
      wrong: [[b + c, `Второе уравнение не умножено на $${k}$.`], [k * b, 'Это только $m$.'], [k * c, 'Это только $n$.'], [k * c - k * b, 'Вычтено вместо сложения.']],
      explain: `Второе уравнение — это первое, умноженное на $${k}$: $m = ${k * b}$, $n = ${k * c}$. Сумма $${ans}$.`,
      check: () => [0, 1, -4].every((x) => { const y = (c - a * x) / b; return eq(k * a * x + k * b * y, k * c); }) && k * b + k * c === ans,
    };
  }),

  // ---------- Неравенства ----------
  T('ineq-max', 'ineq', 1, (r) => {
    const w = r.int(12, 45), own = r.int(10, 40) * 10, k = r.int(5, 25), rem = r.int(1, w - 1), cap = own + w * k + rem;
    const c = r.pick([['An elevator', 'boxes', 'The operator and equipment weigh'], ['A small boat', 'crates', 'The crew and fuel weigh'], ['A cargo lift', 'cases', 'The platform weighs']] as const);
    return {
      stem: `${c[0]} can carry at most ${tt(cap)} pounds. ${c[2]} ${own} pounds, and each of the ${c[1]} weighs ${w} pounds. What is the greatest number of ${c[1]} that can be carried at one time?`,
      answer: k, spr: true,
      wrong: [[k + 1, 'Округлено вверх: предел уже превышен.'], [Math.floor(cap / w), `Не вычтены ${own} фунтов.`], [k - 1, 'Можно взять ещё одну штуку.'], [Math.floor((cap + own) / w), 'Собственный вес прибавлен, а не вычтен.']],
      explain: `$${own} + ${w}n \\le ${nt(cap)}$, $n \\le ${tex(Number(((cap - own) / w).toFixed(2)))}$. Наибольшее целое: $${k}$.`,
      check: () => own + w * k <= cap && own + w * (k + 1) > cap,
    };
  }),
  T('ineq-system', 'ineq', 2, (r) => {
    const n = r.int(8, 20), p = r.int(9, 14), q = p + r.int(3, 8), t = Math.round((n * (p + q)) / 2 / 10) * 10;
    const c = r.pick([['walking dogs', 'mowing lawns'], ['tutoring', 'coaching'], ['babysitting', 'gardening']] as const);
    const sys = (l1: string, l2: string) => `$\\begin{aligned} ${l1} \\\\ ${l2} \\end{aligned}$`;
    return {
      stem: `Nadia earns \\$${p} per hour ${c[0]} and \\$${q} per hour ${c[1]}. She can work no more than ${n} hours this week and wants to earn at least \\$${t}. If she spends $x$ hours ${c[0]} and $y$ hours ${c[1]}, which system of inequalities represents this situation?`,
      answer: sys(`x + y &\\le ${n}`, `${lin2(p, q)} &\\ge ${t}`),
      wrong: [
        [sys(`x + y &\\ge ${n}`, `${lin2(p, q)} &\\le ${t}`), 'Оба знака перевёрнуты: часов не больше, а денег не меньше.'],
        [sys(`x + y &\\le ${n}`, `${lin2(p, q)} &\\le ${t}`), '«At least» значит $\\ge$.'],
        [sys(`${lin2(p, q)} &\\le ${n}`, `x + y &\\ge ${t}`), 'Часы и деньги перепутаны местами.'],
      ],
      explain: `Часы: $x + y \\le ${n}$ («no more than»). Деньги: $${lin2(p, q)} \\ge ${t}$ («at least»).`,
      check: () => p < q && t > 0 && q * n >= t,
    };
  }),
  T('ineq-point', 'ineq', 2, (r) => {
    const m = r.int(1, 3), b = r.int(-4, 4), n = -r.int(1, 3), c = b + r.int(6, 12);
    const ok = (x: number, y: number) => y > m * x + b && y < n * x + c;
    const pts: [number, number][] = [];
    for (let x = -4; x <= 6; x++) for (let y = -8; y <= 16; y++) pts.push([x, y]);
    const good = r.pick(pts.filter((p) => ok(...p)));
    const only1 = r.pick(pts.filter(([x, y]) => y > m * x + b && !(y < n * x + c)));
    const only2 = r.pick(pts.filter(([x, y]) => !(y > m * x + b) && y < n * x + c));
    const none = r.pick(pts.filter(([x, y]) => !(y > m * x + b) && !(y < n * x + c)).concat([[8, 5]]));
    const s = ([x, y]: [number, number]) => `$(${x}, ${y})$`;
    return {
      stem: `$$\\begin{aligned} y &> ${lin(m, b)} \\\\ y &< ${lin(n, c)} \\end{aligned}$$\n\nWhich point $(x, y)$ is a solution to the given system of inequalities in the $xy$-plane?`,
      answer: s(good),
      wrong: [[s(only1), 'Не выполнено второе неравенство.'], [s(only2), 'Не выполнено первое неравенство.'], [s(none), 'Не выполнено ни одно из неравенств.']],
      explain: `Подставляем $${s(good).slice(1, -1)}$: $${good[1]} > ${m * good[0] + b}$ и $${good[1]} < ${n * good[0] + c}$ — оба верны.`,
      check: () => ok(...good) && ![only1, only2, none].some((p) => ok(...p)),
    };
  }),
  T('ineq-budget', 'ineq', 2, (r) => {
    const setup = r.int(4, 15) * 10, each = r.int(6, 24), price = each + r.int(5, 18), goal = r.int(10, 40) * 10, n = Math.ceil((goal + setup) / (price - each));
    return {
      stem: `A student club pays \\$${setup} to set up a design and \\$${each} for each T-shirt it prints. It sells the T-shirts for \\$${price} each. What is the least number of T-shirts the club must print and sell to make a profit of at least \\$${goal}?`,
      answer: n, spr: true,
      wrong: [[n - 1, 'Прибыль чуть меньше нужной: округлять надо вверх.'], [Math.ceil(goal / (price - each)), `Не учтены \\$${setup} за подготовку.`], [Math.ceil((goal + setup) / price), 'Не вычтена стоимость печати каждой футболки.'], [Math.ceil((goal - setup) / (price - each)), 'Стоимость подготовки вычтена, а её надо прибавить к цели.']],
      explain: `Прибыль: $${price - each}n - ${setup} \\ge ${goal}$, значит $n \\ge ${tex(Number(((goal + setup) / (price - each)).toFixed(2)))}$. Наименьшее целое: $${n}$.`,
      check: () => { const pr = (k: number) => price * k - each * k - setup; return pr(n) >= goal && pr(n - 1) < goal; },
    };
  }),
  T('ineq-corner', 'ineq', 3, (r) => {
    const m = r.int(2, 5), x0 = r.int(2, 8), b = r.int(-6, 9), y0 = m * x0 + b, n = -r.int(1, 4), c = y0 - n * x0;
    return {
      stem: `$$\\begin{aligned} y &\\ge ${lin(m, b)} \\\\ y &\\le ${lin(n, c)} \\end{aligned}$$\n\nIn the $xy$-plane, the point $(a, b)$ lies in the solution set of the given system of inequalities. What is the greatest possible value of $a$?`,
      answer: x0, spr: true,
      wrong: [[y0, 'Это координата $y$ точки пересечения.'], [F(c, -n), 'Это пересечение второй прямой с осью $x$.'], [F(c - b, m), `Коэффициент $${n}$ не учтён.`], [c - b, 'Забыто деление на разность коэффициентов.']],
      explain: `Нужно $${lin(m, b)} \\le ${lin(n, c)}$, то есть $${m - n}x \\le ${c - b}$ и $x \\le ${x0}$. Значение достигается в точке пересечения прямых.`,
      check: () => { const gap = (x: number) => n * x + c - (m * x + b); return gap(x0) === 0 && gap(x0 + 0.01) < 0 && gap(x0 - 1) > 0; },
    };
  }),
];
