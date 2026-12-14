// Una hoja encima de la página. Se cierra con Escape, con la equis o tocando fuera.
import { esc } from '../lib/dom.js';
import { CLOSE } from './icons.js';

/** `body` va dentro de un formulario: quien la abre escucha su `submit`. */
export function dialog(title, body, { wide = false } = {}) {
  const box = document.createElement('dialog');
  box.className = `dialogo ${wide ? 'dialogo-ancho' : ''}`;
  box.setAttribute('aria-labelledby', 'dialogo-titulo');
  box.innerHTML = `
    <form method="dialog" class="dialogo-hoja">
      <div class="dialogo-cabeza"><h2 id="dialogo-titulo">${esc(title)}</h2><button class="redondo" type="button" data-cerrar aria-label="Cerrar">${CLOSE}</button></div>
      ${body}
    </form>`;
  document.body.append(box);
  let outside = false; // seleccionar un texto y soltar el ratón fuera no es querer cerrarla
  box.addEventListener('pointerdown', (e) => { outside = e.target === box; });
  box.addEventListener('click', (e) => {
    if ((outside && e.target === box) || e.target.closest('[data-cerrar]')) box.close();
  });
  box.addEventListener('close', () => box.remove());
  box.showModal();
  return box;
}

/** Al cambiar de página no se queda ninguna abierta. */
export const closeDialogs = () => document.querySelectorAll('dialog[open]').forEach((d) => d.close());
