// Al subir de nivel se enseña el título nuevo y se puede estrenar en el momento.
import { $, esc, toast } from '../lib/dom.js';
import { portrait } from '../portraits.js';
import { dialog } from './dialog.js';
import * as store from '../store.js';

/** Espera a que la página del libro haya llegado: al cambiar de página se cierran los diálogos. */
export function levelUp({ title, note }, level) {
  setTimeout(() => {
    if (document.querySelector('dialog[open]')) return;
    const box = dialog(`Has llegado al nivel ${level + 1}`, `
      <div class="ascenso">${portrait(store.profile().icon)}<p>Desbloqueas el título</p><b>${esc(title)}</b><p>${esc(note)}</p></div>
      <p class="dialogo-pie"><button class="btn">Firmar con este título</button><button class="btn hueco" type="button" data-cerrar>Seguir con el mío</button></p>`);
    $('form', box).addEventListener('submit', () => { store.saveProfile({ title }); toast(`Ahora firmas como ${title}`); });
  }, 2100);
}
