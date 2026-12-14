// Los aspectos de la biblioteca. El palacio es el de siempre; aquí se dibujan los otros dos:
// una biblioteca antigua de nogal y una estantería moderna. Cada uno trae su lámpara, su ventana, sus piezas y sus objetos.
import { asURL, chandelier, dot, enfilade, line, pilaster, poly, r1, rect, svg } from './palacio.js';

const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const halo = (id, ink) => `<radialGradient id="${id}"><stop stop-color="${ink}" stop-opacity=".9"/><stop offset=".36" stop-color="${ink}" stop-opacity=".42"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>`;
/** Orden en que se encienden: desde el centro hacia fuera. */
const fromCentre = (list, c, lit) => [...list].sort((a, b) => Math.abs(a.x - c) - Math.abs(b.x - c)).forEach((k, i) => { k.on = i < lit; k.turn = i; });

// ── Biblioteca antigua ───────────────────────────────────────────
const W = { negro: '#1a0f09', hondo: '#25160d', nogal: '#3a2417', medio: '#4d3120', claro: '#6b472d', canto: '#8a603c', laton: '#b58a45', brillo: '#dfbd78' };
const WOOD = {
  '--cornisa': () => asURL(72, 64, rect(W.medio, 0, 0, 72, 64) + rect(W.canto, 0, 0, 72, 3) + rect(W.claro, 0, 3, 72, 9) + rect(W.hondo, 0, 12, 72, 2) + rect(W.nogal, 0, 14, 72, 24)
    + seq(4, (i) => line(W.claro, 2, `M${i * 18} 36V26a9 9 0 0 1 18 0V36`) + dot(W.canto, 9 + i * 18, 30, 2.4)) + rect(W.canto, 0, 38, 72, 2) + rect(W.hondo, 0, 40, 72, 14) + seq(6, (i) => rect(W.claro, i * 12 + 2, 41, 8, 10) + rect(W.canto, i * 12 + 2, 41, 8, 1.5)) + rect(W.medio, 0, 54, 72, 8) + rect(W.negro, 0, 62, 72, 2)),
  '--canto-balda': () => asURL(60, 54, `<linearGradient id="s" x2="0" y2="1"><stop stop-opacity=".75"/><stop offset="1" stop-opacity="0"/></linearGradient><path fill="url(#s)" d="M0 20h60v34H0z"/>${rect(W.claro, 0, 0, 60, 20)}${rect(W.canto, 0, 0, 60, 2.5)}${rect(W.medio, 0, 13, 60, 4)}${rect(W.hondo, 0, 17, 60, 3)}${line(W.medio, 0.8, 'M0 6C18 4 34 8 60 6M0 10C22 12 40 8 60 10')}`),
  '--damasco': () => asURL(100, 144, rect(W.hondo, 0, 0, 100, 144) + rect('#2b1a10', 0, 0, 49, 144) + rect(W.negro, 49, 0, 2, 144) + rect(W.negro, 98, 0, 2, 144) + line('#332013', 1.4, 'M12 0C18 40 6 90 12 144M24 0C20 50 32 96 24 144M36 0C40 60 34 100 36 144M62 0C58 44 70 100 62 144M76 0C82 40 70 88 76 144M88 0C84 60 92 90 88 144')),
  '--damasco-claro': () => asURL(150, 216, rect(W.nogal, 0, 0, 150, 216) + rect(W.medio, 10, 12, 130, 192) + rect(W.hondo, 10, 12, 130, 3) + rect(W.hondo, 10, 12, 3, 192) + rect(W.claro, 10, 201, 130, 3) + rect(W.claro, 137, 12, 3, 192)
    + rect('#432a1b', 24, 28, 102, 160) + rect(W.claro, 24, 28, 102, 2) + rect(W.claro, 24, 28, 2, 160) + rect(W.hondo, 24, 186, 102, 2) + rect(W.hondo, 124, 28, 2, 160) + line('#3c2517', 1.6, 'M44 32C50 80 38 130 44 184M62 32C58 90 70 130 62 184M84 32C90 80 78 140 84 184M106 32C100 90 110 130 106 184')),
  '--fuste': () => asURL(64, 176, rect(W.medio, 0, 0, 64, 176) + seq(4, (i) => rect(W.hondo, 8 + i * 13, 0, 8, 176) + rect(W.nogal, 10 + i * 13, 0, 6, 176) + rect(W.canto, 16 + i * 13, 0, 1.2, 176))),
  '--parque': () => { // espiga de roble ahumado
    const plank = (x, y, d, ink) => poly(ink, [[x, y], [x + 60, y + d * 60], [x + 60, y + d * 60 + 30], [x, y + 30]]) + line(W.negro, 1.4, `M${x} ${y}L${x + 60} ${y + d * 60}V${y + d * 60 + 30}L${x} ${y + 30}z`);
    const inks = ['#4a2f1d', '#5b3b25', '#412818', '#53351f'];
    return asURL(120, 120, rect(W.hondo, 0, 0, 120, 120) + seq(7, (i) => plank(0, i * 30 - 60, 1, inks[i % 4]) + plank(60, i * 30, -1, inks[(i + 1) % 4])));
  },
};
const woodCapital = () => svg(112, 96, 'pilastra-capitel', rect(W.canto, 0, 0, 112, 4) + rect(W.claro, 0, 4, 112, 10) + rect(W.hondo, 6, 14, 100, 3) + rect(W.medio, 10, 17, 92, 60) + line(W.canto, 2, 'M20 26H92V68H20z') + line(W.claro, 3, 'M36 68V50a20 20 0 0 1 40 0V68') + dot(W.laton, 56, 48, 6) + dot(W.brillo, 54.5, 46.5, 2) + rect(W.claro, 14, 77, 84, 5) + rect(W.hondo, 18, 82, 76, 14));
const woodPlinth = () => svg(112, 96, 'pilastra-basa', rect(W.claro, 16, 0, 80, 8) + rect(W.hondo, 14, 8, 84, 4) + rect(W.claro, 8, 12, 96, 9) + rect(W.medio, 12, 21, 88, 58) + line(W.canto, 2, 'M22 30H90V70H22z') + line(W.hondo, 2, 'M25 33H87V67H25z') + rect(W.claro, 4, 79, 104, 8) + rect(W.hondo, 4, 87, 104, 9));
const woodPilaster = (side) => `<div class="pilastra ${side}" aria-hidden="true">${woodCapital()}<span class="pilastra-fuste"></span>${woodPlinth()}</div>`;

