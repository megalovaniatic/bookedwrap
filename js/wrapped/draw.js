// La caja de formas del wrapped: cartel constructivista, en vectores de 1080 × 1920.
// Cada tarjeta es un SVG completo: lo que se ve en pantalla es lo que se descarga.
import { coverURL } from '../catalog.js';
import { esc } from '../lib/dom.js';
import { fitBalanced, widthAt100 } from '../lib/type.js';
import { motif } from '../motifs.js';
import { portrait } from '../portraits.js';
import { KREMLIN, NAME, STAR } from '../ui/logo.js';
import { leather } from '../ui/book.js';

export const W = 1080;
export const H = 1920;
export const M = 84; // margen
export const C = { rojo: '#e0062c', negro: '#140b0c', hueso: '#f3eee4', nieve: '#fffdf8', rosa: '#ffa3c4', granate: '#6d0819', oro: '#edca80', oroHondo: '#b98531' };

const n = (v) => Math.round(v * 10) / 10;
const TIGHT = -0.05;
let serial = 0;
export const uid = (p) => `${p}${(serial += 1)}`;

// ── Movimiento: clases que solo existen en pantalla ──────────────
/** Envuelve algo para que entre. `how`: sube, cae, crece, gira, izquierda, derecha, late. */
export const move = (how, i, inner) => `<g class="wm wm-${how}" style="--i:${i}">${inner}</g>`;

