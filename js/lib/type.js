// Titulares que crecen hasta llenar su caja.
const ctx = document.createElement('canvas').getContext('2d');
const TRACKING = -0.04; // el mismo que `--junto` en css/base.css

let ready = false;
export const fonts = Promise.all([400, 500, 600, 700].map((w) => document.fonts.load(`${w} 20px Glacial`, 'Añ')))
  .catch(() => {})
  .then(() => { ready = true; });

const widths = new Map();
/** Ancho de un texto con la letra a 100 px. */
export function widthAt100(text, weight = 400, tracking = TRACKING) {
  const key = `${weight}|${tracking}|${text}`;
  if (widths.has(key)) return widths.get(key);
  ctx.font = `${weight} 100px Glacial`;
  const w = ctx.measureText(text).width + tracking * 100 * text.length;
  if (ready) {
    if (widths.size > 4000) widths.clear();
    widths.set(key, w);
  }
  return w;
}

// Un artículo o una preposición no se quedan colgando al final de una línea.
const LOOSE = /(?:^|\s)(el|la|los|las|un|una|de|del|al|a|en|y|e|o|por|con|sin|su|se|me|te|lo|que|the|of|and)$/i;

/** Reparte un texto corto en líneas parecidas y calcula el cuerpo más grande que cabe. */
export function fitBalanced(text, { maxW, maxH = Infinity, lh = 1, maxLines = 3, maxSize = 400, weight, tracking }) {
  const words = String(text).trim().split(/[ \n\t]+/);
  let best = null;
  const tryLines = (cuts) => {
    const lines = cuts.map(([a, b]) => words.slice(a, b).join(' '));
    const size = Math.min(maxSize, (maxW / Math.max(...lines.map((l) => widthAt100(l, weight, tracking)))) * 100, maxH / (lines.length * lh));
    const score = size * 0.8 ** lines.slice(0, -1).filter((l) => LOOSE.test(l)).length;
    if (!best || score > best.score + 0.01) best = { size, lines, score };
  };
  const split = (from, left, acc) => {
    if (left === 1) { tryLines([...acc, [from, words.length]]); return; }
    for (let i = from + 1; i <= words.length - left + 1; i++) split(i, left - 1, [...acc, [from, i]]);
  };
  for (let n = 1; n <= Math.min(maxLines, words.length); n++) split(0, n, []);
  return best;
}

/**
 * Elementos con `data-ajusta`: su texto crece hasta llenar el ancho de su caja.
 * `data-lineas` limita las líneas, `data-max` el cuerpo en píxeles y `data-alto` (o `data-alto-movil`) la altura.
 */
export function fitAll(root = document) {
  for (const el of root.querySelectorAll('[data-ajusta]')) {
    const box = el.parentElement;
    const cs = getComputedStyle(box);
    const maxW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
    if (maxW <= 0) continue;
    const text = el.dataset.texto ?? el.textContent.trim();
    if (!text) continue;
    el.dataset.texto = text;
    const narrow = innerWidth < 760;
    const { max, lh = 1 } = el.dataset;
    const alto = (narrow && el.dataset.altoMovil) || el.dataset.alto;
    const fit = fitBalanced(text, {
      maxW,
      maxH: alto ? parseFloat(alto) * (alto.endsWith('vh') ? innerHeight / 100 : 1) : Infinity,
      lh: Number(lh),
      maxLines: Number((narrow && el.dataset.lineasMovil) || el.dataset.lineas || 1),
      maxSize: Number(max ?? 400),
    });
    el.style.fontSize = `${fit.size.toFixed(2)}px`;
    el.style.lineHeight = lh;
    const key = fit.lines.join('\n');
    if (el.dataset.cortes === key) continue;
    el.dataset.cortes = key;
    el.replaceChildren(...fit.lines.map((line, i) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'linea';
      inner.style.setProperty('--l', i);
      inner.textContent = line + (i < fit.lines.length - 1 ? ' ' : '');
      outer.append(inner);
      return outer;
    }));
  }
}

/** Cambia el texto de un titular ajustable. */
export function setFitted(el, text) {
  el.dataset.texto = text;
  delete el.dataset.cortes;
  fitAll(el.parentElement);
}
