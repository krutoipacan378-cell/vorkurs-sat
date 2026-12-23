import { F, T, eq, gcd, lin, nt, tex, tt, val, type Template } from './kit.ts';

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const sd = (xs: number[]) => Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2)));

export const data: Template[] = [
  T('ratio-scale', 'ratio', 1, (r) => {
    const a = r.int(2, 7), b = r.pick([3, 5, 7, 8, 9, 11].filter((z) => gcd(z, a) === 1)), k = r.int(4, 15);
    const c = r.pick([['blue paint', 'white paint', 'cups'], ['sand', 'gravel', 'pounds'], ['oats', 'raisins', 'ounces']] as const);
    return {
      stem: `A mixture contains ${c[0]} and ${c[1]} in the ratio ${a} to ${b} by weight or volume. If the mixture contains ${a * k} ${c[2]} of ${c[0]}, how many ${c[2]} of ${c[1]} does it contain?`.replace(' by weight or volume', ''),
      answer: b * k, spr: true,
      wrong: [[F(a * k * a, b), 'Отношение взято наоборот.'], [a * k + (b - a), 'Прибавлена разность, а отношение — это умножение.'], [(a + b) * k, 'Это вся смесь.'], [a * k * b, `Не поделено на $${a}$.`]],
      explain: `$${a * k} \\div ${a} = ${k}$ частей по одной. Второго компонента $${b} \\cdot ${k} = ${b * k}$.`,
      check: () => eq((a * k) / (b * k), a / b),
    };
  }),
  T('ratio-speed', 'ratio', 2, (r) => {
    const k = r.int(2, 9), mph = 15 * k, fps = 22 * k;
    const who = r.pick(['A race car', 'A train', 'A helicopter', 'A diving falcon']);
    return {
      stem: `${who} is moving at a constant speed of ${fps} feet per second. What is this speed, in miles per hour? (1 mile = 5,280 feet)`,
      answer: mph, spr: true,
      wrong: [[F(fps * 60, 5280), 'Секунды переведены в минуты, а нужны часы: $3{,}600$ секунд.'], [F(fps * 22, 15), 'Перевод сделан в обратную сторону.'], [fps * 3600 / 1000, 'В миле не $1{,}000$ футов, а $5{,}280$.'], [mph / 2, 'Ошибка в вычислении.'], [fps, 'Единицы не переведены.']],
      explain: `За час: $${fps} \\cdot 3{,}600 = ${nt(fps * 3600)}$ футов. $${nt(fps * 3600)} \\div 5{,}280 = ${mph}$ миль.`,
      check: () => eq((mph * 5280) / 3600, fps),
    };
  }),
  T('ratio-density', 'ratio', 2, (r) => {
    const area = r.int(3, 18) * 4, den = r.int(12, 95), pop = area * den;
    const c = r.pick([['A county', 'people', 'square miles'], ['A nature reserve', 'deer', 'square kilometers'], ['An orchard', 'trees', 'acres']] as const);
    return {
      stem: `${c[0]} has an area of ${area} ${c[2]} and a population density of ${den} ${c[1]} per ${c[2].replace(/s$/, '')}. How many ${c[1]} are there in this area?`,
      answer: pop, spr: true,
      wrong: [[F(area, den), 'Поделено вместо умножения.'], [F(den, area), 'Поделено вместо умножения.'], [area + den, 'Числа сложены.'], [pop + den, 'Ошибка в вычислении.'], [pop - area, 'Ошибка в вычислении.'], [pop / 2, 'Ошибка в вычислении.']],
      explain: `Плотность — количество на единицу площади: $${den} \\cdot ${area} = ${nt(pop)}$.`,
      check: () => pop / area === den,
    };
  }),
  T('ratio-area', 'ratio', 3, (r) => {
    const u = r.pick([{ big: 'yard', small: 'foot', smalls: 'feet', k: 3 }, { big: 'foot', small: 'inch', smalls: 'inches', k: 12 }, { big: 'meter', small: 'decimeter', smalls: 'decimeters', k: 10 }]);
    const a = r.int(3, 40), ans = a * u.k * u.k;
    return {
      stem: `A mural has an area of ${a} square ${u.big === 'foot' ? 'feet' : u.big + 's'}. What is the area of the mural, in square ${u.smalls}? (1 ${u.big} = ${u.k} ${u.smalls})`,
      answer: ans, spr: true,
      wrong: [[a * u.k, `Для площади множитель берётся дважды: $${u.k}^2$.`], [F(a, u.k), 'Поделено вместо умножения.'], [a * 2 * u.k, `$${u.k}^2$ — это не $2 \\cdot ${u.k}$.`], [a * u.k ** 3, 'Это множитель для объёма.']],
      explain: `В каждом большом квадрате $${u.k}^2 = ${u.k ** 2}$ маленьких. $${a} \\cdot ${u.k ** 2} = ${nt(ans)}$.`,
      check: () => eq(a * u.k * (1 * u.k), ans),
    };
  }),

  T('pct-of', 'pct', 1, (r) => {
    const p = r.int(3, 19) * 5, n = r.int(3, 30) * 20, a = (p * n) / 100;
    const c = r.pick([['students at a school', 'ride the bus'], ['books in a library', 'are novels'], ['seats in a theater', 'are taken']] as const);
    return {
      stem: `Of the ${n} ${c[0]}, ${p}% ${c[1]}. How many of the ${c[0]} ${c[1]}?`,
      answer: a, spr: true,
      wrong: [[n - a, 'Это остальные.'], [F(n, p), 'Поделено на число процентов.'], [n > p ? n - p : n + p, 'Проценты приняты за штуки.'], [a * 10, 'Ошибка в запятой.'], [p, 'Это проценты, а не количество.']],
      explain: `$${nt(p / 100)} \\cdot ${n} = ${a}$.`,
      check: () => eq((a / n) * 100, p),
    };
  }),
  T('pct-reverse', 'pct', 2, (r) => {
    const p = r.pick([10, 15, 20, 25, 30, 40, 60]), x = r.int(2, 24) * 20, up = r.pick([true, false]), y = x * (1 + (up ? p : -p) / 100);
    const c = r.pick(['jacket', 'keyboard', 'bicycle helmet', 'desk lamp']);
    return {
      stem: `The price of a ${c} ${up ? 'increased' : 'decreased'} by ${p}% and is now \\$${tt(y)}. What was the price of the ${c}, in dollars, before the change?`,
      answer: x, spr: true,
      wrong: [[Number((y * (1 + (up ? -p : p) / 100)).toFixed(2)), `Проценты взяты от новой цены, а они считались от старой.`], [Number(((y * p) / 100).toFixed(2)), 'Это процент от новой цены, а не старая цена.'], [y + (up ? -p : p), 'Проценты приняты за доллары.'], [Number((y * (1 + (up ? p : -p) / 100)).toFixed(2)), 'Изменение применено ещё раз.']],
      explain: `Старая цена, умноженная на $${nt(1 + (up ? p : -p) / 100)}$, дала $${nt(y)}$. $${nt(y)} \\div ${nt(1 + (up ? p : -p) / 100)} = ${x}$.`,
      check: () => eq(up ? x + (x * p) / 100 : x - (x * p) / 100, y),
    };
  }),
  T('pct-chain', 'pct', 3, (r) => {
    const a = r.int(2, 9) * 10, b = r.int(1, 6) * 10, k = ((100 + a) * (100 - b)) / 10000, ans = Number(((k - 1) * 100).toFixed(4));
    if (ans <= 0) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    return {
      stem: `The number $x$ is increased by ${a}%, and the result is then decreased by ${b}% to give the number $y$. The number $y$ is $p\\%$ greater than $x$. What is the value of $p$?`,
      answer: ans, spr: true,
      wrong: [[a - b, 'Проценты нельзя просто вычитать: второй берётся уже от увеличенного числа.'], [a + b, 'Проценты сложены.'], [Number((k * 100).toFixed(4)), 'Это $y$ в процентах от $x$, а не прирост.'], [Number(((a * b) / 100).toFixed(4)), 'Это произведение процентов.']],
      explain: `$y = ${nt(1 + a / 100)} \\cdot ${nt(1 - b / 100)}\\,x = ${nt(k)}x$. Это на $${nt(ans)}\\%$ больше $x$.`,
      check: () => { const y0 = 200 + (200 * a) / 100, y = y0 - (y0 * b) / 100; return eq(((y - 200) / 200) * 100, ans); },
    };
  }),
  T('pct-sub', 'pct', 3, (r) => {
    const a = r.int(4, 9) * 10, b = r.int(2, 9) * 10, n = r.int(2, 9) * 100, x = (n * a * b) / 10000;
    return {
      stem: `At a conference, ${a}% of the attendees are teachers, and ${b}% of the teachers work in high schools. If ${tt(x)} of the attendees are teachers who work in high schools, how many attendees are at the conference?`,
      answer: n, spr: true,
      wrong: [[(n * a) / 100, 'Это число учителей, а не всех участников.'], [Number(((x * 100) / b).toFixed(2)), 'Это число учителей: ещё один шаг.'], [Number(((x * 100) / a).toFixed(2)), `Не учтено, что $${b}\\%$ — доля от учителей.`], [Number(((x * 100) / (a + b)).toFixed(2)), 'Проценты сложены, а их надо перемножить.']],
      explain: `Доля от всех: $${nt(a / 100)} \\cdot ${nt(b / 100)} = ${nt((a * b) / 10000)}$. $${nt(x)} \\div ${nt((a * b) / 10000)} = ${n}$.`,
      check: () => { const teachers = (n * a) / 100; return eq((teachers * b) / 100, x); },
    };
  }),

  T('one-mean', 'one', 2, (r) => {
    const n = r.int(4, 6), m = r.int(12, 40), xs = Array.from({ length: n - 1 }, () => m + r.int(-8, 8)), x = m * n - xs.reduce((a, b) => a + b, 0);
    if (x <= 0) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    return {
      stem: `The mean of the list of numbers below is ${m}. What is the value of $x$?\n\n$$${xs.join(',\\; ')},\\; x$$`,
      answer: x, spr: true,
      wrong: [[m, 'Это само среднее.'], [Number(mean(xs).toFixed(2)), 'Это среднее известных чисел.'], [Math.abs(m * (n - 1) - xs.reduce((a, b) => a + b, 0)), `Чисел $${n}$, а не $${n - 1}$.`], [x + n, 'Ошибка в вычислении.'], [x - 2, 'Ошибка в вычислении.']],
      explain: `Сумма всех чисел $${m} \\cdot ${n} = ${m * n}$. Известные дают $${m * n - x}$. $x = ${x}$.`,
      check: () => eq(mean([...xs, x]), m),
    };
  }),
  T('one-median', 'one', 2, (r) => {
    const start = r.int(0, 4), fr = Array.from({ length: 5 }, () => r.int(2, 9)), list = fr.flatMap((f, i) => Array.from({ length: f }, () => start + i)), med = median(list);
    if (list.length % 2 === 0) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    const c = r.pick([['pets', 'students in a class'], ['goals scored', 'games in a season'], ['siblings', 'members of a club']] as const);
    let acc = 0; const cum = fr.map((f) => (acc += f));
    return {
      stem: `The frequency table shows the number of ${c[0]} for the ${list.length} ${c[1]}. What is the median number of ${c[0]}?`,
      figure: { type: 'table', head: [`Number of ${c[0]}`, 'Frequency'], rows: fr.map((f, i) => [start + i, f]) },
      answer: med, spr: true,
      wrong: [[start + 2 === med ? med + 1 : start + 2, 'Взята середина столбца значений без учёта частот.'], [median(fr), 'Это медиана частот.'], [Number(mean(list).toFixed(1)), 'Это среднее, а не медиана.'], [med + 1, 'Ошибка в подсчёте.'], [med - 1, 'Ошибка в подсчёте.'], [med + 2, 'Ошибка в подсчёте.']],
      explain: `Всего значений $${list.length}$, в середине стоит $${(list.length + 1) / 2}$-е. Накопленные частоты: ${cum.join(', ')}. Нужное место попадает на значение $${med}$.`,
      check: () => list.filter((x) => x < med).length < list.length / 2 && list.filter((x) => x > med).length < list.length / 2,
    };
  }),
  T('one-sd', 'one', 2, (r) => {
    const c = r.int(20, 60), s = r.int(1, 2), w = r.int(5, 9), A = [-2, -1, 0, 1, 2].map((k) => c + k * s), B = [-2, -1, 0, 1, 2].map((k) => c + k * w), flip = r.pick([true, false]);
    const [X, Y] = flip ? [B, A] : [A, B], big = flip ? 'A' : 'B', small = flip ? 'B' : 'A';
    return {
      stem: `Data set A: ${X.join(', ')}\n\nData set B: ${Y.join(', ')}\n\nWhich statement correctly compares the means and standard deviations of the two data sets?`,
      answer: `The means are equal, and the standard deviation of data set ${big} is greater.`,
      wrong: [
        [`The means are equal, and the standard deviation of data set ${small} is greater.`, `Набор ${small} плотнее собран вокруг среднего, его разброс меньше.`],
        ['The means are equal, and the standard deviations are equal.', 'Расстояния от среднего в наборах разные.'],
        [`The mean of data set ${big} is greater, and the standard deviations are equal.`, `Среднее в обоих наборах $${c}$.`],
      ],
      explain: `Оба набора симметричны вокруг $${c}$, поэтому средние равны. В наборе ${big} числа дальше от среднего — разброс больше.`,
      check: () => eq(mean(A), mean(B)) && sd(B) > sd(A),
    };
  }),
  T('one-add', 'one', 3, (r) => {
    const n = r.int(8, 24), m = r.int(60, 90), k = r.not(-3, 3, 0), x = m + k * (n + 1), m2 = m + k;
    if (x < 10) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    return {
      stem: `The mean of a set of ${n} numbers is ${m}. When one more number is added to the set, the mean of the ${n + 1} numbers is ${m2}. What number was added?`,
      answer: x, spr: true,
      wrong: [[m2, 'Это новое среднее.'], [m + k * n, `Чисел стало $${n + 1}$, а не $${n}$.`], [m2 + k, 'Среднее сдвинуто ещё раз.'], [Math.abs(k * (n + 1)), 'Это изменение суммы без учёта среднего.']],
      explain: `Было: $${n} \\cdot ${m} = ${nt(n * m)}$. Стало: $${n + 1} \\cdot ${m2} = ${nt((n + 1) * m2)}$. Разница $${x}$.`,
      check: () => eq((n * m + x) / (n + 1), m2),
    };
  }),

  T('two-predict', 'two', 1, (r) => {
    const m = r.int(2, 6), b = r.int(5, 20), t = r.int(9, 14), y = m * t + b;
    const pts = [1, 2, 3, 4, 5, 6, 7, 8].map((x) => [x, m * x + b + r.pick([-2, -1, 1, 2])] as [number, number]);
    const top = Math.ceil((m * 9 + b) / 10) * 10;
    return {
      stem: `The scatterplot shows the relationship between two variables, $x$ and $y$. An equation of the line of best fit shown is $y = ${lin(m, b)}$. Based on this equation, what is the predicted value of $y$ when $x = ${t}$?`,
      figure: { type: 'plot', x: [0, 9], y: [0, top], step: [1, top / 5], xLabel: '$x$', yLabel: '$y$', points: pts, lines: [[[0, b], [9, m * 9 + b]]] },
      answer: y, spr: true,
      wrong: [[m * t, `Забыто слагаемое $${b}$.`], [m + b * t, 'Коэффициенты перепутаны местами.'], [m * (t - 1) + b, 'Подставлено соседнее значение $x$.'], [t + b, `Забыт множитель $${m}$.`]],
      explain: `$${m} \\cdot ${t} + ${b} = ${y}$.`,
      check: () => { let v = b; for (let i = 0; i < t; i++) v += m; return v === y; },
    };
  }),
  T('two-slope', 'two', 2, (r) => {
    const m = r.int(12, 60) / 10, b = r.int(10, 40);
    const c = r.pick([['age, in months, of a puppy', 'its weight, in pounds', 'the puppy', 'month', 'pounds', 'weight'], ['number of hours a store is open', 'its sales, in hundreds of dollars', 'the store', 'hour', 'hundred dollars', 'sales'], ['depth, in meters, of a lake', 'the pressure, in kilopascals, at that depth', 'the lake', 'meter', 'kilopascals', 'pressure']] as const);
    return {
      stem: `A line of best fit for a data set relating $x$, the ${c[0]}, and $y$, ${c[1]}, has the equation $y = ${nt(m)}x + ${b}$. What is the best interpretation of the slope of this line?`,
      answer: `For each additional ${c[3]}, the predicted ${c[5]} increases by ${m} ${c[4]}.`,
      wrong: [
        [`For each additional ${c[3]}, the predicted ${c[5]} increases by ${b} ${c[4]}.`, `$${b}$ — это свободный член, предсказание при $x = 0$.`],
        [`The predicted ${c[5]} is ${m} ${c[4]} when $x = 0$.`, `При $x = 0$ предсказание равно $${b}$.`],
        [`For each additional ${c[3]}, the predicted ${c[5]} is multiplied by ${m}.`, 'Линейная модель прибавляет, а не умножает.'],
      ],
      explain: `Наклон показывает, на сколько меняется $y$ при увеличении $x$ на единицу: на $${nt(m)}$.`,
      check: () => eq(m * 8 + b - (m * 7 + b), m),
    };
  }),
  T('two-model', 'two', 2, (r) => {
    const exp = r.pick([true, false]), a = r.int(3, 9) * 10, k = exp ? r.int(2, 3) : r.int(4, 18), ys = [0, 1, 2, 3].map((t) => (exp ? a * k ** t : a + k * t));
    const o = { li: 'Increasing linear', le: 'Decreasing linear', ei: 'Increasing exponential', ed: 'Decreasing exponential' };
    return {
      stem: `The table shows the value of a quantity $q$ at time $t$. Which type of function best models the relationship between $t$ and $q$?`,
      figure: { type: 'table', head: ['$t$', '$q$'], rows: ys.map((y, i) => [i, tt(y)]) },
      answer: exp ? o.ei : o.li,
      wrong: [[exp ? o.li : o.ei, exp ? 'Разности между соседними значениями растут, а отношения постоянны.' : 'Отношения соседних значений разные, а разности постоянны.'], [exp ? o.ed : o.le, 'Значения растут, а не убывают.'], [exp ? o.le : o.ed, 'Значения растут, а не убывают.']],
      explain: exp ? `Каждое значение в $${k}$ раза больше предыдущего — экспоненциальный рост.` : `Каждое значение на $${k}$ больше предыдущего — линейный рост.`,
      check: () => (exp ? eq(ys[3]! / ys[2]!, ys[1]! / ys[0]!) : ys[3]! - ys[2]! === ys[1]! - ys[0]!),
    };
  }),

  T('prob-table', 'prob', 1, (r) => {
    const [a, b, c, d] = [r.int(5, 40), r.int(5, 40), r.int(5, 40), r.int(5, 40)], n = a + b + c + d;
    const h = r.pick([['Juniors', 'Seniors', 'Art', 'Music', 'students'], ['Mornings', 'Evenings', 'Bus', 'Train', 'trips']] as const);
    const who = h[4] === 'students' ? 'student' : 'trip';
    return {
      stem: `The table summarizes ${n} ${h[4]} by two categories. If one of these ${h[4]} is selected at random, what is the probability of selecting a ${who} in both the ${h[0]} row and the ${h[2]} column?`,
      figure: { type: 'table', head: ['', h[2], h[3], 'Total'], rows: [[h[0], a, b, a + b], [h[1], c, d, c + d], ['Total', a + c, b + d, n]] },
      answer: F(a, n), spr: true,
      wrong: [[F(a, a + b), 'Поделено на итог строки, а выбирают из всех.'], [F(a, a + c), 'Поделено на итог столбца, а выбирают из всех.'], [F(a + b, n), 'Взята вся строка.'], [F(a + c, n), 'Взят весь столбец.']],
      explain: `Подходит $${a}$ из $${n}$: $${tex(F(a, n))}$.`,
      check: () => eq(val(F(a, n)) * n, a),
    };
  }),
  T('prob-cond', 'prob', 2, (r) => {
    const [a, b, c, d] = [r.int(6, 45), r.int(6, 45), r.int(6, 45), r.int(6, 45)], n = a + b + c + d;
    return {
      stem: `The table shows the results of testing ${n} seeds from two suppliers. If a seed that sprouted is selected at random, what is the probability that it came from supplier X?`,
      figure: { type: 'table', head: ['', 'Sprouted', 'Did not sprout', 'Total'], rows: [['Supplier X', a, b, a + b], ['Supplier Y', c, d, c + d], ['Total', a + c, b + d, n]] },
      answer: F(a, a + c), spr: true,
      wrong: [[F(a, a + b), 'Условие перевёрнуто: это доля проросших среди семян X.'], [F(a, n), 'Выбирают только из проросших, а не из всех.'], [F(a + b, n), 'Условие «sprouted» не учтено.'], [F(c, a + c), 'Это вероятность для поставщика Y.']],
      explain: `Выбирают только из проросших, их $${a + c}$. Из них от X — $${a}$. Ответ $${tex(F(a, a + c))}$.`,
      check: () => eq(val(F(a, a + c)) + c / (a + c), 1),
    };
  }),

  T('infr-estimate', 'infr', 1, (r) => {
    const n = r.pick([50, 80, 100, 200, 250]), k = r.int(3, Math.floor(n / 5)), N = n * r.int(12, 60), e = (k * N) / n;
    const c = r.pick([['light bulbs', 'defective'], ['ballots', 'incomplete'], ['circuit boards', 'faulty']] as const);
    return {
      stem: `From a shipment of ${tt(N)} ${c[0]}, ${n} were selected at random and inspected. Of those inspected, ${k} were ${c[1]}. Based on this sample, what is the best estimate of the number of ${c[1]} ${c[0]} in the shipment?`,
      answer: e, spr: true,
      wrong: [[N - e, 'Это оценка для исправных.'], [k * 10, 'Масштаб не тот.'], [N / n, 'Это во сколько раз партия больше выборки.'], [F(e, 2), 'Ошибка в вычислении.'], [k, 'Это число в выборке, а не во всей партии.']],
      explain: `Доля в выборке $\\dfrac{${k}}{${n}}$. Во всей партии: $${nt(N)} \\cdot \\dfrac{${k}}{${n}} = ${nt(e)}$.`,
      check: () => eq(e / N, k / n),
    };
  }),
  T('infr-margin', 'infr', 2, (r) => {
    const p = r.int(30, 68), m = r.int(2, 6), c = r.pick([['residents of Millbrook', 'support a new park'], ['students at Harlow University', 'eat breakfast every day'], ['members of the drivers’ union', 'favor a schedule change']] as const);
    return {
      stem: `Based on a random sample of ${c[0]}, a pollster estimates that ${p}% of all ${c[0]} ${c[1]}, with an associated margin of error of ${m}%. Which is the most appropriate conclusion?`,
      answer: `It is plausible that between ${p - m}% and ${p + m}% of all ${c[0]} ${c[1]}.`,
      wrong: [
        [`Exactly ${p}% of all ${c[0]} ${c[1]}.`, 'Выборка даёт оценку, а не точное значение.'],
        [`It is not possible that fewer than ${p}% of all ${c[0]} ${c[1]}.`, `С учётом погрешности возможно и $${p - m}\\%$.`],
        [`Exactly ${m}% of the ${c[0]} in the sample gave a wrong answer.`, 'Погрешность — про случайность выборки, а не про ошибки в ответах.'],
      ],
      explain: `Правдоподобный интервал: $${p} \\pm ${m}$, от $${p - m}\\%$ до $${p + m}\\%$.`,
      check: () => p - m < p && p < p + m,
    };
  }),
  T('claim-pop', 'claim', 2, (r) => {
    const n = r.int(8, 40) * 10, c = r.pick([['employees of Norvale Motors', 'employees who work in the main office', 'commute time'], ['students at Linden College', 'first-year students', 'study habits'], ['members of the Calder Chess Club', 'members older than 40', 'practice time']] as const);
    const all = r.pick([true, false]), who = all ? c[0] : c[1];
    return {
      stem: `A researcher selected ${n} people at random from all ${who} and surveyed them about their ${c[2]}. What is the largest population to which the results of the survey can be generalized?`,
      answer: `All ${who}`,
      wrong: [
        [`The ${n} people who were surveyed`, 'Случайный отбор позволяет делать вывод о всей группе, из которой отбирали.'],
        [all ? `All ${c[1]}` : `All ${c[0]}`, all ? 'Это лишь часть группы, из которой отбирали; можно взять шире.' : 'В выборку могла попасть только часть этой группы.'],
        ['All adults in the country', 'Отбирали не из всех взрослых.'],
      ],
      explain: `Вывод переносится ровно на ту группу, из которой случайно отбирали: ${who}.`,
      check: () => n > 0,
    };
  }),
  T('claim-cause', 'claim', 3, (r) => {
    const assigned = r.pick([true, false]), n = r.int(6, 20) * 10;
    const c = r.pick([['a sleep-tracking app', 'longer sleep'], ['a new study app', 'higher quiz scores'], ['a herbal tea', 'lower stress ratings']] as const);
    const yes = `The use of ${c[0]} caused ${c[1]} among these volunteers.`, assoc = `There is an association between the use of ${c[0]} and ${c[1]} among these volunteers, but the study does not show that one caused the other.`;
    return {
      stem: `A total of ${n} volunteers took part in a study of ${c[0]}. ${assigned ? 'Half of the volunteers were assigned at random to use it, and the other half did not use it.' : 'Each volunteer decided whether to use it or not.'} After six weeks, the group that used it had significantly ${c[1]} than the other group. Which is the most appropriate conclusion?`,
      answer: assigned ? yes : assoc,
      wrong: [
        [assigned ? assoc : yes, assigned ? 'Группы составлены случайно, поэтому вывод о причине обоснован.' : 'Участники выбирали группу сами, различие могло быть и до исследования.'],
        [`The use of ${c[0]} will cause ${c[1]} for all adults.`, 'Участники — добровольцы, а не случайная выборка из всех взрослых.'],
        ['No conclusion can be made, because the participants were volunteers.', 'Вывод об этих участниках сделать можно.'],
      ],
      explain: assigned ? 'Случайное распределение по группам позволяет говорить о причине, но только для этих участников.' : 'Без случайного распределения можно говорить только о связи, а не о причине.',
      check: () => yes !== assoc,
    };
  }),
];
