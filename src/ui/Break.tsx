import { useEffect } from 'react';
import { BREAK_SEC } from '../engine/assemble.ts';
import type { TestRun } from '../engine/types.ts';
import { clock } from '../lib/format.ts';
import { get, saveActive, setActive } from '../lib/store.ts';
import { css } from './parts.tsx';

const next = () => { const r = get().active; if (r) setActive({ ...r, stage: 'module', breakLeft: undefined }); };

export function Break({ run }: { run: TestRun }) {
  const rest = (run.breakLeft ?? 0) > 0 || run.modules[run.current]!.index === 1;
  useEffect(() => {
    if (!rest) return;
    let last = Date.now(), n = 0;
    const id = setInterval(() => {
      const now = Date.now(), d = (now - last) / 1000, r = get().active;
      last = now;
      if (r?.stage === 'break') setActive({ ...r, breakLeft: Math.max(0, (r.breakLeft ?? 0) - d) }, ++n % 5 === 0);
    }, 1000);
    return () => { clearInterval(id); saveActive(); };
  }, [rest]);

  if (!rest)
    return (
      <main className="handoff">
        <section className="field field-yellow handoff-part">
          <i className={`shape shape-${run.modules[run.current]!.section === 'rw' ? 'cs' : 'alg'} handoff-shape`} style={css({ '--fill': 1 })} aria-hidden="true" />
          <div className="stack"><h1 className="h-block">Модуль 1 сдан</h1><p className="text">Вернуться к нему уже нельзя, как и на настоящем SAT.</p></div>
        </section>
        <section className={`field field-${run.modules[run.current]!.section === 'rw' ? 'pink' : 'sky'} handoff-part`}>
          <i className={`shape shape-${run.modules[run.current]!.section === 'rw' ? 'cs' : 'alg'} handoff-shape`} style={css({ '--fill': 0 })} aria-hidden="true" />
          <div className="stack"><h2 className="h-block">Дальше модуль 2</h2><p className="text">{run.modules[run.current]!.section === 'rw' ? '27 вопросов, 32 минуты.' : '22 вопроса, 35 минут.'} Сложность подобрана по первому модулю. Какая она, увидишь в результатах.</p><div className="actions"><button className="btn btn-go btn-lg" type="button" onClick={next}>Начать модуль 2</button></div></div>
        </section>
      </main>
    );
  const left = run.breakLeft ?? 0;
  return (
    <main className="break" style={css({ '--left': left / BREAK_SEC })}>
      <div className="sun" aria-hidden="true" />
      <div className="break-sky stack">
        <h1 className="h-page">Перерыв</h1>
        <p className="text">Reading and Writing сдан. Встань, попей воды, отойди от экрана. {left > 0 ? 'Солнце сядет, и пора к Math.' : 'Солнце село, пора к Math.'}</p>
      </div>
      <div className="break-ground">
        <p className="break-clock num" role="timer" aria-label={`Осталось ${clock(left)}`}>{clock(left)}</p>
        <p className="break-side">Math: 2 модуля по 22 вопроса, 35 минут каждый. Desmos откроется в тесте. Закроешь страницу, и перерыв подождёт.</p>
        <button className="btn btn-go btn-lg" type="button" onClick={next}>Начать Math</button>
      </div>
    </main>
  );
}
