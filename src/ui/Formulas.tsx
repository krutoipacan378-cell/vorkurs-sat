import type { ReactNode } from 'react';
import { Tex } from './Text.tsx';

const Row = ({ name, tex, children }: { name: string; tex: string[]; children: ReactNode }) => (
  <li className="formula"><svg viewBox="0 0 100 80" aria-hidden="true">{children}</svg><div><p className="note">{name}</p>{tex.map((t) => <p key={t}><Tex>{t}</Tex></p>)}</div></li>
);
const t = (x: number, y: number, s: string) => <text x={x} y={y}>{s}</text>;

/** Своя справка: те же факты, что дают на экзамене, чертежи нарисованы здесь. */
export const Formulas = () => (
  <>
    <ul className="formulas">
      <Row name="Круг" tex={['A=\\pi r^2', 'C=2\\pi r']}><circle cx="50" cy="40" r="32" /><path d="M50 40H82" />{t(62, 35, 'r')}</Row>
      <Row name="Прямоугольник" tex={['A=\\ell w']}><path d="M14 18H86V62H14Z" />{t(46, 13, 'ℓ')}{t(89, 45, 'w')}</Row>
      <Row name="Треугольник" tex={['A=\\tfrac12 bh']}><path d="M12 66H88L40 12ZM40 12V66M40 58H48V66" />{t(28, 46, 'h')}{t(46, 79, 'b')}</Row>
      <Row name="Теорема Пифагора" tex={['c^2=a^2+b^2']}><path d="M20 12V64H84ZM20 56H28V64" />{t(6, 44, 'b')}{t(46, 78, 'a')}{t(56, 34, 'c')}</Row>
      <Row name="Углы 30°, 60°, 90°" tex={['x,\\ x\\sqrt3,\\ 2x']}><path d="M10 64H88V16ZM80 64V56H88" />{t(33, 61, '30°')}{t(62, 47, '60°')}{t(90, 45, 'x')}{t(38, 78, 'x√3')}{t(36, 38, '2x')}</Row>
      <Row name="Углы 45°, 45°, 90°" tex={['s,\\ s,\\ s\\sqrt2']}><path d="M22 10V66H78ZM22 58H30V66" />{t(10, 43, 's')}{t(46, 79, 's')}{t(54, 36, 's√2')}</Row>
      <Row name="Параллелепипед" tex={['V=\\ell wh']}><path d="M12 28H66V68H12ZM12 28L32 12H86L66 28M86 12V52L66 68" />{t(36, 79, 'ℓ')}{t(78, 68, 'w')}{t(2, 52, 'h')}</Row>
      <Row name="Цилиндр" tex={['V=\\pi r^2h']}><path d="M22 18V62A28 9 0 0 0 78 62V18" /><ellipse cx="50" cy="18" rx="28" ry="9" /><path d="M50 18H78" />{t(82, 45, 'h')}{t(62, 7, 'r')}</Row>
      <Row name="Шар" tex={['V=\\tfrac43\\pi r^3']}><circle cx="50" cy="40" r="32" /><ellipse cx="50" cy="40" rx="32" ry="9" /><path d="M50 40H82" />{t(62, 28, 'r')}</Row>
      <Row name="Конус" tex={['V=\\tfrac13\\pi r^2h']}><path d="M20 62L50 8L80 62M50 8V62H80" /><ellipse cx="50" cy="62" rx="30" ry="9" />{t(41, 46, 'h')}{t(64, 82, 'r')}</Row>
      <Row name="Пирамида" tex={['V=\\tfrac13\\ell wh']}><path d="M10 62H62L88 46L48 8ZM48 8L62 62M48 8V54" />{t(34, 75, 'ℓ')}{t(78, 64, 'w')}{t(39, 44, 'h')}</Row>
    </ul>
    <ul className="stack formula-facts"><li>В окружности 360 градусов.</li><li>В окружности <Tex>{'2\\pi'}</Tex> радиан.</li><li>Сумма углов треугольника 180 градусов.</li></ul>
  </>
);
