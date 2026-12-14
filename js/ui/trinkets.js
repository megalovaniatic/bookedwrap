// Los objetos que acaban viviendo entre los libros de cualquier estantería.
import { seeded } from '../motifs.js';
import { TREASURES } from './tesoros.js';
import { THINGS } from './objetos.js';

const svg = (w, h, name, body) => `<svg class="cachivache cachivache-${name}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
const C = { rojo: '#d90429', hondo: '#a8061f', granate: '#7a0a1e', noche: '#140b0c', ciruela: '#140b0c', niebla: '#cbc0ac', blanco: '#fffdf8', rosa: '#f0c9bb', luz: '#ffe3b8', humo: '#140b0c' };
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

const TRINKETS = {
  matrioska: svg(100, 168, 'matrioska', `
    <path fill="${C.rojo}" d="M50 6C76 6 86 26 81 47C79 56 89 66 93 86C99 120 88 168 50 168S1 120 7 86C11 66 21 56 19 47C14 26 24 6 50 6z"/>
    <path fill="${C.granate}" d="M8 132C12 154 24 168 50 168S88 154 92 132C78 142 22 142 8 132z"/>
    ${dot(50, 37, 21, C.luz)}<path fill="${C.noche}" d="M29 37A21 21 0 0 1 71 37C62 36 54 30 50 21C46 30 38 36 29 37z"/>
    ${dot(42, 41, 2.4, C.noche)}${dot(58, 41, 2.4, C.noche)}${dot(37, 47, 3.6, C.rosa)}${dot(63, 47, 3.6, C.rosa)}<path fill="${C.rojo}" d="M46 49h8a4 4 0 0 1-8 0z"/>
    <path fill="${C.blanco}" d="M50 62L64 70L50 78L36 70z"/><ellipse cx="50" cy="108" rx="27" ry="27" fill="${C.blanco}"/>
    ${[0, 60, 120, 180, 240, 300].map((d) => `<circle cx="50" cy="96" r="8" fill="${C.rojo}" transform="rotate(${d} 50 108)"/>`).join('')}${dot(50, 108, 7, C.luz)}`),
  samovar: svg(130, 190, 'samovar', `
    <path fill="${C.rosa}" d="M49 30C49 14 81 14 81 30V38H49z"/><path fill="none" stroke="${C.rosa}" stroke-width="5" d="M81 26c12-4 14 10 2 11"/><path fill="${C.rosa}" d="M50 25l-15-5 3 9 12 6z"/>${dot(65, 13, 4.500, C.rojo)}
    <path fill="${C.humo}" d="M52 40h26v12H52z"/><path fill="${C.niebla}" d="M30 52h70v9H30z"/>
    <path fill="${C.niebla}" d="M26 64h78c4 34-10 58-26 72H52C36 122 22 98 26 64z"/><path fill="${C.blanco}" d="M36 64h14c-3 30 2 54 12 72H52C38 122 32 98 36 64z"/>
    <path fill="none" stroke="${C.granate}" stroke-width="7" stroke-linecap="round" d="M24 72c-14 0-16 20-2 22M106 72c14 0 16 20 2 22"/>
    <path fill="${C.humo}" d="M61 106h8v12h14v8H61z"/>${dot(65, 104, 6, C.rojo)}<path fill="${C.humo}" d="M54 138h22v14H54z"/><path fill="${C.niebla}" d="M34 168c0-12 14-16 31-16s31 4 31 16v8H34z"/><path fill="${C.humo}" d="M34 176h14v14H34zM82 176h14v14H82z"/>`),
  vela: svg(80, 170, 'vela', `
    <radialGradient id="halo-palmatoria"><stop stop-color="#ffc768" stop-opacity=".8"/><stop offset=".36" stop-color="#ffd58b" stop-opacity=".36"/><stop offset="1" stop-color="#ffe9c2" stop-opacity="0"/></radialGradient><circle class="vela-halo" cx="40" cy="36" r="56" fill="url(#halo-palmatoria)"/><path class="vela-llama" fill="#ffb347" d="M40 12C50 26 54 34 54 42A14 14 0 0 1 26 42C26 34 30 26 40 12z"/><path fill="${C.rojo}" d="M40 34C44 40 46 44 46 47A6 6 0 0 1 34 47C34 44 36 40 40 34z"/>
    <path fill="${C.noche}" d="M38.500 54h3v8h-3z"/><path fill="${C.blanco}" d="M26 62h28v88H26z"/><path fill="${C.niebla}" d="M44 62h10v88H44zM26 62h9v22a4.500 4.500 0 0 1-9 0z"/>
    <path fill="${C.rojo}" d="M10 150h60c0 13-12 20-30 20s-30-7-30-20z"/><path fill="none" stroke="${C.rojo}" stroke-width="6" d="M69 153c12-4 12 12 0 10"/>`),
  bola: svg(120, 146, 'bola', `
    <circle cx="60" cy="58" r="56" fill="#33211f"/><clipPath id="bola-vidrio"><circle cx="60" cy="58" r="56"/></clipPath>
    <g clip-path="url(#bola-vidrio)"><path fill="${C.rojo}" d="M52 98V58h16v40z"/><path fill="${C.granate}" d="M50 58L60 22L70 58z"/><path fill="${C.blanco}" d="M60 10l2.600 6.200 6.700.5-5.100 4.400 1.600 6.500-5.800-3.500-5.800 3.500 1.600-6.500-5.100-4.400 6.700-.5z"/>
      <path fill="${C.rosa}" d="M28 98V76h12v22zM80 98V76h12v22z"/><path fill="${C.rojo}" d="M24 76C20 64 30 62 34 50C38 62 48 64 44 76zM76 76C72 64 82 62 86 50C90 62 100 64 96 76z"/>
      <path fill="${C.blanco}" d="M0 94C30 82 84 88 120 92V130H0z"/>${[[22, 40, 2.500], [40, 26, 2], [80, 30, 2.500], [98, 46, 2], [72, 70, 2], [46, 62, 2.500], [14, 66, 2], [106, 70, 2.500]].map(([x, y, r]) => dot(x, y, r, C.blanco)).join('')}</g>
    <path fill="none" stroke="${C.blanco}" stroke-width="4" stroke-linecap="round" opacity=".7" d="M20 40A46 46 0 0 1 40 16"/><path fill="${C.rojo}" d="M18 108h84l8 38H10z"/><path fill="${C.hondo}" d="M12.500 134h95l2.500 12H10z"/>`),
  gato: svg(120, 150, 'gato', `
    <path fill="${C.ciruela}" d="M36 12L50 30H70L84 12V48C84 58 79 64 74 68C94 82 100 112 96 150H24C20 112 26 82 46 68C41 64 36 58 36 48z"/><path fill="none" stroke="${C.ciruela}" stroke-width="11" stroke-linecap="round" d="M92 142c20 4 26-12 18-26"/>
    <g class="gato-ojos">${dot(51, 45, 5, C.rojo)}${dot(69, 45, 5, C.rojo)}</g>`),
};

const made = new Map();
/** Un objeto por su nombre. El huevo se puede abrir. */
export function trinket(name) {
  if (!made.has(name)) {
    const body = TRINKETS[name] ?? (TREASURES[name] ?? THINGS[name])();
    made.set(name, name === 'huevo' ? `<button class="huevo-boton" type="button" aria-label="Abrir el huevo" aria-expanded="false">${body}</button>` : body);
  }
  return made.get(name);
}

const NAMES = ['busto', 'samovar', 'huevo', 'gato', 'candelabro', 'matrioska', 'reloj', 'bola', 'globo', 'vela'];
/** Baraja los objetos: los mismos para la misma semilla, sin repetir hasta que se acaban. */
export function trinketBox(seed, names = NAMES) {
  const rnd = seeded(`trastos-${seed}`);
  const order = names.map((name) => [rnd(), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
  let i = 0;
  return () => trinket(order[i++ % order.length]);
}
