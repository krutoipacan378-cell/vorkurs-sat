// Проверка собранного сайта в настоящем Chrome: node scripts/e2e.mjs [--shots]
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { serve } from './serve.mjs';

const SHOTS = process.argv.includes('--shots');
if (SHOTS) mkdirSync('shots', { recursive: true });
// E2E_URL=https://… проверяет уже опубликованный сайт.
const srv = process.env.E2E_URL ? { url: process.env.E2E_URL, close() {} } : await serve();
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
let failed = 0;

/** Каждая проверка в своём профиле, поэтому они идут параллельно и не мешают друг другу. */
async function check(name, w, run) {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), errors = [];
  await page.setViewport({ width: w, height: w < 600 ? 812 : 900, hasTouch: w < 600, isMobile: w < 600 });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/decode downloaded font|OTS parsing/.test(m.text()) && !m.location().url?.includes('desmos') && errors.push(`${m.text()} ${m.location().url ?? ''}`));
  const h = helpers(page);
  const t = Date.now();
  try { await h.open('#/'); await run(h, page); assert.deepEqual(errors, [], 'ошибки в консоли'); console.log(`ok   ${name} ${w}px, ${((Date.now() - t) / 1000).toFixed(1)} с`); }
  catch (e) { failed++; console.log(`FAIL ${name} ${w}px: ${e.message}`); await page.screenshot({ path: `shots-fail-${name.replace(/\W+/g, '_')}.png` }).catch(() => {}); }
  await ctx.close();
}

function helpers(page) {
  const h = {
    open: async (hash) => { await page.goto(srv.url + hash, { waitUntil: 'load' }); await page.waitForSelector('#root > *'); },
    go: async (hash) => { await page.evaluate((x) => { location.hash = x; }, hash); await h.tick(); },
    tick: () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)))),
    /** Кнопка или ссылка по тексту. */
    click: async (text, root = 'body') => {
      const ok = await page.evaluate((text, root) => {
        const r = document.querySelector('dialog[open]') ?? document.querySelector(root);
        const el = [...r.querySelectorAll('button, a')].find((b) => b.checkVisibility() && !b.disabled && (b.textContent.trim() === text || b.getAttribute('aria-label') === text)) ?? [...r.querySelectorAll('button, a')].find((b) => b.checkVisibility() && !b.disabled && b.textContent.trim().startsWith(text));
        el?.click(); return !!el;
      }, text, root);
      assert.ok(ok, `нет кнопки «${text}»`); await h.tick();
    },
    text: () => page.evaluate(() => document.body.innerText),
    has: async (s) => assert.ok((await h.text()).toLowerCase().includes(s.toLowerCase()), `на экране нет «${s}»`),
    active: () => page.evaluate(() => JSON.parse(localStorage.getItem('vorkurs.active'))),
    data: () => page.evaluate(() => JSON.parse(localStorage.getItem('vorkurs'))),
    /** Отвечает на модуль кнопками. right(i) — верно ли. */
    module: async (right) => {
      const run = await h.active(), m = run.modules[run.current];
      for (const [i, q] of m.questions.entries()) {
        await page.waitForFunction((n) => document.querySelector('.q-number')?.textContent.endsWith(` ${n}`), {}, i + 1);
        if (q.choices) { const k = right(i) ? q.answer : 'ABCD'.replace(q.answer, '')[i % 3]; await page.click(`.choices .choice:nth-child(${'ABCD'.indexOf(k) + 1}) .choice-pick`); }
        else { await page.focus('#spr'); await page.keyboard.type(right(i) ? sprText(q.answer) : '-9999'); }
        if (run.instant) { await h.click('Ответить', '.test-foot'); await h.has(right(i) ? 'Верно' : 'Ошибка'); await h.fits(`разбор на месте ${i + 1}`); }
        await h.click(i < m.questions.length - 1 ? 'Дальше' : run.instant ? 'Закончить' : 'Проверить', '.test-foot');
      }
      await h.has('На все вопросы есть ответ');
      await h.click(run.kind === 'drill' ? 'Закончить' : 'Сдать модуль');
      return m;
    },
    fits: async (where) => {
      const bad = await page.evaluate(() => {
        const w = document.documentElement.clientWidth, out = [];
        if (document.documentElement.scrollWidth > w) out.push(`страница ${document.documentElement.scrollWidth} > ${w}`);
        for (const e of document.querySelectorAll('button, a, h1, h2, h3, p, .katex, .fig, table')) {
          if (!e.checkVisibility() || e.closest('.sr-only, .table-wrap, .map-grid, [aria-hidden=true], .calc')) continue;
          const r = e.getBoundingClientRect();
          if (r.width && (r.right > w + 1.5 || r.left < -1.5)) out.push(`${e.tagName}.${e.className} ${Math.round(r.left)}…${Math.round(r.right)}`);
        }
        return out.slice(0, 5);
      });
      assert.deepEqual(bad, [], `не помещается: ${where}`);
    },
    shot: async (name, full = true) => { if (!SHOTS) return; await new Promise((r) => setTimeout(r, 1300)); await page.screenshot({ path: `shots/${name}.png`, fullPage: full }); },
  };
  return h;
}
const sprText = (x) => {
  const s = String(x);
  if (s.replace('-', '').length <= 5) return s;
  for (let d = 2; d < 1000; d++) { const f = `${Math.round(x * d)}/${d}`; if (Math.abs(x * d - Math.round(x * d)) < 1e-7 && f.replace('-', '').length <= 5) return f; }
  return s.slice(0, x < 0 ? 6 : 5);
};
const ids = (run) => run.modules.flatMap((m) => m.questions.map((q) => q.id ?? q.ref));

