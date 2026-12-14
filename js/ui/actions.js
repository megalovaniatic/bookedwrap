// Lo que se puede hacer con un libro desde cualquier página.
import * as store from '../store.js';
import { peek } from '../catalog.js';
import { coverRatio } from './book.js';
import { $, $$, on, esc, toast } from '../lib/dom.js';

/** Aprende la forma del libro mirando su portada, sin hacer esperar a nadie. */
export async function measure(b) {
  const mine = store.book(b.id);
  if (!mine || mine.measured || !mine.cover) return;
  const ratio = await coverRatio(mine.cover);
  if (ratio && store.book(b.id)) store.updateBook(b.id, { ratio, measured: true });
}

function attempt(fn) {
  try { return fn(); } catch (e) { toast(e.message); return null; }
}

const SHELF = { pendientes: 'Por leer', leyendo: 'Leyendo' };
function toggle(b, name) {
  const on = store.shelfOf(b.id)?.state === name;
  const undo = attempt(() => store.setShelf(b, on ? null : name));
  if (!undo) return;
  toast(on ? `Fuera de ${SHELF[name]}` : `Guardado en ${SHELF[name]}`, { label: 'Deshacer', action: undo });
  if (!on) measure(b);
}
export const toggleWant = (b) => toggle(b, 'pendientes');
export const toggleReading = (b) => toggle(b, 'leyendo');

// ── Los tres botones de un libro ─────────────────────────────────
const words = (b) => {
  const state = store.shelfOf(b.id)?.state;
  const read = store.readsOf(b.id).length > 0;
  return {
    state,
    log: state === 'leyendo' ? 'Lo he terminado' : read ? 'Registrar otra lectura' : 'Lo he leído',
    leyendo: state === 'leyendo' ? 'Leyéndolo' : read ? 'Lo estoy releyendo' : 'Lo estoy leyendo',
    pendientes: state === 'pendientes' ? 'Está en Por leer' : read ? 'Quiero releerlo' : 'Quiero leerlo',
  };
};

export const actions = (b) => {
  const w = words(b);
  return `<div class="acciones" data-acciones="${esc(b.id)}">
    <a class="btn" href="#/registrar/${esc(b.id)}">${w.log}</a>
    ${['leyendo', 'pendientes'].map((s) => `<button class="btn hueco" type="button" data-accion="${s}" aria-pressed="${w.state === s}">${w[s]}</button>`).join('')}
  </div>`;
};

export function mountActions(root) {
  const off = on(root, 'click', '[data-accion]', (e, el) => {
    const { acciones: id } = el.closest('[data-acciones]').dataset;
    toggle(store.book(id) ?? peek(id), el.dataset.accion);
  });
  const stop = store.subscribe(() => $$('[data-acciones]', root).forEach((box) => {
    const w = words({ id: box.dataset.acciones });
    $('a', box).textContent = w.log;
    $$('[data-accion]', box).forEach((el) => {
      el.textContent = w[el.dataset.accion];
      el.setAttribute('aria-pressed', String(w.state === el.dataset.accion));
    });
  }));
  return () => { off(); stop(); };
}
