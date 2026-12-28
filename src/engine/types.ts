export type Section = 'rw' | 'math';
export type Level = 1 | 2 | 3;
export type Key = 'A' | 'B' | 'C' | 'D';
export const KEYS: readonly Key[] = ['A', 'B', 'C', 'D'];

/** Столбцы или линии: по одному числу на подпись в каждом ряду. */
export interface Rows { title?: string; yLabel?: string; labels: string[]; series: { name?: string; values: number[] }[] }

export type Figure =
  | { type: 'table'; title?: string; head: string[]; rows: (string | number)[][] }
  | ({ type: 'bar' } & Rows)
  | ({ type: 'line' } & Rows)
  | {
      type: 'plot';
      title?: string;
      x: [number, number];
      y: [number, number];
      step?: [number, number];
      xLabel?: string;
      yLabel?: string;
      points?: [number, number][];
      /** Ломаные: каждая линия задана списком точек. */
      lines?: [number, number][][];
    }
  | {
      type: 'geo';
      /** Размер поля в условных единицах; ось y направлена вниз. */
      w: number;
      h: number;
      polys?: [number, number][][];
      circles?: [number, number, number][];
      segs?: [number, number, number, number][];
      dots?: [number, number][];
      /** Прямые углы: вершина и направления сторон. */
      right?: [number, number, number, number, number, number][];
      labels?: [number, number, string][];
    };

export interface Choice {
  text: string;
  /** Почему вариант неверный (для верного — почему верный), по-русски. */
  why?: string;
}

export interface Question {
  id: string;
  section: Section;
  skill: string;
  level: Level;
  /** Текст слева (R&W). */
  passage?: string;
  /** Второй текст для Cross-Text Connections. */
  passage2?: string;
  figure?: Figure;
  stem: string;
  choices?: [Choice, Choice, Choice, Choice];
  /** Буква для выбора из четырёх; для своего ответа — число. */
  answer: Key | number;
  /** Дополнительные верные значения для своего ответа. */
  alt?: number[];
  explain: string;
}

export type Route = 'mixed' | 'easy' | 'hard';
export type TestKind = 'full' | 'rw' | 'math' | 'drill';

export interface Answer {
  /** Буква или введённая строка. */
  value?: string;
  crossed?: Key[];
  marked?: boolean;
  /** Секунды на вопросе. */
  spent: number;
  seen?: boolean;
  /** Ответ уже показан: менять его нельзя. */
  checked?: boolean;
  /** Выделения в тексте: начало и конец по счёту символов. */
  marks?: [number, number][];
}

export interface ModuleRun {
  section: Section;
  index: 1 | 2;
  route: Route;
  questions: Question[];
  answers: Answer[];
  /** Сколько секунд осталось. */
  left: number;
  limit: number;
  done: boolean;
  /** На каком вопросе остановились. */
  at?: number;
}

export interface Range {
  low: number;
  high: number;
}

export interface TestRun {
  id: string;
  kind: TestKind;
  startedAt: number;
  finishedAt?: number;
  modules: ModuleRun[];
  current: number;
  /** Экран между модулями и секциями. */
  stage: 'module' | 'break' | 'done';
  breakLeft?: number;
  /** Темы тренировки. */
  skills?: string[];
  /** Разбор сразу после каждого ответа. */
  instant?: boolean;
  /** Повторение прошлых ошибок. */
  review?: boolean;
  /** Шаблоны Math из прошлых тестов: берём их, только если других нет. */
  avoid?: string[];
  score?: { rw?: Range; math?: Range; total?: Range };
}
