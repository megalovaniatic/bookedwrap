// La sala de palacio de la biblioteca: tallas doradas, pilastras carmesí, una araña de velas y la enfilada de puertas.
// Aquí no hay ninguna imagen: cada voluta es una línea a la que se le va cambiando la curvatura, y se pinta
// con tres oros planos (sombra, cuerpo y luz). La luz viene siempre de arriba, de la araña.

export const ORO = { luz: '#fbeabf', claro: '#edca80', cuerpo: '#cf9b3f', hondo: '#8f6020', sombra: '#55350f' };
const R = '#d90429', G = '#7a0a1e', N = '#140b0c', H = '#fffdf8', B = '#e8e1d3', D = '#cbc0ac';

export const r1 = (v) => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;

// ── Tallas ───────────────────────────────────────────────────────
/** Camina `len` desde un punto mientras gira: `k` son los grados por recorrido completo en cada tramo. */
function walk({ x = 0, y = 0, a = 0, len = 100, k = [0], n = 30 }) {
  const pts = [];
  let h = a * RAD;
  for (let i = 0; i <= n; i++) {
    pts.push([x, y, h]);
    const t = (i / n) * (k.length - 1);
    const j = Math.min(k.length - 2, Math.floor(t));
    h += (k.length === 1 ? k[0] : k[j] + (k[j + 1] - k[j]) * (t - j)) * RAD / n;
    x += (Math.cos(h) * len) / n;
    y += (Math.sin(h) * len) / n;
  }
  return pts;
}
/** Voluta completa a partir de su punto medio: camina hacia los dos extremos. Con `bend` 1 es una C; con -1, una S. */
function both({ x, y, a, l = [90, 90], k = [60, 160, 520, 1500, 2300], k2 = k, bend = 1, n = 26 }) {
  const on = walk({ x, y, a, len: l[1], k: k2, n });
  const back = walk({ x, y, a: a + 180, len: l[0], k: k.map((v) => -v * bend), n });
  return [...back.slice(1).reverse().map(([px, py, h]) => [px, py, h + Math.PI]), ...on];
}
/** Une puntos con curvas suaves. */
function smooth(p) {
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`;
  }
  return d;
}
/** Cinta de grosor variable alrededor de un camino; `off` la desplaza hacia la luz. */
function ribbon(pts, width, off = 0) {
  const left = [], right = [];
  pts.forEach(([x, y, h], i) => {
    const w = width(i / (pts.length - 1)) / 2;
    const nx = -Math.sin(h), ny = Math.cos(h);
    const toLight = ny > 0 ? -1 : 1; // el lado de la cinta que mira hacia arriba
    const s = off * w * 2 * toLight;
    left.push([x + nx * (w * (off ? 0.34 : 1) + s), y + ny * (w * (off ? 0.34 : 1) + s)]);
    right.unshift([x - nx * (w * (off ? 0.34 : 1) - s), y - ny * (w * (off ? 0.34 : 1) - s)]);
  });
  return `${smooth(left)}L${smooth(right).slice(1)}z`;
}
const disc = (x, y, r) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0z`;

/** Una pieza dorada: junta todo lo que se le añade en tres trazos (sombra, cuerpo y luz). */
export class Gilt {
  constructor({ drop = 1.6 } = {}) { this.drop = drop; this.body = ''; this.light = ''; this.deep = ''; }
  /** Voluta: gruesa en el centro, rizada donde la curvatura crece. */
  scroll(spec) {
    const { w = 8, ends = [0.24, 0.24], eye = true } = spec;
    const pts = spec.l ? both(spec) : walk(spec);
    const width = (t) => w * (ends[0] + (ends[1] - ends[0]) * t + (1 - Math.max(...ends)) * Math.sin(Math.PI * t) ** 0.7);
    this.body += ribbon(pts, width);
    this.light += ribbon(pts.slice(1, -1), (t) => width(t) * 0.9, 0.2);
    if (eye) for (const [k, s] of [[0, ends[0]], [pts.length - 1, ends[1]]]) if (s > 0.12) { this.body += disc(pts[k][0], pts[k][1], w * 0.42); this.light += disc(pts[k][0] - w * 0.08, pts[k][1] - w * 0.1, w * 0.2); }
    return this;
  }
  /** Hoja: cinta afilada con un nervio. */
  leaf({ w = 10, vein = true, ...spec }) {
    const pts = walk({ n: 12, ...spec });
    const width = (t) => w * Math.sin(Math.PI * Math.min(1, t ** 0.72 * 0.98 + 0.02)) ** 0.9 + 0.2;
    this.body += ribbon(pts, width);
    this.light += ribbon(pts.slice(1, -1), width, 0.22);
    if (vein) this.deep += ribbon(pts.slice(0, -2), (t) => Math.max(0.5, w * 0.1 * (1 - t)));
    return this;
  }
  /** Acanto: hojas pequeñas a los dos lados de un tallo curvo. */
  acanthus({ w = 9, lobes = 5, size = 18, open = 46, side = 0, ...spec }) {
    const pts = walk({ n: 24, ...spec });
    for (let i = 0; i < lobes; i++) {
      const t = (i + 0.35) / lobes;
      const [x, y, h] = pts[Math.round(t * 24)];
      const s = size * (0.55 + 0.75 * Math.sin(Math.PI * (t * 0.85 + 0.1)));
      for (const dir of side ? [side] : [-1, 1]) this.leaf({ x, y, a: h / RAD + dir * open * (1 - t * 0.35), len: s, w: s * 0.44, k: [-dir * 20, -dir * 70], vein: s > 14 });
    }
    return this.leaf({ ...spec, w });
  }
  /** Venera: la concha que da nombre al rococó. */
  shell({ x, y, r, ribs = 9, spread = 156, turn = -90 }) {
    const rim = [];
    for (let i = 0; i < ribs; i++) {
      const a = turn - spread / 2 + (spread / (ribs - 1)) * i;
      const len = r * (1 - 0.2 * Math.abs((i - (ribs - 1) / 2) / ((ribs - 1) / 2)) ** 1.6);
      const w = (2 * len * Math.sin((spread / (ribs - 1) / 2) * RAD)) * 1.08;
      const tip = [x + Math.cos(a * RAD) * len, y + Math.sin(a * RAD) * len];
      const nx = -Math.sin(a * RAD), ny = Math.cos(a * RAD);
      const at = (d, s) => `${r1(x + Math.cos(a * RAD) * d + nx * s)} ${r1(y + Math.sin(a * RAD) * d + ny * s)}`;
      this.body += `M${r1(x)} ${r1(y)}L${at(len * 0.86, -w / 2)}C${at(len * 1.08, -w / 2)} ${at(len * 1.08, w / 2)} ${at(len * 0.86, w / 2)}z`;
      this.light += `M${at(len * 0.24, 0)}L${at(len * 0.84, -w * 0.24)}C${at(len * 0.98, -w * 0.24)} ${at(len * 0.98, w * 0.16)} ${at(len * 0.84, w * 0.12)}z`;
      if (i) { const b = a - spread / (ribs - 1) / 2; this.deep += `M${r1(x + Math.cos(b * RAD) * r * 0.2)} ${r1(y + Math.sin(b * RAD) * r * 0.2)}L${r1(x + Math.cos((b - 1.5) * RAD) * len * 0.86)} ${r1(y + Math.sin((b - 1.5) * RAD) * len * 0.86)}L${r1(x + Math.cos((b + 1.5) * RAD) * len * 0.86)} ${r1(y + Math.sin((b + 1.5) * RAD) * len * 0.86)}z`; }
      rim.push(tip);
    }
    return this.bead(x, y, r * 0.17);
  }
  bead(x, y, r) { this.body += disc(x, y, r); this.light += disc(x - r * 0.22, y - r * 0.28, r * 0.46); return this; }
  beads(pts, r) { for (const [x, y, k = 1] of pts) this.bead(x, y, r * k); return this; }
  /** Guirnalda de cuentas colgada entre dos puntos. */
  swag({ from, to, sag, r = 2.2, gap = 5.4 }) {
    const n = Math.max(3, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1], sag) / gap));
    return this.beads(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + 4 * sag * t * (1 - t)]; }), r);
  }
  path(d, light = '') { this.body += d; this.light += light; return this; }
  svg({ tones = [ORO.hondo, ORO.cuerpo, ORO.claro, ORO.hondo] } = {}) {
    return `<path fill="${tones[0]}" d="${this.body}" transform="translate(0 ${this.drop})"/><path fill="${tones[1]}" d="${this.body}"/>${this.deep ? `<path fill="${tones[3]}" d="${this.deep}"/>` : ''}<path fill="${tones[2]}" d="${this.light}"/>`;
  }
}
const mirror = (body, w) => `${body}<g transform="matrix(-1 0 0 1 ${w} 0)">${body}</g>`;
export const svg = (w, h, cls, body, more = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" ${more}>${body}</svg>`;
export const asURL = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`;

export const rect = (fill, x, y, w, h, more = '') => `<path fill="${fill}" d="M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}z" ${more}/>`;
export const poly = (fill, pts, more = '') => `<path fill="${fill}" d="M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}z" ${more}/>`;
export const line = (ink, w, d, more = '') => `<path fill="none" stroke="${ink}" stroke-width="${w}" d="${d}" ${more}/>`;
export const dot = (fill, x, y, r, more = '') => `<circle fill="${fill}" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" ${more}/>`;

// ── Copete: la talla que corona puertas y nichos ─────────────────
export function crest() {
  const W = 360, c = W / 2;
  const back = new Gilt()
    .acanthus({ x: c - 96, y: 96, a: 188, len: 76, k: [20, 130], w: 9, lobes: 5, size: 17, open: 50 })
    .leaf({ x: c - 46, y: 84, a: 236, len: 50, k: [40, 150], w: 13 })
    .leaf({ x: c - 78, y: 80, a: 222, len: 36, k: [40, 170], w: 10 });
  const front = new Gilt()
    .scroll({ x: c - 76, y: 88, a: 176, l: [58, 70], k: [20, 110, 420, 1250, 2000], k2: [20, 90, 360, 1300, 2300], bend: -1, w: 12.500 })
    .swag({ from: [c - 40, 104], to: [c - 8, 112], sag: 5, r: 2.4, gap: 5.6 });
  const centre = new Gilt({ drop: 2 }).leaf({ x: c - 5, y: 66, a: 116, len: 44, k: [-60], w: 12 }).leaf({ x: c + 5, y: 66, a: 64, len: 44, k: [60], w: 12 }).leaf({ x: c, y: 66, a: 90, len: 52, w: 15 }).shell({ x: c, y: 60, r: 44, ribs: 9, spread: 176 });
  return svg(W, 124, 'copete', mirror(back.svg() + front.svg(), W) + centre.svg());
}

// ── Módulos que se repiten: cornisa, canto de balda, damasco y fuste ─
function cornice() {
  const g = new Gilt({ drop: 1.2 });
  for (const x of [18, 54]) g.path(`M${x} 13C${x - 17} 12 ${x - 17} 28 ${x} 38C${x + 17} 28 ${x + 17} 12 ${x} 13z`, `M${x - 2} 16C${x - 13} 16 ${x - 13} 26 ${x - 2} 33z`);
  for (const x of [0, 36, 72]) g.path(`M${x} 13C${x - 4} 20 ${x - 3} 30 ${x} 37C${x + 3} 30 ${x + 4} 20 ${x} 13z`);
  g.deep = [18, 54].map((x) => `M${x - 0.8} 14h1.600v21h-1.600z`).join('');
  const pearls = new Gilt({ drop: 1 }).beads(Array.from({ length: 9 }, (_, i) => [4 + i * 8, 56.5]), 2.7);
  return asURL(72, 64, rect(H, 0, 0, 72, 9) + rect('#d8ccb6', 0, 9, 72, 31) + rect(ORO.cuerpo, 0, 9, 72, 2) + g.svg() + rect(ORO.claro, 0, 39, 72, 1.5) + rect(ORO.hondo, 0, 40.5, 72, 1)
    + rect('#c2b59d', 0, 41.5, 72, 11) + [0, 18, 36, 54].map((x) => rect(H, x + 3, 41.5, 12, 9.5)).join('') + rect('#b3a58b', 0, 52, 72, 1) + rect('#e0d5c1', 0, 53, 72, 7) + pearls.svg() + rect('#140b0c', 0, 60, 72, 4, 'opacity=".16"'));
}
/** El canto de cada balda y su faldón de cuero: en las bibliotecas nobles guardaba los libros del polvo. */
function shelfEdge() {
  const g = new Gilt({ drop: 1 }).beads([[0, 10], [60, 10]], 3).path('M5 10C15 3.500 45 3.500 55 10C45 16.500 15 16.500 5 10z', 'M10 9.300C20 5.500 40 5.500 50 9.300C40 8 20 8 10 9.300z');
  const stamp = new Gilt({ drop: 0 }).leaf({ x: 30, y: 29, a: 90, len: 13, w: 6, vein: false }).leaf({ x: 30, y: 31, a: 20, len: 11, k: [60], w: 4, vein: false }).leaf({ x: 30, y: 31, a: 160, len: 11, k: [-60], w: 4, vein: false });
  const tassels = new Gilt({ drop: 1 }).beads([[0, 35], [60, 35]], 3.2);
  return asURL(60, 54, `${rect('#140b0c', 0, 20, 60, 3, 'opacity=".4"')}<path fill="${G}" d="M0 18H60V33C58 44 46 49 30 49S2 44 0 33z"/><path fill="#5c0716" d="M0 18H60V22H0z"/>${line(ORO.cuerpo, 2, 'M0 32C2 43 14 48 30 48S58 43 60 32')}${line(ORO.hondo, 0.8, 'M2 27C5 39 15 44 30 44S55 39 58 27')}`
    + stamp.svg({ tones: ['none', ORO.cuerpo, ORO.claro, ORO.cuerpo] }) + tassels.svg() + rect(H, 0, 0, 60, 3) + rect('#ece3d2', 0, 3, 60, 14) + rect(ORO.claro, 0, 3, 60, 1.2) + rect(ORO.cuerpo, 0, 16, 60, 1.6) + rect(ORO.sombra, 0, 17.6, 60, 1.2) + g.svg());
}
function damask(base, ink) {
  const g = new Gilt();
  const flower = (x, y) => {
    for (const d of [-1, 1]) g.acanthus({ x: x + d * 3, y: y + 34, a: -90 + d * 24, len: 58, k: [-d * 60, -d * 190], w: 8, lobes: 4, size: 17 }).leaf({ x, y: y + 36, a: 90 + d * 38, len: 22, k: [d * 60], w: 8 });
    g.leaf({ x, y: y + 20, a: -90, len: 46, w: 17 }).bead(x, y + 34, 5);
  };
  for (const [x, y] of [[50, 66], [0, -6], [100, -6], [0, 138], [100, 138]]) flower(x, y);
  const net = [[50, 72], [0, 0], [100, 0], [0, 144], [100, 144]].map(([x, y]) => `M${x} ${y - 72}C${x + 8} ${y - 46} ${x + 50} ${y - 34} ${x + 50} ${y}S${x + 8} ${y + 46} ${x} ${y + 72}`).join('') + [[50, 72], [100, 0], [100, 144]].map(([x, y]) => `M${x} ${y - 72}C${x - 8} ${y - 46} ${x - 50} ${y - 34} ${x - 50} ${y}S${x - 8} ${y + 46} ${x} ${y + 72}`).join('');
  return asURL(100, 144, rect(base, 0, 0, 100, 144) + line(ink, 2.4, net) + `<path fill="${ink}" d="${g.body}"/><path fill="${base}" d="${g.deep}"/>`);
}
/** Fuste de las pilastras: vidrio carmesí con un candelabro de hojas doradas. */
function shaft() {
  const g = new Gilt({ drop: 1.2 });
  for (const d of [-1, 1]) g.leaf({ x: 32, y: 62, a: -90 + d * 34, len: 34, k: [-d * 40, -d * 130], w: 9 }).leaf({ x: 32, y: 108, a: -90 + d * 60, len: 24, k: [-d * 60, -d * 170], w: 7 }).scroll({ x: 32 + d * 12, y: 136, a: d > 0 ? -20 : 200, l: [16, 24], k: [80, 200, 700, 1500], bend: -1, w: 4.5, n: 16, ends: [0.3, 0.3] });
  g.leaf({ x: 32, y: 58, a: -90, len: 40, w: 13 }).leaf({ x: 32, y: 104, a: -90, len: 30, w: 9 }).leaf({ x: 32, y: 120, a: 90, len: 26, w: 9 }).beads([[32, 66], [32, 74, 0.7], [32, 112, 0.9], [32, 154, 0.8], [32, 162, 0.6], [32, 169, 0.45]], 4.4);
  return asURL(64, 176, rect('#9c0b25', 0, 0, 64, 176) + poly('#b3112d', [[0, 88], [64, 24], [64, 70], [0, 134]]) + poly('#c21733', [[0, 150], [64, 86], [64, 96], [0, 160]]) + poly('#850a20', [[0, 24], [24, 0], [40, 0], [0, 40]]) + poly('#850a20', [[0, 200], [64, 136], [64, 152], [40, 176], [0, 216]]) + g.svg());
}
/** Parqué de marquetería: estrellas de tres maderas. */
function parquet() {
  const [a, b, c, d] = ['#8a4f30', '#a8714a', '#6b3722', '#c89060'];
  const star = (x, y) => poly(b, [[x, y - 48], [x + 14, y - 14], [x + 48, y], [x + 14, y + 14], [x, y + 48], [x - 14, y + 14], [x - 48, y], [x - 14, y - 14]])
    + poly(d, [[x, y - 48], [x + 14, y - 14], [x, y]]) + poly(d, [[x + 48, y], [x + 14, y + 14], [x, y]]) + poly(d, [[x, y + 48], [x - 14, y + 14], [x, y]]) + poly(d, [[x - 48, y], [x - 14, y - 14], [x, y]]);
  return asURL(120, 120, rect(a, 0, 0, 120, 120) + poly(c, [[60, 0], [120, 60], [60, 120], [0, 60]]) + star(60, 60) + line(c, 3, 'M0 0H120V120H0z') + line(d, 1, 'M3 3H117V117H3z')
    + [[0, 0], [120, 0], [0, 120], [120, 120]].map(([x, y]) => poly(d, [[x, y - 15], [x + 15, y], [x, y + 15], [x - 15, y]])).join(''));
}
/** Las piezas que el CSS repite, como variables listas para usar. */
export const TILES = {
  '--cornisa': cornice,
  '--canto-balda': shelfEdge,
  '--damasco': () => damask('#430a16', '#4f0e1c'),
  '--damasco-claro': () => damask('#e8e1d3', '#e1d8c7'),
  '--fuste': shaft,
  '--parque': parquet,
};

// ── Pilastra ─────────────────────────────────────────────────────
export function capital() {
  const W = 112, c = W / 2;
  const side = new Gilt()
    .scroll({ x: c - 25, y: 25, a: 186, l: [18, 46], k: [30, 150, 520, 1300, 1900], k2: [-30, -140, -480, -1200, -1900], bend: 1, w: 8, n: 20, ends: [0.5, 0.3] })
    .acanthus({ x: c - 27, y: 84, a: -97, len: 44, k: [-30, -80], w: 8, lobes: 4, size: 14, open: 50 })
    .leaf({ x: c - 12, y: 52, a: -118, len: 26, k: [-40, -140], w: 8 });
  const centre = new Gilt().acanthus({ x: c, y: 84, a: -90, len: 48, w: 10, lobes: 4, size: 15, open: 52 }).shell({ x: c, y: 26, r: 14, ribs: 7, spread: 190 });
  const beads = new Gilt({ drop: 1 }).beads(Array.from({ length: 12 }, (_, i) => [17 + i * 7.1, 90]), 2.6);
  return svg(W, 96, 'pilastra-capitel', rect('#d8ccb6', 16, 14, 80, 74) + poly('#cdbfa6', [[60, 14], [96, 14], [96, 88], [60, 88]]) + mirror(side.svg(), W) + centre.svg()
    + rect(H, 0, 0, W, 8) + rect(ORO.cuerpo, 0, 8, W, 2.4) + rect(ORO.hondo, 0, 10.4, W, 1.2) + rect('#efe7d8', 6, 11.6, W - 12, 3) + rect('#e0d5c1', 14, 86, 84, 8) + beads.svg());
}
export function plinth() {
  const W = 112;
  const g = new Gilt({ drop: 1.2 }).path('M14 8H98C104 8 104 19 98 19H14C8 19 8 8 14 8z', 'M16 10H96C99 10 99 13 96 13H16C13 13 13 10 16 10z');
  const panel = new Gilt({ drop: 1 });
  for (const d of [-1, 1]) panel.leaf({ x: 56 + d * 4, y: 56, a: d > 0 ? 0 : 180, len: 26, k: [d * 30], w: 9 }).leaf({ x: 56 + d * 4, y: 56, a: d > 0 ? -42 : 222, len: 16, k: [d * 40], w: 6, vein: false }).leaf({ x: 56 + d * 4, y: 56, a: d > 0 ? 42 : 138, len: 16, k: [-d * 40], w: 6, vein: false });
  panel.bead(56, 56, 5.5);
  return svg(W, 96, 'pilastra-basa', rect(H, 18, 0, 76, 6) + rect('#d8ccb6', 18, 6, 76, 3) + g.svg() + rect(H, 10, 22, 92, 7) + rect(ORO.cuerpo, 10, 29, 92, 1.6) + rect('#efe7d8', 13, 30.6, 86, 50) + line(ORO.cuerpo, 1.6, 'M21 38H91V74H21z') + line(ORO.claro, 0.7, 'M22.400 39.400H89.600V72.600H22.400z') + panel.svg()
    + rect(H, 6, 80.6, 100, 5) + rect('#cbbfa9', 6, 85.6, 100, 10.4) + rect('#a99b84', 6, 94, 100, 2));
}
/** Pilastra entera: capitel, fuste que se estira lo que haga falta y basa. */
export const pilaster = (cls = '') => `<div class="pilastra ${cls}" aria-hidden="true">${capital()}<span class="pilastra-fuste"></span>${plinth()}</div>`;

// ── La enfilada: una puerta tras otra hasta la última ventana ────
const DOOR = { w: 200, h: 306, vx: 100, vy: 186, s: 0.58 };
function room(i, depth) {
  const { w, h, vx, vy, s } = DOOR;
  const to = (x, y, k) => [vx + (x - vx) * k, vy + (y - vy) * k];
  const [nx, ny] = to(0, 0, s), [mx, my] = to(w, h, s);
  const [wall, panel] = [['#8d0c24', '#9d1230'], [B, '#f6f0e4'], ['#3a0d15', '#4a121c']][i % 3];
  // suelo: damero de maderas que huye hacia el fondo
  const cols = 10, rows = 4;
  let dark = '', mid = '';
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
    const k0 = s ** (b / rows), k1 = s ** ((b + 1) / rows);
    const x0 = -40 + (a * (w + 80)) / cols, x1 = -40 + ((a + 1) * (w + 80)) / cols;
    const q = [to(x0, h, k0), to(x1, h, k0), to(x1, h, k1), to(x0, h, k1)].map((v) => v.map(r1).join(' ')).join('L');
    if ((a + b) % 2) dark += `M${q}z`; else mid += `M${q}z`;
  }
  const floor = `<path fill="#a8714a" d="${mid}"/><path fill="#6e3c26" d="${dark}"/>`;
  const frame = (x) => line(ORO.cuerpo, 1.8, `M${x} 18H${x + 26}V${my - 46}H${x}z`) + line(ORO.claro, 0.8, `M${x + 3} 21H${x + 23}V${my - 49}H${x + 3}z`) + line(ORO.cuerpo, 1.6, `M${x} ${my - 38}H${x + 26}V${my - 10}H${x}z`);
  const far = rect(wall, 0, 0, w, my) + rect(panel, 6, 18, 24, my - 64) + rect(panel, w - 30, 18, 24, my - 64) + frame(4) + frame(w - 30) + rect(H, 0, 0, w, 7) + rect(ORO.cuerpo, 0, 7, w, 2) + rect(H, 0, my - 6, w, 6) + rect(ORO.cuerpo, 0, my - 7.5, w, 1.5);
  const top = new Gilt({ drop: 1 }).shell({ x: vx, y: ny - 11, r: 15, ribs: 7, spread: 180 });
  for (const d of [-1, 1]) top.scroll({ x: vx + d * 27, y: ny - 11, a: d > 0 ? 12 : 168, l: [18, 26], k: [40, 160, 600, 1500].map((v) => -d * v), bend: -1, w: 4.6, n: 12, ends: [0.3, 0.3] });
  const jamb = rect(H, nx - 9, ny - 9, mx - nx + 18, my - ny + 9) + line(ORO.cuerpo, 2, `M${r1(nx - 8)} ${r1(my)}V${r1(ny - 8)}H${r1(mx + 8)}V${r1(my)}`) + line(ORO.hondo, 1, `M${r1(nx - 1)} ${r1(my)}V${r1(ny - 1)}H${r1(mx + 1)}V${r1(my)}`) + top.svg();
  const next = i + 1 < depth ? room(i + 1, depth) : farWindow();
  // hojas de la puerta, abiertas hacia dentro
  const leafOf = (d) => {
    const X = d > 0 ? 0 : w;
    const q = (f0, f1, y0, y1) => [to(X, y0, 1 - f0), to(X, y0, 1 - f1), to(X, y1, 1 - f1), to(X, y1, 1 - f0)];
    return poly(d > 0 ? '#fffdf8' : '#d9cfbd', q(0, 0.2, 0, h)) + [[14, 120], [134, 190], [204, 292]].map(([a, b]) => line(ORO.cuerpo, 1.3, `M${q(0.035, 0.165, a, b).map((v) => v.map(r1).join(' ')).join('L')}z`)).join('') + line(ORO.hondo, 1.2, `M${to(X, 0, 0.8).map(r1).join(' ')}L${to(X, h, 0.8).map(r1).join(' ')}`);
  };
  return `${far}${floor}${jamb}<g transform="translate(${r1(nx)} ${r1(ny)}) scale(${s})"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${next}</svg></g>${leafOf(1)}${leafOf(-1)}`;
}
/** Al fondo del todo, la ventana: luna, nieve y una torre. */
function farWindow() {
  return rect('#33211f', 0, 0, 200, 306) + rect('#7b6660', 0, 90, 200, 120) + rect('#c0b0a2', 0, 150, 200, 80) + dot(H, 128, 84, 34) + poly(R, [[46, 240], [46, 130], [58, 130], [78, 40], [98, 130], [110, 130], [110, 240]]) + poly('#25090d', [[58, 130], [78, 40], [98, 130]]) + dot(R, 78, 34, 10) + rect(H, 0, 224, 200, 82) + line(N, 8, 'M100 0V306M0 120H200M0 4H200');
}
export function enfilade() {
  const W = 320, x = 60, y = 104, { w, h, vx, vy, s } = DOOR;
  const inner = `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g class="enfilada-fondo" style="transform-origin:${vx}px ${vy}px"><g transform="translate(${r1(vx - vx / s)} ${r1(vy - vy / s)}) scale(${r1(100 / s) / 100})">${rect(B, -80, -80, 360, 480)}</g>${room(0, 4)}</g></svg>`;
  const g = (a, b, ink, k) => line(ink, k, `M${x - a} ${y + h}V${y - a}H${x + w + a}V${y + h}`);
  const beads = new Gilt({ drop: 0.8 });
  for (let t = y - 12; t < y + h - 26; t += 8) beads.bead(x - 13, t, 2.4).bead(x + w + 13, t, 2.4);
  for (let t = x - 5; t < x + w + 8; t += 8) beads.bead(t, y - 13, 2.4);
  const blocks = both2((k) => rect(H, k - 13, y + h - 26, 26, 26) + line(ORO.cuerpo, 1.5, `M${k - 8} ${y + h - 21}h16v16h-16z`), x - 13, x + w + 13);
  return svg(W, 410, 'enfilada', g(13, 0, '#fffdf8', 24) + g(24, 0, ORO.cuerpo, 3) + g(26, 0, ORO.hondo, 1) + g(3, 0, ORO.cuerpo, 4) + g(0.8, 0, ORO.hondo, 1.4) + g(19, 0, ORO.claro, 1.2) + beads.svg() + blocks + inner + `<g transform="translate(-20 -8) scale(1)">${crest().replace(/<\/?svg[^>]*>/g, '')}</g>`);
}
const both2 = (fn, a, b) => fn(a) + fn(b);

