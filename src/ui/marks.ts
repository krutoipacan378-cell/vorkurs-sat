import { useEffect, useState, type RefObject } from 'react';

/* Выделение текста, как в Bluebook. Разметку не меняем: браузер сам красит диапазоны (CSS Custom Highlight).
   Диапазон храним числами: сколько символов от начала текста. */
export type Mark = [from: number, to: number];
const NAME = 'marks';
export const canMark = typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined';

const texts = (root: Node) => {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out: Text[] = [];
  while (w.nextNode()) out.push(w.currentNode as Text);
  return out;
};
function toRange(root: Node, [a, b]: Mark): Range | null {
  let at = 0, start: [Text, number] | null = null;
  for (const t of texts(root)) {
    const end = at + t.length;
    if (!start && a < end) start = [t, a - at];
    if (start && b <= end) { const r = new Range(); r.setStart(...start); r.setEnd(t, b - at); return r; }
    at = end;
  }
  return null;
}
function offsets(root: HTMLElement, r: Range): Mark {
  const before = new Range();
  before.setStart(root, 0); before.setEnd(r.startContainer, r.startOffset);
  const a = before.toString().length;
  return [a, a + r.toString().length];
}

/** Новое выделение сливается с теми, которых касается. */
export const addMark = (ms: Mark[], [a, b]: Mark): Mark[] => {
  const hit = ms.filter((m) => m[0] <= b && m[1] >= a), rest = ms.filter((m) => !hit.includes(m));
  return [...rest, [Math.min(a, ...hit.map((m) => m[0])), Math.max(b, ...hit.map((m) => m[1]))] as Mark].sort((x, y) => x[0] - y[0]);
};
/** Стирает выделенный кусок, остальное оставляет. */
export const cutMark = (ms: Mark[], [a, b]: Mark): Mark[] =>
  ms.flatMap((m): Mark[] => (m[1] <= a || m[0] >= b ? [m] : [[m[0], a] as Mark, [b, m[1]] as Mark].filter((x) => x[1] > x[0])));

export interface Picked { mark: Mark; x: number; y: number; below: boolean; on: boolean }
/** Красит сохранённое и следит за тем, что выделено сейчас. */
export function useMarks(root: RefObject<HTMLElement | null>, marks: Mark[] | undefined, key: string): Picked | null {
  const [pick, setPick] = useState<Picked | null>(null);
  useEffect(() => {
    if (!canMark || !root.current) return;
    const el = root.current, ranges = (marks ?? []).map((m) => toRange(el, m)).filter((r) => r !== null);
    CSS.highlights.set(NAME, new Highlight(...ranges));
    return () => { CSS.highlights.delete(NAME); };
  }, [root, marks, key]);
  useEffect(() => {
    if (!canMark) return;
    const on = () => {
      const s = getSelection(), el = root.current;
      if (!s || s.isCollapsed || !s.rangeCount || !el || !s.toString().trim()) { setPick(null); return; }
      const r = s.getRangeAt(0);
      if (!el.contains(r.commonAncestorContainer)) { setPick(null); return; }
      const mark = offsets(el, r), b = r.getBoundingClientRect(), below = b.top < 140 || matchMedia('(pointer: coarse)').matches; // на телефоне сверху системное меню
      setPick({ mark, x: Math.min(innerWidth - 90, Math.max(90, b.left + b.width / 2)), y: below ? Math.min(innerHeight - 130, b.bottom + 14) : b.top - 10, below, on: (marks ?? []).some((m) => m[0] < mark[1] && m[1] > mark[0]) });
    };
    document.addEventListener('selectionchange', on);
    // Текст прокрутили: кнопка должна остаться рядом со словами.
    document.addEventListener('scroll', on, true);
    return () => { document.removeEventListener('selectionchange', on); document.removeEventListener('scroll', on, true); };
  }, [root, marks, key]);
  useEffect(() => setPick(null), [key]);
  return pick;
}
