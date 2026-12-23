export const plural = (n: number, one: string, few: string, many: string) => {
  const a = Math.abs(n) % 100, b = a % 10;
  return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many;
};
export const count = (n: number, one: string, few: string, many: string) => `${n} ${plural(n, one, few, many)}`;
export const nQuestions = (n: number) => count(n, 'вопрос', 'вопроса', 'вопросов');
export const pct = (x: number) => `${Math.round(x * 100)}%`;
export const clock = (sec: number) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const day = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' });
const short = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' });
export const dayOf = (t: number) => day.format(t);
export const shortDay = (t: number) => short.format(t).replace('.', '');
