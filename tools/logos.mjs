// Vuelve a crear los archivos del logo (img/*.svg) a partir de js/ui/logo.js: node tools/logos.mjs
import { writeFile } from 'node:fs/promises';
import { STAR, KREMLIN, NAME } from '../js/ui/logo.js';

const RED = '#d90429', BLACK = '#140b0c', BONE = '#f3eee4';
const mark = (fill, star = fill) => `<path fill="${star}" d="${STAR}"/><path fill="${fill}" fill-rule="evenodd" d="${KREMLIN}"/>`;
const name = (letters, moons) => `<path fill="${letters}" d="${NAME.letters}"/>${NAME.moons.map(([x, y, r]) => `<circle fill="${moons}" cx="${x}" cy="${y}" r="${r}"/>`).join('')}`;
const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>\n`;
const whole = (icon, letters, moons) => svg(`0 0 ${150 + Math.ceil(NAME.width)} 120`, `${mark(icon)}<g transform="translate(150 ${120 - NAME.height})">${name(letters, moons)}</g>`);
const files = {
  // Solo el Kremlin
  'logo-rojo.svg': svg('0 0 120 120', mark(RED)), // el principal
  'logo-negro.svg': svg('0 0 120 120', mark(BLACK)),
  'logo-negro-y-rojo.svg': svg('0 0 120 120', mark(BLACK, RED)),
  'logo-hueso.svg': svg('0 0 120 120', mark(BONE)), // para fondos rojos o negros
  // Con el nombre
  'booked.svg': whole(RED, BLACK, RED),
  'booked-sobre-negro.svg': whole(RED, BONE, RED),
  'booked-sobre-rojo.svg': whole(BONE, BONE, BLACK),
  // El icono es una ventana roja con el Kremlin dentro
  'icono.svg': svg('0 0 160 160', `<path fill="${RED}" d="M0 160V80a80 80 0 0 1 160 0v80z"/><g transform="translate(26 36) scale(.9)">${mark(BONE)}</g><path fill="${BLACK}" d="M0 146h160v14H0z"/>`),
  'icono-app.svg': svg('0 0 160 160', `<path fill="${RED}" d="M0 0h160v160H0z"/><g transform="translate(29 30) scale(.85)">${mark(BONE)}</g>`),
};
for (const [file, body] of Object.entries(files)) await writeFile(new URL(`../img/${file}`, import.meta.url), body);
console.log(Object.keys(files).join(', '));
