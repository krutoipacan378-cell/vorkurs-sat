import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { WORDS } from '../content/words.ts';
import { domainById, skillById, type Domain } from '../engine/skills.ts';
import type { Range } from '../engine/types.ts';
import { pct } from '../lib/format.ts';
import type { SkillStat } from '../lib/stats.ts';

export const css = (v: Record<`--${string}`, string | number>) => v as CSSProperties;
export const Icon = ({ name }: { name: string }) => <i className={`icon icon-${name}`} aria-hidden="true" />;
export const Shape = ({ domain, fill = 1, className = '', style = {} }: { domain: string; fill?: number; className?: string; style?: Record<`--${string}`, string | number> }) => (
  <i className={`shape shape-${domain} ${className}`} style={css({ '--fill': Number(fill.toFixed(3)), ...style })} aria-hidden="true" />
);

/** Одна отметка: один вопрос или одно слово. Круг это R&W и слова, квадрат Math. Контур: не начато, половина: в работе, заливка: готово или пора. */
export interface Mark { sq?: boolean; is?: 'full' | 'half' | 'miss' | 'now' }
export const Unit = ({ sq, is }: Mark) => <i className={`unit ${sq ? 'unit-sq' : ''} ${is ? `is-${is}` : ''}`} aria-hidden="true" />;
export const Units = ({ of, many }: { of: Mark[]; many?: boolean }) => <span className={`units ${many ? 'is-many' : ''}`} aria-hidden="true">{of.map((m, i) => <Unit key={i} {...m} />)}</span>;
export const WordUnits = ({ known, going }: { known: number; going: number }) => (
  <div className="units words-units" role="img" aria-label={`Выучено ${known} из ${WORDS.length}, в работе ${going}`}>{WORDS.map((w, i) => <Unit key={w.id} is={i < known ? 'full' : i < known + going ? 'half' : undefined} />)}</div>
);

export const rangeText = (r: Range) => `${r.low}–${r.high}`;
export function RangeNumber({ r, medium }: { r: Range; medium?: boolean }) {
  return <p className={`range-number ${medium ? 'range-number-m' : ''}`} aria-label={`от ${r.low} до ${r.high}`}>{rangeText(r)}</p>;
}
export function Scale({ r, min, max }: { r?: Range; min: number; max: number }) {
  const at = (x: number) => (x - min) / (max - min);
  return (
    <div className="scale" style={r && css({ '--lo': at(r.low), '--hi': at(r.high) })}>
      <div className="scale-line">{r && <span className="scale-band" />}</div>
      <div className="scale-ends num"><span>{min}</span><span>{max}</span></div>
    </div>
  );
}

export const WeakList = ({ items }: { items: SkillStat[] }) => (
  <ul className="weak">
    {items.map((s) => {
      const k = skillById[s.id]!;
      return (
        <li key={s.id}>
          <a className="weak-row" href={`#/topic/${s.id}`}>
            <Shape domain={k.domain} fill={s.share} />
            <span><b>{k.ru}</b><small lang="en">{k.en}</small></span>
            <span className="weak-pct num">{pct(s.share)}</span>
          </a>
        </li>
      );
    })}
  </ul>
);

/** Окно с закрытием по Esc, фокус держит сам браузер. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current, back = document.activeElement;
    if (d && !d.open) d.showModal();
    // Окно убирает React, поэтому фокус на прежнее место возвращаем сами.
    return () => { d?.close(); if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true }); };
  }, []);
  return (
    <dialog className="sheet" ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet-head"><h2 className="h-item">{title}</h2><button className="calc-close" type="button" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button></div>
      <div className="sheet-body">{children}</div>
    </dialog>
  );
}

/** Заливка фигуры домена: доля верных по всем его темам. Без данных остаётся чертёж. */
export function domainShape(by: Record<string, SkillStat>, d: Domain) {
  const n = d.skills.reduce((s, k) => s + by[k.id]!.all.n, 0), ok = d.skills.reduce((s, k) => s + by[k.id]!.all.ok, 0);
  return { fill: n ? ok / n : 0, className: n ? '' : 'shape-empty' };
}
export const domainOfSkill = (id: string) => domainById[skillById[id]!.domain]!;
