import { bookById, genresOf } from '../catalog.js';
import { GENRES } from '../data/genres.js';
import { LEVELS, standing } from '../levels.js';
import { EMOTIONS, EMOTION, VERDICTS, FORMATS } from '../data/tags.js';
import { $, $$, esc, on, debounce, plural, toast } from '../lib/dom.js';
import { MONTHS, range, span } from '../lib/dates.js';
import { motif, hash } from '../motifs.js';
import { windowPane, mountHeader, VIEWS } from '../ui/header.js';
import { kremlin, setClock, snow } from '../ui/scene.js';
import { cover, volume, rating } from '../ui/book.js';
import { searchForm, mountSearch, wall } from '../ui/search.js';
import { calendar, mountCalendar } from '../ui/calendar.js';
import { moons, mountMoons } from '../ui/moons.js';
import { measure } from '../ui/actions.js';
import { justSaved } from './libro.js';
import { levelUp } from '../ui/ascenso.js';
import * as store from '../store.js';

const BAND_MAX = 80;

// ── Primer paso: elegir el libro ─────────────────────────────────
const href = (b) => `#/registrar/${b.id}`;

function waiting() {
  const books = [...store.shelf('leyendo'), ...store.shelf('pendientes')].map((s) => s.book);
  if (!books.length) return wall({ title: '¿Es alguno de estos?', href });
  return `<h2 class="titulo">¿Es alguno de estos?</h2><ul class="fichas">${books.slice(0, 12).map((b) => `<li><a class="ficha" href="${href(b)}">${cover(b)}<b>${esc(b.title)}</b><span>${esc(b.author)}</span></a></li>`).join('')}</ul>`;
}

const pickHTML = () => `
  <header class="cabecera pared almenas cabecera-buscar">
    <div class="cabecera-texto">
      <h1 class="oculto">Registrar lectura</h1>
      ${searchForm({ label: 'Título, autor o ISBN del libro que has leído', placeholder: '¿Qué has leído?' })}
      <p class="cabecera-nota">Escribe el título, el autor o el ISBN y elige tu libro.</p>
    </div>
    ${windowPane('basilio')}
  </header>
  <div class="hoja"><p class="resultados-estado" role="status"></p><div class="resultados"></div></div>`;

function mountPick(root, ctx) {
  const stops = [mountHeader(root), mountSearch(root, { href, pick: true, idle: waiting, chosen: (b) => ctx.go(href(b)) })];
  if (matchMedia('(pointer: fine)').matches) $('#q', root).focus({ preventScroll: true });
  return () => stops.forEach((fn) => fn());
}

// ── Segundo paso: contarlo ───────────────────────────────────────
const stamp = (day) => {
  if (!day) return '';
  const [y, m, d] = day.split('-').map(Number);
  return `<span class="tampon">${d} ${MONTHS[m - 1].slice(0, 3)} ${y}</span>`;
};

