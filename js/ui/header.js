// Cabecera de las páginas: la pared del rincón, un título grande y una ventana.
import { $, esc } from '../lib/dom.js';
import { kremlin, setClock, snow } from './scene.js';

/** Qué se ve desde cada ventana, en tanto por ciento del paisaje. */
export const VIEWS = { torre: 17, catedral: 26, luna: 46, muralla: 59, basilio: 83 };

export const windowPane = (view) => `<div class="ventana" style="--mira:${VIEWS[view]}" aria-hidden="true"><div class="vista">${kremlin()}<canvas class="nieve"></canvas></div></div>`;

export const header = ({ title, note = '', extra = '', view = 'torre', lines = 2, max = 132 }) => `
  <header class="cabecera pared almenas">
    <div class="cabecera-texto">
      <h1 data-ajusta data-lineas="${lines}" data-lineas-movil="4" data-lh="1.02" data-max="${max}">${esc(title)}</h1>
      ${note ? `<p class="cabecera-nota">${note}</p>` : ''}${extra}
    </div>
    ${windowPane(view)}
  </header>`;

export function mountHeader(root) {
  const box = $('.ventana', root);
  if (!box) return () => {};
  setClock(box);
  return snow($('canvas', box), { density: 1.6 });
}
