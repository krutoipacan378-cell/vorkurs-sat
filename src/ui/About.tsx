import { bank } from '../lib/bank.ts';
import { TEMPLATES } from '../math/index.ts';

export const About = () => (
  <>
    <section className="field field-yellow"><h1 className="h-page">Как это устроено</h1></section>
    <div className="band">
      <section className="field field-paper col-6 stack">
        <h2 className="h-part">Балл</h2>
        <p>Это оценка, а не официальный балл. College Board не публикует ни формулу перевода, ни порог для сложного модуля.</p>
        <p>Здесь учитывается сложность каждого вопроса: верный ответ на трудный поднимает оценку сильнее. Диапазон показывает, насколько можно ошибиться по одному тесту. Для сравнения раз в несколько недель решай официальный тест в Bluebook.</p>
        <p>Сложный второй модуль открывается, если в первом верно не меньше 60%.</p>
      </section>
      <section className="field field-paper col-6 stack">
        <h2 className="h-part">Вопросы</h2>
        <p>Все вопросы написал для Vorkurs ИИ, из материалов College Board ничего не взято.</p>
        <p>Math собирается из {TEMPLATES.length} шаблонов. Числа каждый раз новые, ответ считает код и проверяет вторым способом.</p>
        <p>В Reading and Writing {bank.length} вопросов. Каждый вслепую решил отдельный ИИ-агент, который не видел ключа. Если его ответ не совпал или подходили два варианта, вопрос выброшен. Показанный вопрос больше не повторяется.</p>
        <p>Имена, исследования и цифры в текстах часто выдуманы, как и на экзамене: отвечай по тексту, фактов из него не запоминай.</p>
      </section>
      <section className="field field-plaster col-12 stack">
        <h2 className="h-part">Данные</h2>
        <p className="text">Ответы и отчёты лежат в твоём браузере и никуда не отправляются. Калькулятор открывается с сайта Desmos, для него нужен интернет.</p>
        <p className="note">SAT и Bluebook принадлежат College Board, Desmos принадлежит Desmos Studio. Они не связаны с этим сайтом и не одобряли его.</p>
      </section>
    </div>
  </>
);
