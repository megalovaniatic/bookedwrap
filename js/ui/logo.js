// El logo: tres cúpulas de bulbo en una sola tinta, cada una con su dibujo, y una estrella encima.
const p = (v) => Math.round(v * 100) / 100;
const CX = 60;

const star = (y, r) => `M${Array.from({ length: 10 }, (_, i) => {
  const a = ((i * 36 - 90) * Math.PI) / 180;
  const k = i % 2 ? r * 0.42 : r;
  return `${p(CX + k * Math.cos(a))} ${p(y + k * Math.sin(a))}`;
}).join('L')}z`;

const onion = (x, y, r) => {
  const at = (dx, dy) => `${p(x + dx * r)} ${p(y - dy * r)}`;
  return `M${at(-0.58, 0)}C${at(-1.22, 0.3)} ${at(-1.2, 1.04)} ${at(-0.52, 1.46)}C${at(-0.2, 1.66)} ${at(-0.05, 1.9)} ${at(0, 2.35)}C${at(0.05, 1.9)} ${at(0.2, 1.66)} ${at(0.52, 1.46)}C${at(1.2, 1.04)} ${at(1.22, 0.3)} ${at(0.58, 0)}z`;
};

const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const arch = (x, w, top, bottom) => `M${x} ${bottom}V${top + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${bottom}z`;
export const STAR = star(9, 9);
const DOMES = [[CX, 63, 20.5], [20, 88, 15.5], [100, 88, 15.5]];
const BODY = [
  rect(46, 66, 28, 5), rect(48, 74, 24, 46), arch(55, 10, 82, 104), // la torre del centro y su ventana
  rect(9, 91, 22, 4), rect(11, 98, 18, 22), rect(89, 91, 22, 4), rect(91, 98, 18, 22), // las de los lados
  arch(32, 13, 100, 120), arch(75, 13, 100, 120), // dos capillas
].join('');
/** Lo que se le quita a cada cúpula: giros, zigzag y gajos. */
const [swirl, zigzag, wedges] = DOMES.map(([x, y, r], i) => [
  () => [-1, 0, 1, 2].map((k) => { const o = k * r * 0.6 + r * 0.1; return `M${p(x - 1.3 * r)} ${p(y - o + r * 0.1)}Q${x} ${p(y - o - r * 0.25)} ${p(x + 1.3 * r)} ${p(y - o - r * 1.35)}`; }),
  () => [0.28, 0.8, 1.32].map((h) => `M${Array.from({ length: 13 }, (_, n) => `${p(x + (n - 6) * r * 0.33)} ${p(y - r * (h + (n % 2 ? 0.26 : 0)))}`).join('L')}`),
  () => [-1, -0.36, 0.36, 1].map((k) => `M${p(x + k * r * 0.4)} ${y + 2}Q${p(x + k * r * 1.2)} ${p(y - r * 0.8)} ${p(x + k * r * 0.12)} ${p(y - r * 1.62)}`),
][i]().join(''));
/** El dibujo sin la estrella. La máscara necesita un nombre distinto en cada copia. */
export const kremlinMark = (id) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><path fill="#fff" d="M0 0h120v120H0z"/><path fill="none" stroke="#000" stroke-width="3.2" d="${swirl}"/><path fill="none" stroke="#000" stroke-width="2.8" d="${zigzag}${wedges}"/></mask><path mask="url(#${id})" d="${DOMES.map((d) => onion(...d)).join('')}"/><path fill-rule="evenodd" d="${BODY}"/>`;

// El nombre: «booked» en Glacial, con dos lunas llenas en lugar de las oes.
export const NAME = { width: 311.2, height: 81.7, letters: 'M27.8 81.7Q22.7 81.7 18.1 79.6Q13.5 77.5 10.5 73.3L10.5 80.6L0 80.6L0 0L10.5 0L10.5 40.6Q13.8 36.3 18.2 34.2Q22.6 32.2 27.8 32.2Q34.5 32.2 39.6 35.4Q44.8 38.7 47.7 44.3Q50.6 49.9 50.6 56.9Q50.6 64.1 47.6 69.7Q44.7 75.3 39.6 78.5Q34.4 81.7 27.8 81.7ZM25.3 72.7Q32.1 72.7 36.1 68.2Q40.2 63.8 40.2 56.9Q40.2 50 36.1 45.6Q32 41.3 25.3 41.3Q18.6 41.3 14.5 45.7Q10.5 50.1 10.5 56.9Q10.5 63.9 14.6 68.3Q18.7 72.7 25.3 72.7ZM165.8 80.6L165.8 0L176.2 0L176.2 53.9L194.4 33.3L207.9 33.3L186.5 56.1L209.3 80.6L195.4 80.6L176.2 58.3L176.2 80.6L165.8 80.6ZM233.6 81.7Q225.8 81.7 219.9 78.5Q214.1 75.3 210.8 69.8Q207.5 64.2 207.5 57.2Q207.5 49.7 210.9 44Q214.4 38.4 220.2 35.3Q226 32.2 233.3 32.2Q240.2 32.2 245.9 35.2Q251.7 38.2 255.1 43.6Q258.5 49.1 258.5 56.6L258.5 60.1L218.6 60.1Q219.4 65.7 223.1 69.4Q226.8 73.2 233.4 73.2Q238.7 73.2 242 70.8Q245.3 68.5 246.7 65.3L257.7 65.3Q255.2 72.9 248.9 77.3Q242.6 81.7 233.6 81.7ZM233.1 40.6Q226.8 40.6 223.1 44.1Q219.5 47.7 218.7 52.9L247.6 52.9Q246.9 47.6 243.1 44.1Q239.3 40.6 233.1 40.6ZM283.5 81.7Q276.9 81.7 271.7 78.5Q266.6 75.3 263.6 69.7Q260.7 64.1 260.7 56.9Q260.7 49.9 263.6 44.3Q266.5 38.7 271.7 35.4Q276.8 32.2 283.5 32.2Q288.7 32.2 293.1 34.2Q297.5 36.3 300.8 40.6L300.8 0L311.2 0L311.2 80.6L300.8 80.6L300.8 73.3Q297.8 77.5 293.2 79.6Q288.6 81.7 283.5 81.7ZM286 72.7Q292.6 72.7 296.7 68.3Q300.8 63.9 300.8 56.9Q300.8 50.1 296.7 45.7Q292.7 41.3 286 41.3Q279.4 41.3 275.2 45.6Q271.1 50 271.1 56.9Q271.1 63.8 275.2 68.2Q279.3 72.7 286 72.7Z', moons: [[80.4, 56.9, 24.8], [135, 56.9, 24.8]] };

/** Coge el color del texto; la estrella puede ir aparte con `--estrella`. */
let copies = 0;
export const logo = (cls = '') => `<svg class="logo ${cls}" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path class="logo-estrella" d="${STAR}"/>${kremlinMark(`cupulas-${copies++}`)}</svg>`;

/** Las letras cogen el color del texto y las lunas, el de `--luna`. */
export const wordmark = () => `<svg class="nombre" viewBox="0 0 ${NAME.width} ${NAME.height}" aria-hidden="true" focusable="false"><path d="${NAME.letters}"/>${NAME.moons.map(([x, y, r]) => `<circle class="nombre-luna" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</svg>`;
