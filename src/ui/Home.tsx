import { useState, useSyncExternalStore } from 'react';
import { DOMAINS, SKILLS, skillById } from '../engine/skills.ts';
import type { TestKind, TestRun } from '../engine/types.ts';
import { bank } from '../lib/bank.ts';
import { clock, count, dayOf, nQuestions, pct } from '../lib/format.ts';
import { skillStats, weakSkills } from '../lib/stats.ts';
import { freshRw, setActive, setData, type State } from '../lib/store.ts';
import { RangeNumber, Scale, Shape, Sheet, WeakList, css, domainOfSkill } from './parts.tsx';
import { wrongCount } from './Results.tsx';
import { begin } from './start.ts';
import { Today } from './Today.tsx';

/** Повороты фигур на карте: только композиция, смысла не несут. */
const TURN: Record<string, number> = { cid: 1, ceq: 2, fss: 1, trn: 1, pct: 3, two: 1, prob: 2, ang: 1, trig: 2, circ: 3 };
export const secName = (s: 'rw' | 'math') => (s === 'rw' ? 'Reading and Writing' : 'Math');

function Resume({ run, onDrop }: { run: TestRun; onDrop: () => void }) {
  const m = run.modules[run.current]!, done = m.answers.filter((a) => a.value).length, name = run.kind === 'drill' ? (run.review ? 'Повторение ошибок' : 'Тренировка') : `${m.section === 'rw' ? 'R&W' : 'Math'}, модуль ${m.index}`;
  return (
    <section className="field field-blue resume" aria-label="Незаконченный тест">
      <h2 className="h-item num">{name}: осталось {clock(m.left)}</h2>
      <div className="resume-bar" style={css({ '--done': done / m.questions.length })} role="img" aria-label={`Решено ${done} из ${m.questions.length}`} />
      <div className="actions"><a className="btn btn-go" href="#/test">Продолжить</a><button className="btn btn-text" type="button" onClick={onDrop}>Сбросить</button></div>
    </section>
  );
}

const phone = typeof matchMedia === 'undefined' ? null : matchMedia('(max-width: 767px)');
const usePhone = () => useSyncExternalStore((f) => { phone?.addEventListener('change', f); return () => phone?.removeEventListener('change', f); }, () => !!phone?.matches);

