// Una lectura contada en una carta, cerrada con un sello de lacre.
import { EMOTION, VERDICT, FORMATS } from '../data/tags.js';
import { esc, on, plural, toast } from '../lib/dom.js';
import { range, span } from '../lib/dates.js';
import { motif, seeded } from '../motifs.js';
import { portrait } from '../portraits.js';
import { standing } from '../levels.js';
import { cover, rating } from './book.js';
import * as store from '../store.js';

export const capital = (s) => s[0].toUpperCase() + s.slice(1);

/** Sello de lacre con el emblema de la emoción principal. Cada lectura tiene su propia gota. */
export function seal(name, seed = name) {
  const rnd = seeded(`lacre-${seed}`);
  const points = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 13) * Math.PI * 2;
    const r = 52 + rnd() * 7;
    return [60 + r * Math.cos(a), 60 + r * Math.sin(a)];
  });
  const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  const edge = points.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, points[(i + 1) % 13])}`).join('');
  return `<span class="sello" aria-hidden="true"><svg viewBox="0 0 120 120"><path class="sello-cera" d="M${mid(points[12], points[0])}${edge}z"/><circle class="sello-hueco" cx="60" cy="60" r="40"/></svg>${motif(name)}</span>`;
}

const paragraphs = (text) => esc(text).split(/\n\s*\n/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

export const chips = (ids, map) => (ids.length ? `<ul class="etiquetas">${ids.map((id) => `<li>${esc(map[id].name)}</li>`).join('')}</ul>` : '');

/** Quién firma: icono, nombre y el título que le da su nivel. */
function signature() {
  const { name, username, icon } = store.profile();
  return name || username ? `<p class="carta-firma">${portrait(icon)}<span><b>${esc(name || `@${username}`)}</b><span>${esc(standing().title)}</span></span></p>` : '';
}

/** `withBook` pone la portada y el título: sobran cuando la carta ya está en la página de su libro. */
export function letter(r, { withBook = true } = {}) {
  const b = store.book(r.bookId);
  const format = FORMATS.find((f) => f.id === r.format)?.name.toLowerCase();
  const days = span(r.start, r.end);
  return `<article class="carta" data-lectura="${esc(r.id)}" aria-label="Tu lectura de ${esc(b.title)}">
    ${r.band ? `<p class="carta-faja">${esc(r.band)}</p>` : ''}
    <div class="carta-hoja">
      ${withBook ? `<a class="carta-libro" href="#/libro/${esc(b.id)}">${cover(b)}<span><b>${esc(b.title)}</b><span>${esc(b.author)}</span></span></a>` : ''}
      <p class="carta-fechas">${capital(range(r.start, r.end))}. ${days === 1 ? 'En un solo día' : plural(days, 'día', 'días')}${format ? `, ${format}` : ''}.</p>
      ${r.rating ? rating(r.rating, { size: 24 }) : ''}
      ${r.review ? `<div class="carta-texto">${paragraphs(r.review)}</div>` : ''}
      ${r.quote ? `<blockquote class="carta-cita">${paragraphs(r.quote)}</blockquote>` : ''}
      ${chips(r.verdicts, VERDICT)}
      ${r.emotions.length ? `<ul class="carta-emociones">${r.emotions.map((id) => `<li>${motif(EMOTION[id].motif)}${EMOTION[id].name}</li>`).join('')}</ul>` : ''}
      ${signature()}
      <p class="carta-pie"><a class="enlace" href="#/registrar/${esc(b.id)}/${esc(r.id)}">Editar</a><button class="enlace" type="button" data-borrar-lectura>Borrar</button></p>
    </div>
    ${seal(EMOTION[r.emotions[0]]?.motif ?? 'estrella', r.id)}
  </article>`;
}

/** Reparte las cartas en columnas sin perder el orden: cada una va a la que esté más corta. */
export function pile(box, reads) {
  const columns = box.clientWidth > 900 ? 2 : 1;
  box.innerHTML = '<div class="cartas-columna"></div>'.repeat(columns);
  for (const r of reads) {
    const shortest = [...box.children].reduce((a, c) => (c.offsetHeight < a.offsetHeight - 4 ? c : a));
    shortest.insertAdjacentHTML('beforeend', letter(r));
  }
}

/** Borrar una carta se puede deshacer desde el aviso. `after` repinta la página. */
export function mountLetters(root, after) {
  return on(root, 'click', '[data-borrar-lectura]', (e, el) => {
    const { lectura } = el.closest('[data-lectura]').dataset;
    const undo = store.removeRead(lectura);
    after();
    toast('Lectura borrada', { label: 'Deshacer', action: () => { undo(); after(); } });
  });
}
