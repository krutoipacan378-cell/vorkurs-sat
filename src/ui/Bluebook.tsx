import { useEffect, useRef, useState } from 'react';
import { DOMAINS, domainById } from '../engine/skills.ts';
import { fromWrongs, parseReport, pdfText, type Parsed, type Wrong } from '../lib/bluebook.ts';
import { count, dayOf, nQuestions } from '../lib/format.ts';
import { skillStats, weakSkills } from '../lib/stats.ts';
import { setData, type BbItem, type BbReport, type State } from '../lib/store.ts';
import { isoDay } from '../lib/today.ts';
import { go } from './App.tsx';
import { Icon, WeakList } from './parts.tsx';

const MODS = [['rw1', 'R&W, модуль 1'], ['rw2', 'R&W, модуль 2'], ['math1', 'Math, модуль 1'], ['math2', 'Math, модуль 2']] as const;

export function Bluebook({ s, id }: { s: State; id: string }) {
  const saved = s.bb.find((b) => b.id === id);
  const [draft, setDraft] = useState<Parsed | null>(saved ?? null), [text, setText] = useState(''), [err, setErr] = useState(''), [mErr, setMErr] = useState(''), [badMods, setBadMods] = useState<string[]>([]), [busy, setBusy] = useState(false), [over, setOver] = useState(false);
  const [wrong, setWrong] = useState<Wrong>({ rw1: '', rw2: '', math1: '', math2: '' });

  const take = (t: string, from: string) => {
    const p = parseReport(t);
    if (p.items.length) { setErr(''); setDraft(p); return; }
    setDraft(null);
    setErr(`${from} не нашлось вопросов${p.total ? `, только балл ${p.total}` : ''}. Впиши номера ошибок в форму ниже, это быстро.`);
  };
  const file = async (f?: File) => {
    if (!f) return;
    setBusy(true); setErr('');
    try { take(f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? await pdfText(f) : await f.text(), 'В файле'); } catch { setErr('Файл не открылся. Нужен PDF из My Practice без пароля.'); }
    setBusy(false);
  };
  const manual = () => {
    const { items, bad } = fromWrongs(wrong);
    setErr('');
    setBadMods(MODS.filter(([k]) => fromWrongs({ rw1: '', rw2: '', math1: '', math2: '', [k]: wrong[k] }).bad.length).map(([k]) => k));
    if (bad.length) { setMErr(`Не понял номера: ${bad.join(', ')}. В R&W вопросы с 1 по 27, в Math с 1 по 22.`); return; }
    if (!items.length) { setMErr('Все модули отмечены прочерком, сохранять нечего.'); return; }
    setMErr(''); setDraft({ name: 'Practice', date: Date.now(), items });
  };

  return (
    <>
      {!saved && (
        <div className="band">
          <section className="field field-red col-5 stack stack-l">
            <h1 className="h-page">Отчёт из Bluebook</h1>
            <ol className="steps">
              <li className="step"><p>Открой <a href="https://mypractice.collegeboard.org" target="_blank" rel="noreferrer">My Practice</a> на сайте College Board и выбери свой тест.</p></li>
              <li className="step"><p>Скачай отчёт в PDF или скопируй таблицу Score Details целиком.</p></li>
              <li className="step"><p>Отдай его сюда. Файл разбирается в браузере и никуда не отправляется.</p></li>
            </ol>
            <p className="note">Сам Bluebook данные сайтам не отдаёт, поэтому напрямую подключиться к нему нельзя.</p>
          </section>
          <section className="field field-paper col-7 stack stack-l">
            <label className={`drop ${over ? 'is-over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void file(e.dataTransfer.files[0]); }}>
              <input className="sr-only" type="file" accept="application/pdf,.pdf,.txt" onChange={(e) => { void file(e.target.files?.[0]); e.target.value = ''; }} />
              <Icon name="file" /><span className="h-part">{busy ? 'Читаю файл…' : 'Перетащи PDF сюда'}</span><span className="note">или нажми, чтобы выбрать файл</span>
            </label>
            {err && <p className="error" role="alert">{err}</p>}
            <div className="stack">
              <label htmlFor="paste">Или вставь скопированный текст</label>
              <textarea className="paste" id="paste" placeholder="1  Reading and Writing  B  C; Incorrect…" value={text} onChange={(e) => setText(e.target.value)} />
              <div className="actions"><button className="btn" type="button" disabled={!text.trim()} onClick={() => take(text, 'В тексте')}>Разобрать текст</button></div>
            </div>
            <fieldset className="stack">
              <legend className="legend-line">Или впиши только номера ошибок</legend>
              <div className="wrongs">{MODS.map(([k, name]) => <label key={k}>{name}<input className="select" inputMode="text" autoComplete="off" placeholder="3, 7, 12" aria-invalid={badMods.includes(k)} value={wrong[k]} onChange={(e) => setWrong({ ...wrong, [k]: e.target.value })} /></label>)}</div>
              {mErr && <p className="error" role="alert">{mErr}</p>}
              <p className="note">Пустое поле значит «без ошибок». Если модуль не решал, поставь прочерк.</p>
              <div className="actions"><button className="btn" type="button" onClick={manual}>Собрать отчёт</button></div>
            </fieldset>
          </section>
        </div>
      )}
      {draft && <Check key={saved?.id ?? draft.items.length + draft.date} s={s} draft={draft} saved={saved} onCancel={() => { setDraft(null); if (saved) go('#/history'); }} />}
      {!draft && s.bb.length > 0 && (
        <section className="field field-paper stack stack-l">
          <h2 className="h-block">Добавленные отчёты</h2>
          <ol className="attempts">{s.bb.toReversed().map((b) => <li key={b.id} className="attempt"><span className="num">{dayOf(b.date)}</span><span><span className="attempt-total num">{b.total ?? b.name}</span><br /><span className="note">{b.total ? b.name : ''}</span></span><span className="attempt-part">{nQuestions(b.items.length)}</span><span className="attempt-part">{count(b.items.filter((i) => !i.ok).length, 'ошибка', 'ошибки', 'ошибок')}</span><a className="btn" href={`#/bluebook/${b.id}`}>Отчёт</a></li>)}</ol>
        </section>
      )}
    </>
  );
}

function Check({ s, draft, saved, onCancel }: { s: State; draft: Parsed; saved?: BbReport; onCancel: () => void }) {
  const [name, setName] = useState(draft.name), [date, setDate] = useState(isoDay(draft.date)), [items, setItems] = useState(draft.items), [all, setAll] = useState(false);
  const [total, setTotal] = useState(draft.total ? String(draft.total) : ''), [first] = useState(() => new Set(draft.items.filter((i) => !i.ok).map(keyOf)));
  const wrong = items.filter((i) => !i.ok), noTopic = wrong.filter((i) => !i.skill).length, guessed = wrong.filter((i) => i.guess).length;
  const head = useRef<HTMLHeadingElement>(null);
  // Отчёт появляется ниже края экрана: показываем его сами.
  useEffect(() => { if (!saved) { document.getElementById('check')?.scrollIntoView(); head.current?.focus({ preventScroll: true }); } }, [saved]);
  const t = Number(total), badTotal = total !== '' && !(t >= 400 && t <= 1600 && t % 10 === 0);
  const set = (k: string, p: Partial<BbItem>) => setItems((xs) => xs.map((x) => (keyOf(x) === k ? { ...x, ...p } : x)));
  const report: BbReport = {
    // Два теста за один день не должны затирать друг друга, а повторная загрузка того же не создаёт копию.
    id: saved?.id ?? `b${draft.date.toString(36)}-${draft.name.replace(/\D/g, '') || '0'}${draft.total ?? ''}`, name: name.trim() || 'Bluebook', date: new Date(`${date || isoDay(draft.date)}T12:00`).getTime(), items,
    ...(total !== '' && !badTotal && { total: t }), ...(t === draft.total && draft.rw !== undefined && { rw: draft.rw, math: draft.math }),
  };
  const weak = weakSkills(skillStats({ runs: s.runs, bb: [...s.bb.filter((b) => b.id !== report.id), report] }));
  const save = (to: string) => { setData((d) => ({ bb: [...d.bb.filter((b) => b.id !== report.id), report].sort((a, b) => a.date - b.date) })); go(to); };
  // Строка остаётся на месте, даже если её переключили на «верно».
  const rows = all ? items : items.filter((i) => first.has(keyOf(i)) || !i.ok);
  return (
    <div className="band" id="check">
      <section className="field field-paper col-8 stack stack-l">
        <div className="stack">
          <h2 className="h-block" ref={head} tabIndex={-1}>{saved ? 'Отчёт Bluebook' : 'Проверь отчёт'}</h2>
          <p>{nQuestions(items.length)}, из них {count(wrong.length, 'ошибка', 'ошибки', 'ошибок')}.{noTopic > 0 && ` У ${count(noTopic, 'ошибки', 'ошибок', 'ошибок')} не указана тема, без неё они не попадут в слабые темы.`}{guessed > 0 && ` Темы R&W с пометкой «по номеру» угаданы: в модуле они идут в одном порядке. Поправь, если не так.`}</p>
          <div className="wrongs">
            <label>Название<input className="select" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
            <label>Дата<input className="select" type="date" value={date} max={isoDay(Date.now())} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Общий балл, если есть<input className="select" inputMode="numeric" value={total} placeholder="1260" aria-invalid={badTotal} onChange={(e) => setTotal(e.target.value.replace(/\D/g, '').slice(0, 4))} /></label>
          </div>
          {badTotal && <p className="error">Балл SAT от 400 до 1600 и кратен 10.</p>}
        </div>
        {rows.length > 0 && (
          <div className="table-wrap"><table className="table table-stack">
            <thead><tr><th>№</th><th>Где</th><th>Тема</th><th>Ответ</th></tr></thead>
            <tbody>
              {rows.map((i) => {
                const k = keyOf(i), unsure = !i.ok && !i.skill;
                return (
                  <tr key={k} className={unsure ? 'is-unsure' : ''}>
                    <td className="num"><b>{i.n}</b></td>
                    <td>{i.section === 'rw' ? 'R&W' : 'Math'}, модуль {i.module}{unsure ? <><br /><span className="error">{i.domain ? `Раздел «${domainById[i.domain]!.ru}»` : 'Выбери тему'}</span></> : !i.ok && i.guess && <><br /><span className="note">по номеру</span></>}</td>
                    <td className="cell-skill">
                      <select className="select" aria-label={`Тема вопроса ${i.n}`} value={i.skill ?? ''} onChange={(e) => set(k, { skill: e.target.value || undefined, guess: false })}>
                        <option value="">{i.ok ? 'Не важно' : 'Выбери тему'}</option>
                        {DOMAINS.filter((d) => d.section === i.section).map((d) => <optgroup key={d.id} label={d.ru}>{d.skills.map((x) => <option key={x.id} value={x.id}>{x.ru}</option>)}</optgroup>)}
                      </select>
                    </td>
                    <td><span className="switch" role="group" aria-label="Ответ"><button className="is-right" type="button" aria-pressed={i.ok} aria-label="Верно" onClick={() => set(k, { ok: true })}><Icon name="check" /></button><button className="is-wrong" type="button" aria-pressed={!i.ok} aria-label="Ошибка" onClick={() => set(k, { ok: false })}><Icon name="close" /></button></span></td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        )}
        <div className="actions">
          <button className="btn btn-go" type="button" disabled={badTotal} onClick={() => save('#/stats')}>Сохранить отчёт</button>
          <button className="btn" type="button" onClick={() => setAll(!all)}>{all ? 'Только ошибки' : 'Показать все вопросы'}</button>
          <button className="btn btn-text" type="button" onClick={onCancel}>{saved ? 'К истории' : 'Отменить'}</button>
        </div>
      </section>
      <section className="field field-ink col-4 stack stack-l">
        <h2 className="h-block">Слабые темы с этим отчётом</h2>
        {weak.length ? <WeakList items={weak} /> : <p>Пока не видно. Укажи темы ошибок слева.</p>}
        <p className="note">Bluebook вместе с Vorkurs. Верные ответы из отчёта разложены по темам так, как они обычно встречаются в тесте.</p>
        {weak.length > 0 && <div className="actions"><button className="btn btn-go" type="button" disabled={badTotal} onClick={() => save(`#/train/${weak.map((w) => w.id).join(',')}`)}>Сохранить и тренировать</button></div>}
      </section>
    </div>
  );
}
const keyOf = (i: BbItem) => `${i.section}${i.module}.${i.n}`;
