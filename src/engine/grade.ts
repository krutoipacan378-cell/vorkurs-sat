import type { Question } from './types.ts';

/** Разбирает введённый ответ: целое, десятичная дробь или обыкновенная дробь. */
export function parseSpr(raw: string): number | null {
  const s = raw.replace(/\s/g, '').replace('−', '-');
  const m = s.match(/^(-?)(\d+)\/(\d+)$/);
  if (m) return Number(m[3]) === 0 ? null : ((m[1] ? -1 : 1) * Number(m[2])) / Number(m[3]);
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}

/** Длина ответа в Digital SAT: 5 знаков, у отрицательного 6. */
export const sprFits = (raw: string) => raw.length <= (raw.startsWith('-') ? 6 : 5);

function near(raw: string, answer: number): boolean {
  const s = raw.replace(/\s/g, '').replace('−', '-');
  const v = parseSpr(s);
  if (v === null) return false;
  if (Math.abs(v - answer) < 1e-9 * Math.max(1, Math.abs(answer))) return true;
  if (s.includes('/') || !s.includes('.')) return false;
  // Бесконечная дробь: годится и обрезанная, и округлённая, если занято всё поле.
  const digits = s.replace('-', '');
  if (digits.length < 5 && !(digits.startsWith('.') && digits.length === 5)) return false;
  const places = digits.length - digits.indexOf('.') - 1, k = 10 ** places;
  return [Math.trunc(answer * k) / k, Math.round(Math.abs(answer) * k) / k * Math.sign(answer)].some((t) => Math.abs(t - v) < 1e-9);
}

export function isCorrect(q: Question, value: string | undefined): boolean {
  if (!value) return false;
  if (typeof q.answer === 'string') return value === q.answer;
  return [q.answer, ...(q.alt ?? [])].some((a) => near(value, a));
}
