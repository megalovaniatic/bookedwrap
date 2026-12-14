// Las tres formas de enseñar un libro: portada, volumen y canto.
import { coverURL } from '../catalog.js';
import { hash, motif } from '../motifs.js';
import { EMOTION } from '../data/tags.js';
import { clamp, dec, esc } from '../lib/dom.js';
import { fitBalanced, widthAt100 } from '../lib/type.js';

// La casa encuaderna todo en piel roja; cada libro tiene siempre el mismo tinte.
const LEATHER = ['#7c0d1e', '#8f1325', '#660916', '#991a2a', '#580b16', '#82151b'];
export const leather = (id) => LEATHER[hash(id) % LEATHER.length];
const ratioOf = (b) => b.ratio ?? 0.66;
/** Ancho de las letras de pan de oro, a 100 px. */
const gold = (text) => widthAt100(text, 600, -0.005) * 1.03;

// ── Portada ──────────────────────────────────────────────────────
const IRONS = ['estrella', 'flor', 'luna', 'pajaro', 'llama', 'arbol', 'barco', 'sol'];
/** Tapa de la casa, para los libros que no tienen portada. */
const homemade = (title, author, id) => `<span class="casera" style="--letra:${Math.min(12.5, 7000 / Math.max(...title.split(/\s+/).map(gold), 1)).toFixed(1)}cqw"><span class="casera-texto"><b>${esc(title)}</b><span>${esc(author)}</span></span>${motif(IRONS[hash(id) % IRONS.length])}</span>`;

export function cover(b, { size = 'M', lazy = true } = {}) {
  const src = coverURL(b.cover, size);
  // Debajo siempre está la tapa de la casa: se ve mientras llega la portada, y se queda si no llega.
  const inner = homemade(b.title, b.author, b.id) + (src ? `<img src="${esc(src)}" alt="" decoding="async" draggable="false" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'}>` : '');
  return `<span class="portada" style="--cuero:${leather(b.id)};--ratio:${ratioOf(b)}">${inner}</span>`;
}

// Open Library contesta con una imagen de un píxel cuando le falta la portada.
const repair = (img) => img.remove();
document.addEventListener('error', (e) => { if (e.target.matches?.('.portada img')) repair(e.target); }, true);
() => `document.addEventListener('load', ({ target: img }) => {
  if (!img.matches?.('.portada img')) return;
  if (img.naturalWidth < 12) { repair(img); return; }
  img.classList.add('lista');
  setTimeout(() => img.previousElementSibling?.remove(), 500);
}, true);`

// ── Volumen ──────────────────────────────────────────────────────
export const thickness = (b) => clamp(0.03 + (b.pages ?? 280) / 3400, 0.045, 0.2);

/** Libro en tres dimensiones. `band` es el texto de su faja. */
export function volume(b, { band = null, size = 'L', cls = '', lazy = false, vars = '' } = {}) {
  return `<span class="tomo ${cls}" style="--ratio:${ratioOf(b)};--grueso:${thickness(b).toFixed(3)};--cuero:${leather(b.id)};--lomo:${(68 / gold(b.title)).toFixed(3)};${vars}">
    <span class="tomo-cuerpo">
      <span class="tomo-contra"></span>
      <span class="tomo-hojas"></span>
      <span class="tomo-techo"></span>
      <span class="tomo-canto"><span>${esc(b.title)}</span></span>
      <span class="tomo-frente">${cover(b, { size, lazy })}</span>
      ${band === null ? '' : `<span class="tomo-faja-canto"></span><span class="tomo-faja"><span class="tomo-faja-texto">${esc(band)}</span></span>`}
    </span>
  </span>`;
}

// ── Canto: el lomo de un libro en la balda ───────────────────────
const TOOLING = { nervios: 22, filetes: 28, tejuelo: 26, rombos: 46 }; // manera de dorar y lo que ocupa abajo
const TOP = 68; // el hierro y los filetes de arriba
export const spineWidth = (b) => clamp(Math.round(30 + (b.pages ?? 280) / 11), 40, 104);
/** `height` es lo que mide en píxeles el lomo más alto de la balda: con eso se calcula la letra para que quepa el título. */
export function spine(b, { emotions = [], href, label, i = 0, height = 320 } = {}) {
  const h = hash(b.id);
  const style = Object.keys(TOOLING)[(h >>> 8) % 4];
  const mark = EMOTION[emotions[0]]?.motif ?? 'estrella';
  const width = spineWidth(b);
  const tall = Math.round(height * (0.84 + ((h >>> 4) % 17) / 100));
  const author = b.author.split(' ').at(-1);
  const room = tall - TOP - TOOLING[style];
  const left = room - gold(author) * 0.14 - 16;
  const long = gold(b.title);
  let size = Math.min(width * 0.46, 29, (left / long) * 100);
  let twice = false;
  if (size < 21 && width >= 50 && b.title.includes(' ')) {
    const half = Math.max(...fitBalanced(b.title, { maxW: 1000, maxLines: 2 }).lines.map(gold));
    const split = Math.min(width * 0.33, 25, (left / half) * 100);
    if (split > size) { size = split; twice = true; }
  }
  const bare = size < 14; // si no cabe todo, manda el título
  if (bare) { size = Math.max(13, Math.min(20, (room / long) * 100)); twice = false; }
  return `<a class="canto canto-${style} ${twice ? 'canto-doble' : ''}" href="${esc(href ?? `#/libro/${b.id}`)}" aria-label="${esc(label ?? `${b.title}, de ${b.author}`)}"
    style="--cuero:${leather(b.id)};--arriba:${TOP}px;--abajo:${TOOLING[style]}px;--i:${i};--ancho:${width}px;--alto:${tall}px;--cuerpo:${size.toFixed(1)}px">
    <span class="canto-titulo">${esc(b.title)}</span>
    ${bare ? '' : `<span class="canto-autor">${esc(author)}</span>`}
    ${motif(mark)}
  </a>`;
}

// ── Nota: cinco discos, con medios ───────────────────────────────
export function rating(value, { size = 22 } = {}) {
  const discs = Array.from({ length: 5 }, (_, i) => {
    const x = 11 + i * 24;
    const fill = value - i;
    return `<circle cx="${x}" cy="11" r="10" class="nota-vacia"/>${fill >= 1 ? `<circle cx="${x}" cy="11" r="10"/>` : fill >= 0.5 ? `<path d="M${x} 1a10 10 0 0 0 0 20z"/>` : ''}`;
  }).join('');
  return `<svg class="nota" viewBox="0 0 118 22" height="${size}" role="img" aria-label="${value ? `${dec(value)} de 5` : 'Sin nota'}">${discs}</svg>`;
}

// ── Proporción de la tapa ────────────────────────────────────────
/** Mide la portada para que el libro tenga su forma. Devuelve null si no se puede. */
export function coverRatio(id) {
  const src = coverURL(id, 'M');
  if (!src) return Promise.resolve(null);
  return new Promise((done) => {
    const img = new Image();
    const limit = setTimeout(() => done(null), 15000);
    const end = (v) => { clearTimeout(limit); done(v); };
    img.onload = () => end(img.naturalWidth < 12 ? null : Math.round((img.naturalWidth / img.naturalHeight) * 1000) / 1000);
    img.onerror = () => end(null);
    img.src = src;
  });
}
