// Lo que una familia noble tendría entre los libros: un busto, un huevo de joyero, un reloj que va en hora…
import { Gilt, ORO, svg, rect, poly, line, dot } from './palacio.js';

const R = '#d90429', G = '#7a0a1e', N = '#140b0c', H = '#fffdf8', B = '#ece3d2', D = '#c3b59d';
const item = (w, h, name, body) => svg(w, h, `cachivache cachivache-${name}`, body);
const fill = (c, d, more = '') => `<path fill="${c}" d="${d}" ${more}/>`;
const HALO = '<radialGradient id="halo-trasto"><stop stop-color="#ffc768" stop-opacity=".8"/><stop offset=".36" stop-color="#ffd58b" stop-opacity=".36"/><stop offset="1" stop-color="#ffe9c2" stop-opacity="0"/></radialGradient>';
const flame = (x, y) => `<circle class="vela-halo" cx="${x}" cy="${y - 9}" r="34" fill="url(#halo-trasto)"/><path class="vela-llama" fill="#ffb02e" d="M${x} ${y - 22}C${x + 8} ${y - 11} ${x + 7} ${y - 1} ${x} ${y}C${x - 7} ${y - 1} ${x - 8} ${y - 11} ${x} ${y - 22}z"/><path fill="#fff6d8" d="M${x} ${y - 12}C${x + 4} ${y - 7} ${x + 3.5} ${y - 1.5} ${x} ${y - 1}C${x - 3.5} ${y - 1.5} ${x - 4} ${y - 7} ${x} ${y - 12}z"/>`;

/** Dostoievski en mármol, con la misma cara que su icono. */
const busto = () => item(120, 196, 'busto',
  rect(N, 22, 176, 76, 20) + rect(ORO.cuerpo, 22, 174, 76, 3) + rect(ORO.cuerpo, 42, 182, 36, 8) + line(ORO.sombra, 1.2, 'M47 186H73')
  + fill(H, 'M50 154H70C69 163 76 166 80 174H40C44 166 51 163 50 154z')
  + fill(H, 'M15 136C17 121 34 112 48 107H72C86 112 103 121 105 136C105 149 86 158 70 161H50C34 158 15 149 15 136z')
  + line(D, 1.7, 'M36 115C40 130 48 144 58 158M84 115C80 130 72 144 62 158', 'stroke-linecap="round"')
  + rect(H, 51, 88, 18, 28) + fill(D, 'M51 96C55 104 65 104 69 96V106C65 113 55 113 51 106z', 'opacity=".7"')
  + fill(H, 'M40 60C40 44 48 34 60 34S80 44 80 60V70C80 86 71 97 60 97S40 86 40 70z')
  + fill(B, 'M38.5 70C34 50 39 31.5 60 30.5C81 31.5 86 50 81.5 70L79 62C79 53 77 47 73 42.5C65 45 53 44 47 41.5C43 46.5 41 53 41 62z')
  + fill(B, 'M40 69C40.5 78 44 82.5 49 82.8C53 80.8 57 81.8 60 83.2C63 81.8 67 80.8 71 82.8C76 82.5 79.5 78 80 69C85 84 83 102 77 114C72 123.5 66 129 60 132C54 129 48 123.5 43 114C37 102 35 84 40 69z')
  + line(D, 1.7, 'M44.5 62.5C47.5 60 52.5 59 56.5 60C57.5 66 56.5 72.5 54.8 77.2C54.2 79.2 55 80.3 57 80.3H61.5M75.5 62.5C72.5 60 67.5 59 63.5 60M46 68C49 70 53 70 55.5 68M74 68C71 70 67 70 64.5 68M54 89.5C57 91 63 91 66 89.5M49.5 96C49.5 106 52.5 115 56.5 122M70.5 96C70.5 106 67.5 115 63.5 122M60 98V126', 'stroke-linecap="round"')
  + fill(N, 'M60 30.5C81 31.5 86 50 81.5 70C85 84 83 100 78 109C92 115 105 124 105 136C105 149 86 158 70 161V163C71 168 77 169 80 174H60z', 'opacity=".16"'));