// ── Araña de cristal ─────────────────────────────────────────────
/** `lit` velas encendidas de `total`: se encienden desde el centro hacia fuera. */
export function chandelier(lit, total) {
  const W = 340, c = W / 2;
  const odd = (v) => Math.round((v - 1) / 2) * 2 + 1;
  const low = total > 8 ? odd(total * 0.62) : total;
  const tiers = total > 8 ? [[low, 138, 206, 17], [total - low, 78, 138, 11]] : [[total, 130, 200, 22]];
  const candles = tiers.flatMap(([count, reach, y, tilt], level) => Array.from({ length: count }, (_, i) => {
    const a = (i + 0.5) * (360 / count) * RAD;
    return { x: c + Math.sin(a) * reach, y: y + Math.cos(a) * tilt, z: Math.cos(a), level };
  }));
  const order = [...candles].sort((p, q) => Math.abs(p.x - c) - Math.abs(q.x - c) || p.level - q.level);
  order.forEach((k, i) => { k.on = i < lit; k.turn = i; });
  const crystal = (x, y, k = 1) => `M${r1(x)} ${r1(y)}L${r1(x + 4 * k)} ${r1(y + 7 * k)}L${r1(x)} ${r1(y + 16 * k)}L${r1(x - 4 * k)} ${r1(y + 7 * k)}z`;
  const strand = (x0, y0, x1, y1, sag, r) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0, sag) / (r * 2.5));
    return Array.from({ length: n + 1 }, (_, i) => disc(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + (4 * sag * i * (n - i)) / n ** 2, r)).join('');
  };
  let glass = '', shine = '';
  const drop = (x, y, k) => { glass += crystal(x, y, k); shine += `M${r1(x)} ${r1(y)}L${r1(x - 4 * k)} ${r1(y + 7 * k)}L${r1(x)} ${r1(y + 7 * k)}z`; };
  for (let i = -5; i <= 5; i++) { glass += strand(c + i * 3, 66, c + i * 13.6, 148 - Math.abs(i) * 1.5, 10, 1.9); }
  for (let i = -6; i <= 6; i++) { glass += strand(c + i * 12, 172, c + i * 5, 250, 12, 1.9); }
  for (let i = -6; i <= 6; i++) drop(c + i * 12.6, 168 + Math.cos((i / 6) * 1.5) * 6, 1.15);
  const metal = new Gilt({ drop: 1.4 });
  // corona, astil y anillos
  for (const d of [-1, 1]) metal.leaf({ x: c + d * 6, y: 70, a: -90 + d * 30, len: 30, k: [d * 40, d * 150], w: 10 }).leaf({ x: c + d * 12, y: 72, a: -90 + d * 62, len: 24, k: [d * 40, d * 130], w: 8 });
  metal.leaf({ x: c, y: 70, a: -90, len: 30, w: 11 }).path(`M${c - 19} 68H${c + 19}V75H${c - 19}z`, `M${c - 17} 69H${c + 17}V71H${c - 17}z`);
  metal.path(`M${c - 7} 76H${c + 7}C${c + 5} 92 ${c + 15} 96 ${c + 12} 112C${c + 10} 122 ${c + 5} 124 ${c + 6} 134H${c - 6}C${c - 5} 124 ${c - 10} 122 ${c - 12} 112C${c - 15} 96 ${c - 5} 92 ${c - 7} 76z`, `M${c - 4} 80C${c - 3} 92 ${c - 9} 98 ${c - 8} 110C${c - 6} 112 ${c - 4} 100 ${c - 1} 80z`);
  metal.path(`M${c - 80} 160C${c - 60} 172 ${c + 60} 172 ${c + 80} 160V168C${c + 60} 181 ${c - 60} 181 ${c - 80} 168z`, `M${c - 78} 162C${c - 60} 173 ${c + 40} 174 ${c + 60} 169V171C${c + 40} 176 ${c - 60} 175 ${c - 78} 164z`);
  const arms = (z) => candles.filter((k) => (z ? k.z >= 0 : k.z < 0)).map((k) => {
    const y0 = k.level ? 128 : 186;
    const d = `M${c} ${y0}C${r1(c + (k.x - c) * 0.35)} ${y0 + 34} ${r1(k.x)} ${r1(k.y + 34)} ${r1(k.x)} ${r1(k.y + 4)}`;
    return line(ORO.hondo, 4.4, d) + line(z ? ORO.cuerpo : '#a87a30', 3, d) + (z ? line(ORO.claro, 0.9, d, 'transform="translate(0 -.8)"') : '');
  }).join('');
  const lights = (z) => candles.filter((k) => (z ? k.z >= 0 : k.z < 0)).map((k) => {
    const { x, y, on, turn } = k;
    drop(x - 8, y + 5, 0.8); drop(x + 8, y + 5, 0.8); if (z) drop(x, y + 8, 1);
    return `<g class="${on ? 'vela-si' : 'vela-no'}" style="--n:${turn}">${on ? `<circle class="arana-halo" fill="url(#halo-vela)" cx="${r1(x)}" cy="${r1(y - 37)}" r="30"/>` : ''}<path fill="${ORO.hondo}" d="M${r1(x - 11)} ${r1(y)}H${r1(x + 11)}L${r1(x + 5)} ${r1(y + 6)}H${r1(x - 5)}z"/><path fill="${ORO.claro}" d="M${r1(x - 11)} ${r1(y - 1)}H${r1(x + 11)}V${r1(y + 1)}H${r1(x - 11)}z"/>${rect(on ? H : '#e0d6c4', x - 3, y - 26, 6, 25)}${rect('#cdbfa8', x + 1, y - 26, 2, 25)}${on ? `<path class="arana-llama" fill="#ffb02e" d="M${r1(x)} ${r1(y - 46)}C${r1(x + 5.5)} ${r1(y - 37)} ${r1(x + 4.500)} ${r1(y - 29)} ${r1(x)} ${r1(y - 28)}C${r1(x - 4.500)} ${r1(y - 29)} ${r1(x - 5.5)} ${r1(y - 37)} ${r1(x)} ${r1(y - 46)}z"/><path fill="#fff6d8" d="M${r1(x)} ${r1(y - 38)}C${r1(x + 2.500)} ${r1(y - 34)} ${r1(x + 2)} ${r1(y - 29.500)} ${r1(x)} ${r1(y - 29)}C${r1(x - 2)} ${r1(y - 29.500)} ${r1(x - 2.500)} ${r1(y - 34)} ${r1(x)} ${r1(y - 38)}z"/>` : rect(N, x - 0.6, y - 30, 1.2, 4)}</g>`;
  }).join('');
  const back = arms(false) + lights(false);
  const front = arms(true) + lights(true);
  const knob = new Gilt({ drop: 1.4 }).beads([[c, 184, 1.5], [c, 254, 0.9]], 6);
  for (const d of [-1, 1]) knob.leaf({ x: c, y: 186, a: 90 - d * 42, len: 30, k: [-d * 40, -d * 130], w: 9 });
  const rod = rect(G, c - 5, -240, 10, 294) + rect(R, c - 5, -240, 3.4, 294) + Array.from({ length: 9 }, (_, i) => rect(ORO.cuerpo, c - 7, -226 + i * 32, 14, 4)).join('') + rect(ORO.cuerpo, c - 8, 46, 16, 5);
  const ball = `${dot('#e6dccb', c, 272, 15)}${dot('#fffdf8', c - 4, 267, 7)}${dot('#cbbfa9', c + 5, 278, 4)}`;
  const tassel = rect(ORO.cuerpo, c - 4, 287, 8, 5) + poly(R, [[c - 5, 292], [c + 5, 292], [c + 8, 316], [c - 8, 316]]) + line(G, 1.2, `M${c - 3} 293L${c - 4.500} 316M${c} 293V316M${c + 3} 293L${c + 4.500} 316`);
  return svg(W, 320, 'arana', `<radialGradient id="halo-vela"><stop stop-color="#ffc768" stop-opacity=".95"/><stop offset=".34" stop-color="#ffd58b" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9c2" stop-opacity="0"/></radialGradient><g class="arana-cuelga">${rod}${back}${metal.svg()}<path fill="#b9a88c" d="${glass}" transform="translate(.5 1)"/><path fill="#f8f3e9" d="${glass}"/><path fill="#fff" d="${shine}"/>${knob.svg()}${front}${ball}${tassel}</g>`);
}

let installed = false;
/** Deja los módulos repetidos como variables de CSS. Se llama al entrar en la biblioteca. */
export function furnish() {
  if (installed) return;
  installed = true;
  for (const [name, make] of Object.entries(TILES)) document.documentElement.style.setProperty(name, make());
}
