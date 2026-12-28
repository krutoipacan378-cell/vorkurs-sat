import type { Figure as Fig } from '../engine/types.ts';
import { Inline } from './Text.tsx';

const nice = (max: number) => {
  const raw = max / 5, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  return p * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10);
};
const num = (x: number) => String(Number(x.toFixed(4)));
const ticks = (a: number, b: number, s: number) => Array.from({ length: Math.floor((b - a) / s + 1e-6) + 1 }, (_, i) => a + i * s);

export function Figure({ fig, math }: { fig: Fig; math: boolean }) {
  const T = ({ children }: { children: string | number }) => <Inline math={math}>{String(children)}</Inline>;
  if (fig.type === 'table')
    return (
      <figure className="fig">
        {fig.title && <figcaption><T>{fig.title}</T></figcaption>}
        <div className="table-wrap">
          <table className="data">
            <thead><tr>{fig.head.map((h, i) => <th key={i} scope="col"><T>{h}</T></th>)}</tr></thead>
            <tbody>{fig.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row"><T>{c}</T></th> : <td key={j}><T>{c}</T></td>))}</tr>)}</tbody>
          </table>
        </div>
      </figure>
    );
  if (fig.type === 'bar' || fig.type === 'line') return <Chart fig={fig} />;
  if (fig.type === 'plot') return <Plot fig={fig} />;
  return (
    <figure className="fig fig-geo" style={{ maxWidth: fig.w * 1.35 }}>
      <div className="fig-box">
      <svg className="draw" viewBox={`0 0 ${fig.w} ${fig.h}`} role="img" aria-label="Figure">
        {fig.polys?.map((p, i) => <polygon key={i} points={p.map((q) => q.join()).join(' ')} />)}
        {fig.circles?.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        {fig.segs?.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} />)}
        {fig.right?.map(([x, y, ax, ay, bx, by], i) => {
          const u = Math.hypot(ax, ay) || 1, v = Math.hypot(bx, by) || 1, k = 11, p = [(ax / u) * k, (ay / u) * k] as const, q = [(bx / v) * k, (by / v) * k] as const;
          return <path key={i} d={`M${x + p[0]} ${y + p[1]}l${q[0]} ${q[1]}L${x + q[0]} ${y + q[1]}`} />;
        })}
        {fig.dots?.map(([x, y], i) => <circle key={i} className="dot" cx={x} cy={y} r={3} />)}
      </svg>
      {fig.labels?.map(([x, y, t], i) => <span key={i} className="fig-label" style={{ left: `${(x / fig.w) * 100}%`, top: `${(y / fig.h) * 100}%` }}><Inline math>{t}</Inline></span>)}
      </div>
      <figcaption className="fig-note">Note: Figure not drawn to scale.</figcaption>
    </figure>
  );
}

const wrap = (s: string, w: number) => s.split(' ').reduce<string[]>((ls, x) => {
  const last = ls.at(-1);
  if (last !== undefined && `${last} ${x}`.length <= w) ls[ls.length - 1] = `${last} ${x}`; else ls.push(x);
  return ls;
}, []);

/** Точка линии: форма своя у каждого ряда, чтобы ряды различались и без цвета. */
const Mark = ({ k, x, y }: { k: number; x: number; y: number }) =>
  k === 0 ? <circle className="mark bar-0" cx={x} cy={y} r={5} /> : k === 1 ? <rect className="mark bar-1" x={x - 5} y={y - 5} width={10} height={10} /> : <path className="mark bar-2" d={`M${x} ${y - 6.5}l6 11h-12z`} />;

