// Los objetos de las bibliotecas que no son el palacio: los de un estudio antiguo y los de un piso de hoy.
import { dot, line, poly, rect, svg } from './palacio.js';

const item = (w, h, name, body) => svg(w, h, `cachivache cachivache-${name}`, body);
const fill = (c, d, more = '') => `<path fill="${c}" d="${d}" ${more}/>`;
const glow = (id, x, y, r) => `<radialGradient id="${id}"><stop stop-color="#ffc768" stop-opacity=".75"/><stop offset="1" stop-color="#ffd58b" stop-opacity="0"/></radialGradient><circle class="vela-halo" cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;

const calavera = () => item(120, 130, 'calavera',
  rect('#5a1a1c', 4, 112, 112, 18) + rect('#b58a45', 4, 115, 112, 2) + rect('#b58a45', 4, 125, 112, 2)
  + fill('#e9dcc0', 'M60 6C92 6 108 28 106 54C105 68 98 76 92 80L90 98C80 104 40 104 30 98L28 80C22 76 15 68 14 54C12 28 28 6 60 6z')
  + fill('#cdb994', 'M78 9C98 16 108 34 106 54C105 68 98 76 92 80L90 98C86 101 78 102 72 102C80 84 92 60 78 9z')
  + fill('#25160d', 'M26 56C26 46 34 42 42 43C52 44 55 52 52 62C49 70 30 70 26 56zM94 56C94 46 86 42 78 43C68 44 65 52 68 62C71 70 90 70 94 56z') + fill('#25160d', 'M60 64L68 80C64 82 62 78 60 78S56 82 52 80z')
  + line('#25160d', 2.2, 'M40 88V101M50 89V103M60 90V103M70 89V103M80 88V101M33 88C48 92 72 92 87 88') + fill('#e9dcc0', 'M34 102H86V112H34z'));
const banquero = () => item(130, 140, 'banquero',
  glow('halo-banquero', 65, 60, 62) + fill('#1f4a38', 'M10 50C12 22 28 12 48 12H82C102 12 118 22 120 50z') + fill('#34705a', 'M22 44C25 26 36 19 50 19H74C56 22 42 30 38 44z') + rect('#b58a45', 8, 48, 114, 5) + rect('#fff0c4', 18, 53, 94, 4)
  + rect('#b58a45', 61, 57, 8, 62) + rect('#dfbd78', 62, 57, 2, 62) + line('#b58a45', 2, 'M92 54V84') + dot('#dfbd78', 92, 87, 3.5) + dot('#b58a45', 65, 84, 8) + fill('#b58a45', 'M30 132C30 120 44 117 65 117S100 120 100 132z') + rect('#8f6020', 26, 131, 78, 9));
const tintero = () => item(120, 160, 'tintero',
  fill('#e9dcc0', 'M62 104C56 66 70 26 108 4C110 40 100 78 70 104z') + fill('#c4b189', 'M108 4C110 40 100 78 70 104L66 104C78 70 90 36 108 4z') + line('#8a603c', 1.8, 'M106 8C86 38 70 70 60 122') + line('#e9dcc0', 2.6, 'M98 62L84 60M92 78L78 74')
  + fill('#16211f', 'M24 112C24 106 30 104 36 104V94H74V104C80 104 86 106 86 112V152H24z') + fill('#3c4a40', 'M30 112C30 109 34 108 38 108H44V148H30z') + rect('#b58a45', 33, 90, 44, 7) + rect('#e9dcc0', 40, 120, 32, 18) + rect('#5a1a1c', 45, 126, 22, 2) + rect('#5a1a1c', 45, 131, 15, 2) + rect('#0f0a08', 20, 152, 70, 8));

const planta = () => {
  const leaf = (a, k, ink) => `<g transform="translate(65 112) rotate(${a}) scale(${k})">${fill(ink, 'M0 0C-18 -20 -18 -58 0 -84C18 -58 18 -20 0 0z')}${line('#f6f2ea', 1.4, 'M0 -6V-74', 'opacity=".45"')}</g>`;
  return item(130, 168, 'planta', leaf(-74, 0.72, '#4b6c54') + leaf(74, 0.74, '#3c5a45') + leaf(-42, 0.98, '#2f4a3c') + leaf(44, 1, '#4b6c54') + leaf(-14, 1.22, '#3c5a45') + leaf(17, 1.12, '#2f4a3c') + fill('#fffdf8', 'M34 108H96L90 168H40z') + fill('#d8d0c1', 'M76 108H96L90 168H74z') + rect('#140b0c', 36, 124, 58, 4));
};
const seta = () => item(130, 150, 'seta', glow('halo-seta', 65, 62, 64) + fill('#fff0c4', 'M54 60H76L80 138H50z') + fill('#ffd98a', 'M68 60H76L80 138H70z') + fill('#d90429', 'M8 64C8 30 34 10 65 10S122 30 122 64C106 70 24 70 8 64z') + fill('#ee4a5f', 'M22 50C26 32 42 20 60 18C46 26 36 38 34 54z') + fill('#d90429', 'M40 138H90C94 138 98 142 98 150H32C32 142 36 138 40 138z'));
const jarron = () => item(110, 180, 'jarron',
  line('#8a6b4a', 2.2, 'M52 104C48 70 40 40 26 14M55 104C56 66 58 40 60 6M58 104C64 74 76 50 92 28')
  + [[26, 14], [32, 26], [37, 38], [42, 52], [60, 6], [59, 20], [58, 34], [57, 48], [92, 28], [83, 39], [75, 51], [69, 64]].map(([x, y], i) => dot(i % 2 ? '#e2b8a8' : '#d9a441', x, y, 6)).join('')
  + fill('#140b0c', 'M44 102H66V112C88 120 94 138 90 154C86 170 76 180 55 180S24 170 20 154C16 138 22 120 44 112z') + fill('#4a3a37', 'M44 112H50C36 126 32 148 40 172C28 168 22 162 20 154C16 138 22 120 44 112z'));
const tocadiscos = () => item(150, 112, 'tocadiscos',
  poly('#f6f2ea', [[18, 4], [132, 4], [138, 62], [12, 62]], 'opacity=".75"') + line('#a79c8c', 1.6, 'M18 4H132L138 62H12z') + `<ellipse cx="66" cy="64" rx="50" ry="13" fill="#140b0c"/><ellipse cx="66" cy="64" rx="34" ry="8.500" fill="none" stroke="#4a3a37"/><ellipse cx="66" cy="64" rx="15" ry="4" fill="#d90429"/>`
  + line('#a79c8c', 3.4, 'M124 60L92 68') + dot('#140b0c', 124, 60, 5) + rect('#d2aa78', 4, 72, 142, 32) + rect('#e6c79c', 4, 72, 142, 4) + dot('#140b0c', 120, 90, 6) + dot('#140b0c', 138, 90, 3) + rect('#140b0c', 16, 104, 14, 8) + rect('#140b0c', 120, 104, 14, 8));

export const THINGS = { calavera, banquero, tintero, planta, seta, jarron, tocadiscos };