/** Huevo esmaltado. Se abre al pulsarlo: dentro hay una torre. */
const huevo = () => {
  const shape = 'M50 16C74 16 90 50 90 82C90 108 73 124 50 124S10 108 10 82C10 50 26 16 50 16z';
  // La red de oro sigue la curva del huevo.
  let net = '';
  for (let i = -3; i <= 3; i++) for (const d of [-1, 1]) net += `M${50 + i * 14} 8Q${50 + i * 14 + d * 34} 72 ${50 + i * 12} 132`;
  const pearls = [];
  for (let row = 0; row < 7; row++) for (let i = -3; i <= 3; i++) pearls.push([50 + (i + (row % 2 ? 0.5 : 0)) * 15, 30 + row * 14.5]);
  const base = new Gilt({ drop: 1.4 }).path('M45 138H55L59 152H41z', 'M46 139H49L46 151H43z').beads([[50, 133, 1.1]], 6).path('M30 154C36 144 64 144 70 154C76 156 80 160 80 166H20C20 160 24 156 30 154z', 'M34 154C42 148 56 148 62 151C54 152 42 153 34 157z');
  for (const d of [-1, 1]) base.scroll({ x: 50 + d * 16, y: 138, a: d > 0 ? 42 : 138, l: [16, 18], k: [40, 160, 600, 1500].map((v) => -d * v), bend: -1, w: 5, n: 12, ends: [0.35, 0.35] });
  const band = new Gilt({ drop: 1 }).beads(Array.from({ length: 12 }, (_, i) => [12.6 + i * 6.8, 80]), 2.6);
  const top = new Gilt({ drop: 1 }).shell({ x: 50, y: 22, r: 14, ribs: 5, spread: 130 }).bead(50, 6, 3.6);
  const half = (id, box) => `<clipPath id="${id}"><path d="${box}"/></clipPath><g clip-path="url(#${id})"><g clip-path="url(#huevo-forma)">${fill('#b3112d', shape)}${fill('#d4213f', 'M22 78C22 52 32 28 46 22C34 40 30 60 32 100C26 96 22 88 22 78z')}${line(ORO.cuerpo, 1.4, net)}${pearls.map(([x, y]) => dot(H, x, y, 2)).join('')}${fill(N, 'M50 16C74 16 90 50 90 82C90 108 73 124 50 124z', 'opacity=".18"')}</g></g>`;
  return item(100, 168, 'huevo', `<clipPath id="huevo-forma"><path d="${shape}"/></clipPath>${base.svg()}${fill('#3d0510', 'M11 76H89C89 88 72 94 50 94S11 88 11 76z')}<g class="huevo-sorpresa">${fill(H, 'M39 92V66H61V92z')}${fill(R, 'M36 66L50 32L64 66z')}${dot(ORO.claro, 50, 31, 4)}${fill(N, 'M46 92V79a4 4 0 0 1 8 0V92z')}</g>
    ${half('huevo-abajo', 'M0 80H100V130H0z')}${rect(ORO.cuerpo, 9.5, 77, 81, 6)}${band.svg()}<g class="huevo-tapa">${half('huevo-arriba', 'M0 6H100V78H0z')}${line(ORO.hondo, 1.4, 'M10 77.5H90')}${top.svg()}</g>`);
};

const candelabro = () => {
  const g = new Gilt({ drop: 1.6 });
  for (const d of [-1, 1]) g.scroll({ x: 70 + d * 24, y: 108, a: d > 0 ? -24 : 204, l: [28, 36], k: [20, 80, 420, 1500].map((v) => d * v), k2: [20, 60, 160, 240].map((v) => -d * v), bend: -1, w: 6, n: 16, ends: [0.4, 0.5] })
    .path(`M${70 + d * 48 - 12} 84H${70 + d * 48 + 12}L${70 + d * 48 + 6} 91H${70 + d * 48 - 6}z`, `M${70 + d * 48 - 11} 84.5H${70 + d * 48 + 9}V86H${70 + d * 48 - 11}z`).leaf({ x: 70 + d * 4, y: 122, a: d > 0 ? -50 : 230, len: 24, k: [d * 90], w: 8 });
  g.path('M62 78H78L74 92C82 100 80 112 74 118C78 136 74 150 84 160H56C66 150 62 136 66 118C60 112 58 100 66 92z', 'M66 82L68 93C62 101 63 110 69 117C70 136 66 150 62 158C66 140 66 126 67 118C60 110 61 100 67 92z');
  g.path('M36 176C40 164 54 160 70 160S100 164 104 176C106 182 104 186 100 186H40C36 186 34 182 36 176z', 'M42 174C48 166 64 163 80 164C64 167 52 170 44 178z').shell({ x: 70, y: 178, r: 12, ribs: 5, spread: 150 });
  const stick = (x, y) => rect(H, x - 5, y - 34, 10, 34) + rect(D, x + 2, y - 34, 3, 34) + rect(N, x - 0.8, y - 39, 1.6, 6) + flame(x, y - 37);
  return item(140, 188, 'candelabro', HALO + stick(22, 84) + stick(118, 84) + stick(70, 78) + g.svg());
};

