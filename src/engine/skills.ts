import type { Section } from './types.ts';

export interface Skill {
  id: string;
  en: string;
  ru: string;
}
export interface Domain {
  id: string;
  section: Section;
  en: string;
  ru: string;
  /** Сколько вопросов в модуле Math. Для R&W считается по навыкам, см. RW_MODULES. */
  quota?: number;
  skills: Skill[];
}

const s = (id: string, en: string, ru: string): Skill => ({ id, en, ru });

/** Домены и навыки по открытой спецификации Digital SAT; порядок R&W такой же, как в модуле. */
export const DOMAINS: Domain[] = [
  {
    id: 'cs', section: 'rw', en: 'Craft and Structure', ru: 'Слова и устройство текста',
    skills: [
      s('wic', 'Words in Context', 'Слова в контексте'),
      s('tsp', 'Text Structure and Purpose', 'Структура и цель текста'),
      s('ctc', 'Cross-Text Connections', 'Связь двух текстов'),
    ],
  },
  {
    id: 'ii', section: 'rw', en: 'Information and Ideas', ru: 'Информация и идеи',
    skills: [
      s('cid', 'Central Ideas and Details', 'Главная мысль и детали'),
      s('cet', 'Command of Evidence: Textual', 'Доказательства в тексте'),
      s('ceq', 'Command of Evidence: Quantitative', 'Доказательства в данных'),
      s('inf', 'Inferences', 'Выводы'),
    ],
  },
  {
    id: 'sec', section: 'rw', en: 'Standard English Conventions', ru: 'Грамматика и пунктуация',
    skills: [
      s('bnd', 'Boundaries', 'Границы предложений'),
      s('fss', 'Form, Structure, and Sense', 'Форма и согласование'),
    ],
  },
  {
    id: 'eoi', section: 'rw', en: 'Expression of Ideas', ru: 'Выражение идей',
    skills: [
      s('trn', 'Transitions', 'Связки'),
      s('rhs', 'Rhetorical Synthesis', 'Сборка из заметок'),
    ],
  },
  {
    id: 'alg', section: 'math', en: 'Algebra', ru: 'Алгебра', quota: 8,
    skills: [
      s('lin1', 'Linear equations in one variable', 'Линейные уравнения'),
      s('lin2', 'Linear equations in two variables', 'Прямые на плоскости'),
      s('linf', 'Linear functions', 'Линейные функции'),
      s('sys', 'Systems of two linear equations', 'Системы уравнений'),
      s('ineq', 'Linear inequalities', 'Линейные неравенства'),
    ],
  },
  {
    id: 'adv', section: 'math', en: 'Advanced Math', ru: 'Продвинутая алгебра', quota: 7,
    skills: [
      s('expr', 'Equivalent expressions', 'Равносильные выражения'),
      s('nleq', 'Nonlinear equations and systems', 'Нелинейные уравнения'),
      s('nlf', 'Nonlinear functions', 'Нелинейные функции'),
    ],
  },
  {
    id: 'psda', section: 'math', en: 'Problem-Solving and Data Analysis', ru: 'Данные и проценты', quota: 4,
    skills: [
      s('ratio', 'Ratios, rates, and units', 'Отношения и единицы'),
      s('pct', 'Percentages', 'Проценты'),
      s('one', 'One-variable data', 'Среднее, медиана, разброс'),
      s('two', 'Two-variable data', 'Диаграммы рассеяния'),
      s('prob', 'Probability', 'Вероятность'),
      s('infr', 'Inference from samples', 'Выборки и погрешность'),
      s('claim', 'Evaluating statistical claims', 'Опросы и эксперименты'),
    ],
  },
  {
    id: 'geo', section: 'math', en: 'Geometry and Trigonometry', ru: 'Геометрия и тригонометрия', quota: 3,
    skills: [
      s('area', 'Area and volume', 'Площадь и объём'),
      s('ang', 'Lines, angles, and triangles', 'Углы и треугольники'),
      s('trig', 'Right triangles and trigonometry', 'Прямоугольные треугольники'),
      s('circ', 'Circles', 'Окружности'),
    ],
  },
];

/** Сколько вопросов каждого навыка в модулях 1 и 2 R&W. Суммы по доменам лежат в границах спецификации,
    доли навыков взяты из разборов официальных тестов: слов в контексте больше всего, пар текстов меньше всего. */
export const RW_MODULES: Record<1 | 2, Record<string, number>> = {
  1: { wic: 5, tsp: 1, ctc: 1, cid: 2, cet: 2, ceq: 2, inf: 2, bnd: 3, fss: 3, trn: 3, rhs: 3 },
  2: { wic: 5, tsp: 2, ctc: 1, cid: 2, cet: 2, ceq: 1, inf: 2, bnd: 3, fss: 4, trn: 3, rhs: 2 },
};

export const SKILLS = DOMAINS.flatMap((d) => d.skills.map((k) => ({ ...k, domain: d.id, section: d.section })));
export const skillById = Object.fromEntries(SKILLS.map((k) => [k.id, k]));
export const domainById = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));
export const domainOf = (skill: string) => domainById[skillById[skill]!.domain]!;
