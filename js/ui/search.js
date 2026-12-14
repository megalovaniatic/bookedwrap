// El buscador: lo comparten «Buscar» y el primer paso de «Registrar lectura».
import { $, on, esc, debounce, num } from '../lib/dom.js';
import { yearText } from '../lib/dates.js';
import { search } from '../catalog.js';
import { PICKS } from '../data/books.js';
import { motif } from '../motifs.js';
import { cover, volume } from './book.js';
import { actions, mountActions } from './actions.js';
import { addByHand } from './manual.js';
import { CLOSE } from './icons.js';
import * as store from '../store.js';

export const searchForm = ({ q = '', label, placeholder }) => `
  <form class="buscador" role="search">
    <label class="oculto" for="q">${label}</label>
    <input id="q" name="q" type="search" value="${esc(q)}" placeholder="${placeholder}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
    <button class="redondo" type="button" data-borrar aria-label="Borrar la búsqueda" ${q ? '' : 'hidden'}>${CLOSE}</button>
  </form>`;

/** Una pared de portadas para quien llega sin saber qué busca. */
export const wall = ({ title, href }) => `
  <h2 class="titulo">${title}</h2>
  <ul class="muro">${PICKS.map((b) => `<li><a href="${href(b)}" aria-label="${esc(b.title)}, de ${esc(b.author)}">${cover(b)}<span class="muro-faja" aria-hidden="true">${esc(b.faja)}</span></a></li>`).join('')}</ul>`;

const facts = (b) => (b.year ? `${b.author}, ${yearText(b.year)}` : b.author);
const mine = (b) => {
  if (store.readsOf(b.id).length) return 'Ya lo has leído';
  return { leyendo: 'Lo estás leyendo', pendientes: 'Está en Por leer' }[store.shelfOf(b.id)?.state] ?? '';
};

const card = (b, href, i) => `
  <li style="--i:${i % 12}"><a class="ficha" href="${href(b)}">${cover(b)}<b>${esc(b.title)}</b><span>${esc(facts(b))}</span>${mine(b) ? `<em>${mine(b)}</em>` : ''}</a></li>`;

const best = (b, href, pick) => `
  <article class="mejor">
    <a class="mejor-libro" href="${href(b)}" aria-label="${esc(b.title)}">${volume(b, { band: null })}</a>
    <div>
      <h2 class="titulo">${esc(b.title)}</h2>
      <p class="entradilla">${esc(facts(b))}${b.pages ? `. ${num(b.pages)} páginas` : ''}.</p>
      ${pick ? `<p class="acciones"><a class="btn" href="${href(b)}">Registrar este libro</a></p>` : actions(b)}
    </div>
  </article>`;

const byHand = (text) => `<p class="a-mano">${text} <button class="enlace" type="button" data-mano>Añádelo a mano</button></p>`;

/**
 * `href` dice adónde lleva cada libro; `pick` deja un solo botón, para elegirlo;
 * `idle` pinta lo que se ve cuando todavía no se ha buscado nada.
 */
export function mountSearch(root, { href, pick = false, idle, onQuery, chosen }) {
  const input = $('#q', root);
  const clear = $('[data-borrar]', root);
  const out = $('.resultados', root);
  const status = $('.resultados-estado', root);
  let controller = null;
  let asked = null;

  const render = (books, shown) => {
    const same = shown.length && shown.every((id, i) => books[i]?.id === id);
    if (same) { // solo hay libros nuevos al final: nada de lo que se está mirando se mueve
      const grid = $('.fichas', out);
      grid.insertAdjacentHTML('beforeend', books.slice(shown.length).map((b, i) => card(b, href, i)).join(''));
      return;
    }
    const [first, ...rest] = books;
    out.innerHTML = `${best(first, href, pick)}<ul class="fichas">${rest.map((b, i) => card(b, href, i)).join('')}</ul>`;
  };

  const run = async () => {
    const q = input.value.trim();
    clear.hidden = !input.value;
    if (q === asked) return;
    asked = q;
    controller?.abort();
    onQuery?.(q);
    if (q.length < 3) {
      status.textContent = q ? 'Escribe un poco más: hacen falta tres letras.' : '';
      out.innerHTML = idle();
      return;
    }
    controller = new AbortController();
    const { signal } = controller;
    status.textContent = 'Buscando…';
    out.innerHTML = `<div class="buscando">${motif('estrella')}</div>`;
    let shown = [];
    try {
      for await (const books of search(q, { signal })) {
        if (signal.aborted) return;
        if (!books.length) continue;
        render(books, shown);
        shown = books.map((b) => b.id);
        status.textContent = `${num(shown.length)} ${shown.length === 1 ? 'libro' : 'libros'} para «${q}». Buscando más…`;
      }
    } catch {
      if (signal.aborted) return;
      if (!shown.length) {
        status.textContent = '';
        out.innerHTML = `<div class="sin-nada"><h2 class="titulo">Las bases de datos no contestan</h2><p class="entradilla">Open Library e Inventaire son gratuitas y a veces se saturan. Prueba otra vez en un momento.</p><p class="acciones"><button class="btn" type="button" data-otra>Buscar otra vez</button></p>${byHand('¿No quieres esperar?')}</div>`;
        return;
      }
    }
    if (signal.aborted) return;
    if (!shown.length) {
      status.textContent = '';
      out.innerHTML = `<div class="sin-nada"><h2 class="titulo">No aparece «${esc(q)}»</h2><p class="entradilla">Prueba con menos palabras, solo con el apellido o con el ISBN de la contraportada.</p>${byHand('¿Es un libro raro?')}</div>`;
      return;
    }
    status.textContent = `${num(shown.length)} ${shown.length === 1 ? 'libro' : 'libros'} para «${q}»`;
    out.insertAdjacentHTML('beforeend', byHand('¿No está el que buscas?'));
  };

  const later = debounce(run, 450);
  input.addEventListener('input', () => { clear.hidden = !input.value; later(); });
  $('.buscador', root).addEventListener('submit', (e) => {
    e.preventDefault();
    run();
    if (matchMedia('(pointer: coarse)').matches) input.blur(); // esconde el teclado para ver los resultados
  });
  clear.onclick = () => { input.value = ''; run(); input.focus(); };
  on(root, 'click', '[data-mano]', () => addByHand({ title: /^\d+$/.test(input.value) ? '' : input.value.trim(), then: chosen }));
  on(root, 'click', '[data-otra]', () => { asked = null; run(); });
  on(root, 'click', '[data-busca]', (e, el) => { input.value = el.dataset.busca; run(); window.scrollTo({ top: 0 }); });

  const stop = mountActions(root);
  out.innerHTML = idle();
  if (input.value) run();
  return () => { controller?.abort(); stop(); };
}