/** Corona de hierro con velas, colgada de cadenas. */
function ironRing(lit, total) {
  const c = 170, low = total > 8 ? Math.round(total * 0.64) : total;
  const tiers = total > 8 ? [[low, 146, 216, 19], [total - low, 82, 136, 11]] : [[total, 134, 206, 20]];
  const candles = tiers.flatMap(([n, rx, y, ry]) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) * Math.PI * 2) / n; return { x: c + Math.sin(a) * rx, y: y + Math.cos(a) * ry, z: Math.cos(a) }; }));
  fromCentre(candles, c, lit);
  const draw = (front) => candles.filter((k) => (k.z >= 0) === front).map(({ x, y, on, turn }) => `<g style="--n:${turn}">${on ? `<circle class="arana-halo" fill="url(#halo-corona)" cx="${r1(x)}" cy="${r1(y - 36)}" r="30"/>` : ''}${rect('#0f0a08', x - 8, y - 4, 16, 4)}${rect(on ? '#f3e2bf' : '#a8977b', x - 3.5, y - 27, 7, 23)}${rect('#000', x + 1, y - 27, 2.5, 23, 'opacity=".18"')}${on
    ? `<path class="arana-llama" fill="#ffa726" d="M${r1(x)} ${r1(y - 46)}C${r1(x + 5.5)} ${r1(y - 37)} ${r1(x + 4.5)} ${r1(y - 29)} ${r1(x)} ${r1(y - 28)}C${r1(x - 4.5)} ${r1(y - 29)} ${r1(x - 5.5)} ${r1(y - 37)} ${r1(x)} ${r1(y - 46)}z"/><path fill="#fff1c9" d="M${r1(x)} ${r1(y - 38)}l2 6l-2 3l-2-3z"/>` : rect('#0f0a08', x - 0.6, y - 31, 1.2, 4)}</g>`).join('');
  const ring = (rx, y, ry, front) => `<path fill="none" stroke="${front ? '#1c1411' : '#0d0806'}" stroke-width="9" d="M${c - rx} ${y}A${rx} ${ry} 0 0 ${front ? 0 : 1} ${c + rx} ${y}"/>${front ? `<path fill="none" stroke="#6a5645" stroke-width="1.6" d="M${c - rx} ${y - 3}A${rx} ${ry} 0 0 0 ${c + rx} ${y - 3}"/>` : ''}`;
  const chain = (x0, y0, x1, y1) => `<path fill="none" stroke="#1c1411" stroke-width="3.4" stroke-dasharray="7 3" d="M${x0} ${y0}L${x1} ${y1}"/>`;
  return svg(340, 320, 'arana', `${halo('halo-corona', '#ffb84d')}<g class="arana-cuelga">${chain(c, -240, c, 52)}${dot('#1c1411', c, 54, 8)}${tiers.map(([, rx, y, ry]) => chain(c, 58, c - rx + 4, y - 4) + chain(c, 58, c + rx - 4, y - 4) + ring(rx, y, ry, false)).join('')}${draw(false)}${tiers.map(([, rx, y, ry]) => ring(rx, y, ry, true)).join('')}${draw(true)}</g>`);
}
/** Ventana gótica: luna, niebla y los árboles de un campus. */
function gothicWindow() {
  const arch = (x, y, w, h) => `M${x} ${y + h}V${y + w * 0.86}C${x} ${y + w * 0.4} ${x + w * 0.26} ${y + w * 0.12} ${x + w / 2} ${y}C${x + w * 0.74} ${y + w * 0.12} ${x + w} ${y + w * 0.4} ${x + w} ${y + w * 0.86}V${y + h}z`;
  const tree = (x, y, k) => `<path fill="none" stroke="#12100e" stroke-width="${5 * k}" stroke-linecap="round" d="M${x} ${y}V${y - 90 * k}"/><path fill="none" stroke="#12100e" stroke-width="${2.4 * k}" stroke-linecap="round" d="M${x} ${y - 40 * k}L${x - 26 * k} ${y - 84 * k}M${x} ${y - 52 * k}L${x + 28 * k} ${y - 96 * k}M${x} ${y - 78 * k}L${x - 16 * k} ${y - 122 * k}M${x} ${y - 88 * k}L${x + 12 * k} ${y - 128 * k}M${x - 14 * k} ${y - 64 * k}L${x - 34 * k} ${y - 70 * k}M${x + 15 * k} ${y - 76 * k}L${x + 36 * k} ${y - 76 * k}"/>`;
  return svg(320, 410, 'enfilada ventana-gotica', `<clipPath id="ojiva"><path d="${arch(62, 34, 196, 376)}"/></clipPath><linearGradient id="noche-gotica" x2="0" y2="1"><stop stop-color="#16211f"/><stop offset=".6" stop-color="#3c4a40"/><stop offset="1" stop-color="#857f63"/></linearGradient>
    <path fill="${W.negro}" d="${arch(38, 4, 244, 406)}"/><path fill="${W.claro}" d="${arch(42, 8, 236, 402)}"/><path fill="${W.canto}" d="${arch(52, 22, 216, 388)}"/><path fill="${W.hondo}" d="${arch(58, 29, 204, 381)}"/>
    <g clip-path="url(#ojiva)"><g class="enfilada-fondo" style="transform-origin:160px 250px">${rect('url(#noche-gotica)', 0, 0, 320, 410)}${dot('#f3e6c0', 206, 148, 60, 'opacity=".12"')}${dot('#f3e6c0', 206, 148, 34)}${dot('#dccb9c', 198, 140, 6)}${dot('#dccb9c', 216, 156, 9)}
      <path fill="#26302a" d="M40 330V262h18v-40l12-28 12 28v40h60v-18l22-20 22 20v18h92v68z"/>${seq(5, (i) => rect('#e9b65c', 96 + i * 30, 280, 7, 14))}<path fill="#1a201b" d="M40 344C100 318 200 322 290 340V410H40z"/>${tree(92, 372, 1.15)}${tree(236, 366, 0.9)}</g></g>
    <path fill="none" stroke="#130b07" stroke-width="7" d="M160 34V410M62 250H258M62 330H258"/><path fill="none" stroke="#130b07" stroke-width="5" d="M111 410V196C111 168 136 150 160 140C184 150 209 168 209 196V410M160 34C140 70 100 110 62 190M160 34C180 70 220 110 258 190"/>
    ${rect(W.canto, 26, 396, 268, 5)}${rect(W.claro, 26, 401, 268, 9)}`);
}

