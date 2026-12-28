import { useEffect, useRef, useState } from 'react';
import { DOMAINS } from '../engine/skills.ts';
import type { TestRun } from '../engine/types.ts';
import { count, dayOf, nQuestions, pct, shortDay } from '../lib/format.ts';
import { skillStats, weakSkills, type SkillStat, type Tally } from '../lib/stats.ts';
import { empty, packData, readData, setActive, setData, type BbReport, type State } from '../lib/store.ts';
import { Shape, Sheet, css, rangeText } from './parts.tsx';
import { correctIn } from '../engine/score.ts';
import { kindName } from './Results.tsx';

const share = (t: Tally) => (t.n ? t.ok / t.n : 0);
const Meter = ({ t, bb }: { t: Tally; bb?: boolean }) => (t.n ? <span className={`meter ${bb ? 'meter-bb' : ''}`} style={css({ '--fill': share(t) })} role="img" aria-label={`${bb ? 'Bluebook' : 'Vorkurs'} ${pct(share(t))}`} /> : null);

function Skills({ stats }: { stats: SkillStat[] }) {
  const by = Object.fromEntries(stats.map((s) => [s.id, s]));
  return (
    <div className="skills">
      {(['rw', 'math'] as const).map((sec) => (
        <div key={sec} className={`field field-${sec === 'rw' ? 'pink' : 'sky'}`}>
          <h2 className="h-block skills-name">{sec === 'rw' ? 'Reading and Writing' : 'Math'}</h2>
          {DOMAINS.filter((d) => d.section === sec).map((d) => {
            const sum = d.skills.reduce((a, k) => ({ ok: a.ok + by[k.id]!.all.ok, n: a.n + by[k.id]!.all.n }), { ok: 0, n: 0 });
            return (
              <section key={d.id} className="skill-group">
                <div className="skill-group-head"><Shape domain={d.id} fill={share(sum)} className={sum.n ? '' : 'shape-empty'} /><div><h3 className="h-item">{d.ru}</h3><p className="note" lang="en">{d.en}</p></div></div>
                <ul>
                  {d.skills.map((k) => {
                    const s = by[k.id]!;
                    return (
                      <li key={k.id}>
                        <a href={`#/topic/${k.id}`} className={`skill-row ${s.all.n ? '' : 'is-new'}`}>
                          <span className="skill-name">{k.ru}<small className="num">{s.all.n ? nQuestions(s.all.n) : 'Ещё не решал'}</small></span>
                          <span className="meters">{s.all.n ? <><Meter t={s.app} /><Meter t={s.bb} bb /></> : <span className="meter" style={css({ '--fill': 0 })} />}</span>
                          <span className="skill-pct num">{s.all.n ? pct(s.share) : ''}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      ))}
    </div>
  );
}

type Item = { t: number; run?: TestRun; bb?: BbReport };
function Chart({ items }: { items: Item[] }) {
  const pts = items.map((x) => (x.run ? { ...x, low: x.run.score!.total!.low, high: x.run.score!.total!.high } : { ...x, low: x.bb!.total!, high: x.bb!.total! })).slice(-12);
  if (!pts.length) return null;
  let lo = Math.floor((Math.min(...pts.map((p) => p.low)) - 20) / 100) * 100, hi = Math.ceil((Math.max(...pts.map((p) => p.high)) + 20) / 100) * 100;
  while (hi - lo < 400) { if (lo > 400) lo -= 100; if (hi - lo < 400 && hi < 1600) hi += 100; }
  lo = Math.max(400, lo); hi = Math.min(1600, hi);
  const steps = (hi - lo) / 100, skip = steps > 6 ? 2 : 1, at = (x: number) => (x - lo) / (hi - lo);
  const lastRun = pts.findLastIndex((p) => p.run);
  return (
    <>
      <div className="key"><span className="key-item"><i className="key-bar" />Диапазон в Vorkurs</span><span className="key-item"><i className="key-bar" style={{ background: 'var(--red)' }} />Последний мок</span><span className="key-item"><i className="history-dot" />Балл в Bluebook</span></div>
      <div className="history">
        <div className="history-axis num">{Array.from({ length: steps + 1 }, (_, i) => i).filter((i) => i % skip === 0).map((i) => <span key={i} style={css({ '--at': i / steps })}>{lo + i * 100}</span>)}</div>
        <div className="history-plot" style={css({ '--steps': steps })}>
          {pts.map((p, i) => (p.run
            ? <a key={i} className={`history-item ${i === lastRun ? 'is-last' : ''}`} href={`#/result/${p.run.id}`} aria-label={`${dayOf(p.t)}: от ${p.low} до ${p.high}`}><span className="history-bar" style={css({ '--lo': at(p.low), '--hi': at(p.high) })} /></a>
            : <a key={i} className="history-item" href={`#/bluebook/${p.bb!.id}`} aria-label={`${dayOf(p.t)}, Bluebook: ${p.low}`}><span className="history-dot" style={css({ '--lo': at(p.low) })} /></a>))}
        </div>
        <div className="history-days num" aria-hidden="true">{pts.map((p, i) => <span key={i}>{shortDay(p.t)}</span>)}</div>
      </div>
    </>
  );
}

export function Stats({ s }: { s: State }) {
  const stats = skillStats(s), weak = weakSkills(stats), blank = stats.every((x) => !x.all.n);
  const file = useRef<HTMLInputElement>(null), [ask, setAsk] = useState<{ kind: 'run' | 'bb' | 'all'; id?: string } | { kind: 'load'; data: ReturnType<typeof readData> } | null>(null), [bad, setBad] = useState(false);
  useEffect(() => { if (location.hash.startsWith('#/history')) document.getElementById('history')?.scrollIntoView(); }, []);
  const items: Item[] = [...s.runs.map((run) => ({ t: run.finishedAt ?? run.startedAt, run })), ...s.bb.map((bb) => ({ t: bb.date, bb }))].sort((a, b) => a.t - b.t);

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(packData(s))], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = `vorkurs-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const load = async (f?: File) => {
    let data = null;
    try { data = f ? readData(JSON.parse(await f.text())) : null; } catch { /* не JSON */ }
    setBad(!data);
    if (data) setAsk({ kind: 'load', data });
  };
  const remove = () => {
    if (!ask) return;
    if (ask.kind === 'run') setData((d) => ({ runs: d.runs.filter((r) => r.id !== ask.id) }));
    else if (ask.kind === 'bb') setData((d) => ({ bb: d.bb.filter((b) => b.id !== ask.id) }));
    else if (ask.kind === 'load') setData(() => ({ exam: undefined, ...ask.data! }));
    else { setActive(null); setData((d) => ({ ...empty(), exam: undefined, theme: d.theme })); }
    setAsk(null);
  };

  return (
    <>
      <section className="field field-paper stack stack-l">
        <h1 className="h-page">Статистика</h1>
        <div className="actions actions-split">
          {blank ? <p className="text">Пока пусто. Реши мок или добавь отчёт из Bluebook, и у каждой темы появится доля верных ответов.</p>
            : <div className="key"><span className="key-item"><i className="meter" />Vorkurs</span><span className="key-item"><i className="meter meter-bb" />Bluebook</span><span>Процент справа: Vorkurs и Bluebook вместе</span></div>}
          <a className="btn btn-go" href={`#/train/${weak.map((w) => w.id).join(',')}`}>{weak.length ? 'Тренировать слабые темы' : 'Выбрать тему'}</a>
        </div>
      </section>
      <Skills stats={stats} />
      <section className="field field-paper stack stack-l" id="history">
        <h2 className="h-block">История</h2>
        {!items.length && <p className="text">Здесь будут все моки, тренировки и отчёты из Bluebook.</p>}
        <Chart items={items.filter((x) => x.run?.score?.total || x.bb?.total)} />
        {items.length > 0 && (
          <ol className="attempts">
            {items.toReversed().map(({ t, run, bb }) => {
              const sc = run?.score, r = sc?.total ?? sc?.rw ?? sc?.math, ok = run?.modules.reduce((x, m) => x + correctIn(m), 0), all = run?.modules.reduce((x, m) => x + m.questions.length, 0);
              return (
                <li key={run?.id ?? bb!.id} className="attempt">
                  <span className="num">{shortDay(t)}</span>
                  <span><span className="attempt-total num">{r ? rangeText(r) : run ? `${ok} из ${all}` : (bb!.total ?? `${count(bb!.items.filter((i) => !i.ok).length, 'ошибка', 'ошибки', 'ошибок')}`)}</span><br /><span className="note">{run ? kindName(run) : bb!.name === 'Bluebook' ? 'Bluebook' : `Bluebook, ${bb!.name}`}</span></span>
                  <span className="attempt-part num">{sc?.total ? `R&W ${rangeText(sc.rw!)}` : bb?.rw ? `R&W ${bb.rw}` : ''}</span>
                  <span className="attempt-part num">{sc?.total ? `Math ${rangeText(sc.math!)}` : bb?.math ? `Math ${bb.math}` : ''}</span>
                  <span className="actions attempt-do"><a className="btn" href={run ? `#/result/${run.id}` : `#/bluebook/${bb!.id}`}>{run ? 'Разбор' : 'Отчёт'}</a><button className="btn btn-text attempt-drop" type="button" aria-label={`Удалить попытку, ${dayOf(t)}`} onClick={() => setAsk({ kind: run ? 'run' : 'bb', id: run?.id ?? bb!.id })}>Удалить</button></span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <section className="field field-plaster stack">
        <h2 className="h-block">Копия прогресса</h2>
        <p className="text">Всё хранится только в этом браузере. Скачай файл, чтобы не потерять историю или перенести её на другое устройство.</p>
        <div className="actions">
          <button className="btn" type="button" onClick={save}>Скачать копию</button>
          <button className="btn" type="button" onClick={() => file.current?.click()}>Загрузить копию</button>
          <button className="btn btn-text" type="button" onClick={() => setAsk({ kind: 'all' })}>Стереть всё</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        {bad && <p className="error" role="alert">Это не копия Vorkurs. Нужен файл vorkurs-….json, который скачан отсюда.</p>}
      </section>
      {ask && (
        <Sheet title={ask.kind === 'all' ? 'Стереть всё?' : ask.kind === 'load' ? 'Заменить прогресс копией?' : ask.kind === 'bb' ? 'Удалить отчёт?' : 'Удалить попытку?'} onClose={() => setAsk(null)}>
          <p>{ask.kind === 'all' ? 'Пропадут история, статистика, слова, отчёты Bluebook и начатый тест. Вернуть их можно будет только из скачанной копии.'
            : ask.kind === 'load' ? `В копии ${count(ask.data!.runs.length, 'попытка', 'попытки', 'попыток')} и ${count(ask.data!.bb.length, 'отчёт', 'отчёта', 'отчётов')} Bluebook. То, что есть в браузере сейчас, будет заменено.`
            : `${ask.kind === 'bb' ? 'Он' : 'Она'} исчезнет из истории и статистики. Вернуть нельзя.`}</p>
          <div className="actions"><button className="btn" type="button" onClick={() => setAsk(null)}>Отмена</button><button className="btn" type="button" onClick={remove}>{ask.kind === 'load' ? 'Заменить' : ask.kind === 'all' ? 'Стереть' : 'Удалить'}</button></div>
        </Sheet>
      )}
    </>
  );
}
