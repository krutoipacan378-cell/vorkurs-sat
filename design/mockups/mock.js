// Только для макетов: показывает состояния. В приложении это делает React.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
document.addEventListener('DOMContentLoaded', () => {
  if (window.katex) $$('[data-tex]').forEach((n) => katex.render(n.dataset.tex, n, { throwOnError: false }));
  if (params.get('state') === 'nav') toggleNav();
  if (params.get('state') === 'sheet') $('#sheet').showModal();
});
function toggleNav() {
  const n = $('#navigator');
  n.hidden = !n.hidden;
  $('.nav-open').setAttribute('aria-expanded', String(!n.hidden));
}
const flip = (n, a) => n.setAttribute(a, String(n.getAttribute(a) !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#navigator') && !$('#navigator').hidden) toggleNav(); });
document.addEventListener('click', (e) => {
  const hit = (s) => e.target.closest(s);
  let n;
  if (hit('[data-theme-toggle]')) {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
  } else if (hit('[data-nav-toggle]')) toggleNav();
  else if ((n = hit('[data-timer-toggle]'))) {
    const off = n.parentElement.classList.toggle('is-hidden');
    n.textContent = off ? 'Показать время' : 'Скрыть';
  } else if (hit('[data-calc-toggle]')) {
    const c = $('#calc');
    if (!c) return;
    c.hidden = !c.hidden;
    $('.test-body').classList.toggle('has-calc', !c.hidden);
    $('.tool[data-calc-toggle]').setAttribute('aria-pressed', String(!c.hidden));
  } else if (hit('[data-sheet]')) { const d = $('#sheet'); d.open ? d.close() : d.showModal(); }
  else if ((n = hit('.mark'))) { flip(n, 'aria-pressed'); $('span', n).textContent = n.getAttribute('aria-pressed') === 'true' ? 'Помечен' : 'Пометить'; }
  else if ((n = hit('.choice-pick'))) {
    $$('.choice').forEach((c) => { c.classList.remove('is-selected'); $('.choice-pick', c).setAttribute('aria-pressed', 'false'); });
    const c = n.parentElement;
    c.classList.add('is-selected'); c.classList.remove('is-crossed');
    n.setAttribute('aria-pressed', 'true');
    $('.choice-cross', c).textContent = $('.choice-letter', c).textContent;
  } else if ((n = hit('.choice-cross'))) {
    const c = n.parentElement;
    const on = c.classList.toggle('is-crossed');
    if (on) c.classList.remove('is-selected');
    if (on) n.innerHTML = '<i class="icon icon-undo" aria-hidden="true"></i>';
    else n.textContent = $('.choice-letter', c).textContent;
  } else if ((n = hit('.filter-btn'))) $$('.filter-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === n)));
  else if ((n = hit('.switch button'))) $$('button', n.parentElement).forEach((b) => b.setAttribute('aria-pressed', String(b === n)));
  else if ((n = hit('.q-row'))) { flip(n, 'aria-expanded'); const r = n.nextElementSibling; if (r) r.hidden = !r.hidden; }
});
const read = (p) => {
  $('[data-map-shape]').innerHTML = `<i class="shape shape-${p.dataset.domain}" style="--fill:${p.dataset.fill}"></i>`;
  $('[data-map-text]').innerHTML = `<p class="map-name">${p.dataset.name}</p><p class="note">${p.dataset.info}. ${p.dataset.en}</p>`;
};
$$('.plot').forEach((p) => { p.addEventListener('pointerenter', () => read(p)); p.addEventListener('focus', () => read(p)); });