// ── Estantería moderna ───────────────────────────────────────────
const M = { negro: '#140b0c', pared: '#ebe5da', clara: '#f6f2ea', roble: '#d2aa78', veta: '#c1975f', raya: '#d8d0c1', rojo: '#d90429' };
const PLAIN = {
  '--canto-balda': () => asURL(60, 54, `<linearGradient id="s" x2="0" y2="1"><stop stop-color="#140b0c" stop-opacity=".26"/><stop offset="1" stop-color="#140b0c" stop-opacity="0"/></linearGradient><path fill="url(#s)" d="M0 20h60v26H0z"/>${rect(M.roble, 0, 0, 60, 20)}${rect('#e6c79c', 0, 0, 60, 3)}${rect(M.veta, 0, 18, 60, 2)}${line(M.veta, 0.8, 'M0 8C20 6 40 10 60 8M0 13C24 15 38 11 60 13', 'opacity=".7"')}`),
  '--damasco': () => asURL(100, 144, rect(M.clara, 0, 0, 100, 144)),
  '--damasco-claro': () => asURL(100, 144, rect(M.pared, 0, 0, 100, 144)),
  '--cornisa': () => asURL(72, 64, rect(M.pared, 0, 0, 72, 64)),
  '--parque': () => asURL(120, 120, rect(M.roble, 0, 0, 120, 120) + rect('#dab586', 0, 0, 40, 120) + rect('#c99f6b', 80, 0, 40, 120) + line('#a87f4c', 1.6, 'M0 0V120M40 0V120M80 0V120M0 40H40M40 90H80M80 20H120')),
};
/** Bombillas de vidrio, cada una colgada de su cable. */
function bulbs(lit, total) {
  const deep = [0.1, 0.62, 0.34, 0.9, 0.22, 0.74, 0.46, 1];
  const r = total > 16 ? 12 : 17;
  const all = Array.from({ length: total }, (_, i) => ({ x: 170 + (i - (total - 1) / 2) * Math.min(48, 296 / Math.max(1, total - 1)), y: 70 + deep[i % 8] * 214 }));
  fromCentre(all, 170, lit);
  return svg(340, 320, 'arana', `${halo('halo-bombilla', '#ffd27a')}<g>${all.map(({ x }) => line(M.negro, 1.1, `M${r1(x)} -240V70`)).join('')}${all.map(({ x, y }) => line(M.negro, 1.1, `M${r1(x)} 60V${r1(y - r)}`)).join('')}${all.map(({ x, y, on, turn }) => `<g style="--n:${turn}">${on ? `<circle class="arana-halo" fill="url(#halo-bombilla)" cx="${r1(x)}" cy="${r1(y)}" r="${r * 2.5}"/>` : ''}${rect(M.negro, x - 3.5, y - r - 6, 7, 9)}${on ? `<circle class="arana-llama" fill="#fff0c4" cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>${dot('#ffc24d', x, y + 1, r * 0.36)}` : `<circle fill="#fffdf8" fill-opacity=".6" stroke="#a79c8c" stroke-width="1.4" cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>`}</g>`).join('')}</g>`);
}
/** Ventanal con la ciudad al atardecer y una planta al lado. */
function cityWindow() {
  const block = (x, y, w, ink) => rect(ink, x, y, w, 360 - y);
  const leaf = (x, y, a, k, ink) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path fill="${ink}" d="M0 0C-26 -22 -26 -62 0 -86C26 -62 26 -22 0 0z"/><path fill="none" stroke="#f6f2ea" stroke-width="1.6" opacity=".5" d="M0 -4V-78"/></g>`;
  const lights = [[110, 216], [122, 216], [110, 234], [134, 252], [122, 270], [204, 196], [216, 214], [204, 232], [228, 250], [172, 262], [184, 280], [262, 268], [274, 286], [262, 304]].map(([x, y]) => rect('#ffd98a', x, y, 6, 9)).join('');
  return svg(320, 410, 'enfilada', `<clipPath id="ventanal-claro">${rect('#000', 64, 24, 236, 330)}</clipPath><linearGradient id="tarde" x2="0" y2="1"><stop stop-color="#e9c9ba"/><stop offset=".55" stop-color="#f2b8a0"/><stop offset="1" stop-color="#e0604f"/></linearGradient>
    <g clip-path="url(#ventanal-claro)"><g class="enfilada-fondo" style="transform-origin:182px 220px">${rect('url(#tarde)', 0, 0, 360, 410)}${dot('#fff3d6', 226, 150, 30)}${block(70, 250, 34, '#b7565a')}${block(150, 226, 40, '#b7565a')}${block(246, 240, 60, '#b7565a')}${block(104, 204, 44, '#5e1f2b')}${block(198, 184, 40, '#5e1f2b')}${block(166, 250, 34, '#40141d')}${block(254, 256, 34, '#40141d')}${block(60, 296, 60, '#40141d')}${lights}</g></g>
    <path fill="none" stroke="${M.negro}" stroke-width="7" d="M64 24H300V354H64z"/><path fill="none" stroke="${M.negro}" stroke-width="4" d="M182 24V354M64 134H300"/>${rect('#fffdf8', 54, 354, 256, 9)}${rect(M.raya, 54, 363, 256, 3)}
    <g>${leaf(48, 316, -58, 0.95, '#3c5a45')}${leaf(52, 316, -24, 1.35, '#2f4a3c')}${leaf(56, 316, 14, 1.2, '#4b6c54')}${leaf(58, 318, 48, 0.95, '#2f4a3c')}${leaf(50, 318, -86, 0.7, '#4b6c54')}<path fill="${M.rojo}" d="M18 316H88L80 408H26z"/><path fill="#a8061f" d="M62 316H88L80 408H60z"/></g>`);
}

const CLASSIC = { piece: 'vela', left: ['busto', 'candelabro'], right: ['huevo', 'reloj'] };
export const DECOR = {
  palacio: { name: 'Palacio ruso', lamp: chandelier, view: enfilade, posts: pilaster, tiles: {}, things: null, ...CLASSIC },
  academia: { name: 'Dark academia', lamp: ironRing, view: gothicWindow, posts: woodPilaster, tiles: WOOD, things: ['calavera', 'banquero', 'globo', 'tintero', 'busto', 'gato', 'vela', 'reloj'], piece: 'vela', left: ['calavera', 'banquero'], right: ['tintero', 'globo'] },
  moderna: { name: 'Moderna', lamp: bulbs, view: cityWindow, posts: () => '', tiles: PLAIN, things: ['planta', 'seta', 'jarron', 'gato', 'tocadiscos'], piece: 'seta', left: ['planta', 'seta'], right: ['jarron', 'gato'], bulbs: true, ladder: false },
};
const made = new Map();
/** Viste la sala: las piezas que se repiten van como variables de CSS en el propio palacio. */
export function dress(palace, id) {
  const look = DECOR[id];
  for (const name of ['--cornisa', '--canto-balda', '--damasco', '--damasco-claro', '--fuste', '--parque']) palace.style.removeProperty(name);
  for (const [name, make] of Object.entries(look.tiles)) {
    const key = id + name;
    if (!made.has(key)) made.set(key, make());
    palace.style.setProperty(name, made.get(key));
  }
  palace.dataset.decorado = id;
  return look;
}
