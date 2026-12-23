import { useEffect, useSyncExternalStore } from 'react';
import { setData, useStore } from '../lib/store.ts';
import { About } from './About.tsx';
import { Bluebook } from './Bluebook.tsx';
import { Home } from './Home.tsx';
import { Icon } from './parts.tsx';
import { Results } from './Results.tsx';
import { Stats } from './Stats.tsx';
import { Test } from './Test.tsx';
import { Train } from './Train.tsx';

const useHash = () => useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, () => location.hash);
export const go = (path: string) => { location.hash = path; };

const NAV = [['', 'Главная'], ['stats', 'Статистика'], ['history', 'История'], ['bluebook', 'Bluebook']] as const;
const TITLES: Record<string, string> = { '': 'Главная', stats: 'Статистика', history: 'История', bluebook: 'Bluebook', test: 'Тест', result: 'Результат', train: 'Тренировка', about: 'О проекте' };

export function App() {
  const hash = useHash(), s = useStore();
  const [page = '', arg = ''] = hash.replace(/^#\/?/, '').split('/');
  useEffect(() => { document.documentElement.dataset.theme = s.theme; }, [s.theme]);
  useEffect(() => {
    document.title = `${TITLES[page] ?? 'Страница не найдена'} | Vorkurs`;
    if (page === 'history') document.getElementById('history')?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [page, arg]);

  if (page === 'test' && s.active) return <Test key={s.active.id + s.active.current} run={s.active} />;
  const here = page === 'result' || page === 'history' ? 'history' : page;
  return (
    <>
      <header className="top">
        <a className="brand" href="#/"><span className="brand-mark" aria-hidden="true" />Vorkurs</a>
        <nav className="nav" aria-label="Разделы">
          {NAV.map(([id, name]) => <a key={id} className="nav-link" href={`#/${id}`} aria-current={here === id ? 'page' : undefined}>{name}</a>)}
        </nav>
        <button className="top-tool" type="button" aria-label={s.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'} onClick={() => setData((d) => ({ theme: d.theme === 'dark' ? 'light' : 'dark' }))}><Icon name="theme" /></button>
      </header>
      <main>
        {s.full && <p className="field field-red text-full" role="alert">Память браузера заполнена, новые результаты не сохраняются. Скачай копию в разделе «Статистика» и удали старые попытки.</p>}
        {page === '' ? <Home s={s} />
          : page === 'stats' || page === 'history' ? <Stats s={s} />
          : page === 'result' ? <Results key={arg} run={s.runs.find((r) => r.id === arg)} />
          : page === 'bluebook' ? <Bluebook key={arg} s={s} id={arg} />
          : page === 'train' ? <Train key={arg} s={s} preset={arg ? arg.split(',') : []} />
          : page === 'about' ? <About />
          : <section className="field field-paper"><div className="empty"><h1 className="h-page">{page === 'test' ? 'Начатого теста нет' : 'Такой страницы нет'}</h1><a className="btn btn-go" href="#/">На главную</a></div></section>}
      </main>
      <footer className="foot"><span>Vorkurs, открытый тренажёр Digital SAT</span><a href="#/about">Как считается балл и откуда вопросы</a></footer>
    </>
  );
}