// ── Formas ───────────────────────────────────────────────────────
export const rect = (fill, x, y, w, h, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${more}/>`;
export const disc = (fill, x, y, r, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
export const path = (fill, d, more = '') => `<path fill="${fill}" d="${d}" ${more}/>`;
export const rings = (x, y, radii, inks) => radii.map((r, i) => disc(inks[i % inks.length], x, y, r)).join('');
export function rays(fill, x, y, r, count, { width = 0.5, cls = 'wm-rueda' } = {}) {
  const step = (Math.PI * 2) / count;
  const at = (a) => `${n(x + r * Math.cos(a))} ${n(y + r * Math.sin(a))}`;
  // El círculo invisible mantiene el centro de giro en su sitio.
  return `<g class="wm ${cls}">${disc('none', x, y, r)}${path(fill, Array.from({ length: count }, (_, i) => `M${n(x)} ${n(y)}L${at(i * step)}L${at((i + width) * step)}z`).join(''))}</g>`;
}
export function burst(fill, x, y, r, points = 14, inner = 0.8) {
  return path(fill, `M${Array.from({ length: points * 2 }, (_, i) => { const a = (i * Math.PI) / points - Math.PI / 2; const k = i % 2 ? r * inner : r; return `${n(x + k * Math.cos(a))} ${n(y + k * Math.sin(a))}`; }).join('L')}z`);
}
/** Trama de puntos que se deshace hacia un lado. */
export function halftone(fill, x, y, w, h, gap = 34, { from = 1, to = 0.08, side = false } = {}) {
  let out = '';
  for (let row = 0; row * gap < h; row++) {
    for (let col = 0; col * gap < w; col++) {
      const t = side ? (col * gap) / w : (row * gap) / h;
      const r = (from + (to - from) * t) * gap * 0.56;
      if (r > 0.8) out += `M${n(x + col * gap + (row % 2 ? gap / 2 : 0) - r)} ${n(y + row * gap)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`;
    }
  }
  return path(fill, out);
}
export const checker = (fill, x, y, size, cols, rows) => path(fill, Array.from({ length: cols * rows }, (_, i) => ((i % cols) + Math.floor(i / cols)) % 2 ? '' : `M${x + (i % cols) * size} ${y + Math.floor(i / cols) * size}h${size}v${size}h${-size}z`).join(''));

// ── Texto ────────────────────────────────────────────────────────
export const widthOf = (s, size, weight = 700, track = TIGHT) => (widthAt100(String(s), weight, track) * size) / 100;
export const sizeFor = (s, maxW, max = 999, weight = 700, track = TIGHT) => Math.min(max, (maxW / widthAt100(String(s), weight, track)) * 100);
export function text(s, x, y, size, { fill = C.negro, weight = 700, anchor = 'start', track = TIGHT, more = '' } = {}) {
  return `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" font-weight="${weight}" letter-spacing="${n(size * track)}" fill="${fill}" text-anchor="${anchor}" ${more}>${esc(s)}</text>`;
}
/** Un titular que llena su caja. Devuelve el dibujo y lo que ocupa. */
export function title(s, x, y, { w = W - M * 2, h = 900, lines = 3, max = 260, lh = 0.94, fill = C.negro, weight = 700, anchor = 'start', i = 0, how = 'sube' } = {}) {
  const fit = fitBalanced(s, { maxW: w * 0.985, maxH: h, lh, maxLines: lines, maxSize: max, weight, tracking: TIGHT });
  const ax = anchor === 'middle' ? x + w / 2 : anchor === 'end' ? x + w : x;
  const height = fit.lines.length * fit.size * lh;
  return {
    size: fit.size, height, bottom: y + height,
    svg: fit.lines.map((l, k) => move(how, i + k * 0.6, text(l, ax, y + fit.size * 0.78 + k * fit.size * lh, fit.size, { fill, weight, anchor }))).join(''),
  };
}
/** Un párrafo con su salto de línea. `y` es la base de la primera línea. */
export function para(s, x, y, size, w, { fill = C.negro, weight = 500, lh = 1.24, anchor = 'start', i = 4, max = 9 } = {}) {
  const lines = [];
  for (const word of String(s).split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && widthOf(`${last} ${word}`, size, weight, -0.02) <= w) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  const shown = lines.slice(0, max);
  if (lines.length > max) shown[max - 1] += '…';
  return { bottom: y + (shown.length - 1) * size * lh, svg: move('sube', i, shown.map((l, k) => text(l, x, y + k * size * lh, size, { fill, weight, anchor, track: -0.02 })).join('')) };
}
/** Recorta un texto para que quepa en una línea. */
export function clip(s, w, size, weight = 600, track = -0.03) {
  if (widthOf(s, size, weight, track) <= w) return s;
  let t = String(s);
  while (t.length > 1 && widthOf(`${t}…`, size, weight, track) > w) t = t.slice(0, -1);
  return `${t.trim()}…`;
}
export function pill(s, x, y, size, { bg = C.negro, ink = C.nieve, anchor = 'start', weight = 600 } = {}) {
  const w = widthOf(s, size, weight, -0.03) + size * 1.5;
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return rect(bg, left, y, w, size * 1.9, `rx="${n(size * 0.95)}"`) + text(s, left + w / 2, y + size * 1.28, size, { fill: ink, weight, anchor: 'middle', track: -0.03 });
}
/** Cinta que cruza la tarjeta con un texto repetido. */
export function tape(s, y, turn, { bg = C.negro, ink = C.nieve, size = 54, back = false } = {}) {
  const unit = `${s}   `;
  const one = widthOf(unit, size, 700, -0.03);
  const times = Math.ceil((W * 1.5) / one) + 1;
  const h = size * 1.75;
  return `<g transform="rotate(${turn} ${W / 2} ${y})">${rect(bg, -W * 0.4, y - h / 2, W * 1.8, h)}<g class="wm wm-cinta ${back ? 'al-reves' : ''}" style="--paso:${n(-one)}px">${text(unit.repeat(times), -W * 0.25 - (back ? one : 0), y + size * 0.3, size, { fill: ink, track: -0.03, more: 'xml:space="preserve"' })}</g></g>`;
}
/** Pegatina redonda con puntas y un texto corto dentro. */
export function sticker(lines, x, y, r, { bg = C.rosa, ink = C.negro, turn = -10, i = 6, points = 16 } = {}) {
  const size = Math.min(...lines.map((l) => sizeFor(l, r * 1.36, r * 0.42)), (r * 1.2) / lines.length);
  const top = y - ((lines.length - 1) * size * 1.02) / 2 + size * 0.28;
  return move('pega', i, `<g transform="rotate(${turn} ${x} ${y})">${burst(bg, x, y, r, points, 0.87)}${lines.map((l, k) => text(l, x, top + k * size * 1.02, size, { fill: ink, anchor: 'middle' })).join('')}</g>`);
}

// ── Piezas de la casa ────────────────────────────────────────────
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
export const emblem = (name, x, y, size, ink, accent = C.negro, turn = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${n(size / 1.2) / 100}) translate(-60 -60)" style="color:${ink};--acento:${accent}">${inner(motif(name))}</g>`;
export function icon(id, x, y, w) {
  const clipId = uid('arco');
  return `<clipPath id="${clipId}"><path d="M0 150V60A60 60 0 0 1 120 60V150z"/></clipPath><g transform="translate(${n(x)} ${n(y)}) scale(${n(w) / 120})"><g clip-path="url(#${clipId})">${inner(portrait(id))}</g></g>`;
}
export const castle = (x, y, size, fill, star = fill) => `<g transform="translate(${n(x)} ${n(y)}) scale(${size / 120})">${path(star, STAR)}${path(fill, KREMLIN, 'fill-rule="evenodd"')}</g>`;
export const wordmark = (x, y, h, ink, moon) => `<g transform="translate(${n(x)} ${n(y)}) scale(${h / NAME.height})">${path(ink, NAME.letters)}${NAME.moons.map(([cx, cy, r]) => disc(moon, cx, cy, r)).join('')}</g>`;
export const moons = (value, x, y, r, ink, off) => Array.from({ length: 5 }, (_, i) => {
  const cx = x + r + i * r * 2.3;
  const part = value - i;
  return disc(off, cx, y, r) + (part >= 1 ? disc(ink, cx, y, r) : part >= 0.5 ? path(ink, `M${n(cx)} ${n(y - r)}a${r} ${r} 0 0 0 0 ${2 * r}z`) : '');
}).join('');

/** Una portada. Debajo siempre hay una tapa de piel roja con pan de oro, por si la imagen no llega. */
export function jacket(b, x, y, w, { turn = 0, shadow = C.negro, drop = 14 } = {}) {
  const h = w / Math.min(0.8, Math.max(0.56, b.ratio ?? 0.66));
  const fit = fitBalanced(b.title, { maxW: w * 0.7, maxH: h * 0.5, lh: 1.05, maxLines: 5, maxSize: w * 0.15, weight: 600, tracking: -0.02 });
  const author = b.author.split(' ').at(-1);
  const top = y + h * 0.3;
  const url = b.cover ? coverURL(b.cover, w > 260 ? 'L' : 'M') : null;
  return `<g transform="rotate(${turn} ${n(x + w / 2)} ${n(y + h / 2)})">${shadow ? rect(shadow, x + drop, y + drop, w, h) : ''}${rect(leather(b.id), x, y, w, h)}
    <rect x="${n(x + w * 0.06)}" y="${n(y + w * 0.06)}" width="${n(w * 0.88)}" height="${n(h - w * 0.12)}" fill="none" stroke="${C.oro}" stroke-width="${n(w * 0.012)}"/>
    ${fit.lines.map((l, k) => text(l, x + w / 2, top + k * fit.size * 1.05, fit.size, { fill: C.oro, weight: 600, anchor: 'middle', track: -0.02 })).join('')}
    ${text(author, x + w / 2, y + h * 0.86, Math.min(w * 0.085, sizeFor(author, w * 0.7, w * 0.085, 500, -0.01)), { fill: C.oro, weight: 500, anchor: 'middle', track: -0.01 })}
    ${url ? `<image href="${esc(url)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="xMidYMid slice"/>` : ''}</g>`;
}
export const jacketHeight = (b, w) => w / Math.min(0.8, Math.max(0.56, b.ratio ?? 0.66));

/** Un lomo tumbado, de piel roja, para las torres de libros. */
export function lying(b, x, y, w, h) {
  const size = Math.min(h * 0.52, sizeFor(b.title, w * 0.74, h * 0.52, 600, -0.02));
  return rect(leather(b.id), x, y, w, h) + rect(C.oro, x + 26, y, 5, h) + rect(C.oro, x + 38, y, 3, h) + rect(C.oro, x + w - 31, y, 5, h) + rect(C.oro, x + w - 41, y, 3, h)
    + rect('#fff', x, y, w, h * 0.16, 'opacity=".16"') + rect('#000', x, y + h * 0.8, w, h * 0.2, 'opacity=".28"')
    + text(b.title, x + w / 2, y + h / 2 + size * 0.33, size, { fill: C.oro, weight: 600, anchor: 'middle', track: -0.02 });
}
