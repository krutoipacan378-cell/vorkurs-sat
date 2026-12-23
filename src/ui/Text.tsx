import katex from 'katex';
import { Fragment, type ReactNode } from 'react';

const cache = new Map<string, string>();
export function Tex({ children: src, block = false }: { children: string; block?: boolean }) {
  const key = (block ? 'b' : 'i') + src;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(src, { throwOnError: false, displayMode: block, output: 'htmlAndMathml', strict: false });
    if (cache.size > 2000) cache.clear();
    cache.set(key, html);
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

const MATH = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\])+\$|\\\$|<u>[\s\S]*?<\/u>|_{4,})/, PLAIN = /(<u>[\s\S]*?<\/u>|_{4,})/;
/** Строка с формулами, подчёркиванием и пропуском. В текстах R&W знак доллара — просто доллар. */
export function Inline({ children, math = false }: { children: string; math?: boolean }): ReactNode {
  return children.split(math ? MATH : PLAIN).map((p, i) => {
    if (i % 2 === 0) return p;
    if (p === '\\$') return '$';
    if (p.startsWith('$$')) return <Tex key={i} block>{p.slice(2, -2)}</Tex>;
    if (p.startsWith('$')) return <Tex key={i}>{p.slice(1, -1)}</Tex>;
    if (p.startsWith('<u>')) return <u key={i}><Inline math={math}>{p.slice(3, -4)}</Inline></u>;
    return <span key={i} className="blank" role="img" aria-label="blank" />;
  });
}

/** Текст задания: абзацы, строки стихов и заметки списком. */
export function Passage({ children, math = false }: { children: string; math?: boolean }) {
  const out: ReactNode[] = [];
  let lines: string[] = [], notes: string[] = [];
  const flush = () => {
    if (lines.length) out.push(<p className="passage" key={out.length}>{lines.map((l, i) => <Fragment key={i}>{i > 0 && <br />}<Inline math={math}>{l}</Inline></Fragment>)}</p>);
    if (notes.length) out.push(<ul className="passage notes" key={out.length}>{notes.map((n, i) => <li key={i}><Inline math={math}>{n}</Inline></li>)}</ul>);
    lines = []; notes = [];
  };
  for (const l of children.split('\n')) {
    if (!l.trim()) flush();
    else if (l.startsWith('•')) { if (lines.length) flush(); notes.push(l.replace(/^•\s*/, '')); }
    else { if (notes.length) flush(); lines.push(l); }
  }
  flush();
  return <>{out}</>;
}
