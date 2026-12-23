import { F, T, eq, nt, tex, tt, val, type Template } from './kit.ts';

const PI = Math.PI;
const sg = (x: number) => `${x < 0 ? '-' : '+'} ${nt(Math.abs(x))}`;
const pi = (k: number | { n: number; d: number }) => (typeof k === 'number' ? `$${k === 1 ? '' : nt(k)}\\pi$` : `$\\dfrac{${k.n === 1 ? '' : k.n}\\pi}{${k.d}}$`);
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

export const geometry: Template[] = [
  T('area-rect', 'area', 1, (r) => {
    const w = r.int(4, 15), d = r.int(2, 9), l = w + d, P = 2 * (w + l), A = w * l;
    return {
      stem: `The length of a rectangle is ${d} inches greater than its width. The perimeter of the rectangle is ${P} inches. What is the area, in square inches, of the rectangle?`,
      answer: A, spr: true,
      wrong: [[P, 'Это периметр.'], [w * w, 'Это площадь квадрата со стороной, равной ширине.'], [((P - d) / 2) * d, 'Неверно составлено уравнение на стороны.'], [w + l, 'Это сумма длины и ширины.'], [l * l, 'Это квадрат длины.']],
      explain: `$2(w + w + ${d}) = ${P}$, поэтому $w = ${w}$, длина $${l}$. Площадь $${w} \\cdot ${l} = ${A}$.`,
      check: () => { for (let x = 1; x < 60; x++) if (2 * (x + x + d) === P) return x * (x + d) === A; return false; },
    };
  }),
  T('area-cylinder', 'area', 2, (r) => {
    const R = r.int(2, 9), h = r.not(3, 14, R, 2 * R), V = R * R * h;
    return {
      stem: `A right circular cylinder has a height of ${h} centimeters and a base with a diameter of ${2 * R} centimeters. What is the volume, in cubic centimeters, of the cylinder?`,
      answer: pi(V),
      wrong: [[pi(4 * V), 'Подставлен диаметр вместо радиуса.'], [pi(2 * R * h), 'Это площадь боковой поверхности.'], [pi(R * h), 'Радиус не возведён в квадрат.'], [pi(R * h * h), 'В квадрат возведена высота, а не радиус.']],
      explain: `Радиус $${R}$. $V = \\pi r^2 h = \\pi \\cdot ${R * R} \\cdot ${h} = ${V}\\pi$.`,
      check: () => { let s = 0; const n = 2000; for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * R; s += 2 * PI * x * h * (R / n); } return Math.abs(s - V * PI) < 1e-3 * V; },
    };
  }),
  T('area-scale', 'area', 3, (r) => {
    const k = r.int(2, 6), A = r.int(5, 30), shape = r.pick(['triangle', 'rectangle', 'regular hexagon', 'parallelogram']);
    return {
      stem: `Two ${shape}s are similar. Each side of the larger ${shape} is ${k} times the length of the corresponding side of the smaller ${shape}. If the area of the smaller ${shape} is ${A} square units, what is the area, in square units, of the larger ${shape}?`,
      answer: k * k * A, spr: true,
      wrong: [[k * A, `Площадь растёт в $${k}^2$ раз, а не в $${k}$.`], [k ** 3 * A, 'Куб нужен для объёма.'], [2 * k * A, `$${k}^2$ — это не $2 \\cdot ${k}$.`], [A + k * k, 'Прибавлено вместо умножения.']],
      explain: `Площади подобных фигур относятся как квадрат коэффициента: $${k}^2 \\cdot ${A} = ${k * k * A}$.`,
      check: () => eq((3 * k * (A / 3) * k), k * k * A),
    };
  }),
  T('area-cone', 'area', 3, (r) => {
    const R = r.pick([2, 3, 4, 6]), h = 3 * r.int(2, 5), H = r.int(4, 14), ans = R * R * H + (R * R * h) / 3;
    return {
      stem: `A storage tank is made of a right circular cylinder with a right circular cone on top. The cylinder and the cone have the same radius of ${R} feet. The height of the cylinder is ${H} feet, and the height of the cone is ${h} feet. What is the volume, in cubic feet, of the tank?`,
      answer: pi(ans),
      wrong: [[pi(R * R * (H + h)), 'Объём конуса — треть от цилиндра той же высоты.'], [pi((R * R * (H + h)) / 3), 'Треть взята и от цилиндра.'], [pi(R * R * H), 'Не учтён конус.'], [pi(R * H + (R * h) / 3), 'Радиус не возведён в квадрат.']].filter(([s]) => !String(s).includes('.')) as [string, string][],
      explain: `Цилиндр: $${R * R} \\cdot ${H}\\pi = ${R * R * H}\\pi$. Конус: $\\dfrac{1}{3} \\cdot ${R * R} \\cdot ${h}\\pi = ${(R * R * h) / 3}\\pi$. Вместе $${ans}\\pi$.`,
      check: () => { let s = PI * R * R * H; const n = 4000; for (let i = 0; i < n; i++) { const y = (i + 0.5) / n; s += PI * (R * (1 - y)) ** 2 * (h / n); } return Math.abs(s - ans * PI) < 1e-3 * ans; },
    };
  }),
  T('area-cube', 'area', 2, (r) => {
    const a = r.int(3, 20);
    return {
      stem: `The surface area of a cube is ${tt(6 * a * a)} square centimeters. What is the volume, in cubic centimeters, of the cube?`,
      answer: a ** 3, spr: true,
      wrong: [[a * a, 'Это площадь одной грани.'], [a, 'Это длина ребра.'], [6 * a, 'Ребро умножено на число граней.'], [(6 * a * a) / 2, 'Площадь поверхности просто поделена.'], [12 * a, 'Это сумма всех рёбер.']],
      explain: `Одна грань: $${nt(6 * a * a)} \\div 6 = ${a * a}$, ребро $${a}$. Объём $${a}^3 = ${nt(a ** 3)}$.`,
      check: () => { for (let x = 1; x < 40; x++) if (6 * x * x === 6 * a * a) return x * x * x === a ** 3; return false; },
    };
  }),

  T('ang-parallel', 'ang', 1, (r) => {
    const a = r.not(42, 78, 45, 60), sup = r.pick([true, false]), ans = sup ? 180 - a : a;
    const dx = 60 / Math.tan((a * PI) / 180), x1 = 150 - dx / 2, x2 = 150 + dx / 2, e = 32 / Math.tan((a * PI) / 180);
    return {
      stem: `In the figure, lines $m$ and $n$ are parallel, and line $t$ intersects both lines. What is the value of $x$?`,
      figure: {
        type: 'geo', w: 300, h: 170,
        segs: [[20, 55, 280, 55], [20, 115, 280, 115], [x2 + e, 23, x1 - e, 147]],
        labels: [[12, 55, '$m$'], [12, 115, '$n$'], [x2 + e + 10, 20, '$t$'], [x2 + 13 / Math.tan((a * PI) / 180) + 17, 41, `$${a}°$`], sup ? [x1 - 24, 102, '$x°$'] : [x1 - 16 / Math.tan((a * PI) / 180) - 13, 129, '$x°$']],
      },
      answer: ans, spr: true,
      wrong: [[180 - ans, sup ? 'Эти углы не равны, а дают в сумме $180°$.' : 'Эти углы равны, а не дополняют друг друга до $180°$.'], [90 - a, 'Прямого угла здесь нет.'], [Math.abs(180 - 2 * a), 'Угол вычтен дважды.'], [90 + a === ans ? 90 : 90 + a, 'Прямого угла здесь нет.']],
      explain: sup ? `Угол, соответственный данному, равен $${a}°$. Угол $x$ с ним смежный: $180 - ${a} = ${ans}$.` : `Угол, соответственный данному, равен $${a}°$, а $x$ вертикальный с ним, значит тоже $${ans}°$.`,
      check: () => (sup ? ans + a === 180 : ans === a),
    };
  }),
  T('ang-exterior', 'ang', 2, (r) => {
    const a = r.int(35, 70), b = r.not(30, 75, a), ext = a + b;
    return {
      stem: `In triangle $ABC$, the measure of angle $A$ is $${a}°$ and the measure of angle $B$ is $${b}°$. Side $AC$ is extended through $C$ to point $D$. What is the measure, in degrees, of angle $BCD$?`,
      answer: ext, spr: true,
      wrong: [[180 - ext, 'Это внутренний угол $C$.'], [180 - a, 'Не учтён угол $B$.'], [180 - b, 'Не учтён угол $A$.'], [Math.abs(a - b), 'Углы вычтены.']],
      explain: `Внешний угол равен сумме двух внутренних, не смежных с ним: $${a} + ${b} = ${ext}$.`,
      check: () => 180 - (180 - a - b) === ext,
    };
  }),
  T('ang-similar', 'ang', 2, (r) => {
    const p = r.int(2, 5), q = r.not(3, 9, p), s = r.int(2, 6), k = r.int(2, 5), AB = p * s, DE = p * s * k, BC = q * s, EF = q * s * k;
    return {
      stem: `Triangle $ABC$ is similar to triangle $DEF$, where $A$, $B$, and $C$ correspond to $D$, $E$, and $F$, respectively. If $AB = ${AB}$, $BC = ${BC}$, and $DE = ${DE}$, what is the length of side $EF$?`,
      answer: EF, spr: true,
      wrong: [[F(BC, k), 'Поделено вместо умножения.'], [BC + DE - AB, 'Стороны подобных треугольников отличаются в несколько раз, а не на одно число.'], [F(AB * DE, BC), 'Пропорция составлена неверно.'], [BC * k * k, 'Коэффициент применён дважды.']],
      explain: `Коэффициент подобия $\\dfrac{${DE}}{${AB}} = ${k}$. $EF = ${k} \\cdot ${BC} = ${EF}$.`,
      check: () => AB * EF === BC * DE,
    };
  }),
  T('ang-isosceles', 'ang', 3, (r) => {
    const base = r.int(32, 74), k = r.int(1, 6), apex = 180 - 2 * base;
    if ((base - k) % 2) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    const x = (base - k) / 2;
    return {
      stem: `In triangle $PQR$, $PQ = PR$. The measure of angle $P$ is $${apex}°$, and the measure of angle $Q$ is $(2x + ${k})°$. What is the value of $x$?`,
      answer: x, spr: true,
      wrong: [[base, 'Это сам угол $Q$, а не $x$.'], [F(apex - k, 2), 'Угол $Q$ принят равным углу $P$.'], [F(180 - apex - k, 2), 'Не учтено, что углов при основании два.'], [F(base + k, 2), `Число $${k}$ перенесено с неверным знаком.`]],
      explain: `Углы $Q$ и $R$ равны: $\\dfrac{180 - ${apex}}{2} = ${base}$. $2x + ${k} = ${base}$, $x = ${x}$.`,
      check: () => apex + 2 * (2 * x + k) === 180,
    };
  }),

  T('trig-pyth', 'trig', 1, (r) => {
    const [a, b, c] = r.pick(TRIPLES), k = r.int(1, 4), hyp = r.pick([true, false]), ans = hyp ? c * k : b * k;
    return {
      stem: hyp
        ? `The lengths of the legs of a right triangle are ${a * k} and ${b * k}. What is the length of the hypotenuse?`
        : `In a right triangle, the length of one leg is ${a * k} and the length of the hypotenuse is ${c * k}. What is the length of the other leg?`,
      answer: ans, spr: true,
      wrong: hyp
        ? [[(a + b) * k, 'Катеты сложены без квадратов.'], [(b - a) * k, 'Катеты вычтены.'], [ans * ans, 'Не извлечён корень.'], [ans + 1, 'Ошибка в вычислении.']]
        : [[(c - a) * k, 'Длины вычтены без квадратов.'], [(c + a) * k, 'Длины сложены.'], [ans * ans, 'Не извлечён корень.'], [ans + 1, 'Ошибка в вычислении.']],
      explain: hyp ? `$\\sqrt{${a * k}^2 + ${b * k}^2} = \\sqrt{${(c * k) ** 2}} = ${ans}$.` : `$\\sqrt{${c * k}^2 - ${a * k}^2} = \\sqrt{${(b * k) ** 2}} = ${ans}$.`,
      check: () => (hyp ? (a * k) ** 2 + (b * k) ** 2 === ans ** 2 : (a * k) ** 2 + ans ** 2 === (c * k) ** 2),
    };
  }),
  T('trig-cofunction', 'trig', 2, (r) => {
    const [a, b, c] = r.pick(TRIPLES), sw = r.pick([true, false]), [p, q] = sw ? [b, a] : [a, b], ask = r.pick(['cos', 'sin'] as const);
    const ans = ask === 'cos' ? F(p, c) : F(q, c);
    return {
      stem: `In right triangle $ABC$, angle $C$ is the right angle. If $\\sin A = \\dfrac{${p}}{${c}}$, what is the value of $\\${ask} B$?`,
      answer: ans, spr: true,
      wrong: [[ask === 'cos' ? F(q, c) : F(p, c), ask === 'cos' ? 'Это $\\cos A$ и $\\sin B$.' : 'Это $\\sin A$ и $\\cos B$.'], [F(p, q), 'Это тангенс.'], [F(q, p), 'Это тангенс другого угла.'], [F(c, p), 'Дробь перевёрнута.']],
      explain: ask === 'cos' ? `$A + B = 90°$, поэтому $\\cos B = \\sin A = ${tex(ans)}$.` : `Второй катет: $\\sqrt{${c}^2 - ${p}^2} = ${q}$. Он лежит против угла $B$: $\\sin B = ${tex(ans)}$.`,
      check: () => { const A = Math.asin(p / c), B = PI / 2 - A; return eq(ask === 'cos' ? Math.cos(B) : Math.sin(B), val(ans)); },
    };
  }),
  T('trig-tan', 'trig', 2, (r) => {
    const p = r.int(2, 9), q = r.not(3, 11, p), k = r.int(2, 7);
    if (F(p, q) === p / q && Number.isInteger(p / q)) return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    return {
      stem: `In triangle $RST$, angle $S$ is a right angle and $\\tan R = ${tex(F(p, q))}$. If $RS = ${q * k}$, what is the length of side $ST$?`,
      answer: p * k, spr: true,
      wrong: [[F(q * q * k, p), 'Отношение взято наоборот.'], [p, 'Не учтён масштаб треугольника.'], [q * k + p, 'Прибавлено вместо умножения.'], [p * q * k, `Не поделено на $${q}$.`]],
      explain: `$\\tan R = \\dfrac{ST}{RS}$, поэтому $ST = ${q * k} \\cdot ${tex(F(p, q))} = ${p * k}$.`,
      check: () => eq(Math.tan(Math.atan2(p * k, q * k)), p / q),
    };
  }),
  T('trig-special', 'trig', 3, (r) => {
    const a = r.int(3, 14), long = r.pick([true, false]);
    const R3 = (k: number) => `$${k === 1 ? '' : k}\\sqrt{3}$`;
    return {
      stem: `In right triangle $JKL$, angle $K$ is the right angle and the measure of angle $J$ is $60°$. The length of hypotenuse $JL$ is ${2 * a}. What is the length of side $${long ? 'KL' : 'JK'}$?`,
      answer: long ? R3(a) : `$${a}$`,
      wrong: [[long ? `$${a}$` : R3(a), long ? 'Это катет против угла $30°$.' : 'Это катет против угла $60°$.'], [R3(2 * a), 'Гипотенуза не поделена пополам.'], [`$${a}\\sqrt{2}$`, 'Корень из двух — для углов $45°$.'], [`$${2 * a}$`, 'Это гипотенуза.']],
      explain: `В треугольнике $30°$–$60°$–$90°$ стороны относятся как $1 : \\sqrt{3} : 2$. Половина гипотенузы $${a}$ лежит против $30°$, это $JK$. Против $60°$ лежит $KL = ${a}\\sqrt{3}$.`,
      check: () => eq(2 * a * Math.sin(PI / 3), a * Math.sqrt(3)) && eq(2 * a * Math.cos(PI / 3), a),
    };
  }),

  T('circ-eq', 'circ', 2, (r) => {
    const h = r.not(-8, 8, 0), k = r.not(-8, 8, 0, h), R = r.int(2, 12);
    return {
      stem: `In the $xy$-plane, a circle has its center at $(${h}, ${k})$ and a radius of ${R}. Which equation represents this circle?`,
      answer: `$(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${R * R}$`,
      wrong: [[`$(x ${sg(h)})^2 + (y ${sg(k)})^2 = ${R * R}$`, 'В скобках координаты центра вычитаются, знаки перепутаны.'], [`$(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${R}$`, 'Справа должен стоять квадрат радиуса.'], [`$(x ${sg(h)})^2 + (y ${sg(k)})^2 = ${R}$`, 'Неверны и знаки, и правая часть.']],
      explain: `Уравнение окружности: $(x - h)^2 + (y - k)^2 = r^2$, где $r^2 = ${R * R}$.`,
      check: () => [0, 1, 2.5].every((t) => { const x = h + R * Math.cos(t), y = k + R * Math.sin(t); return eq((x - h) ** 2 + (y - k) ** 2, R * R); }),
    };
  }),
  T('circ-complete', 'circ', 3, (r) => {
    const h = r.not(-7, 7, 0), k = r.not(-7, 7, 0), R = r.int(2, 11), c = h * h + k * k - R * R;
    const t = (v: number, x: string) => `${v < 0 ? '-' : '+'} ${Math.abs(v)}${x}`;
    return {
      stem: `The equation $x^2 ${t(-2 * h, 'x')} + y^2 ${t(-2 * k, 'y')} = ${-c}$ represents a circle in the $xy$-plane. What is the radius of the circle?`,
      answer: R, spr: true,
      wrong: [[R * R, 'Это квадрат радиуса.'], [Number(Math.sqrt(Math.abs(c)).toFixed(2)), 'Не выделены полные квадраты.'], [2 * R, 'Это диаметр.'], [Math.abs(h + k), 'Это сумма координат центра.'], [R + 1, 'Ошибка в вычислении.']],
      explain: `Прибавляем к обеим частям $${h * h}$ и $${k * k}$: $(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${R * R}$. Радиус $${R}$.`,
      check: () => { const x = h + R, y = k; return x * x - 2 * h * x + y * y - 2 * k * y === -c; },
    };
  }),
  T('circ-arc', 'circ', 2, (r) => {
    const deg = r.pick([30, 40, 45, 60, 72, 90, 120, 135, 150]), R = r.int(2, 9) * 2, ans = F(deg * 2 * R, 360);
    return {
      stem: `A circle has a radius of ${R}. What is the length of an arc of this circle that is intercepted by a central angle measuring $${deg}°$?`,
      answer: pi(ans),
      wrong: [[pi(F(deg * R * R, 360)), 'Это площадь сектора.'], [pi(F(deg * R, 360)), 'Длина окружности $2\\pi r$, а не $\\pi r$.'], [pi(2 * R), 'Это вся окружность.'], [pi(F(deg * 4 * R, 360)), 'Подставлен диаметр вместо радиуса.']],
      explain: `Доля окружности $\\dfrac{${deg}}{360}$, вся длина $${2 * R}\\pi$. Дуга: $${tex(ans)}\\pi$.`,
      check: () => eq(R * ((deg * PI) / 180), val(ans) * PI),
    };
  }),
  T('circ-sector', 'circ', 3, (r) => {
    const deg = r.pick([30, 45, 60, 90, 120, 150]), R = r.pick([6, 12, 4, 8, 10]), S = F(deg * R * R, 360);
    if (typeof S !== 'number') return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    return {
      stem: `A sector of a circle has an area of $${S}\\pi$ and a central angle of $${deg}°$. What is the radius of the circle?`,
      answer: R, spr: true,
      wrong: [[R * R, 'Не извлечён корень.'], [2 * R, 'Это диаметр.'], [F(S * 360, deg * 2), 'Использована формула длины дуги.'], [S, 'Это коэффициент площади.'], [R + 2, 'Ошибка в вычислении.']],
      explain: `$\\dfrac{${deg}}{360}\\pi r^2 = ${S}\\pi$, поэтому $r^2 = ${R * R}$ и $r = ${R}$.`,
      check: () => eq(0.5 * R * R * ((deg * PI) / 180), S * PI),
    };
  }),
  T('circ-radian', 'circ', 1, (r) => {
    const deg = r.pick([20, 36, 40, 45, 60, 72, 75, 108, 120, 135, 140, 150, 210, 225, 240, 300]), f = F(deg, 180);
    const toDeg = r.pick([true, false]);
    if (typeof f === 'number') return { stem: '', answer: '', wrong: [], explain: '', check: () => true };
    if (toDeg)
      return {
        stem: `The measure of an angle is ${pi(f)} radians. What is the measure of the angle, in degrees?`,
        answer: deg, spr: true,
        wrong: [[deg * 2, 'Взято $\\pi = 360°$, а надо $180°$.'], [deg / 2, 'Взято $\\pi = 90°$, а надо $180°$.'], [180 - deg > 0 ? 180 - deg : deg - 90, 'Это другой, дополняющий угол.'], [deg + 90, 'Прямой угол прибавлен зря.']],
        explain: `$\\pi$ радиан — это $180°$: $${tex(f)} \\cdot 180 = ${deg}$.`,
        check: () => eq((f.n * PI) / f.d, (deg * PI) / 180),
      };
    return {
      stem: `The measure of an angle is $${deg}°$. What is the measure of the angle, in radians?`,
      answer: pi(f),
      wrong: [[pi(F(deg, 360)), 'Поделено на $360$, а не на $180$.'], [pi(F(deg, 90)), 'Поделено на $90$, а не на $180$.'], [pi(F(180, deg)), 'Дробь перевёрнута.']],
      explain: `Умножаем на $\\dfrac{\\pi}{180}$: $\\dfrac{${deg}\\pi}{180} = ${pi(f).slice(1, -1)}$.`,
      check: () => eq((f.n * PI) / f.d, (deg * PI) / 180),
    };
  }),
  T('circ-tangent', 'circ', 3, (r) => {
    const [a, b, c] = r.pick(TRIPLES), k = r.int(1, 3);
    return {
      stem: `Line $\\ell$ is tangent to a circle with center $O$ at point $T$. Point $P$ lies on line $\\ell$ so that $PT = ${b * k}$. If the radius of the circle is ${a * k}, what is the length of segment $OP$?`,
      answer: c * k, spr: true,
      wrong: [[(a + b) * k, 'Отрезки сложены, но они образуют прямой угол.'], [(b - a) * k, 'Отрезки вычтены.'], [b * k, 'Это длина $PT$.'], [(c - a) * k, 'Это расстояние от $P$ до окружности.']],
      explain: `Радиус в точку касания перпендикулярен касательной. $OP = \\sqrt{${a * k}^2 + ${b * k}^2} = ${c * k}$.`,
      check: () => eq(Math.hypot(a * k, b * k), c * k),
    };
  }),
];
