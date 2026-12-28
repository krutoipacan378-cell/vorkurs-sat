import { WORDS } from '../content/words.ts';
import { bank } from '../lib/bank.ts';
import { nQuestions } from '../lib/format.ts';
import { TEMPLATES } from '../math/index.ts';

export const About = () => (
  <>
    <section className="field field-yellow"><h1 className="h-page">Как это устроено</h1></section>
    <div className="band">
      <section className="field field-paper col-7 stack stack-l">
        <h2 className="h-block">Балл</h2>
        <p>Это оценка, а не официальный балл. College Board не публикует ни формулу перевода, ни порог для сложного модуля.</p>
        <p>Здесь учитывается сложность каждого вопроса: верный ответ на трудный поднимает оценку сильнее. Диапазон показывает, насколько можно ошибиться по одному тесту. Для сравнения раз в несколько недель решай официальный тест в Bluebook.</p>
        <div className="path" role="img" aria-label="Если в первом модуле верно от 60%, второй сложный. Если меньше, второй лёгкий.">
          <div className="path-step path-one"><b>Модуль 1</b><small>Одинаковый для всех</small></div>
          <div className="path-step is-taken"><b>Сложный модуль 2</b><small>Верно от 60%</small></div>
          <div className="path-step is-skipped"><b>Лёгкий модуль 2</b><small>Верно меньше 60%</small></div>
        </div>
      </section>
      <section className="field field-plaster col-5 stack">
        <h2 className="h-block">Вопросы</h2>
        <p>Все вопросы написал для Vorkurs ИИ, из материалов College Board ничего не взято. Типы заданий и их число в модуле подобраны по открытым спецификациям College Board и разборам официальных пробных тестов.</p>
        <p>Math собирается из {TEMPLATES.length} шаблонов. Числа каждый раз новые, ответ считает код и проверяет вторым способом.</p>
        <p>В Reading and Writing {nQuestions(bank.length)}. Каждый вслепую решил другой ИИ-агент, который не видел ключа. Если его ответ не совпал или подходили два варианта, вопрос выброшен. Показанный вопрос больше не повторяется.</p>
        <p>Имена, исследования и цифры в текстах часто выдуманы, как и на экзамене: отвечай по тексту, фактов из него не запоминай.</p>
      </section>
      <section className="field field-pink col-5 stack">
        <h2 className="h-block">Повторение</h2>
        <p>Ошибка возвращается на следующий день, потом через 3, 7 и 21 день. Четыре верных ответа подряд, и она уходит из списка. Ошибся снова, всё начинается сначала. Слова ({WORDS.length}) повторяются по тем же дням.</p>
        <p>Знакомые тексты R&amp;W при повторении в статистику тем не идут, иначе она была бы завышена.</p>
      </section>
      <section className="field field-paper col-7 stack">
        <h2 className="h-block">Данные</h2>
        <p className="text">Ответы и отчёты лежат в твоём браузере и никуда не отправляются. После первого захода сайт открывается и без сети, его можно установить как приложение через меню браузера. Калькулятор открывается с сайта Desmos, для него нужен интернет.</p>
        <p className="note">SAT и Bluebook принадлежат College Board, Desmos принадлежит Desmos Studio. Они не связаны с этим сайтом и не одобряли его.</p>
      </section>
    </div>
  </>
);
