// Emblemas y papel de envolver: figuras hechas con círculos, medios y cuartos
// sobre una cuadrícula de 120 × 120. Cada pieza es [trazo, tono]; el tono 1 usa
// el color de acento (`--acento`) y el 0, el color del texto.

const n = (v) => Math.round(v * 100) / 100;
const disc = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const half = {
  up: (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z`,
  down: (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 0 0 ${2 * r} 0z`,
  left: (x, y, r) => `M${x} ${y - r}a${r} ${r} 0 0 0 0 ${2 * r}z`,
  right: (x, y, r) => `M${x} ${y - r}a${r} ${r} 0 0 1 0 ${2 * r}z`,
};
const quarter = {
  se: (x, y, r) => `M${x} ${y}h${r}a${r} ${r} 0 0 1 ${-r} ${r}z`,
  sw: (x, y, r) => `M${x} ${y}v${r}a${r} ${r} 0 0 1 ${-r} ${-r}z`,
  nw: (x, y, r) => `M${x} ${y}h${-r}a${r} ${r} 0 0 1 ${r} ${-r}z`,
  ne: (x, y, r) => `M${x} ${y}v${-r}a${r} ${r} 0 0 1 ${r} ${r}z`,
};
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const bar = (x, y, w, h) => { // barra con los extremos redondos
  const r = Math.min(w, h) / 2;
  return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
};
const poly = (...pts) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z`;
const polar = (r, deg, cx = 60, cy = 60) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
const leaf = (x1, y1, x2, y2) => { // hoja entre dos esquinas opuestas de un cuadrado
  const r = Math.abs(x2 - x1);
  return `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}A${r} ${r} 0 0 1 ${x1} ${y1}z`;
};
const drop = (x, top, cy, r) => {
  const a = Math.acos(r / (cy - top));
  return `M${x} ${top}L${n(x + r * Math.sin(a))} ${n(cy - r * Math.cos(a))}A${r} ${r} 0 1 1 ${n(x - r * Math.sin(a))} ${n(cy - r * Math.cos(a))}z`;
};
const around = (count, fn, from = -90) => Array.from({ length: count }, (_, i) => fn(from + (360 / count) * i)).join('');

const SHAPES = {
  // ── Emociones ────────────────────────────────────────────────
  sol: [[around(12, (d) => poly(polar(37, d - 12), polar(60, d), polar(37, d + 12))), 1], [disc(60, 60, 31), 0]],
  lagrima: [[drop(60, 2, 76, 42), 0], [half.down(60, 78, 25), 1]],
  corazon: [['M60 108L17.6 65.6A30 30 0 0 1 60 23.1z', 0], ['M60 108L102.4 65.6A30 30 0 0 0 60 23.1z', 1]],
  pajaro: [
    [`${disc(80, 36, 23)}${disc(86, 31, 5)}`, 0], [poly([101, 26], [120, 36], [101, 45]), 1],
    ['M14 46h66a23 23 0 0 1 23 0a45 45 0 0 1 -89 0z', 0], [quarter.se(24, 46, 34), 1], [bar(46, 88, 6, 28), 0], [bar(66, 88, 6, 28), 0],
  ],
  boca: [[half.up(32, 34, 17), 0], [half.up(88, 34, 17), 0], [`${half.down(60, 50, 56)}${box(18, 57, 84, 13)}`, 0], [half.up(60, 101, 22), 1]],
  estrella: [[poly(...Array.from({ length: 24 }, (_, i) => polar(i % 2 ? 41 : 60, i * 15 - 90))), 0], [disc(60, 60, 22), 1]],
  luna: [['M70 4A57 57 0 1 0 116 78A43 43 0 1 1 70 4z', 0], [disc(92, 40, 11), 1]],
  flor: [[leaf(58, 112, 18, 72), 1], [leaf(102, 72, 62, 112), 1], [box(56, 60, 8, 60), 0], ['M28 4L44 20L60 4L76 20L92 4V34A32 32 0 0 1 28 34z', 0]],
  arbol: [[box(54, 98, 12, 22), 1], [half.up(60, 28, 24), 0], [half.up(60, 62, 31), 0], [half.up(60, 99, 37), 0]],
  reloj: [[bar(8, 0, 104, 10), 0], [bar(8, 110, 104, 10), 0], [half.down(60, 13, 44), 0], [half.up(60, 107, 44), 0], [half.down(60, 30, 20), 1], [half.up(60, 107, 27), 1]],
  ojo: [
    [`M0 68A74 74 0 0 1 120 68A74 74 0 0 1 0 68z${disc(60, 68, 25)}`, 0], [disc(60, 68, 14), 0],
    [bar(55, 0, 10, 26), 1], [poly([20, 12], [28, 7], [40, 27], [32, 32]), 1], [poly([100, 12], [92, 7], [80, 27], [88, 32]), 1],
  ],
  llama: [['M64 0A78 78 0 0 1 106 74A46 46 0 0 1 14 74A58 58 0 0 1 36 28A32 32 0 0 0 52 44A58 58 0 0 0 64 0z', 0], [drop(60, 52, 91, 21), 1]],
  gato: [[`M12 4L46 28H74L108 4V66A48 48 0 0 1 12 66z${disc(40, 60, 11)}${disc(80, 60, 11)}`, 0], [bar(37, 51, 6, 18), 1], [bar(77, 51, 6, 18), 1], [poly([52, 79], [68, 79], [60, 89]), 1]],
  barco: [[quarter.ne(64, 74, 54), 0], [quarter.nw(56, 74, 38), 1], ['M4 82H116A56 36 0 0 1 4 82z', 0]],
  aro: [[`${disc(60, 60, 58)}${disc(60, 60, 35)}`, 0]],
  caracol: [
    [`${disc(48, 52, 46)}${disc(48, 52, 34)}${disc(48, 52, 22)}${disc(48, 52, 9)}`, 0], [bar(2, 102, 112, 14), 1],
    ['M96 62a11 11 0 0 1 22 0v46h-22z', 1], [disc(97, 38, 6), 1], [disc(116, 38, 6), 1],
  ],

  // ── Interfaz ─────────────────────────────────────────────────
  casa: [['M60 8L114 56V112H77V84A17 17 0 0 0 43 84V112H6V56z', 0]],
  lupa: [[`${disc(50, 50, 44)}${disc(50, 50, 25)}`, 0], ['M76 89L89 76L112 99A9.2 9.2 0 0 1 99 112z', 0]],
  lomos: [[box(4, 12, 28, 100), 0], [box(40, 32, 28, 80), 0], [poly([74, 22], [99, 13], [120, 104], [94, 112]), 0]],
  voz: [['M60 8A52 46 0 1 1 46 98L18 114L22 86A52 46 0 0 1 60 8z', 0]],
  regalo: [[`${disc(36, 24, 22)}${disc(36, 24, 9)}`, 0], [`${disc(84, 24, 22)}${disc(84, 24, 9)}`, 0], [box(6, 50, 48, 64), 0], [box(66, 50, 48, 64), 0]],
  persona: [[disc(60, 34, 28), 0], [half.up(60, 116, 48), 0]],
  mas: [[bar(50, 8, 20, 104), 0], [bar(8, 50, 104, 20), 0]],

  // ── Relleno del papel ────────────────────────────────────────
  cuarto: [[quarter.se(0, 0, 120), 0], [quarter.se(0, 0, 60), 1]],
  medio: [[half.down(60, 0, 60), 0], [half.up(60, 120, 60), 1]],
  diana: [[`${disc(60, 60, 60)}${disc(60, 60, 42)}`, 0], [disc(60, 60, 24), 1]],
  hojas: [[leaf(0, 0, 60, 60), 0], [leaf(120, 0, 60, 60).replace(/0 0 1/g, '0 0 0'), 1], [leaf(120, 120, 60, 60), 0], [leaf(0, 120, 60, 60).replace(/0 0 1/g, '0 0 0'), 1]],
  lunares: [[disc(30, 30, 18) + disc(90, 90, 18), 0], [disc(90, 30, 18) + disc(30, 90, 18), 1]],
  arcos: [[`M0 120A60 60 0 0 1 120 120H100A40 40 0 0 0 20 120z`, 0], [half.up(60, 120, 24), 1], [`M0 60A60 60 0 0 1 120 60H100A40 40 0 0 0 20 60z`, 1], [half.up(60, 60, 24), 0]],
};
const FILLERS = ['cuarto', 'medio', 'diana', 'hojas', 'lunares', 'arcos'];

const paths = (name) => (SHAPES[name] ?? SHAPES.aro)
  .map(([d, tone], i) => `<path style="--i:${i}" fill="${tone ? 'var(--acento, currentColor)' : 'currentColor'}" fill-rule="evenodd" d="${d}"/>`)
  .join('');

/** Emblema como SVG: hereda el color del texto y toma el segundo tono de `--acento`. */
export const motif = (name, cls = '') => `<svg class="emblema ${cls}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${paths(name)}</svg>`;

