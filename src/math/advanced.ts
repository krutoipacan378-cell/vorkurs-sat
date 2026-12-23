import { F, T, eq, gcd, lin, nt, poly, tex, val, type Template } from './kit.ts';

const same = (f: (x: number) => number, g: (x: number) => number, xs = [-3.3, -1.2, 0.7, 2.4, 5.1]) => xs.every((x) => eq(f(x), g(x)));
const sg = (x: number) => `${x < 0 ? '-' : '+'} ${nt(Math.abs(x))}`;
const br = (x: number) => (x < 0 ? `(${x})` : `${x}`);

export const advanced: Template[] = [
  // ---------- Равносильные выражения ----------
  T('expr-expand', 'expr', 1, (r) => {
    const a = r.int(2, 5), b = r.not(-7, 7, 0), c = r.int(2, 4), d = r.not(-7, 7, 0, b);
    const m = a * d + b * c;
    return {
      stem: `Which expression is equivalent to $(${lin(a, b)})(${lin(c, d)})$?`,
      answer: `$${poly([a * c, m, b * d])}$`,
      wrong: [[`$${poly([a * c, 0, b * d])}$`, 'Потеряны средние слагаемые.'], [`$${poly([a * c, a * d - b * c, b * d])}$`, 'Ошибка в знаке среднего слагаемого.'], [`$${poly([a * c, b + d, b * d])}$`, 'Средний коэффициент посчитан без $' + a + '$ и $' + c + '$.'], [`$${poly([a * c, m, -b * d])}$`, 'Неверный знак свободного члена.']],
      explain: `$${a}x \\cdot ${c}x = ${a * c}x^2$; средние: $${lin(a * d, 0)}$ и $${lin(b * c, 0)}$, вместе $${m === 0 ? 0 : lin(m, 0)}$; свободный член $${b * d}$.`,
      check: () => same((x) => (a * x + b) * (c * x + d), (x) => a * c * x * x + m * x + b * d),
    };
  }),
  T('expr-factor', 'expr', 1, (r) => {
    const k = r.int(2, 6), a = r.int(2, 9);
    return {
      stem: `Which expression is equivalent to $${k}x^2 - ${k * a * a}$?`,
      answer: `$${k}(x - ${a})(x + ${a})$`,
      wrong: [[`$${k}(x - ${a})^2$`, `При раскрытии появится слагаемое $-${2 * k * a}x$.`], [`$${k}(x - ${a * a})(x + ${a * a})$`, `Нужен корень из $${a * a}$, а не само число.`], [`$(x - ${k * a})(x + ${k * a})$`, `Потерян множитель $${k}$ при $x^2$.`]],
      explain: `Выносим $${k}$: $${k}(x^2 - ${a * a})$. Дальше разность квадратов: $${k}(x - ${a})(x + ${a})$.`,
      check: () => same((x) => k * x * x - k * a * a, (x) => k * (x - a) * (x + a)),
    };
  }),
  T('expr-subtract', 'expr', 1, (r) => {
    const a = r.int(4, 9), b = r.not(-9, 9, 0), c = r.not(-9, 9, 0), d = r.int(1, a - 1), e = r.not(-9, 9, 0), f = r.not(-9, 9, 0);
    return {
      stem: `Which expression is equivalent to $(${poly([a, b, c])}) - (${poly([d, e, f])})$?`,
      answer: `$${poly([a - d, b - e, c - f])}$`,
      wrong: [[`$${poly([a - d, b + e, c + f])}$`, 'Минус перед скобкой применён только к первому слагаемому.'], [`$${poly([a + d, b + e, c + f])}$`, 'Многочлены сложены.'], [`$${poly([a - d, b - e, c + f])}$`, 'Знак последнего слагаемого не изменён.'], [`$${poly([a - d, b + e, c - f])}$`, 'Знак среднего слагаемого не изменён.']],
      explain: `Минус меняет знак каждого слагаемого во второй скобке: $${a} - ${d} = ${a - d}$, $${b} - ${br(e)} = ${b - e}$, $${c} - ${br(f)} = ${c - f}$.`,
      check: () => same((x) => a * x * x + b * x + c - (d * x * x + e * x + f), (x) => (a - d) * x * x + (b - e) * x + c - f),
    };
  }),
  T('expr-radical', 'expr', 2, (r) => {
    const n = r.pick([3, 4, 5]), m = r.not(2, 7, n), p = r.int(2, 4), k = r.int(2, 3), c = k ** n;
    if (gcd(m, n) > 1) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    return {
      stem: `Which expression is equivalent to $\\sqrt[${n}]{${c}x^{${m}}y^{${n * p}}}$, where $x > 0$ and $y > 0$?`,
      answer: `$${k}x^{\\frac{${m}}{${n}}}y^{${p}}$`,
      wrong: [[`$${k}x^{\\frac{${n}}{${m}}}y^{${p}}$`, 'Дробь в показателе перевёрнута.'], [`$${c}x^{\\frac{${m}}{${n}}}y^{${p}}$`, `Из $${c}$ корень не извлечён.`], [`$${k}x^{${m}}y^{${p}}$`, 'Показатель при $x$ не поделён на степень корня.'], [`$${k}x^{\\frac{${m}}{${n}}}y^{${n * p - n}}$`, 'Из показателя вычли, а надо делить.']],
      explain: `Корень степени $${n}$ — это показатель $\\frac{1}{${n}}$: $${c}^{1/${n}} = ${k}$, $x^{${m}/${n}}$, $y^{${n * p}/${n}} = y^{${p}}$.`,
      check: () => eq(Math.pow(c * 1.7 ** m * 1.3 ** (n * p), 1 / n), k * 1.7 ** (m / n) * 1.3 ** p),
    };
  }),
  T('expr-powers', 'expr', 2, (r) => {
    const a = r.int(2, 6), b = r.int(2, 5), c = r.int(2, 4), d = r.int(2, 7), k = a * c + b - d;
    return {
      stem: `The expression $\\dfrac{(x^{${a}})^{${c}} \\cdot x^{${b}}}{x^{${d}}}$, where $x > 1$, is equivalent to $x^k$. What is the value of $k$?`,
      answer: k, spr: true,
      wrong: [[a + c + b - d, 'При возведении степени в степень показатели перемножают, а не складывают.'], [a * c * b - d, 'При умножении степеней показатели складывают.'], [a * c + b + d, 'При делении показатель вычитают.'], [a * (c + b) - d, 'Общая степень относится только к первой скобке.']],
      explain: `$(x^{${a}})^{${c}} = x^{${a * c}}$. Умножение: $${a * c} + ${b} = ${a * c + b}$. Деление: $${a * c + b} - ${d} = ${k}$.`,
      check: () => eq(((1.3 ** a) ** c * 1.3 ** b) / 1.3 ** d, 1.3 ** k),
    };
  }),
  T('expr-coef', 'expr', 2, (r) => {
    const a = r.int(2, 6), b = r.not(-8, 8, 0), c = r.int(2, 6), d = r.not(-8, 8, 0), k = a * d + b * c;
    return {
      stem: `The expression $(${lin(a, b)})(${lin(c, d)})$ can be rewritten as $${a * c}x^2 + kx ${sg(b * d)}$, where $k$ is a constant. What is the value of $k$?`,
      answer: k, spr: true,
      wrong: [[b + d, `Не учтены коэффициенты $${a}$ и $${c}$.`], [a * d - b * c, 'Одно из произведений взято с неверным знаком.'], [a * b + c * d, 'Перемножены числа внутри одной скобки.'], [b * d, 'Это свободный член.']],
      explain: `$k$ складывается из двух произведений: $${a} \\cdot ${br(d)} + ${br(b)} \\cdot ${c} = ${k}$.`,
      check: () => eq((a + b) * (c + d), a * c + k + b * d),
    };
  }),
  T('expr-rational', 'expr', 3, (r) => {
    const a = r.int(2, 6), b = r.not(1, 7, 0), c = r.int(2, 6), d = r.not(-7, 7, 0, b);
    const num = [a + c, a * d + c * b], den = `(${lin(1, b)})(${lin(1, d)})`;
    const g = (n: string, e: string) => `$\\dfrac{${n}}{${e}}$`;
    return {
      stem: `Which expression is equivalent to $\\dfrac{${a}}{${lin(1, b)}} + \\dfrac{${c}}{${lin(1, d)}}$, where $x > ${Math.max(-b, -d)}$?`,
      answer: g(poly(num), den),
      wrong: [[g(`${a + c}`, poly([2, b + d])), 'Дроби так не складывают: сложены числители и знаменатели.'], [g(`${a + c}`, den), 'Числители не домножены на недостающие множители.'], [g(poly([a + c, a * b + c * d]), den), 'Каждый числитель домножен на свой знаменатель, а надо на чужой.']],
      explain: `Общий знаменатель $${den}$. Числитель: $${a}(${lin(1, d)}) + ${c}(${lin(1, b)}) = ${poly(num)}$.`,
      check: () => same((x) => a / (x + b) + c / (x + d), (x) => (num[0]! * x + num[1]!) / ((x + b) * (x + d)), [8.3, 9.1, 12.7]),
    };
  }),
  T('expr-remainder', 'expr', 3, (r) => {
    const p = r.int(2, 5), q = r.not(-8, 8, 0), d = r.not(-5, 6, 0), R = r.not(-12, 14, 0), b = q + p * d, c = q * d + R;
    return {
      stem: `The expression $\\dfrac{${poly([p, b, c])}}{${lin(1, d)}}$ is equivalent to $${lin(p, q)} + \\dfrac{r}{${lin(1, d)}}$, where $r$ is a constant and $x \\ne ${-d}$. What is the value of $r$?`,
      answer: R, spr: true,
      wrong: [[c, 'Это свободный член числителя, из него надо вычесть $' + q * d + '$.'], [-R, 'Потерян знак.'], [c + q * d, 'Произведение прибавлено, а не вычтено.'], [p * d * d + b * d + c, `Подставлено $x = ${d}$ вместо $x = ${-d}$.`]],
      explain: `Остаток от деления равен значению числителя при $x = ${-d}$: $${p} \\cdot ${d * d} ${sg(-b * d)} ${sg(c)} = ${R}$.`,
      check: () => same((x) => (p * x * x + b * x + c) / (x + d), (x) => p * x + q + R / (x + d), [7.3, 9.9, 20.2]),
    };
  }),

  // ---------- Нелинейные уравнения ----------
  T('nleq-factor', 'nleq', 1, (r) => {
    const p = r.int(2, 11), q = r.not(-11, -1, -p), b = -(p + q), c = p * q;
    return {
      stem: `$$${poly([1, b, c])} = 0$$\n\nWhat is the positive solution to the given equation?`,
      answer: p, spr: true,
      wrong: [[-q, `Корень $${q}$ отрицательный: знаки множителей перепутаны.`], [-c, 'Это свободный член.'], [Math.abs(b), 'Это коэффициент при $x$.'], [p - q, 'Это расстояние между корнями.'], [p + 1, 'Ошибка в вычислении.']],
      explain: `Раскладываем: $(x - ${p})(x + ${-q}) = 0$. Корни $${p}$ и $${q}$, положительный — $${p}$.`,
      check: () => p * p + b * p + c === 0 && p > 0 && q < 0,
    };
  }),
  T('nleq-onesol', 'nleq', 2, (r) => {
    const a = r.int(1, 5), h = r.not(-7, 7, 0), b = -2 * a * h, c = a * h * h;
    return {
      stem: `$$${poly([a, b, 0])} + c = 0$$\n\nIn the given equation, $c$ is a constant. The equation has exactly one real solution. What is the value of $c$?`,
      answer: c, spr: true,
      wrong: [[b * b, 'Это $b^2$; его ещё делят на $4a$.'], [-c, 'Потерян знак.'], [h, 'Это сам корень уравнения.'], [F(b * b, 2 * a), 'Поделено на $2a$ вместо $4a$.'], [2 * c, 'Ошибка в вычислении.']],
      explain: `Один корень — значит дискриминант ноль: $(${b})^2 - 4 \\cdot ${a} \\cdot c = 0$, $c = \\dfrac{${b * b}}{${4 * a}} = ${c}$.`,
      check: () => { const D = b * b - 4 * a * c, D2 = b * b - 4 * a * (c + 0.1); return D === 0 && D2 < 0; },
    };
  }),
  T('nleq-count', 'nleq', 2, (r) => {
    const kind = r.pick([0, 1, 2] as const), a = r.int(1, 4), h = r.not(-5, 5, 0), k = kind === 1 ? 0 : kind === 2 ? -r.int(1, 9) : r.int(1, 9);
    const b = -2 * a * h, c = a * h * h + k, D = b * b - 4 * a * c;
    const names = ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many'];
    const why = ['Так было бы при отрицательном дискриминанте.', 'Так было бы при дискриминанте, равном нулю.', 'Так было бы при положительном дискриминанте.', 'Квадратное уравнение не может иметь больше двух корней.'];
    return {
      stem: `How many distinct real solutions does the equation $${poly([a, b, c])} = 0$ have?`,
      answer: names[kind]!,
      wrong: names.map((n, i) => [n, why[i]!] as [string, string]).filter((_, i) => i !== kind),
      explain: `Дискриминант: $(${b})^2 - 4 \\cdot ${a} \\cdot ${br(c)} = ${D}$. ${kind === 0 ? 'Он отрицательный, корней нет.' : kind === 1 ? 'Он равен нулю, корень один.' : 'Он положительный, корней два.'}`,
      check: () => { const v = a * h * h + b * h + c; return kind === 1 ? v === 0 : kind === 0 ? v > 0 : v < 0; },
    };
  }),
  T('nleq-sum', 'nleq', 3, (r) => {
    const a = r.int(2, 6), b = r.not(-19, 19, 0), c = -r.int(2, 25);
    return {
      stem: `What is the sum of the solutions to the equation $${poly([a, b, c])} = 0$?`,
      answer: F(-b, a), spr: true,
      wrong: [[F(b, a), 'Потерян минус: сумма корней равна $-\\frac{b}{a}$.'], [F(c, a), 'Это произведение корней.'], [-b, `Не поделено на $${a}$.`], [F(-b, 2 * a), 'Это абсцисса вершины, половина суммы.']],
      explain: `Сумма корней равна $-\\dfrac{b}{a} = ${tex(F(-b, a))}$. Дискриминант положительный, корни есть.`,
      check: () => { const D = Math.sqrt(b * b - 4 * a * c); return eq((-b + D) / (2 * a) + (-b - D) / (2 * a), val(F(-b, a))); },
    };
  }),
  T('nleq-linepar', 'nleq', 3, (r) => {
    const p = r.int(1, 7), q = r.not(-7, 0, -p), m = r.not(-4, 5, 0), k = r.int(-5, 8), b = m - (p + q), c = p * q + k;
    return {
      stem: `$$\\begin{aligned} y &= ${lin(m, k)} \\\\ y &= ${poly([1, b, c])} \\end{aligned}$$\n\nThe graphs of the given equations intersect at the point $(x, y)$ in the $xy$-plane, where $x > 0$. What is the value of $x$?`,
      answer: p, spr: true,
      wrong: [[m * p + k, 'Это координата $y$ точки пересечения.'], [-q, 'Перепутан знак второго корня.'], [p - q, 'Это расстояние между корнями.'], [p + 1, 'Ошибка в вычислении.'], [p + 2, 'Ошибка в вычислении.']],
      explain: `Приравниваем: $${poly([1, b, c])} = ${lin(m, k)}$, то есть $${poly([1, b - m, c - k])} = 0$. Корни $${p}$ и $${q}$; подходит $x = ${p}$.`,
      check: () => p * p + b * p + c === m * p + k && q <= 0,
    };
  }),
  T('nleq-radical', 'nleq', 3, (r) => {
    // sqrt(a x + b) = x - h; корни s (верный, s>h) и e (лишний, e<h)
    const h = r.int(1, 6), u = r.int(1, 6), w = r.int(1, 5), s = h + u, e = h - w, a = s + e - 2 * h, b = h * h - s * e;
    if (a === 0) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    return {
      stem: `$$\\sqrt{${lin(a, b)}} = x - ${h}$$\n\nWhat is the solution to the given equation?`,
      answer: s, spr: true,
      wrong: [[e, `Посторонний корень: при $x = ${e}$ справа получается $${e - h}$, а корень не бывает отрицательным.`], [s + e, 'Это сумма корней квадратного уравнения.'], [h, 'При таком $x$ правая часть равна нулю, а левая нет.'], [u, `Это значение $x - ${h}$.`]],
      explain: `Возводим в квадрат: $${lin(a, b)} = x^2 - ${2 * h}x + ${h * h}$, откуда $x = ${s}$ или $x = ${e}$. Проверка: при $x = ${e}$ правая часть отрицательна, остаётся $x = ${s}$.`,
      check: () => eq(Math.sqrt(a * s + b), s - h) && !eq(Math.sqrt(a * e + b), e - h),
    };
  }),
  T('nleq-abs', 'nleq', 2, (r) => {
    const a = r.int(2, 5), h = r.int(-4, 7), k = r.int(1, 7), c = a * k, d = r.int(1, 12), b = -a * h;
    return {
      stem: `$$|${lin(a, b)}| + ${d} = ${c + d}$$\n\nWhat is the sum of the solutions to the given equation?`,
      answer: 2 * h, spr: true,
      wrong: [[h + k, 'Это только больший корень.'], [h - k, 'Это только меньший корень.'], [2 * k, 'Это расстояние между корнями.'], [h, 'Это середина между корнями, а не сумма.'], [-2 * h, 'Потерян знак.']],
      explain: `$|${lin(a, b)}| = ${c}$, значит $${lin(a, b)} = ${c}$ или $${lin(a, b)} = -${c}$. Корни $${h + k}$ и $${h - k}$, сумма $${2 * h}$.`,
      check: () => [h + k, h - k].every((x) => Math.abs(a * x + b) + d === c + d),
    };
  }),
  T('nleq-rational', 'nleq', 2, (r) => {
    const c = r.int(2, 8), b = r.not(-9, 9, 0), x = r.not(-9, 12, 0, -b, 1 - b), a = c * (x + b);
    return {
      stem: `$$\\frac{${a}}{${lin(1, b)}} = ${c}$$\n\nWhat is the solution to the given equation?`,
      answer: x, spr: true,
      wrong: [[x + b, `Это значение $${lin(1, b)}$.`], [x + 2 * b, `Число $${b}$ перенесено с неверным знаком.`], [a * c - b, 'Умножено вместо деления.'], [-x, 'Потерян знак.']],
      explain: `$${lin(1, b)} = \\dfrac{${a}}{${c}} = ${x + b}$, поэтому $x = ${x}$.`,
      check: () => eq(a / (x + b), c),
    };
  }),
  T('nleq-formula', 'nleq', 1, (r) => {
    const k = r.int(2, 9), v = r.pick([{ p: 'P', a: 'a', b: 'b', c: 'c' }, { p: 'T', a: 'm', b: 'n', c: 'r' }, { p: 'W', a: 'g', b: 'h', c: 'k' }]);
    const plus = r.pick([true, false]), s = plus ? '+' : '-', o = plus ? '-' : '+';
    return {
      stem: `$$${v.p} = ${k}${v.a}${v.b} ${s} ${v.c}$$\n\nThe given equation relates the positive numbers $${v.p}$, $${v.a}$, $${v.b}$, and $${v.c}$. Which equation correctly expresses $${v.a}$ in terms of $${v.p}$, $${v.b}$, and $${v.c}$?`,
      answer: `$${v.a} = \\dfrac{${v.p} ${o} ${v.c}}{${k}${v.b}}$`,
      wrong: [[`$${v.a} = \\dfrac{${v.p} ${s} ${v.c}}{${k}${v.b}}$`, `$${v.c}$ перенесено без смены знака.`], [`$${v.a} = \\dfrac{${v.p}}{${k}${v.b}} ${o} ${v.c}$`, `Делить на $${k}${v.b}$ надо всю левую часть вместе с $${v.c}$.`], [`$${v.a} = ${v.p} ${o} ${v.c} - ${k}${v.b}$`, `$${k}${v.b}$ — множитель, на него делят, а не вычитают.`]],
      explain: `Переносим $${v.c}$: $${v.p} ${o} ${v.c} = ${k}${v.a}${v.b}$. Делим на $${k}${v.b}$.`,
      check: () => { const a = 3.1, b = 2.3, c = 1.7, P = k * a * b + (plus ? c : -c); return eq((P - (plus ? c : -c)) / (k * b), a); },
    };
  }),
  T('nleq-tangent', 'nleq', 3, (r) => {
    const a = r.int(1, 3), h = r.not(-5, 6, 0), m = r.not(-6, 6, 0), t = r.int(-6, 9);
    // y = a x^2 + b x + c и y = m x + k касаются в x = h
    const k = t, b = m - 2 * a * h, c = a * h * h + t;
    return {
      stem: `$$\\begin{aligned} y &= ${lin(m, 0)} + k \\\\ y &= ${poly([a, b, c])} \\end{aligned}$$\n\nIn the given system of equations, $k$ is a constant. The system has exactly one distinct real solution. What is the value of $k$?`,
      answer: k, spr: true,
      wrong: [[c, 'Это свободный член параболы.'], [m * h + t, 'Это координата $y$ точки касания.'], [h, 'Это координата $x$ точки касания.'], [F(4 * a * c - b * b, 4 * a), `Не учтён наклон прямой: это условие для горизонтальной прямой.`], [k + 1, 'Ошибка в вычислении.']],
      explain: `Приравниваем: $${poly([a, b - m, c])} - k = 0$. Один корень при нулевом дискриминанте: $(${b - m})^2 - 4 \\cdot ${a}(${c} - k) = 0$, откуда $k = ${k}$.`,
      check: () => { const n = (kk: number) => (b - m) ** 2 - 4 * a * (c - kk); return n(k) === 0 && n(k - 0.5) < 0 && n(k + 0.5) > 0; },
    };
  }),
  T('nleq-quadform', 'nleq', 3, (r) => {
    const b = r.int(2, 9), c = -r.int(1, 9), k = b * b - 4 * c, root = Math.sqrt(k);
    return {
      stem: `One solution to the equation $${poly([1, b, c])} = 0$ can be written as $\\dfrac{-${b} + \\sqrt{k}}{2}$, where $k$ is a constant. What is the value of $k$?`,
      answer: k, spr: true,
      wrong: [[b * b + 4 * c, `Знак: $-4 \\cdot ${br(c)}$ положительно.`], [b * b - c, 'Свободный член не умножен на $4$.'], [2 * b - 4 * c, `Вместо $${b}^2$ взято $2 \\cdot ${b}$.`], [b * b, 'Не учтён свободный член.']],
      explain: `Под корнем дискриминант: $${b}^2 - 4 \\cdot 1 \\cdot (${c}) = ${k}$.`,
      check: () => { const x = (-b + root) / 2; return Math.abs(x * x + b * x + c) < 1e-9; },
    };
  }),

  // ---------- Нелинейные функции ----------
  T('nlf-eval', 'nlf', 1, (r) => {
    const a = r.int(2, 5), b = r.not(-6, 6, 0), c = r.not(-9, 9, 0), x = -r.int(2, 5), y = a * x * x + b * x + c;
    return {
      stem: `The function $g$ is defined by $g(x) = ${poly([a, b, c])}$. What is the value of $g(${x})$?`,
      answer: y, spr: true,
      wrong: [[-a * x * x + b * x + c, `Квадрат отрицательного числа положительный: $(${x})^2 = ${x * x}$.`], [a * x * x - b * x + c, 'Ошибка в знаке среднего слагаемого.'], [(a * x) ** 2 + b * x + c, `В квадрат возведено и число $${a}$.`], [2 * a * x + b * x + c, 'Вместо квадрата взято удвоение.']],
      explain: `$${a} \\cdot ${x * x} ${sg(b * x)} ${sg(c)} = ${y}$.`,
      check: () => (a * x + b) * x + c === y,
    };
  }),
  T('nlf-vertexform', 'nlf', 1, (r) => {
    const a = r.int(2, 6), h = r.not(-8, 8, 0), k = r.not(-15, 15, 0, h);
    return {
      stem: `The function $f$ is defined by $f(x) = ${a}(x ${sg(-h)})^2 ${sg(k)}$. What is the minimum value of $f(x)$?`,
      answer: k, spr: true,
      wrong: [[h, 'Это $x$, при котором достигается минимум.'], [-h, 'Это число из скобки.'], [a, 'Это старший коэффициент.'], [a * h * h + k, 'Это $f(0)$.']],
      explain: `Квадрат не меньше нуля, поэтому наименьшее значение достигается при $x = ${h}$ и равно $${k}$.`,
      check: () => { const f = (x: number) => a * (x - h) ** 2 + k; return f(h) === k && f(h + 0.1) > k && f(h - 0.1) > k; },
    };
  }),
  T('nlf-min', 'nlf', 2, (r) => {
    const a = r.int(1, 4), h = r.not(-6, 6, 0, 1), k = r.int(-20, 15), b = -2 * a * h, c = a * h * h + k;
    const askX = r.pick([true, false]);
    return {
      stem: `The function $f$ is defined by $f(x) = ${poly([a, b, c])}$. ${askX ? 'For what value of $x$ does $f(x)$ reach its minimum?' : 'What is the minimum value of $f(x)$?'}`,
      answer: askX ? h : k, spr: true,
      wrong: askX
        ? [[-h, 'Потерян минус в формуле $-\\frac{b}{2a}$.'], [2 * h, 'Поделено на $a$, а не на $2a$.'], [k, 'Это само минимальное значение.'], [c, 'Это $f(0)$.'], [h + 1, 'Ошибка в вычислении.']]
        : [[c, 'Это $f(0)$, а не минимум.'], [h, 'Это $x$, при котором достигается минимум.'], [a * h * h - b * h + c, `Подставлено $x = ${-h}$: потерян знак.`], [k - 1, 'Ошибка в вычислении.']],
      explain: `Вершина: $x = -\\dfrac{b}{2a} = \\dfrac{${-b}}{${2 * a}} = ${h}$. $f(${h}) = ${k}$.`,
      check: () => { const f = (x: number) => a * x * x + b * x + c; return f(h) === k && f(h + 0.5) > k && f(h - 0.5) > k; },
    };
  }),
  T('nlf-growth', 'nlf', 1, (r) => {
    const p0 = r.int(12, 90) * 10, rate = r.int(2, 24), up = r.pick([true, false]);
    const c = r.pick([['number of trees in a forest', 'tree count'], ['number of visitors to a website', 'number of visitors'], ['number of fish in a lake', 'number of fish']] as const);
    const m = up ? 1 + rate / 100 : 1 - rate / 100, f = (k: number, b: number) => `$P(t) = ${k}(${nt(b)})^t$`;
    return {
      stem: `A researcher estimates that the ${c[0]} is ${p0} now and will ${up ? 'increase' : 'decrease'} by ${rate}% each year. Which function $P$ models the estimated ${c[1]} $t$ years from now?`,
      answer: f(p0, m),
      wrong: [[f(p0, up ? 1 - rate / 100 : 1 + rate / 100), up ? 'Основание меньше единицы описывает убывание.' : 'Основание больше единицы описывает рост.'], [f(p0, rate / 100), `Остаётся не $${rate}\\%$, а $${nt(m * 100)}\\%$ от прошлого года.`], [f(p0, 1 + rate / 10), `$${rate}\\%$ — это $${nt(rate / 100)}$, а не $${nt(rate / 10)}$.`]],
      explain: `Каждый год умножаем на $1 ${up ? '+' : '-'} ${nt(rate / 100)} = ${nt(m)}$, начинаем с $${p0}$.`,
      check: () => eq(p0 * m, up ? p0 + (p0 * rate) / 100 : p0 - (p0 * rate) / 100),
    };
  }),
  T('nlf-double', 'nlf', 3, (r) => {
    const k = r.int(2, 9), n = r.int(3, 5), p0 = r.int(3, 25) * 20, factor = r.pick([2, 3]), t = k * n;
    const c = r.pick([['bacteria in the culture', 'hours'], ['cells in the sample', 'days'], ['shares of the video', 'days']] as const);
    const ans = p0 * factor ** n;
    return {
      stem: `The number of ${c[0]} ${factor === 2 ? 'doubles' : 'triples'} every ${k} ${c[1]}. At a certain time there are ${p0} ${c[0]}. How many will there be ${t} ${c[1]} later?`,
      answer: ans, spr: false,
      wrong: [[p0 * factor * n, 'Рост посчитан как линейный: умножать надо каждый период заново.'], [p0 * factor ** (n - 1), 'Пропущен один период.'], [p0 * factor ** (n + 1), 'Лишний период.'], [p0 * n, 'Количество умножено на число периодов.']],
      explain: `Число периодов: $${t} \\div ${k} = ${n}$. $${p0} \\cdot ${factor}^{${n}} = ${nt(ans)}$.`,
      check: () => { let v = p0; for (let i = k; i <= t; i += k) v *= factor; return v === ans; },
    };
  }),
  T('nlf-expfind', 'nlf', 2, (r) => {
    const a = r.not(2, 9, 0), b = r.int(2, 5), t = r.int(2, 3), ans = a * b ** t;
    return {
      stem: `The function $h$ is defined by $h(x) = a \\cdot b^x$, where $a$ and $b$ are positive constants. If $h(0) = ${a}$ and $h(1) = ${a * b}$, what is the value of $h(${t})$?`,
      answer: ans, spr: true,
      wrong: [[a + (a * b - a) * t, 'Функция не линейная: каждый шаг умножает, а не прибавляет.'], [a * b * t, `Вместо степени $${b}^${t}$ взято произведение.`], [(a * b) ** t, `В степень возведено и число $${a}$.`], [b ** t, `Забыт множитель $${a}$.`]],
      explain: `$h(0) = a = ${a}$. $h(1) = ab = ${a * b}$, значит $b = ${b}$. $h(${t}) = ${a} \\cdot ${b}^${t} = ${ans}$.`,
      check: () => { let v = a; for (let i = 0; i < t; i++) v = (v * (a * b)) / a; return v === ans; },
    };
  }),
  T('nlf-zeros', 'nlf', 2, (r) => {
    const p = r.int(2, 9), q = r.not(-9, 9, 0, p, -p), a = r.int(2, 5);
    return {
      stem: `The function $f$ is defined by $f(x) = ${a}(x ${sg(-p)})(x ${sg(-q)})$. The graph of $y = f(x)$ in the $xy$-plane crosses the $x$-axis at the points $(m, 0)$ and $(n, 0)$. What is the value of $m + n$?`,
      answer: p + q, spr: true,
      wrong: [[-(p + q), 'Корни взяты с тем же знаком, что в скобках.'], [p * q, 'Это произведение.'], [a * (p + q), `Множитель $${a}$ на корни не влияет.`], [p - q, 'Корни вычтены.'], [q - p, 'Корни вычтены.']],
      explain: `$f(x) = 0$ при $x = ${p}$ и $x = ${q}$. Сумма $${p + q}$.`,
      check: () => [p, q].every((x) => a * (x - p) * (x - q) === 0),
    };
  }),
  T('nlf-height', 'nlf', 1, (r) => {
    const h0 = r.int(3, 40), v = r.int(20, 80);
    const c = r.pick(['A ball', 'A small rocket', 'A water balloon']);
    return {
      stem: `${c} is launched upward from a platform. The function $h(t) = -16t^2 + ${v}t + ${h0}$ gives its height above the ground, in feet, $t$ seconds after launch. What is the best interpretation of the $y$-intercept of the graph of $y = h(t)$ in the $ty$-plane?`,
      answer: `The height at launch was ${h0} feet.`,
      wrong: [[`The greatest height reached was ${h0} feet.`, 'Наибольшая высота — это координата $y$ вершины параболы.'], [`It reached the ground after ${h0} seconds.`, 'Время падения — это пересечение с осью $t$.'], [`Its speed at launch was ${h0} feet per second.`, `Начальная скорость — это коэффициент $${v}$.`]],
      explain: `Пересечение с осью $y$ — это $h(0) = ${h0}$, высота в момент запуска.`,
      check: () => -16 * 0 + v * 0 + h0 === h0,
    };
  }),
  T('nlf-build', 'nlf', 3, (r) => {
    const p = r.int(-5, 2), gap = 2 * r.int(1, 4), q = p + gap, a = r.not(-3, 3, 0), h = (p + q) / 2, k = a * (h - p) * (h - q), t = q + r.int(1, 3), ans = a * (t - p) * (t - q);
    return {
      stem: `The graph of the quadratic function $f$ in the $xy$-plane has $x$-intercepts at $(${p}, 0)$ and $(${q}, 0)$ and its vertex at $(${h}, ${k})$. What is the value of $f(${t})$?`,
      answer: ans, spr: true,
      wrong: [[(t - p) * (t - q), 'Забыт старший коэффициент.'], [-ans, 'Потерян знак старшего коэффициента.'], [k + a * (t - h), 'От вершины отложено линейно, а не по квадрату.'], [k, 'Это значение в вершине.'], [2 * ans, 'Ошибка в вычислении.']],
      explain: `$f(x) = a(x ${sg(-p)})(x ${sg(-q)})$. Из вершины: $${k} = a \\cdot ${br(h - p)} \\cdot ${br(h - q)}$, $a = ${a}$. $f(${t}) = ${a} \\cdot ${t - p} \\cdot ${t - q} = ${ans}$.`.replace(/x \+ 0/g, 'x').replace(/x - 0/g, 'x'),
      check: () => { const f = (x: number) => a * (x - h) ** 2 + k; return eq(f(p), 0) && eq(f(q), 0) && eq(f(t), ans); },
    };
  }),
  T('nlf-shift', 'nlf', 2, (r) => {
    const h = r.not(-6, 6, 0), k = r.not(-9, 9, 0), s = r.not(-5, 6, 0, h), a = r.int(2, 4);
    return {
      stem: `The function $f$ is defined by $f(x) = ${a}(x ${sg(-h)})^2 ${sg(k)}$, and the function $g$ is defined by $g(x) = f(x ${sg(s)})$. For what value of $x$ does $g(x)$ reach its minimum?`,
      answer: h - s, spr: true,
      wrong: [[h + s, 'Сдвиг взят не в ту сторону.'], [h, 'Это вершина функции $f$, сдвиг не учтён.'], [-(h - s), 'Потерян знак.'], [k, 'Это минимальное значение, а не $x$.'], [s, 'Это величина сдвига.']],
      explain: `$f$ минимальна, когда её аргумент равен $${h}$. Значит, $x ${sg(s)} = ${h}$ и $x = ${h - s}$.`,
      check: () => { const g = (x: number) => a * (x + s - h) ** 2 + k; return g(h - s) < g(h - s + 0.1) && g(h - s) < g(h - s - 0.1); },
    };
  }),
  T('nlf-rate', 'nlf', 3, (r) => {
    const n = r.pick([4, 12, 2, 3]), rate = r.int(2, 15), p0 = r.int(5, 40) * 100;
    const unit = { 4: 'quarter (3 months)', 12: 'month', 2: 'half year (6 months)', 3: 'four months' }[n]!;
    return {
      stem: `The function $V(t) = ${nt(p0)}(${nt(1 + rate / 100)})^{${n}t}$ models the value, in dollars, of an investment $t$ years after it was made. According to the model, by what percent does the value increase each ${unit}?`,
      answer: rate, spr: true,
      wrong: [[rate * n, `Проценты начисляются $${n}$ раза в год, а спрашивают про один период.`], [F(rate, n), 'Деление лишнее: ставка в скобках уже за один период.'], [100 + rate, 'Это новое значение в процентах от старого, а не прирост.'], [rate + n, 'Ошибка: числа сложены.']],
      explain: `За год показатель вырастает на $${n}$, то есть за один период — на $1$, и значение умножается на $${nt(1 + rate / 100)}$. Прирост $${rate}\\%$.`,
      check: () => { const V = (t: number) => p0 * (1 + rate / 100) ** (n * t); return eq((V(1 + 1 / n) / V(1) - 1) * 100, rate); },
    };
  }),
];
