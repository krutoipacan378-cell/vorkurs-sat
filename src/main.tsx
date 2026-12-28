import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/jost/wght.css';
import '@fontsource-variable/literata/wght.css';
import '@fontsource-variable/literata/wght-italic.css';
import 'katex/dist/katex.min.css';
import '../design/tokens.css';
import '../design/components.css';
import './app.css';
import { App } from './ui/App.tsx';

// Без сети сайт открывается из кэша. В разработке кэш только мешал бы.
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* закрытое окно или запрет: сайт работает и так */ }); });

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
