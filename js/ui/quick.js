// El buscador de la barra: sugiere libros mientras se escribe y lleva a «Buscar» para verlos todos.
import { $, $$, on, esc, debounce } from '../lib/dom.js';
import { yearText } from '../lib/dates.js';
import { search, fold } from '../catalog.js';
import { PICKS } from '../data/books.js';
import { motif } from '../motifs.js';
import { cover } from './book.js';
import * as store from '../store.js';

const MAX = 5;

/** Lo que ya está en casa sale al momento, sin esperar a nadie. */
function nearby(q) {
  const words = fold(q).split(' ');
  const all = new Map([...store.books(), ...PICKS].map((b) => [b.id, b]));
  return [...all.values()].filter((b) => { const bag = fold(`${b.title} ${b.author}`); return words.every((w) => bag.includes(w)); }).slice(0, MAX);
}

export function mountQuickSearch(form, { go }) {
  form.innerHTML = `
    <button class="barra-lupa" aria-label="Buscar libros">${motif('lupa')}</button>
    <label class="oculto" for="barra-q">Buscar un libro o un autor</label>
    <input id="barra-q" type="search" placeholder="Busca un libro o un autor" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"
      role="combobox" aria-expanded="false" aria-controls="sugerencias" aria-autocomplete="list">
    <div class="sugerencias" hidden><ul id="sugerencias" role="listbox" aria-label="Libros"></ul><button class="sugerencias-todo" tabindex="-1"></button></div>`;
  const input = $('input', form);
  const panel = $('.sugerencias', form);
  const listing = $('ul', panel);
  let controller = null;
  let active = -1;

  const close = () => {
    controller?.abort();
    panel.hidden = true;
    active = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  };
  const mark = (i) => {
    const items = $$('[role=option]', listing);
    if (!items.length) return;
    active = (i + items.length + 1) % (items.length + 1); // la última posición es «ninguna»
    items.forEach((el, k) => el.setAttribute('aria-selected', String(k === active)));
    if (items[active]) input.setAttribute('aria-activedescendant', items[active].id); else input.removeAttribute('aria-activedescendant');
  };
  const paint = (books, q, waiting) => {
    listing.innerHTML = books.map((b, i) => `<li role="option" id="sugerencia-${i}" aria-selected="false"><a href="#/libro/${b.id}" tabindex="-1">${cover(b)}<span><b>${esc(b.title)}</b><span>${esc(b.year ? `${b.author}, ${yearText(b.year)}` : b.author)}</span></span></a></li>`).join('');
    active = -1;
    input.removeAttribute('aria-activedescendant');
    $('.sugerencias-todo', panel).textContent = books.length || !waiting ? `Ver todo lo que sale con «${q}»` : 'Buscando…';
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };

  const ask = debounce(async (q) => {
    if (q !== input.value.trim() || document.activeElement !== input) return;
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    const home = nearby(q);
    let shown = home;
    try {
      for await (const books of search(q, { signal })) {
        if (signal.aborted) return;
        const ids = new Set(home.map((b) => b.id));
        shown = [...home, ...books.filter((b) => !ids.has(b.id))].slice(0, MAX);
        paint(shown, q, true);
        if (shown.length >= MAX) return;
      }
    } catch { /* la página de búsqueda explica qué pasa y deja probar otra vez */ }
    if (!signal.aborted) paint(shown, q, false);
  }, 420);

  input.addEventListener('input', () => {
    const q = input.value.trim();
    if (q.length < 3) { close(); return; }
    paint(nearby(q), q, true);
    ask(q);
  });
  input.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && !panel.hidden) { e.preventDefault(); mark(active < 0 && step < 0 ? -2 : active + step); }
    if (e.key === 'Escape') { if (panel.hidden) input.value = ''; else { e.preventDefault(); close(); } }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const chosen = $('[aria-selected=true] a', listing)?.getAttribute('href');
    const q = input.value.trim();
    close();
    input.value = '';
    input.blur();
    go(chosen ?? (q ? `#/buscar?q=${encodeURIComponent(q)}` : '#/buscar'));
  });
  on(panel, 'click', 'a', () => { close(); input.value = ''; });
  form.addEventListener('focusout', (e) => { if (!form.contains(e.relatedTarget)) setTimeout(() => { if (!form.contains(document.activeElement)) close(); }, 150); });
  addEventListener('hashchange', close);
}