function Chart({ fig }: { fig: Extract<Fig, { type: 'bar' | 'line' }> }) {
  const line = fig.type === 'line';
  const all = fig.series.flatMap((s) => s.values), step = nice(Math.max(...all)), top = Math.ceil((Math.max(...all) + step * 0.02) / step) * step;
  const W = 420, L = 62, R = 4, cw = (W - L - R) / fig.labels.length, names = fig.labels.map((l) => wrap(l, Math.max(8, Math.floor(cw / 9))));
  const B = 14 + 19 * Math.max(...names.map((n) => n.length)), H = 236 + B, y = (v: number) => 14 + (H - B - 14) * (1 - v / top);
  const bw = Math.min(54, (cw * 0.72) / fig.series.length);
  return (
    <figure className="fig" style={{ maxWidth: 540 }}>
      {fig.title && <figcaption>{fig.title}</figcaption>}
      {fig.series.length > 1 && <ul className="fig-key">{fig.series.map((s, i) => <li key={i}>{line ? <svg className="key-line" viewBox="0 0 34 14" aria-hidden="true"><line className={`trend trend-${i}`} x1={1} x2={33} y1={7} y2={7} /><Mark k={i} x={17} y={7} /></svg> : <i className={`bar-${i}`} />}{s.name}</li>)}</ul>}
      <svg className="draw" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${fig.title ?? (line ? 'Line graph' : 'Bar graph')}. ${fig.labels.map((l, i) => `${l}: ${fig.series.map((s) => `${s.name ? `${s.name} ` : ''}${s.values[i]}`).join(', ')}`).join('; ')}`}>
        {ticks(0, top, step).map((t) => <g key={t}><line className={t ? 'grid' : 'axis'} x1={L} x2={W - R} y1={y(t)} y2={y(t)} /><text x={L - 8} y={y(t) + 5} textAnchor="end">{num(t)}</text></g>)}
        {fig.yLabel && <text className="axis-name" transform={`translate(14 ${(H - B + 14) / 2}) rotate(-90)`} textAnchor="middle">{fig.yLabel}</text>}
        {fig.labels.map((l, i) => (
          <g key={l}>
            {!line && fig.series.map((s, k) => { const v = s.values[i] ?? 0; return <rect key={k} className={`bar-${k}`} x={L + cw * (i + 0.5) + bw * (k - fig.series.length / 2) + 1} width={bw - 2} y={y(v)} height={y(0) - y(v)} />; })}
            {names[i]!.map((t, j) => <text key={j} x={L + cw * (i + 0.5)} y={y(0) + 20 + j * 19} textAnchor="middle">{t}</text>)}
          </g>
        ))}
        {line && fig.series.map((s, k) => {
          const at = s.values.map((v, i) => [L + cw * (i + 0.5), y(v)] as const);
          return <g key={k}><polyline className={`trend trend-${k}`} points={at.map((p) => p.join()).join(' ')} />{at.map(([px, py], i) => <Mark key={i} k={k} x={px} y={py} />)}</g>;
        })}
      </svg>
    </figure>
  );
}

function Plot({ fig }: { fig: Extract<Fig, { type: 'plot' }> }) {
  const [x0, x1] = fig.x, [y0, y1] = fig.y, sx = fig.step?.[0] ?? nice(x1 - x0), sy = fig.step?.[1] ?? nice(y1 - y0);
  const W = 420, H = 340, L = 48, T = 22, R = 24, B = 34;
  const X = (x: number) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y: number) => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  const ax = x0 <= 0 && x1 >= 0 ? 0 : x0, ay = y0 <= 0 && y1 >= 0 ? 0 : y0;
  return (
    <figure className="fig" style={{ maxWidth: 460 }}>
      {fig.title && <figcaption>{fig.title}</figcaption>}
      <div className="fig-box">
      <svg className="draw" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Graph">
        <clipPath id="plot-area"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
        {ticks(x0, x1, sx).map((t) => <g key={`x${t}`}><line className="grid" x1={X(t)} x2={X(t)} y1={T} y2={H - B} /></g>)}
        {ticks(y0, y1, sy).map((t) => <g key={`y${t}`}><line className="grid" x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} /></g>)}
        <line className="axis" x1={L} x2={W - R} y1={Y(ay)} y2={Y(ay)} /><line className="axis" x1={X(ax)} x2={X(ax)} y1={T} y2={H - B} />
        <g clipPath="url(#plot-area)">{fig.lines?.map((l, i) => <polyline key={i} className="curve" points={l.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')} />)}</g>
        {/* Подписи поверх линий, с подложкой: иначе график перечёркивает числа. */}
        <g className="ticks">
          {ticks(x0, x1, sx).map((t) => (t !== 0 || ay !== 0 || y0 === 0) && <text key={`x${t}`} x={X(t)} y={Y(ay) + 19} textAnchor="middle">{num(t)}</text>)}
          {ticks(y0, y1, sy).map((t) => t !== ay && <text key={`y${t}`} x={X(ax) - 8} y={Y(t) + 5} textAnchor="end">{num(t)}</text>)}
        </g>
        {fig.points?.map(([a, b], i) => <circle key={i} className="dot" cx={X(a)} cy={Y(b)} r={4.5} />)}
      </svg>
      {fig.xLabel && <span className="fig-label" style={{ left: `${((W - 8) / W) * 100}%`, top: `${(Y(ay) / H) * 100}%` }}><Inline math>{fig.xLabel}</Inline></span>}
      {fig.yLabel && <span className="fig-label" style={{ left: `${(X(ax) / W) * 100}%`, top: `${(9 / H) * 100}%` }}><Inline math>{fig.yLabel}</Inline></span>}
      </div>
    </figure>
  );
}