/** Reloj de chimenea. Las agujas las pone en hora la misma función que el de la torre. */
const reloj = () => {
  const c = 70, y = 82;
  const spray = new Gilt()
    .acanthus({ x: 46, y: 62, a: 232, len: 46, k: [50, 130], w: 8, lobes: 4, size: 15 })
    .leaf({ x: 52, y: 54, a: 252, len: 34, k: [30, 120], w: 9 });
  const side = new Gilt()
    .scroll({ x: 31, y: 112, a: 96, l: [40, 46], k: [30, 130, 520, 1500, 2200], k2: [30, 130, 520, 1500, 2200], bend: -1, w: 12, n: 22, ends: [0.34, 0.34] })
    .leaf({ x: 44, y: 140, a: 222, len: 22, k: [-120], w: 7 });
  const mirrored = (g) => `${g.svg()}<g transform="matrix(-1 0 0 1 140 0)">${g.svg()}</g>`;
  const crown = new Gilt().shell({ x: c, y: 56, r: 30, ribs: 7, spread: 160 }).bead(c, 20, 4.5);
  const foot = new Gilt().path('M24 144C42 137 98 137 116 144C126 148 129 158 127 168H13C11 158 14 148 24 144z', 'M28 147C46 141 78 140 98 143C78 145 46 147 26 155z');
  return item(140, 170, 'reloj', `${mirrored(spray)}${crown.svg()}${fill(G, 'M42 70H98C104 92 102 118 108 146H32C38 118 36 92 42 70z')}${fill('#98122a', 'M42 70H56C50 96 52 120 46 146H32C38 118 36 92 42 70z')}${mirrored(side)}${foot.svg()}${dot(ORO.hondo, c, y + 1.4, 34)}${dot(ORO.cuerpo, c, y, 34)}${dot(ORO.claro, c, y - 0.6, 29.5)}${dot(H, c, y, 27)}
    ${Array.from({ length: 12 }, (_, i) => line(N, i % 3 ? 1.4 : 2.6, `M${c} ${y - 24}V${y - (i % 3 ? 21 : 18)}`, `transform="rotate(${i * 30} ${c} ${y})"`)).join('')}
    ${line(N, 3, `M${c} ${y + 3}V${y - 13}`, `stroke-linecap="round" data-aguja="h" transform="rotate(0 ${c} ${y})"`)}${line(N, 2, `M${c} ${y + 4}V${y - 20}`, `stroke-linecap="round" data-aguja="m" transform="rotate(0 ${c} ${y})"`)}${dot(R, c, y, 2.8)}${rect(R, c - 14, 151, 28, 10)}${line(ORO.claro, 1.2, `M${c - 10} 156H${c + 10}`)}`);
};

/** Globo celeste: las constelaciones que no se ven en las noches blancas. */
const globo = () => {
  const c = 60, y = 62;
  const g = new Gilt({ drop: 1.4 }).path('M54 124H66C65 134 74 140 78 150H42C46 140 55 134 54 124z', 'M56 126H60C58 138 54 142 48 148C53 140 57 134 56 126z').path('M30 150H90C96 150 98 156 96 162H24C22 156 24 150 30 150z', 'M32 152H82C88 152 88 154 82 154H32C29 154 29 152 32 152z').bead(60, 5, 4.5).bead(60, 121, 5);
  const stars = [[40, 40], [52, 34], [64, 42], [78, 38], [86, 54], [70, 62], [54, 60], [38, 66], [46, 82], [62, 78], [78, 84], [68, 98]];
  return item(120, 166, 'globo', `${dot('#efe7d8', c, y, 49)}<clipPath id="globo-esfera"><circle cx="${c}" cy="${y}" r="49"/></clipPath><g clip-path="url(#globo-esfera)">${fill('#d3c6b0', 'M72 13C96 22 102 46 98 72C94 92 82 104 66 112H112V13z')}${line('#c9bba3', 1, 'M11 62H109M16 40H104M16 84H104M60 13C40 40 40 84 60 111C80 84 80 40 60 13z')}${line(G, 1.3, 'M40 40L52 34L64 42L78 38L86 54L70 62L54 60L38 66L46 82L62 78L78 84L68 98M64 42L54 60M70 62L62 78')}${stars.map(([a, b], i) => dot(i % 3 ? G : R, a, b, i % 3 ? 2 : 3)).join('')}</g>${line(ORO.hondo, 5, 'M60 121A59 59 0 0 1 60 5', 'transform="rotate(14 60 62) translate(0 1.4)"')}${line(ORO.cuerpo, 5, 'M60 121A59 59 0 0 1 60 5', 'transform="rotate(14 60 62)"')}${line(ORO.claro, 1.5, 'M60 121A59 59 0 0 1 60 5', 'transform="rotate(14 60 62) translate(-.8 -.9)"')}${g.svg()}`);
};

/** La escalera con la que se llega a los libros de arriba. */
const escalera = () => {
  const steps = Array.from({ length: 7 }, (_, i) => { const y = 44 + i * 40, x = 58 - i * 5.4; return `${rect('#3a1d14', x - 3, y + 7, 60 + i * 3, 4)}${rect('#8a4a2c', x - 3, y, 60 + i * 3, 7)}${rect('#b06a42', x - 3, y, 60 + i * 3, 2)}`; }).join('');
  const rail = (x0, x1) => poly('#6b3520', [[x0, 8], [x0 + 9, 8], [x1 + 10, 336], [x1, 336]]) + poly('#8a4a2c', [[x0, 8], [x0 + 4, 8], [x1 + 4.5, 336], [x1, 336]]);
  const caps = new Gilt().beads([[60, 7], [114, 7]], 7).path('M10 330H26V338H10zM112 330H128V338H112z', 'M11 331H20V333H11zM113 331H122V333H113z');
  return item(140, 342, 'escalera', rail(55, 12) + steps + rail(109, 115) + caps.svg());
};

export const TREASURES = { busto, huevo, candelabro, reloj, globo, escalera };