const formHTML = ({ book: b, read }) => {
  const view = Object.keys(VIEWS)[hash(b.id) % 5];
  return `
  <div class="registro">
    <aside class="registro-lado pared" aria-hidden="true">
      <div class="registro-ventana" style="--mira:${VIEWS[view]}"><div class="vista">${kremlin()}<canvas class="nieve"></canvas></div></div>
      <div class="registro-libro">${volume(b, { band: '' })}</div>
      <div class="prestamo">
        <p class="prestamo-titulo">${esc(b.title)}</p><p>${esc(b.author)}</p>
        <dl><div><dt>Empezado</dt><dd data-tampon="start"></dd></div><div><dt>Terminado</dt><dd data-tampon="end"></dd></div></dl>
        <p class="prestamo-pie"><span data-nota></span><span data-emblemas></span></p>
      </div>
    </aside>
    <form class="registro-hoja" novalidate>
      <h1 data-ajusta data-lineas="3" data-lineas-movil="4" data-lh="1.04" data-max="80">${read ? 'Tu lectura de' : 'Has leído'} ${esc(b.title)}</h1>

      <fieldset class="paso" id="paso-fechas"><legend>¿De qué día a qué día?</legend><p class="paso-nota">Es lo único que hace falta. Lo demás, si te apetece.</p>${calendar()}</fieldset>

      <fieldset class="paso"><legend>¿Cuántas lunas le das?</legend>${moons()}</fieldset>

      <fieldset class="paso"><legend>En líneas generales</legend>
        <div class="etiquetas etiquetas-marcar">${VERDICTS.map((v) => `<label><input type="checkbox" name="verdict" value="${v.id}"><span>${v.name}</span></label>`).join('')}</div>
      </fieldset>

      <fieldset class="paso"><legend>¿Qué has sentido?</legend><p class="paso-nota">La primera que marques será el sello de tu carta.</p>
        <div class="sentidos">${EMOTIONS.map((e) => `<label class="sentido"><input type="checkbox" name="emotion" value="${e.id}"><span class="sentido-hueco">${motif(e.motif)}</span><span>${e.name}</span></label>`).join('')}</div>
      </fieldset>

      <fieldset class="paso"><legend><label for="faja">Escríbele su faja</label></legend><p class="paso-nota">La frase que le pondrías a la tira roja para que alguien se lo lleve. O para que no.</p>
        <div class="faja-campo"><textarea id="faja" name="band" maxlength="${BAND_MAX}" rows="1" placeholder="No tenía que haberlo leído de noche."></textarea></div>
        <p class="cuenta" id="cuenta"></p>
      </fieldset>

      <fieldset class="paso"><legend><label for="resena">Tu reseña</label></legend>
        <textarea class="papel" id="resena" name="review" maxlength="20000" rows="6" placeholder="Qué te ha pasado con este libro"></textarea>
      </fieldset>

      <fieldset class="paso"><legend><label for="cita">Una cita que quieras guardar</label></legend>
        <textarea class="papel" id="cita" name="quote" maxlength="2000" rows="2"></textarea>
      </fieldset>

      <fieldset class="paso"><legend>¿Cómo lo has leído?</legend>
        <div class="etiquetas etiquetas-marcar">${FORMATS.map((f) => `<label><input type="radio" name="format" value="${f.id}"><span>${f.name}</span></label>`).join('')}</div>
      </fieldset>

      <fieldset class="paso"><legend>¿De qué género es?</legend><p class="paso-nota">Hasta cuatro. Si lo sabemos, ya está marcado.</p>
        <div class="etiquetas etiquetas-marcar">${GENRES.map((g) => `<label><input type="checkbox" name="genre" value="${g.id}" ${b.genres?.includes(g.id) ? 'checked' : ''}><span>${g.name}</span></label>`).join('')}</div>
      </fieldset>

      <div class="guardar"><button class="btn">Guardar lectura</button><p class="guardar-resumen"></p></div>
    </form>
  </div>`;
};

