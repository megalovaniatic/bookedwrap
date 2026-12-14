// Las tres formas de enseñar un libro: portada, volumen y canto.
import { coverURL } from '../catalog.js';
import { hash, motif } from '../motifs.js';
import { EMOTION } from '../data/tags.js';
import { clamp, dec, esc } from '../lib/dom.js';
import { widthAt100 } from '../lib/type.js';

// La casa encuaderna todo en piel roja; cada libro tiene siempre el mismo tinte.
const LEATHER = ['#7c0d1e', '#b3152f', '#3d0a14', '#8c3a1e', '#5c0a20', '#9c1b22'];
const tone = (id) => hash(id) % LEATHER.length; // los otros aspectos de la biblioteca tiñen por este número
export const leather = (id) => LEATHER[tone(id)];
const ratioOf = (b) => b.ratio ?? 0.66;
/** Ancho de las letras de pan de oro, a 100 px. */
export const gold = (text) => widthAt100(text, 600, -0.005) * 1.03;

// ── Portada ──────────────────────────────────────────────────────
const IRONS = ['estrella', 'flor', 'luna', 'pajaro', 'llama', 'arbol', 'barco', 'sol'];
/** Tapa de la casa, para los libros que no tienen portada. */
const homemade = (title, author, id) => `<span class="casera" style="--letra:${Math.min(12.5, 7000 / Math.max(...title.split(/\s+/).map(gold), 1)).toFixed(1)}cqw"><span class="casera-texto"><b>${esc(title)}</b><span>${esc(author)}</span></span>${motif(IRONS[hash(id) % IRONS.length])}</span>`;

export function cover(b, { size = 'M', lazy = true } = {}) {
  const src = coverURL(b.cover, size);
  // Debajo siempre está la tapa de la casa: se ve mientras llega la portada, y se queda si no llega.
  const inner = homemade(b.title, b.author, b.id) + (src ? `<img src="${esc(src)}" alt="" decoding="async" draggable="false" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'}>` : '');
  return `<span class="portada" data-tono="${tone(b.id)}" style="--cuero:${leather(b.id)};--ratio:${ratioOf(b)}">${inner}</span>`;
}

// Open Library contesta con una imagen de un píxel cuando le falta la portada.
const repair = (img) => img.remove();
document.addEventListener('error', (e) => { if (e.target.matches?.('.portada img')) repair(e.target); }, true);
document.addEventListener('load', ({ target: img }) => {
  if (!img.matches?.('.portada img')) return;
  if (img.naturalWidth < 12) { repair(img); return; }
  img.classList.add('lista');
  setTimeout(() => img.previousElementSibling?.remove(), 500);
}, true);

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
// Todos miden lo mismo de alto; el grueso depende de las páginas. El texto va en horizontal, como en los libros encuadernados.
const TOOLING = ['nervios', 'filetes', 'tejuelo', 'rombos']; // maneras de dorar
const HEAD = 58, SIGN = 34, TAIL = 44; // el hierro de arriba, quien lo firma y el adorno de abajo
const COMPOUND = /(García Márquez|García Lorca|Vargas Llosa|Martín Gaite|Pardo Bazán|Ruiz Zafón|Bioy Casares|Le Guin|Le Fanu|du Maurier|Lope de Vega|Tirso de Molina|Duque de Rivas|Teresa de Jesús|Marco Aurelio)$/;
const SHORT = { 'Dante Alighieri': 'Dante', 'Pedro Calderón de la Barca': 'Calderón' };
/** Cómo firma en el lomo: casi siempre, el apellido. */
const surname = (b) => SHORT[b.author] ?? b.author.match(COMPOUND)?.[0] ?? b.author.split(' ').at(-1);
const widest = (text) => Math.max(...text.split(/\s+/).map(gold));
/** El grueso en píxeles: crece con las páginas y nunca parte una palabra del título. */
export const spineWidth = (b) => {
  const [base, min, max, letter] = innerWidth < 700 ? [52, 66, 112, 0.125] : [62, 76, 150, 0.15];
  return Math.round(clamp(Math.max(base + (b.pages ?? 280) / 11, widest(b.title) * letter + 16, gold(surname(b)) * 0.12 + 14), min, max));
};
/** El cuerpo de letra más grande con el que el título entra en su recuadro. */
function fitTitle(title, w, h) {
  const fit = (words, from) => {
    for (let size = 25; size >= from; size -= 0.5) {
      const max = (w / size) * 97;
      let lines = 1, line = '';
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (gold(next) <= max) line = next; else { if (line) lines += 1; line = word; }
      }
      if (Math.max(...words.map(gold)) <= max && lines * size * 1.1 <= h) return { size, text: words.join(' ') };
    }
    return null;
  };
  // Mejor si las palabras cortas no se quedan solas en una línea.
  return fit(title.replace(/(?<=^|\s)(\S{1,3})\s+(?=\S)/g, '$1\u00a0').split(' '), 15) ?? fit(title.split(/\s+/), 9) ?? { size: 9, text: title };
}
/** Lo que comparten la biblioteca y las estanterías del inicio. */
export function binding(b, { width = spineWidth(b), height, iron }) {
  const style = TOOLING[(hash(b.id) >>> 8) % TOOLING.length];
  const { size, text } = fitTitle(b.title, width - 14, height - HEAD - SIGN - TAIL - 14);
  const sign = Math.min(14, ((width - 12) / gold(surname(b))) * 97);
  return {
    cls: `canto canto-${style}`,
    vars: `--cuero:${leather(b.id)};--ancho:${width}px;--cuerpo:${size}px;--firma:${sign.toFixed(1)}px`,
    html: `${motif(iron ?? 'estrella')}<span class="canto-titulo"><span>${esc(text)}</span></span><span class="canto-autor">${esc(surname(b))}</span>`,
  };
}
export function spine(b, { emotions = [], href, label, i = 0, height = 320 } = {}) {
  const s = binding(b, { height, iron: EMOTION[emotions[0]]?.motif });
  return `<a class="${s.cls}" href="${esc(href ?? `#/libro/${b.id}`)}" aria-label="${esc(label ?? `${b.title}, de ${b.author}`)}" data-tono="${tone(b.id)}" style="${s.vars};--i:${i};--alto:${height}px">${s.html}</a>`;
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