export function Home({ s }: { s: State }) {
  const [over, setOver] = useState<string | null>(null);
  const [ask, setAsk] = useState<'drop' | 'none' | 'reset' | TestKind | null>(null);
  const stats = skillStats(s), byId = Object.fromEntries(stats.map((x) => [x.id, x])), weak = weakSkills(stats), blank = stats.every((x) => !x.all.n);
  const fresh = freshRw(s), mocks = Math.floor(fresh / 54);
  // На телефоне план на день не должен прятаться под картой. Но начатый тест важнее.
  const early = usePhone() && !blank && !s.active;
  const last = s.runs.filter((r) => r.kind !== 'drill').at(-1), lastBb = s.bb.at(-1);
  const start = (k: 'full' | 'rw' | 'math') => { if (s.active) setAsk(k); else if (!begin(k)) setAsk('none'); };
  const info = (id: string) => { const a = byId[id]!.all; return a.n ? `${pct(byId[id]!.share)} верно, ${nQuestions(a.n)}` : 'Ещё не решал'; };

  return (
    <>
      <h1 className="sr-only">Vorkurs, моки Digital SAT</h1>
      {early && <Today s={s} weak={weak} />}
      <div className="hero">
        <section className="map" aria-label="Карта тем">
          <div className="map-grid map-build" onPointerLeave={() => setOver(null)}>
            {SKILLS.map((k, i) => (
              <a key={k.id} className={`plot at-${k.id}`} href={`#/topic/${k.id}`} aria-label={`${k.ru}: ${info(k.id)}`} onPointerEnter={() => setOver(k.id)} onFocus={() => setOver(k.id)} onBlur={() => setOver(null)}>
                <Shape domain={k.domain} fill={byId[k.id]!.share} className={`${TURN[k.id] ? `turn-${TURN[k.id]}` : ''} ${byId[k.id]!.all.n ? '' : 'shape-empty'}`} style={{ '--i': i }} />
              </a>
            ))}
          </div>
          <div className="map-read">
            <span className="map-sample">{over ? <Shape domain={skillById[over]!.domain} fill={byId[over]!.share} /> : <Shape domain="adv" fill={0.38} />}</span>
            <div>
              {over ? <><p className="map-name">{skillById[over]!.ru}</p><p className="note">{info(over)}. Нажми, чтобы открыть тему. <span lang="en">{domainOfSkill(over).en}</span></p></>
                : blank ? <><p className="map-name">Пока это чертёж: 30 тем SAT</p><p className="note">Чем крупнее фигура, тем чаще тема в тесте. Решай, и фигуры начнут заполняться цветом.</p></>
                : <><p className="map-name">Это твоя карта SAT: 30 тем, 30 фигур</p><p className="note">Чем крупнее фигура, тем чаще тема в тесте. Цвет поднимается с верными ответами.</p></>}
            </div>
            <a className="btn map-link" href="#/stats">Все темы</a>
          </div>
          <ul className="map-key" aria-label="Какая фигура какой раздел">{DOMAINS.map((d) => <li key={d.id}><Shape domain={d.id} />{d.ru}</li>)}</ul>
        </section>
        <div className="start">
          {s.active && <Resume run={s.active} onDrop={() => setAsk('drop')} />}
          <section className="field field-yellow start-full">
            <div className="stack">
              <h2 className="h-page">Полный мок</h2>
              <p className="text">98 вопросов, 2 часа 14 минут и перерыв 10 минут. Второй модуль подстроится под первый.</p>
            </div>
            <div><button className="btn btn-go btn-lg" type="button" onClick={() => start('full')}>Начать</button></div>
          </section>
          <div className="start-halves">
            <button type="button" className="start-half field-pink field" onClick={() => start('rw')}>Только R&amp;W<small>54 вопроса, 64 минуты</small></button>
            <button type="button" className="start-half field-sky field" onClick={() => start('math')}>Только Math<small>44 вопроса, 70 минут</small></button>
          </div>
        </div>
      </div>

      {!early && <Today s={s} weak={weak} />}

      <div className="band">
        {last ? <LastRun run={last} /> : lastBb?.total ? (
          <section className="field field-paper col-7 stack stack-l">
            <h2 className="h-part">{lastBb.name} в Bluebook, {dayOf(lastBb.date)}</h2>
            <p className="range-number">{lastBb.total}</p>
            <div className="actions"><a className="btn" href={`#/bluebook/${lastBb.id}`}>Открыть отчёт</a></div>
          </section>
        ) : (
          <section className="field field-paper col-7 stack stack-l">
            <h2 className="h-block">Балла пока нет</h2>
            <p className="text">После первого мока здесь появится диапазон балла и разбор каждой ошибки. Нет двух часов? Начни с одного раздела.</p>
            <Scale min={400} max={1600} />
          </section>
        )}
        <section className="field field-ink col-5 stack stack-l">
          <h2 className="h-block">Слабые темы</h2>
          {weak.length ? <><WeakList items={weak} /><div className="actions"><a className="btn btn-go" href={`#/train/${weak.map((w) => w.id).join(',')}`}>Тренировать слабые темы</a></div></>
            : blank ? <><p className="text">Появятся после первого мока. Если уже решал тесты в Bluebook, загрузи отчёт, и темы будут видны сразу.</p><div className="actions"><a className="btn btn-go" href="#/bluebook">Загрузить отчёт</a></div></>
            : <><p className="text">Пока не нашлось. Темы попадают сюда, когда верных ответов меньше 80%.</p><div className="actions"><a className="btn btn-go" href="#/train">Выбрать тему самому</a></div></>}
        </section>
      </div>

      <div className="band">
        <section className="field field-red col-5 stack">
          <h2 className="h-block">Решал в Bluebook?</h2>
          <p className="text">Загрузи отчёт из My Practice или впиши номера ошибок. Они добавятся к слабым темам.</p>
          <div className="actions"><a className="btn btn-go" href="#/bluebook">Добавить отчёт</a></div>
        </section>
        <section className="field field-plaster col-7 stack">
          <h2 className="h-block">{count(fresh, 'новый вопрос', 'новых вопроса', 'новых вопросов')} R&amp;W</h2>
          <div className="stock" style={css({ '--left': fresh / bank.length })} role="img" aria-label={`Осталось ${fresh} из ${bank.length}`} />
          <p className="text">{mocks ? `Хватит на ${count(mocks, 'полный мок', 'полных мока', 'полных моков')} без повторов.` : 'На целый мок уже не хватит.'} В Math числа каждый раз новые, там вопросы не кончаются.</p>
          {!mocks && <div className="actions"><button className="btn" type="button" onClick={() => setAsk('reset')}>Начать банк заново</button></div>}
        </section>
      </div>

      {ask === 'drop' && (
        <Sheet title="Сбросить начатый тест?" onClose={() => setAsk(null)}>
          <p>Ответы пропадут и в статистику не попадут. Уже показанные вопросы R&amp;W больше не выпадут.</p>
          <div className="actions"><button className="btn" type="button" onClick={() => setAsk(null)}>Оставить</button><button className="btn" type="button" onClick={() => { setActive(null); setAsk(null); }}>Сбросить тест</button></div>
        </Sheet>
      )}
      {(ask === 'full' || ask === 'rw' || ask === 'math') && (
        <Sheet title="Один тест уже начат" onClose={() => setAsk(null)}>
          <p>Если начать новый, ответы в незаконченном пропадут.</p>
          <div className="actions"><a className="btn btn-go" href="#/test">Продолжить начатый</a><button className="btn" type="button" onClick={() => { if (!begin(ask)) setAsk('none'); }}>Начать новый</button></div>
        </Sheet>
      )}
      {ask === 'none' && (
        <Sheet title="Новые вопросы R&W кончились" onClose={() => setAsk(null)}>
          <p>Для мока нужно 54 новых вопроса, осталось {fresh}. Можно начать банк заново, тогда вопросы повторятся, или решать только Math.</p>
          <div className="actions"><button className="btn" type="button" onClick={() => setAsk('reset')}>Начать банк заново</button><button className="btn btn-go" type="button" onClick={() => { if (begin('math')) setAsk(null); }}>Только Math</button></div>
        </Sheet>
      )}
      {ask === 'reset' && (
        <Sheet title="Начать банк R&W заново?" onClose={() => setAsk(null)}>
          <p>Весь банк ({nQuestions(bank.length)}) снова станет доступен, и ты встретишь уже знакомые. История и статистика останутся.</p>
          <div className="actions"><button className="btn" type="button" onClick={() => setAsk(null)}>Отмена</button><button className="btn" type="button" onClick={() => { setData(() => ({ seen: [] })); setAsk(null); }}>Начать заново</button></div>
        </Sheet>
      )}
    </>
  );
}

function LastRun({ run }: { run: TestRun }) {
  const sc = run.score, r = sc?.total ?? sc?.rw ?? sc?.math, wrong = wrongCount(run);
  return (
    <section className="field field-paper col-7 stack stack-l">
      <h2 className="h-part">{run.kind === 'full' ? 'Последний мок' : `Последний раздел, ${run.kind === 'rw' ? 'R&W' : 'Math'}`}, {dayOf(run.finishedAt ?? run.startedAt)}</h2>
      {r && <><RangeNumber r={r} /><Scale r={r} min={sc?.total ? 400 : 200} max={sc?.total ? 1600 : 800} /></>}
      <p className="note">Точную формулу College Board не публикует, поэтому здесь диапазон.</p>
      <div className="actions"><a className="btn" href={`#/result/${run.id}`}>{wrong ? `Разобрать ${count(wrong, 'ошибку', 'ошибки', 'ошибок')}` : 'Посмотреть ответы'}</a></div>
    </section>
  );
}