function mountForm(root, { book: b, read }, ctx) {
  const form = $('form', root);
  const draftKey = `booked.borrador.${read?.id ?? b.id}`;
  const blank = { start: store.shelfOf(b.id)?.start ?? null, end: null, rating: null, verdicts: [], emotions: [], format: null, band: '', review: '', quote: '' };
  let draft = null;
  try { draft = JSON.parse(sessionStorage.getItem(draftKey)); } catch { /* sin borrador */ }
  const data = { ...blank, ...read, ...draft };
  if (draft) toast('Borrador recuperado');

  const keepDraft = debounce(() => { try { sessionStorage.setItem(draftKey, JSON.stringify(data)); } catch { /* sin sitio para borradores */ } }, 400);
  const touch = (patch) => { Object.assign(data, patch); paint(patch); keepDraft(); };

  // La mitad oscura va enseñando cómo queda.
  const band = $('.tomo-faja-texto', root);
  const tomo = $('.tomo', root);
  function paint(patch) {
    for (const k of ['start', 'end']) {
      if (!(k in patch)) continue;
      const box = $(`[data-tampon="${k}"]`, root);
      const html = stamp(data[k]);
      if (box.innerHTML !== html) box.innerHTML = html;
    }
    if ('start' in patch || 'end' in patch) $('.guardar-resumen', root).textContent = data.start && data.end ? `${plural(span(data.start, data.end), 'día', 'días')}, ${range(data.start, data.end)}` : '';
    if ('rating' in patch) $('[data-nota]', root).innerHTML = data.rating ? rating(data.rating, { size: 20 }) : '';
    if ('emotions' in patch) $('[data-emblemas]', root).innerHTML = data.emotions.slice(0, 6).map((e) => motif(EMOTION[e].motif)).join('');
    if ('band' in patch) {
      const text = data.band.trim();
      band.textContent = text;
      tomo.classList.toggle('sin-faja', !text);
      tomo.style.setProperty('--faja-letra', `calc(var(--ancho) * ${text.length > 52 ? 0.076 : text.length > 28 ? 0.092 : 0.12})`);
      $('#cuenta', root).textContent = `${data.band.length} de ${BAND_MAX}`;
    }
  }

  for (const id of data.verdicts) $(`[name="verdict"][value="${id}"]`, form).checked = true;
  for (const id of data.emotions) $(`[name="emotion"][value="${id}"]`, form).checked = true;
  if (data.format) $(`[name="format"][value="${data.format}"]`, form).checked = true;
  for (const k of ['band', 'review', 'quote']) form.elements[k].value = data[k];

  const grow = (el) => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px`; };
  $$('textarea', form).forEach(grow);
  form.addEventListener('input', (e) => {
    const { name, value } = e.target;
    if (!['band', 'review', 'quote'].includes(name)) return;
    if (name === 'band' && value.includes('\n')) e.target.value = value.replace(/\s*\n\s*/g, ' ');
    grow(e.target);
    touch({ [name]: e.target.value });
  });
  form.addEventListener('keydown', (e) => { if (e.target.name === 'band' && e.key === 'Enter') e.preventDefault(); });
  const flip = (items, id, yes) => (yes ? [...items.filter((x) => x !== id), id] : items.filter((x) => x !== id));
  on(form, 'change', '[name="verdict"]', (e, el) => touch({ verdicts: flip(data.verdicts, el.value, el.checked) }));
  on(form, 'change', '[name="emotion"]', (e, el) => touch({ emotions: flip(data.emotions, el.value, el.checked) }));
  on(form, 'change', '[name="format"]', (e, el) => touch({ format: el.value }));

  // Los géneros son del libro, no de la lectura.
  const kinds = () => $$('[name="genre"]:checked', form).map((i) => i.value);
  let chosen = false;
  const limit = () => { const full = kinds().length >= 4; $$('[name="genre"]', form).forEach((i) => { i.disabled = full && !i.checked; }); };
  on(form, 'change', '[name="genre"]', () => { chosen = true; limit(); });
  limit();
  if (!kinds().length) genresOf(b, ctx).then((ids) => {
    if (chosen || ctx.signal.aborted) return;
    for (const id of ids) $(`[name="genre"][value="${id}"]`, form).checked = true;
    limit();
  }).catch(() => {});

  const cal = mountCalendar($('#paso-fechas', form), { start: data.start, end: data.end, onChange: touch });
  mountMoons(form, { value: data.rating, onChange: (v) => touch({ rating: v }) });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!data.start || !data.end) { cal.complain(); return; }
    let saved;
    const before = standing().level;
    try { saved = store.saveRead({ ...data, id: read?.id }, { ...b, genres: kinds() }); } catch (err) { toast(err.message); return; }
    setTimeout(() => sessionStorage.removeItem(draftKey), 500);
    measure(b);
    justSaved(saved.id);
    toast(read ? 'Cambios guardados' : 'Lectura guardada');
    ctx.go(`#/libro/${b.id}`);
    const { level } = standing();
    if (level > before) levelUp(LEVELS[level], level);
  });

  paint(data);
  const view = $('.registro-ventana', root);
  setClock(view);
  return snow($('canvas', view), { density: 1.3 });
}

export default {
  title: (data) => (data.book ? `Registrar ${data.book.title}` : 'Registrar lectura'),
  async load({ params: [id, readId], signal }) {
    if (!id) return {};
    const read = readId ? store.read(readId) : null;
    if (readId && read?.bookId !== id) return null;
    const book = store.find(id) ?? (await bookById(id, { signal }));
    return book ? { book, read } : null;
  },
  html: (data) => (data.book ? formHTML(data) : pickHTML()),
  mount: (root, data, ctx) => (data.book ? mountForm(root, data, ctx) : mountPick(root, ctx)),
};
