import { useState, type ReactNode } from 'react';
import type { State } from '../lib/store.ts';
import { Sheet } from './parts.tsx';

/** Запуск тренировки: спрашивает, если уже есть незаконченный тест. */
export function useStart(s: State): [(f: () => boolean) => void, ReactNode] {
  const [ask, setAsk] = useState<{ f: () => boolean } | 'none' | null>(null);
  const run = (f: () => boolean) => { if (!f()) setAsk('none'); };
  return [
    (f) => (s.active ? setAsk({ f }) : run(f)),
    ask === 'none' ? (
      <Sheet title="Новых вопросов нет" onClose={() => setAsk(null)}>
        <p>По этой теме ты уже видел все вопросы. Возьми другую тему или повтори ошибки.</p>
        <div className="actions"><a className="btn btn-go" href="#/train">Выбрать тему</a></div>
      </Sheet>
    ) : ask && (
      <Sheet title="Один тест уже начат" onClose={() => setAsk(null)}>
        <p>Если начать тренировку, ответы в незаконченном тесте пропадут.</p>
        <div className="actions"><a className="btn btn-go" href="#/test">Продолжить начатый</a><button className="btn" type="button" onClick={() => run(ask.f)}>Начать тренировку</button></div>
      </Sheet>
    ),
  ];
}
