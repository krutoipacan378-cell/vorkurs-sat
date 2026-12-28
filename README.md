# Vorkurs

Моки Digital SAT в браузере: адаптивные модули, таймер, Desmos, разбор ошибок, статистика по 30 темам, импорт результатов из Bluebook. Сервера нет, прогресс хранится в браузере.

- **Math**: 151 параметрический шаблон в `src/math`, ответ считает код и проверяет вторым способом.
- **Reading and Writing**: 687 вопросов, банк в `bank/src`. Каждый вопрос вслепую решает ИИ-агент, вердикты в `bank/verdicts`. В сайт попадают только вопросы, где ответ совпал и второго подходящего варианта нет.
- **Балл** — оценка диапазоном. Формулу College Board не публикует.

```
npm install
npm run dev      # http://localhost:5190
npm run build    # банк, проверка типов, тесты, сборка
npm run e2e      # сайт в настоящем Chrome
npm run deploy   # сборка и публикация в gh-pages
```

Новые вопросы: дописать в `bank/src/*.txt`, `node scripts/bank.mjs blind 22 c` готовит пачки без ключа в `bank/work`, решатель пишет вердикты в `bank/verdicts`, `npm run bank` собирает банк, `node scripts/bank.mjs report` показывает отсеянное. Правка вопроса сбрасывает его проверку.

SAT и Bluebook принадлежат College Board, Desmos принадлежит Desmos Studio. Они не связаны с проектом.
