// Añadir a mano un libro que no está en ninguna base de datos.
import { $, esc } from '../lib/dom.js';
import { remember } from '../catalog.js';
import { newId } from '../store.js';
import { dialog } from './dialog.js';

const MAX_SIDE = 520;

/** Reduce la imagen para que quepa en la memoria del navegador. */
async function readImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return { cover: canvas.toDataURL('image/jpeg', 0.82), ratio: canvas.width / canvas.height, measured: true };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Abre el formulario y entrega el libro a `then` cuando se guarda. */
export function addByHand({ title = '', then }) {
  const box = dialog('Añadir un libro a mano', `
    <label class="campo"><span>Título</span><input name="title" required maxlength="300" value="${esc(title)}" autocomplete="off" ${title ? '' : 'autofocus'}></label>
    <label class="campo"><span>Autor o autora</span><input name="author" required maxlength="200" autocomplete="off" ${title ? 'autofocus' : ''}></label>
    <div class="campos">
      <label class="campo"><span>Páginas (opcional)</span><input name="pages" type="number" min="1" max="20000" inputmode="numeric"></label>
      <label class="campo"><span>Año (opcional)</span><input name="year" type="number" min="-3000" max="2100" inputmode="numeric"></label>
    </div>
    <label class="campo"><span>Portada (opcional)</span><input name="cover" type="file" accept="image/*"></label>
    <p class="dialogo-pie"><button class="btn">Añadir libro</button></p>`);
  const image = $('[name="cover"]', box);
  image.addEventListener('change', () => image.setCustomValidity(''));
  $('form', box).addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    let look = {};
    if (image.files[0]) {
      try {
        look = await readImage(image.files[0]);
      } catch {
        image.setCustomValidity('Esa imagen no se puede leer. Prueba con un JPG o un PNG.');
        image.reportValidity();
        return;
      }
    }
    const book = {
      id: `m-${newId()}`,
      title: data.get('title').trim() || 'Sin título',
      author: data.get('author').trim() || 'Autor desconocido',
      pages: Number(data.get('pages')) || null,
      year: Number(data.get('year')) || null,
      cover: null,
      ...look,
    };
    remember([book]);
    box.close();
    then(book);
  });
}