// ── Azar con semilla: el mismo texto da siempre el mismo dibujo ──
export function hash(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
export function seeded(seed) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// [fondo, figura, acento]
const TONES = {
  paquete: [['#d90429', '#fffdf8', '#140b0c'], ['#140b0c', '#d90429', '#fffdf8'], ['#fffdf8', '#d90429', '#140b0c'], ['#7a0a1e', '#f3eee4', '#140b0c'], ['#e4dccb', '#140b0c', '#d90429'], ['#2b1214', '#f3eee4', '#d90429']],
  pared: [['#e8e1d3', '#e0d8c7', '#e0d8c7']],
};

/** Papel de regalo (`paquete`) o papel pintado de la pared (`pared`), hecho con emblemas y figuras sueltas. */
export function paperSVG({ cols = 8, rows = 4, motifs = [], fillers = FILLERS, seed = 'papel', palette = 'paquete' } = {}) {
  const rnd = seeded(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const set = TONES[palette];
  const tones = [];
  const cells = [];
  const used = new Set();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let tone = 0;
      if (set.length > 1) do tone = Math.floor(rnd() * set.length); while ((x && tones[y * cols + x - 1] === tone) || (y && tones[(y - 1) * cols + x] === tone));
      const emblem = motifs.length > 0 && rnd() < 0.5;
      const shape = pick(emblem ? motifs : fillers);
      const turn = emblem || fillers.length === 1 ? 0 : Math.floor(rnd() * 4) * 90;
      tones.push(tone);
      used.add(shape);
      const [bg, fg, ac] = set[tone];
      cells.push(`<g transform="translate(${x * 120} ${y * 120})"><path fill="${bg}" d="M0 0h120.5v120.5h-120.5z"/><g style="color:${fg};--acento:${ac}"><use href="#f-${shape}" transform="${emblem ? 'translate(60 60) scale(.72) translate(-60 -60)' : `rotate(${turn} 60 60)`}"/></g></g>`);
    }
  }
  const defs = [...used].map((s) => `<g id="f-${s}">${paths(s)}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * 120} ${rows * 120}" width="${cols * 120}" height="${rows * 120}"><defs>${defs}</defs>${cells.join('')}</svg>`;
}

const urls = new Map();
/** El mismo papel como imagen de fondo para CSS. */
export function paperURL(spec) {
  const key = JSON.stringify(spec);
  if (!urls.has(key)) urls.set(key, `url("data:image/svg+xml,${encodeURIComponent(paperSVG(spec))}")`);
  return urls.get(key);
}