const W = (w) => ({ 1440: 'd', 768: 't', 375: 'm' })[w];
const jobs = [];
for (const w of [1440, 768, 375]) {
  jobs.push(check('полный мок', w, async (h, page) => {
    await h.shot(`home-empty-${W(w)}`); await h.fits('главная');
    await h.click('Начать', '.start-full');
    let run = await h.active();
    assert.equal(run.modules[0].questions.length, 27); assert.ok(run.modules[0].left > 1915);
    await h.shot(`rw-${W(w)}`, false); await h.fits('R&W');
    // Пометка, вычёркивание, номер вопроса, клавиши
    await h.click('Пометить'); await h.click('Вычеркнуть вариант B');
    run = await h.active(); assert.equal(run.modules[0].answers[0].marked, true); assert.deepEqual(run.modules[0].answers[0].crossed, ['B']);
    await page.keyboard.press('KeyC'); assert.equal((await h.active()).modules[0].answers[0].value, 'C');
    await page.keyboard.press('KeyC'); assert.equal((await h.active()).modules[0].answers[0].value, undefined);
    await page.click('.nav-open'); await h.tick(); await h.shot(`nav-${W(w)}`, false); await h.fits('навигатор');
    await h.click('Вопрос 8, нет ответа'); await h.has('8 из 27');
    await page.keyboard.press('ArrowLeft'); await h.has('7 из 27');
    await h.has('Text 1'); await h.has('Text 2'); await h.fits('два текста'); await h.shot(`ctc-${W(w)}`, false);
    // Обновили страницу: тест на месте
    await page.reload(); await page.waitForSelector('.q-number'); await h.has('7 из 27');
    await h.click('Скрыть'); assert.ok(!(await page.$eval('.timer-time', (e) => e.checkVisibility())));
    for (let i = 8; i > 1; i--) await page.keyboard.press('ArrowLeft');
    await h.click('Вернуть вариант B');
    const m1 = await h.module(() => true);
    await h.has('Модуль 1 сдан'); await h.shot(`handoff-${W(w)}`, false); await h.fits('между модулями');
    await h.click('Начать модуль 2');
    run = await h.active(); assert.equal(run.modules[1].route, 'hard');
    await h.module((i) => i % 3 !== 0);
    await h.has('Перерыв'); await h.shot(`break-${W(w)}`, false); await h.fits('перерыв');
    // «10:00» шире, чем «9:59», и видно её всего секунду
    await page.$eval('.break-clock', (e) => { e.textContent = '10:00'; }); await h.fits('перерыв, 10:00');
    assert.ok(await page.$eval('.break-clock', (e) => e.scrollWidth <= e.clientWidth + 1), 'часы перерыва шире экрана');
    assert.ok((await h.active()).breakLeft > 590);
    await h.click('Начать Math');
    run = await h.active(); assert.equal(run.modules[2].questions.length, 22); assert.ok(run.modules[2].left > 2095);
    await h.shot(`math-${W(w)}`, false);
    await h.click('Desmos'); await page.waitForSelector('.calc-live');
    await h.click('Desmos', w < 600 ? '.nothing, .test-bar' : '.test-bar');
    await h.click('Формулы'); await h.shot(`formulas-${W(w)}`, false); await h.fits('формулы'); await h.click('Закрыть');
    // Все задания Math помещаются
    for (let i = 0; i < 22; i++) { await h.fits(`Math ${i + 1}, ${run.modules[2].questions[i].id}`); if (i < 21) await page.keyboard.press('ArrowRight'); }
    for (let i = 0; i < 21; i++) await page.keyboard.press('ArrowLeft');
    await h.module((i) => i % 5 === 0);
    await h.click('Начать модуль 2');
    run = await h.active(); assert.equal(run.modules[3].route, 'easy');
    assert.equal(new Set(ids(run)).size, 98, 'повторы внутри теста');
    await h.module((i) => i % 2 === 0);
    await h.has('Это оценка'); await h.has('Сложный модуль 2');
    const d = await h.data(); assert.equal(d.runs.length, 1); assert.equal(await h.active(), null);
    const sc = d.runs[0].score; assert.ok(sc.total.high > sc.total.low && sc.rw.low > sc.math.high, JSON.stringify(sc));
    assert.equal(d.seen.length, 54);
    const wrong = 9 + 17 + 11; await h.has(`Ошибки ${wrong}`); await h.has(`Верно ${98 - wrong} из 98`);
    // Темп: столбик открывает свой вопрос
    await h.has('Темп'); assert.equal(await page.$$eval('.pace-bar', (e) => e.length), 98);
    await page.click('.pace-part:nth-child(3) .pace-bar:nth-child(2)'); await h.tick(); assert.equal(await page.$eval('.q-row[aria-expanded=true]', (e) => e.closest('li').id), 'q-2.1');
    await h.click('Ошибки');
    assert.equal(d.deck.length, new Set(d.deck.map((c) => c.id)).size); assert.ok(d.deck.length > 25 && d.deck.length <= wrong);
    await page.click('.q-row'); await h.tick(); await h.has('Верный ответ'); await h.fits('разбор'); await h.shot(`result-${W(w)}`);
    // Все разборы открываются и помещаются
    await h.click('Все 98');
    for (let i = 0; i < 98; i += w === 1440 ? 1 : 3) { await page.evaluate((i) => document.querySelectorAll('.q-row')[i].click(), i); await h.tick(); await h.fits(`разбор ${i + 1}`); }
    await h.go('#/stats'); await h.has('Доказательства в данных'); await h.fits('статистика'); await h.shot(`stats-${W(w)}`);
    await h.go('#/'); await h.has('Последний мок'); await h.has('Слабые темы'); await h.fits('главная с данными'); await h.shot(`home-${W(w)}`);
    // Второй мок без повторов
    await h.click('Начать', '.start-full'); const r2 = await h.active(); const old = new Set(ids(d.runs[0]));
    assert.ok(ids(r2).every((x) => !old.has(x)), 'вопрос повторился'); assert.ok(m1.questions.length === 27);
    await page.evaluate(() => document.querySelector('[class=top-tool]')?.click());
  }));
  jobs.push(check('Bluebook', w, async (h, page) => {
    await h.go('#/bluebook'); await h.fits('Bluebook'); await h.shot(`bb-${W(w)}`);
    // Настоящий PDF: печатаем таблицу, похожую на Score Details
    const rows = [];
    for (const [s, n] of [['Reading and Writing', 27], ['Math', 22]]) for (const m of [1, 2]) for (let i = 1; i <= n; i++) rows.push(`<tr><td>${i}</td><td>${s}: Module ${m}</td><td>B</td><td>${i % 5 ? 'B; Correct' : 'C; Incorrect'}</td><td>Review</td></tr>`);
    const p2 = await page.browserContext().newPage();
    await p2.setContent(`<h1>SAT Practice 5</h1><p>December 14, 2025</p><p>Your Total Score</p><h2>1260</h2><p>400 to 1600</p><p>Reading and Writing 640</p><p>Math 620</p><table cellpadding=8><tr><th>Question</th><th>Section</th><th>Correct Answer</th><th>Your Answer</th><th>Actions</th></tr>${rows.join('')}</table>`);
    const f = join(tmpdir(), `vorkurs-e2e-${w}.pdf`); writeFileSync(f, await p2.pdf()); await p2.close();
    await (await page.$('.drop input')).uploadFile(f);
    await page.waitForSelector('#check', { timeout: 15000 });
    await h.has('98 вопросов, из них 18 ошибок'); await h.has('У 8 ошибок не указана тема');
    assert.equal(await page.$eval('.wrongs input[placeholder="1260"]', (e) => e.value), '1260');
    for (const [i, s] of (await page.$$('tr.is-unsure select')).entries()) await s.select(i % 2 ? 'circ' : 'nleq');
    await h.tick(); await h.has('Окружности'); await h.fits('проверка отчёта'); await h.shot(`bb-check-${W(w)}`);
    await h.click('Сохранить отчёт'); await h.has('Статистика'); await h.has('1260');
    const d = await h.data(); assert.equal(d.bb.length, 1); assert.equal(d.bb[0].rw, 640);
    await h.go('#/'); await h.has('Окружности'); await h.fits('главная с Bluebook');
    await h.click('Тренировать слабые темы'); await h.has('Тренировка'); await h.fits('тренировка'); await h.shot(`train-${W(w)}`);
    await h.click('5'); await h.click('Разбор в конце'); await h.click('Начать');
    const run = await h.active(); assert.equal(run.modules[0].questions.length, 5);
    await h.module((i) => i !== 1); await h.has('4/5');
    // Ручной ввод
    await h.go('#/bluebook'); await page.type('.wrongs input', '3, 7'); await h.click('Собрать отчёт'); await h.has('98 вопросов, из них 2 ошибки'); await h.click('Сохранить отчёт');
    assert.equal((await h.data()).bb.length, 2);
  }));
}
for (const w of [1440, 768, 375]) jobs.push(check('учёба', w, async (h, page) => {
  await h.has('Сегодня'); await h.has('Выучить новые слова');
  // Дата экзамена
  const iso = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  await page.$eval('.exam-date', (e, v) => { e.value = v; }, iso(40)); await h.click('Сохранить'); await h.has('40 дней до SAT'); assert.equal((await h.data()).exam, iso(40));
  await h.click('Изменить'); await h.click('Убрать дату'); await h.has('Когда экзамен'); assert.equal((await h.data()).exam, undefined);
  // Все уроки открываются и помещаются
  await h.go('#/learn'); await h.fits('учить'); await h.shot(`learn-${W(w)}`);
  const topics = await page.$$eval('.topics-link', (a) => a.map((x) => x.getAttribute('href')));
  assert.equal(topics.length, 30);
  for (const t of topics) {
    await h.go(t); await h.has('Как решать'); await h.fits(t); assert.equal(await page.$$eval('.topic-top, .steps, .traps', (e) => e.some((x) => x.innerText.includes('$'))), false, `формула не нарисована: ${t}`);
    await page.click('.lesson-answer .choice-pick, .lesson-answer .btn'); await h.tick(); assert.match(await h.text(), /Верный ответ|это твой ответ/); await h.fits(`${t}, ответ`);
  }
  await h.go('#/topic/trig'); await h.shot(`topic-${W(w)}`); await h.go('#/topic/ceq'); await h.shot(`topic-rw-${W(w)}`);
  // Тренировка с ответом сразу
  await h.click('Тренировать тему');
  let run = await h.active(); assert.equal(run.instant, true); assert.equal(run.modules[0].questions.length, 10);
  const q = run.modules[0].questions[0], k = q.answer === 'A' ? 'B' : 'A';
  await page.keyboard.press(`Key${k}`); await page.keyboard.press('Enter'); await h.tick(); await h.has('Ошибка'); await h.has('Твой ответ'); await h.shot(`instant-${W(w)}`, false);
  await page.keyboard.press(`Key${q.answer}`); assert.equal((await h.active()).modules[0].answers[0].value, k, 'ответ изменился после проверки');
  const t0 = (await h.active()).modules[0].left; await new Promise((r) => setTimeout(r, 2300)); await page.evaluate(() => dispatchEvent(new Event('pagehide'))); assert.ok(Math.abs((await h.active()).modules[0].left - t0) < 1.5, 'часы идут во время разбора');
  // Выделение текста
  await page.keyboard.press('ArrowRight'); await h.tick();
  const select = () => page.evaluate(() => { const p = document.querySelector('.passage').firstChild, r = new Range(); r.setStart(p, 0); r.setEnd(p, Math.min(20, p.length)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
  if (await page.$('.passage')) {
    await select(); await page.waitForSelector('.marker'); await h.shot(`marker-${W(w)}`, false); await h.click('Выделить'); assert.equal((await h.active()).modules[0].answers[1].marks.length, 1);
    assert.equal(await page.evaluate(() => CSS.highlights.get('marks').size), 1);
    await select(); await page.waitForSelector('.marker'); await h.click('Убрать цвет'); assert.equal((await h.active()).modules[0].answers[1].marks.length, 0);
  }
  await page.keyboard.press('ArrowLeft'); await h.tick(); await h.click('Дальше');
  for (let i = 1; i < 10; i++) {
    const x = run.modules[0].questions[i]; await page.waitForFunction((n) => document.querySelector('.q-number')?.textContent.endsWith(` ${n}`), {}, i + 1);
    await page.keyboard.press(`Key${x.answer}`); await page.keyboard.press('Enter'); await h.tick(); await h.has('Верно'); await h.fits(`ответ сразу ${i + 1}`); await h.click(i < 9 ? 'Дальше' : 'Закончить', '.test-foot');
  }
  await h.click('Закончить'); await h.has('9/10');
  let d = await h.data(); assert.equal(d.deck.length, 1); assert.equal(d.deck[0].id, q.id);
  // Ошибка возвращается на следующий день тем же вопросом
  await h.go('#/learn'); await h.has('следующая завтра');
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('vorkurs')); d.deck[0].due -= 1; localStorage.setItem('vorkurs', JSON.stringify(d)); });
  await page.reload(); await page.waitForSelector('.learn-part'); await h.has('1 ошибка ждёт'); await h.fits('учить с ошибками'); await h.shot(`learn-due-${W(w)}`);
  await h.go('#/'); await h.has('Повторить ошибки'); await h.has('1 день подряд'); await h.shot(`home-today-${W(w)}`);
  await h.go('#/learn'); await h.click('Повторить 1 вопрос'); run = await h.active(); assert.equal(run.modules[0].questions[0].id, q.id);
  await h.module(() => true); d = await h.data(); assert.equal(d.deck[0].box, 1); assert.equal(d.runs.length, 2); await h.has('Работа над ошибками');
  // Слова
  await h.go('#/words'); await h.fits('слова'); await h.shot(`words-${W(w)}`); await h.click('Начать, 10 слов');
  for (let i = 0; i < 11; i++) {
    await page.waitForSelector('.word-options'); await h.fits(`слово ${i + 1}`);
    if (i === 0) await h.shot(`word-${W(w)}`, false);
    // Верный вариант узнаём из списка слов: спрашивают либо значение, либо слово
    await page.keyboard.press('KeyA'); await h.tick();
    if (i === 0) { await h.shot(`word-answer-${W(w)}`, false); assert.equal(Object.keys((await h.data()).words).length, 1); }
    if (await page.$('.choice-pick.is-wrong')) assert.ok(await page.$('.choice-pick.is-right'));
    await h.click('Дальше', '.word-answer'); if (!(await page.$('.word-options'))) break;
  }
  d = await h.data(); assert.equal(Object.keys(d.words).length, 10); assert.ok(Object.values(d.days).at(-1)[1] === 10);
}));
jobs.push(check('без сети', 1440, async (h, page) => {
  await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => !!navigator.serviceWorker.controller, { timeout: 20000 });
  await page.setOfflineMode(true); await page.reload(); await page.waitForSelector('.hero');
  assert.equal(await page.evaluate(() => fetch('./icon.svg?x=' + Math.random()).then((r) => r.ok)), true);
  await h.click('Начать', '.start-full'); assert.equal((await h.active()).modules[0].questions.length, 27);
  await page.setOfflineMode(false);
}));
jobs.push(check('время вышло', 1440, async (h, page) => {
  await h.click('Только Math');
  await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('vorkurs.active')); a.modules[0].left = 2; window.__a = JSON.stringify(a); });
  await page.evaluateOnNewDocument(() => { const a = localStorage.getItem('vorkurs.active'); if (a && !sessionStorage.x) { sessionStorage.x = 1; const r = JSON.parse(a); r.modules[0].left = 2; localStorage.setItem('vorkurs.active', JSON.stringify(r)); } });
  await page.reload(); await page.waitForSelector('.timer.is-low');
  await page.waitForSelector('.handoff', { timeout: 6000 });
  const r = await h.active(); assert.equal(r.modules[1].route, 'easy'); assert.equal(r.modules[0].left, 0);
}));
jobs.push(check('Desmos', 1440, async (h, page) => {
  await h.click('Только Math'); await h.click('Desmos');
  const f = await (await page.waitForSelector('.calc-live')).contentFrame();
  await f.waitForSelector('.dcg-container, .dcg-graph-outer, canvas', { timeout: 25000 });
  await page.focus('.calc-resize'); await page.keyboard.press('ArrowRight'); await h.tick();
  assert.equal(await page.$eval('.calc-resize', (e) => e.getAttribute('aria-valuenow')), '47');
  await h.shot('desmos', false);
}));
jobs.push(check('копия и тёмная тема', 1440, async (h, page) => {
  await h.click('Тёмная тема'); await h.shot('home-dark');
  await h.go('#/bluebook'); await h.shot('bb-dark'); await h.go('#/train/wic,circ'); await h.shot('train-dark'); await h.go('#/about'); await h.shot('about-dark');
  await h.go('#/learn'); await h.shot('learn-dark'); await h.go('#/topic/circ'); await h.shot('topic-dark');
  assert.equal(await page.$eval('meta[name=theme-color]', (e) => e.content), '#101a38');
  await h.click('На главную').catch(() => {}); await h.go('#/'); await h.click('Только R&W'); await h.shot('rw-dark', false);
  await h.click('Выйти'); await h.click('Выйти'); await h.has('осталось'); await h.click('Полный', '.nope, body').catch(() => {});
  await h.click('Сбросить'); await h.click('Сбросить тест'); assert.equal(await h.active(), null); assert.equal((await h.data()).seen.length, 1);
  await h.go('#/stats');
  const good = join(tmpdir(), 'vorkurs-e2e.json'), bad = join(tmpdir(), 'vorkurs-e2e-bad.json');
  writeFileSync(bad, '{"a":1}'); writeFileSync(good, JSON.stringify({ v: 1, theme: 'light', runs: [], seen: ['wic-01', 'wic-02'], bb: [] }));
  const input = await page.$('input[accept*=json]');
  await input.uploadFile(bad); await page.waitForSelector('[role=alert]'); await h.has('Это не копия');
  await input.uploadFile(good); await page.waitForSelector('dialog[open]'); await h.click('Заменить'); assert.equal((await h.data()).seen.length, 2);
  await h.go('#/нет'); await h.has('Такой страницы нет');
}));
// Пока шрифт грузится, текст шире: экран не должен разъезжаться
for (const w of [320, 360]) jobs.push(check('узкий экран без шрифтов', w, async (h, page) => {
  await page.setBypassServiceWorker(true); await page.setRequestInterception(true);
  page.on('request', (r) => (/\/(jost|literata)[^/]*\.woff2/.test(r.url()) ? r.respond({ status: 200, contentType: 'font/woff2', body: '' }) : r.continue()));
  await page.setCacheEnabled(false);
  for (const x of ['', 'learn', 'words', 'topic/trig', 'stats', 'bluebook', 'train', 'about']) { await page.goto('about:blank'); await h.open(`#/${x}`); await h.fits(`/${x}`); }
  await h.go('#/'); await h.click('Только Math'); await h.fits('Math');
}));
jobs.push(check('банк кончился', 375, async (h, page) => {
  await page.evaluate(async () => { const d = JSON.parse(localStorage.getItem('vorkurs')) ?? { v: 1, theme: 'light', runs: [], bb: [] }; d.seen = Array.from({ length: 999 }, (_, i) => ['wic', 'tsp', 'ctc', 'cid', 'cet', 'ceq', 'inf', 'bnd', 'fss', 'trn', 'rhs'].map((s) => `${s}-${String(i).padStart(2, '0')}`)).flat(); localStorage.setItem('vorkurs', JSON.stringify(d)); });
  await page.reload(); await page.waitForSelector('.hero'); await h.has('На целый мок уже не хватит');
  await h.click('Начать', '.start-full'); await h.has('Новые вопросы R&W кончились'); await h.click('Начать банк заново'); await h.click('Начать заново'); assert.equal((await h.data()).seen.length, 0);
  await h.click('Начать', '.start-full'); assert.equal((await h.active()).modules[0].questions.length, 27);
}));
await Promise.all(jobs);
await browser.close(); srv.close();
if (failed) { console.log(`Не прошло: ${failed}`); process.exitCode = 1; } else console.log('Все проверки прошли');
