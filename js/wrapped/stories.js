// Las tarjetas del wrapped. Cada una cuenta una sola cosa.
import { fold } from '../catalog.js';
import { dec, list, num, plural } from '../lib/dom.js';
import { span, today } from '../lib/dates.js';
import { hash } from '../motifs.js';
import { PORTRAITS } from '../portraits.js';
import { leather } from '../ui/book.js';
import { standing } from '../levels.js';
import { C, H, M, W, checker, clip, disc, emblem, halftone, icon, jacket, jacketHeight, lying, moons, move, para, path, pill, rays, rect, rings, sizeFor, sticker, tape, text, title, uid, widthOf, wordmark } from './draw.js';

const { rojo, negro, hueso, nieve, rosa, granate, oro } = C;
const MID = W / 2;
const THE = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const faceOf = (name) => PORTRAITS.find((p) => p.group === 'autores' && fold(p.name) === fold(name))?.id;
const first = (s) => s[0].toUpperCase() + s.slice(1);

/** El marco común: fondo, firma abajo y descripción para quien no ve la tarjeta. */
function card(r, id, { bg, ink = negro, moon = rojo, say }, body) {
  const who = r.me.username ? `@${r.me.username}` : r.me.name;
  return {
    id, bg, ink, say,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Glacial, 'Century Gothic', sans-serif">${rect(bg, 0, 0, W, H)}${body}
      ${wordmark(M, 1782, 50, ink, moon)}${text([who, r.long].filter(Boolean).join('  '), W - M, 1826, 34, { fill: ink, weight: 600, anchor: 'end', track: -0.02, more: 'xml:space="preserve"' })}</svg>`,
  };
}

// ── 1. La portada ────────────────────────────────────────────────
function opening(r) {
  const name = r.me.name ? `${r.me.name}, ` : '';
  const say = `${name}esto es tu ${r.month ? r.name : `año ${r.year}`} en libros.`;
  if (!r.month) { // el año en cuatro bloques: los ceros son lunas
    const digits = r.name.split('');
    const cell = 456;
    const inks = [[rojo, nieve], [rosa, negro], [hueso, rojo], [nieve, negro]];
    const grid = digits.map((d, i) => {
      const x = M + (i % 2) * cell;
      const y = 560 + Math.floor(i / 2) * cell;
      const [bg, ink] = inks[i];
      return move('crece', i, rect(bg, x, y, cell, cell) + (d === '0' ? disc(ink, x + cell / 2, y + cell / 2, cell * 0.36) + disc(bg, x + cell * 0.63, y + cell * 0.4, cell * 0.26) : text(d, x + cell / 2, y + cell * 0.84, cell * 0.98, { fill: ink, anchor: 'middle' })));
    }).join('');
    const t = title(`${name}tu año ha sido de libro`, M, 200, { h: 320, lines: 2, max: 150, fill: nieve, i: 4 });
    return card(r, 'portada', { bg: negro, ink: nieve, say }, rays(granate, MID, 1010, 1500, 18) + t.svg + grid + tape('booked wrapped', 1566, -5, { bg: rojo, ink: nieve }));
  }
  const k = r.month - 1;
  const marks = ['luna', 'corazon', 'flor', 'pajaro', 'sol', 'barco', 'estrella', 'ojo', 'reloj', 'arbol', 'lagrima', 'gato'];
  // Cada mes, sus tintas: fondo, rayos, disco, emblema, detalle, letra y las dos cintas.
  const [bg, ray, coin, sign, spot, ink, one, two] = [
    [rojo, '#c40426', negro, rosa, rojo, nieve, negro, rosa], [rosa, '#ff8ab3', rojo, nieve, negro, negro, negro, rojo],
    [negro, '#2b0c12', hueso, rojo, negro, nieve, rojo, rosa], [hueso, '#e6dcc9', rojo, negro, rosa, negro, rosa, negro],
  ][(r.month + 3) % 4];
  const t = title(r.name, M, 190, { h: 330, lines: 1, max: 330, fill: ink, i: 2 });
  return card(r, 'portada', { bg, ink, moon: ink === nieve ? (bg === rojo ? negro : rojo) : rojo, say },
    rays(ray, MID, 1010, 1500, 20) + t.svg
    + move('gira', 0, disc(coin, MID, 1010, 410)) + move('crece', 1, emblem(marks[k], MID, 1010, 520, sign, spot))
    + tape(`${r.name} en libros`, 640, -6, { bg: one, ink: one === rosa ? negro : nieve, size: 58 })
    + tape('booked wrapped', 1450, -6, { bg: two, ink: two === rosa ? negro : nieve, size: 58, back: true })
    + title(r.me.name ? `${r.me.name}, así te ha ido` : 'Así te ha ido', M, 1590, { h: 130, lines: 1, max: 92, fill: ink, i: 5 }).svg);
}

// ── 2. Minutos ───────────────────────────────────────────────────
function minutes(r) {
  const hours = r.minutes / 60;
  const days = Math.floor(hours / 24);
  const rest = Math.round(hours - days * 24);
  const long = days ? `${plural(days, 'día', 'días')}${rest ? ` y ${plural(rest, 'hora', 'horas')}` : ''}` : hours < 1.5 ? 'alrededor de una hora' : `unas ${num(hours)} horas`;
  const s = num(r.minutes);
  const size = sizeFor(s, W - M * 2, 430);
  const train = r.minutes / (7 * 24 * 60); // el Transiberiano tarda unos siete días
  const joke = train >= 1 ? `Es el Transiberiano entero, de Moscú a Vladivostok, ${train >= 1.5 ? `${dec(train)} veces` : 'sin levantar la vista'}.`
    : r.minutes >= 2400 ? `El Transiberiano tarda siete días. Te has quedado leyendo en la litera hasta el kilómetro ${num(train * 9289)}.`
      : r.minutes >= 600 ? 'Lo que otra gente ha pasado buscando qué serie ver.' : 'Poco a poco. Oblómov tarda lo mismo en salir de la cama.';
  const y = 1010;
  return card(r, 'minutos', { bg: rosa, say: `Has pasado unos ${s} minutos leyendo: ${long}.` },
    halftone(rojo, 0, 0, W, 620, 46, { from: 0.95, to: 0.06 })
    + move('gira', 0, rings(W - 190, 430, [330, 248, 166, 84], [negro, rosa, negro, rojo]))
    + move('sube', 1, text('Has leído unos', M, y - size * 0.84, 74, { weight: 600 }))
    + move('sube', 2, text(s, M - size * 0.03, y, size, { fill: negro, more: `data-cuenta="${r.minutes}"` }))
    + move('sube', 3, text('minutos', M, y + 148, 168, { fill: rojo }))
    + move('izquierda', 5, pill(days ? `Son ${long}` : first(long), M, y + 218, 52, { bg: negro, ink: nieve }))
    + para(joke, M, y + 420, 50, 820, { i: 7 }).svg);
}

// ── 3. Libros terminados ─────────────────────────────────────────
function finished(r) {
  const n = r.done.length;
  const shown = r.done.slice(-14);
  const more = n - shown.length;
  const floor = 1690;
  const room = 900;
  const widths = shown.map((x) => 46 + Math.min(80, (x.book.pages ?? 250) / 12));
  const k = Math.min(1.5, room / widths.reduce((s, v) => s + v, 0));
  let y = floor;
  const few = n <= 4 && (() => { // con pocos, mejor sus portadas que una torre bajita
    const w = [470, 440, 380, 350][n - 1];
    const gap = n > 1 ? (W - M * 2 - w) / (n - 1) : 0;
    return r.done.map((x, i) => { const jh = jacketHeight(x.book, w); return move('cae', i * 2, jacket(x.book, n > 1 ? M + i * gap : MID - w / 2, floor - jh - 40 - (i % 2 ? 130 : 0), w, { turn: n > 1 ? [-5, 4, -3, 5][i] : 4, drop: 18 })); }).join('');
  })();
  const pile = few || shown.map((x, i) => {
    const h = widths[i] * k;
    y -= h;
    const w = 590 + (hash(x.bookId) % 130);
    return move('cae', i, lying(x.book, W - M - w + (hash(x.id) % 40) - 20 + (i % 2 ? -30 : 0), y, w, h));
  }).join('');
  const s = num(n);
  const size = Math.min(sizeFor(s, 500, 560), 560);
  return card(r, 'libros', { bg: hueso, say: `Has terminado ${plural(n, 'libro', 'libros')}: ${list(r.done.map((x) => x.book.title))}.` },
    move('gira', 0, disc(rojo, W - 60, 130, 440)) + halftone('#b30320', W - 330, 0, 330, 420, 36, { from: 0.9, to: 0.05 })
    + move('sube', 1, text(s, M - size * 0.04, 190 + size * 0.74, size, { fill: negro, more: `data-cuenta="${n}"` }))
    + title(n === 1 ? 'libro terminado' : 'libros terminados', M, 225 + size * 0.76, { w: 560, h: 220, lines: 2, max: 104, i: 2 }).svg
    + (more > 0 ? move('sube', 4, text(`y ${num(more)} más debajo`, M, floor - 20, 44, { weight: 600 })) : '')
    + pile + rect(negro, 0, floor, W, 18));
}

// ── 4. Páginas: el año es una muralla; el mes, un calendario de lunas ──
function wall(r) {
  const s = num(r.pages);
  const size = sizeFor(s, 800, 330);
  const max = Math.max(...r.bars.map((b) => b.pages), 1);
  const base = 1600;
  const step = W / 12;
  const best = r.bars.findIndex((b) => b.pages === max);
  const war = r.pages / 1225;
  const towers = r.bars.map((b, i) => {
    const h = 70 + (b.pages / max) * 490;
    const x = i * step;
    const w = step - 10;
    const ink = i === best ? rojo : negro;
    const star = `M${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((q) => { const a = (q * 36 - 90) * Math.PI / 180; const rr = q % 2 ? 13 : 31; return `${(x + step / 2 + rr * Math.cos(a)).toFixed(1)} ${(base - h - 118 + rr * Math.sin(a)).toFixed(1)}`; }).join('L')}z`;
    return move('brota', i * 0.5, path(ink, `M${x + 5} ${base}V${base - h}h${w}V${base}z M${x + 14} ${base - h - 6}L${x + step / 2} ${base - h - 96}L${x + step - 14} ${base - h - 6}z`)
      + (i === best ? path(rosa, star) : '')
      + (b.pages ? [0.2, 0.42, 0.64].filter((q) => h * (1 - q) > 90).map((q) => path(i === best ? nieve : '#ffdd9c', `M${x + step / 2 - 11} ${base - h + h * q + 40}v-24a11 11 0 0 1 22 0v24z`)).join('') : ''))
      + move('sube', 6 + i * 0.3, text(THE[i].slice(0, 1).toUpperCase(), x + step / 2, base + 62, 42, { weight: 700, anchor: 'middle', fill: i === best ? rojo : nieve }));
  }).join('');
  return card(r, 'paginas', { bg: hueso, ink: nieve, moon: rojo, say: `Has leído ${s} páginas. El mes con más lectura fue ${THE[best]}.` },
    rect(negro, 0, base, W, H - base) + move('gira', 0, disc(rosa, 935, 640, 190))
    + move('sube', 1, text(s, M - size * 0.03, 200 + size * 0.74, size, { fill: rojo, more: `data-cuenta="${r.pages}"` }))
    + title('páginas', M, 225 + size * 0.76, { w: 700, h: 150, lines: 1, max: 150, i: 2 }).svg
    + para(war >= 1 ? `Como leerte «Guerra y paz» ${war >= 1.95 ? `${dec(war)} veces` : 'de cabo a rabo'}. Tu mes más intenso: ${THE[best]}, con ${num(max)} páginas.` : `Tu mes más intenso: ${THE[best]}, con ${num(max)} páginas.`, M, 470 + size * 0.76, 44, 620, { i: 4 }).svg
    + towers);
}
function calendar(r) {
  const s = num(r.pages);
  const size = sizeFor(s, 640, 330);
  const max = Math.max(...r.bars.map((b) => b.pages), 1);
  const lead = (new Date(r.year, r.month - 1, 1).getDay() + 6) % 7;
  const step = (W - M * 2) / 7;
  const top = 850;
  const rows = Math.ceil((lead + r.bars.length) / 7);
  const pitch = Math.min(step, 830 / rows);
  const cells = r.bars.map((b, i) => {
    const x = M + ((lead + i) % 7) * step + step / 2;
    const y = top + Math.floor((lead + i) / 7) * pitch + pitch / 2;
    const big = pitch * 0.46;
    const rad = b.on ? big * (0.5 + 0.5 * Math.sqrt(b.pages / max)) : big * 0.16;
    return move('crece', 2 + i * 0.12, disc(b.on ? (b.ends ? rosa : nieve) : '#e8647c', x, y, rad)
      + (b.on ? text(String(b.day), x, y + rad * 0.26, rad * 0.76, { anchor: 'middle', fill: negro, weight: 700 }) : ''));
  }).join('');
  return card(r, 'paginas', { bg: rojo, ink: nieve, moon: negro, say: `Has leído ${s} páginas en ${plural(r.readingDays, 'día', 'días')}, con una racha de ${r.streak}.` },
    move('gira', 0, disc(negro, W - 60, 240, 380)) + halftone('#3a1218', W - 440, 0, 440, 620, 36, { from: 0.2, to: 0.9 })
    + move('sube', 1, text(s, M - size * 0.03, 190 + size * 0.74, size, { fill: nieve, more: `data-cuenta="${r.pages}"` }))
    + title('páginas', M, 215 + size * 0.76, { w: 560, h: 130, lines: 1, max: 126, fill: nieve, i: 2 }).svg
    + para(`${first(plural(r.readingDays, 'día', 'días'))} con un libro abierto${r.streak > 2 ? ` y una racha de ${num(r.streak)} seguidos` : ''}.${r.bars.some((b) => b.ends) ? ' En rosa, los días que terminaste uno.' : ''}`, M, 420 + size * 0.76, 42, 860, { fill: nieve, i: 3 }).svg
    + cells);
}

// ── 5 y 6. Autor del año ─────────────────────────────────────────
function quiz(r) {
  const [best, ...others] = r.authors;
  const options = [best, ...others.slice(0, 2)].sort((a, b) => hash(a.name + r.id) - hash(b.name + r.id));
  const ask = `¿Quién te ha robado ${r.month ? r.name : 'el año'}?`;
  const t = title(ask, M, 210, { h: 620, lines: 4, max: 190, lh: 1.02, fill: nieve });
  return {
    ...card(r, 'pregunta', { bg: negro, ink: nieve, say: `${ask} Elige una opción.` },
      rays('#26090f', MID, 1300, 1500, 16) + t.svg + move('late', 3, text('?', 900, 1010, 620, { fill: rojo, anchor: 'middle', more: 'transform="rotate(14 900 820)" opacity=".9"' }))),
    quiz: { options: options.map((o) => o.name), answer: best.name },
  };
}
function author(r) {
  const a = r.authors[0];
  const face = faceOf(a.name);
  const t = title(a.name, M, 1130, { h: 330, lines: 2, max: 190, fill: nieve, i: 3 });
  const books = [...new Set(a.books.map((b) => b.title))];
  const who = face ? icon(face, MID - 260, 350, 520)
    : `${disc(rosa, MID, 690, 300)}${text(a.name.split(' ').at(-1)[0], MID, 690 + 165, 470, { anchor: 'middle', fill: negro })}`;
  return card(r, 'autor', { bg: rojo, ink: nieve, moon: negro, say: `Tu autor o autora ${r.month ? 'del mes' : 'del año'} es ${a.name}, con ${plural(a.n, 'libro', 'libros')}.` },
    rays(negro, MID, 690, 1500, 22, { width: 0.42 }) + move('gira', 0, disc(nieve, MID, 690, 400)) + move('crece', 1, who)
    + path(rojo, `M0 1095H${W}V${H}H0z`)
    + move('izquierda', 2, pill(r.month ? 'Tu firma del mes' : 'Tu firma del año', M, 1000, 46, { bg: negro, ink: nieve }))
    + t.svg + para(a.n > 1 ? `${num(a.n)} libros${a.pages ? ` y ${num(a.pages)} páginas` : ''}: ${list(books.slice(0, 4))}.` : `Le bastó un libro: ${books[0]}${a.pages ? `, ${num(a.pages)} páginas` : ''}.`, M, t.bottom + 80, 44, 900, { fill: nieve, i: 5, max: 4 }).svg
    + sticker(a.n > 2 ? ['amor', 'verdadero'] : a.n > 1 ? ['repites,', 'eh'] : ['flechazo'], 900, 330, 150, { bg: rosa, turn: 12 }));
}

// ── 7. Género ────────────────────────────────────────────────────
function genre(r) {
  const [best, ...rest] = r.genres;
  const t = title(best.name, M, 230, { h: 560, lines: 3, max: 250, fill: negro, i: 1 });
  const max = Math.max(...r.genres.map((g) => g.n));
  const rows = [best, ...rest.slice(0, 4)];
  const top = 1130;
  const lane = Math.min(118, 560 / rows.length);
  const inks = [[negro, nieve], [rojo, nieve], [nieve, negro], [granate, nieve], [hueso, negro]];
  const track = rows.map((g, i) => {
    const size = lane * 0.42;
    const w = Math.max(widthOf(g.name, size, 600, -0.03) + 170, (g.n / max) * (W - M));
    const [bg, ink] = inks[i];
    const y = top + i * lane;
    return move('izquierda', 3 + i, rect(bg, -60, y, w + 60, lane - 12, `rx="${(lane - 12) / 2}"`) + text(g.name, M, y + lane * 0.57, size, { fill: ink, weight: 600, track: -0.03 }) + text(num(g.n), w - lane * 0.4, y + lane * 0.57, size, { fill: ink, anchor: 'end' }));
  }).join('');
  return card(r, 'genero', { bg: rosa, say: `Tu género favorito ha sido ${best.name.toLowerCase()}. ${rest.length ? `Después, ${list(rest.slice(0, 4).map((g) => g.name.toLowerCase()))}.` : ''}` },
    checker('#ff8ab3', 0, 0, 108, 10, 9) + move('gira', 0, disc(rojo, 930, 900, 190)) + move('gira', 1, path(negro, 'M740 900a190 190 0 0 1 380 0z'))
    + t.svg + move('izquierda', 2, pill(best.mote, M, t.bottom + 56, 48, { bg: rojo, ink: nieve }))
    + para(best.guino, M, t.bottom + 226, 44, 600, { i: 3, max: 4 }).svg + track);
}

// ── 8. Emociones ─────────────────────────────────────────────────
function feelings(r) {
  const [a, b, c] = r.emotions;
  const t = title(a.name, M, 1138, { h: 260, lines: 1, max: 270, fill: nieve, i: 3 });
  const others = [b, c].filter(Boolean);
  return card(r, 'emociones', { bg: granate, ink: nieve, moon: rosa, say: `Lo que más has sentido es ${list(r.emotions.slice(0, 3).map((e) => e.name.toLowerCase()))}.` },
    halftone('#8d1226', 0, 0, W, 1000, 54, { from: 0.15, to: 0.95 }) + move('gira', 0, disc(rojo, MID, 640, 400)) + move('late', 1, emblem(a.motif, MID, 640, 540, nieve, negro))
    + move('sube', 2, text('Sobre todo, has sentido', M, 1100, 56, { fill: rosa, weight: 600 })) + t.svg
    + para(`${r.done.length > 1 ? `En ${num(a.n)} de tus ${num(r.done.length)} libros.` : 'Con un solo libro ha bastado.'}${others.length ? ' Y también:' : ''}`, M, t.bottom + 62, 46, 900, { fill: nieve, i: 4 }).svg
    + others.map((e, i) => move('crece', 6 + i, `${rect(i ? rosa : negro, M + i * 466, 1510, 446, 160, 'rx="80"')}${emblem(e.motif, M + i * 466 + 86, 1590, 92, i ? negro : rosa, i ? rojo : nieve)}${text(e.name, M + i * 466 + 156, 1606, sizeFor(e.name, 250, 48, 600, -0.03), { fill: i ? negro : nieve, weight: 600, track: -0.03 })}`)).join(''));
}

// ── 9. El favorito ───────────────────────────────────────────────
function favourite(r) {
  const { book: b, rating, band } = r.best;
  const w = Math.min(520, 800 * (b.ratio ?? 0.66));
  const h = jacketHeight(b, w);
  const y = 600;
  const line = band ? `«${band}»` : 'Le pusiste la nota más alta y no diste explicaciones.';
  return card(r, 'favorito', { bg: hueso, say: `Tu libro ${r.month ? 'del mes' : 'del año'} es ${b.title}, de ${b.author}${rating ? `, con un ${dec(rating)} de 5` : ''}.` },
    path(rojo, `M0 760L${W} 480V1330L0 1500z`) + halftone('#b30320', 0, 1030, W, 430, 40, { from: 0.05, to: 0.6 })
    + title(r.month ? 'El libro del mes' : 'El libro del año', M, 200, { h: 250, lines: 2, max: 170, i: 1 }).svg
    + move('cae', 2, jacket(b, MID - w / 2 + 40, y, w, { turn: 5, shadow: negro, drop: 24 }))
    + (rating ? sticker([dec(rating), 'de 5'], 220, 780, 150, { bg: rosa, turn: -12 }) : '')
    + move('sube', 5, text(clip(b.title, W - M * 2, 66, 700, -0.04), M, y + h + 140, 66, { track: -0.04 }))
    + para(line, M, y + h + 214, 42, 880, { i: 6, max: 2 }).svg);
}

// ── 10. El recibo ────────────────────────────────────────────────
function receipt(r) {
  const x = 120;
  const w = W - 240;
  const rows = [];
  const add = (label, read, fact) => { if (read) rows.push([label, read.book.title, fact]); };
  add('El más gordo', r.longest, r.longest && `${num(r.longest.book.pages)} págs.`);
  add('El más corto', r.shortest?.id !== r.longest?.id ? r.shortest : null, r.shortest && `${num(r.shortest.book.pages)} págs.`);
  add('Te lo bebiste', r.fastest, r.fastest && plural(r.fastest.days, 'día', 'días'));
  add('Os tomasteis vuestro tiempo', r.slowest?.id !== r.fastest?.id ? r.slowest : null, r.slowest && plural(r.slowest.days, 'día', 'días'));
  add('No hubo química', r.worst, r.worst && `${dec(r.worst.rating)} de 5`);
  if (r.oldest) rows.push(['El más antiguo', r.oldest.book.title, r.oldest.book.year < 0 ? `${-r.oldest.book.year} a. C.` : String(r.oldest.book.year)]);
  const top = 560;
  const lane = 146;
  const bottom = top + rows.length * lane + 210;
  const teeth = 20;
  const zig = Array.from({ length: teeth }, (_, i) => `L${(x + w - ((i + 0.5) * w) / teeth).toFixed(1)} ${bottom + 26}L${(x + w - ((i + 1) * w) / teeth).toFixed(1)} ${bottom}`).join('');
  const head = title('El recibo', x + 50, 220, { w: w - 100, h: 190, lines: 1, max: 190, i: 1 });
  return card(r, 'recibo', { bg: rojo, ink: nieve, moon: negro, say: `El recibo. ${rows.map(([a, b, c]) => `${a}: ${b}, ${c}`).join('. ')}.` },
    checker('#c40426', 0, 0, 120, 9, 16)
    + move('imprime', 0, `${path(negro, `M${x + 22} 152H${x + w + 22}V${bottom + 30}H${x + 22}z`, 'opacity=".35"')}${path(nieve, `M${x} 130H${x + w}V${bottom}${zig}z`)}${head.svg}
      ${text(`${first(r.long)}, para ${r.me.name || 'ti'}`, x + 54, 480, 38, { weight: 500, track: -0.02 })}
      ${rows.map(([a, b, c], i) => { const y = top + i * lane; return rect(negro, x + 54, y - 26, w - 108, 3) + text(a, x + 54, y + 30, 34, { weight: 500, track: -0.02, fill: '#685c54' }) + text(clip(b, w - 360, 46), x + 54, y + 84, 46, { weight: 600, track: -0.03 }) + text(c, x + w - 54, y + 84, 46, { weight: 700, anchor: 'end', track: -0.03, fill: rojo }); }).join('')}
      ${rect(negro, x + 54, bottom - 190, w - 108, 8)}${text('Total', x + 54, bottom - 92, 70, { track: -0.04 })}${text(`${num(r.pages)} páginas`, x + w - 54, bottom - 92, 70, { anchor: 'end', track: -0.04 })}`));
}

// ── 11. Edad lectora ─────────────────────────────────────────────
function age(r) {
  const years = r.year - r.born;
  const s = String(r.born);
  const t = `${years}`;
  const size = sizeFor(t, 640, 620);
  const era = r.born < 1800 ? 'Escribes con pluma y te escandaliza el café.' : r.born < 1880 ? 'Tienes corsé, dos duelos pendientes y opiniones sobre el samovar.' : r.born < 1930 ? 'Vas en tranvía, fumas en los entierros y el siglo te parece ruidoso.' : r.born < 1980 ? 'Todavía marcas los números con el dedo en la rueda.' : 'Tienes wifi, pero el corazón en papel.';
  return card(r, 'edad', { bg: negro, ink: nieve, say: `Tu edad lectora es ${plural(years, 'año', 'años')}: la mitad de lo que has leído es de ${s} o antes.` },
    rays('#260a10', MID, 960, 1500, 26) + move('gira', 0, rings(MID, 880, [470, 390, 310], [rojo, negro, rojo]))
    + title('Tu edad lectora', M, 200, { h: 160, lines: 1, max: 150, fill: nieve, i: 1 }).svg
    + move('crece', 3, text(t, MID, 880 + size * 0.36, size, { fill: rosa, anchor: 'middle', more: `data-cuenta="${years}"` }))
    + move('sube', 5, text(`Tu alma lectora nació en ${s}`, M, 1480, sizeFor(`Tu alma lectora nació en ${s}`, W - M * 2, 74, 700, -0.04), { fill: nieve, track: -0.04 }))
    + para(`Ese es el año que parte en dos lo que has leído. ${era}`, M, 1560, 42, 880, { fill: hueso, i: 6, max: 3 }).svg);
}

// ── 12. A medias ─────────────────────────────────────────────────
function halfway(r) {
  const items = r.half.slice(0, 3);
  const n = r.half.length;
  const lane = 1130 / Math.max(2, items.length);
  if (n === 1) {
    const x = items[0];
    const w = 520;
    const h = jacketHeight(x.book, w);
    const top = 470;
    const t = title(x.book.title, M, top + h + 70, { h: 150, lines: 2, max: 96, i: 4 });
    const left = x.part === null ? '' : `${num(x.part * 100)} %`;
    const days = x.start ? span(x.start, r.going ? today() : r.end) : null;
    return card(r, 'medias', { bg: nieve, say: `Tienes un libro a medias: ${x.book.title}${left ? `, al ${left}` : ''}.` },
      path(rosa, `M0 0H${W}V900L0 1180z`) + halftone(rojo, 0, 0, W, 360, 44, { from: 0.75, to: 0.04 })
      + move('sube', 1, rect(negro, 0, 190, W, 190) + text('Uno a medias', MID, 322, 124, { fill: nieve, anchor: 'middle' }))
      + move('cae', 2, jacket(x.book, MID - w / 2, top, w, { turn: -4, drop: 24 }))
      + (left ? sticker([left], 880, top + 170, 150, { bg: rojo, ink: nieve, turn: 10 }) : '')
      + t.svg + para([x.page && `Por la página ${num(x.page)} de ${num(x.book.pages)}.`, days && `${first(plural(days, 'día', 'días'))} entre manos.`].filter(Boolean).join(' ') || 'Esperando su momento.', M, t.bottom + 62, 42, 900, { i: 5, max: 2 }).svg
      + (x.part === null ? '' : move('izquierda', 6, rect('#e4dccb', M, 1690, W - M * 2, 34, 'rx="17"') + rect(rojo, M, 1690, Math.max(34, (W - M * 2) * x.part), 34, 'rx="17"'))));
  }
  return card(r, 'medias', { bg: nieve, say: `${n === 1 ? 'Tienes un libro a medias' : `Tienes ${num(n)} libros a medias`}: ${list(r.half.map((x) => x.book.title))}.` },
    path(rosa, `M0 0H${W}V470L0 640z`) + halftone(rojo, 620, 0, 460, 420, 38, { from: 0.9, to: 0.1 })
    + title(n === 1 ? 'Uno a medias' : `${num(n)} a medias`, M, 190, { h: 300, lines: 1, max: 210, i: 1 }).svg
    + items.map((x, i) => {
      const y = 620 + i * lane;
      const w = Math.min(230, (lane - 80) * 0.64);
      const tx = M + w + 60;
      const full = W - M - tx;
      const days = x.start ? span(x.start, r.going ? today() : r.end) : null;
      const size = Math.min(60, Math.max(40, sizeFor(x.book.title, full, 60, 700, -0.04)));
      const name = para(x.book.title, tx, y + 60, size, full, { weight: 700, lh: 1.04, i: 3 + i, max: 2 });
      return move('cae', 2 + i, jacket(x.book, M, y, w, { turn: -3 + i * 3, shadow: negro, drop: 12 })) + name.svg
        + para(x.page ? `Por la página ${num(x.page)} de ${num(x.book.pages)}` : days ? `${plural(days, 'día', 'días')} entre manos` : 'Esperando su momento', tx, name.bottom + 62, 38, full, { i: 4 + i, max: 2 }).svg
        + (x.part === null ? '' : move('izquierda', 5 + i, rect('#e4dccb', tx, name.bottom + 96, full, 30, 'rx="15"') + rect(rojo, tx, name.bottom + 96, Math.max(30, full * x.part), 30, 'rx="15"')));
    }).join('')
    + (n > 3 ? text(`y ${num(n - 3)} más`, W - M, 1720, 40, { anchor: 'end', weight: 600 }) : ''));
}

// ── 13. Tu personaje, en cromo ───────────────────────────────────
function character(r) {
  const c = r.cast;
  const x = 130;
  const y = 400;
  const w = W - 260;
  const h = 1270;
  const t = title(c.name, x + 60, y + 780, { w: w - 120, h: 170, lines: 1, max: 130, i: 3 });
  return card(r, 'personaje', { bg: rojo, ink: nieve, moon: rojo, say: `${r.month ? 'Este mes' : 'Este año'} serías ${c.name}, de ${c.from}. ${c.line}` },
    rays(rosa, MID, 900, 1500, 24, { width: 0.5 })
    + move('sube', 0, rect(negro, 0, 170, W, 170) + text(r.month ? 'Este mes serías' : 'Este año serías', MID, 284, 92, { fill: nieve, anchor: 'middle' }))
    + move('voltea', 1, `<g transform="rotate(-2 ${MID} ${y + h / 2})">${rect(negro, x + 20, y + 20, w, h, 'rx="44"')}${rect(nieve, x, y, w, h, 'rx="44"')}${rect(negro, x + 34, y + 34, w - 68, 700, 'rx="24"')}
      ${rays(granate, MID, y + 384, 330, 20)}${icon(c.icon, MID - 250, y + 72, 500)}</g>`)
    + rect(negro, 0, 1726, W, H - 1726) + t.svg + move('sube', 4, text(`de «${c.from}»`, x + 62, t.bottom + 46, 40, { weight: 500, track: -0.02, fill: '#685c54' }))
    + para(c.line, x + 62, t.bottom + 128, 42, w - 124, { i: 5, max: 4 }).svg);
}

// ── 14. Tu año como novela ───────────────────────────────────────
function novel(r) {
  const x = 190;
  const y = 440;
  const w = 720;
  const h = 1130;
  const face = { fill: oro, weight: 600, anchor: 'middle', w: w - 200 };
  const t = title(r.novel.replace(/(?<=^|\s)(la|el|lo|en|al|y|a|los|las|de|del)\s/gi, '$1\u00a0'), x + 100, y + 190, { ...face, h: 440, lines: 4, max: 120, lh: 1.02, i: 2 });
  const shade = uid('piel');
  const by = r.me.name || 'Ti';
  return card(r, 'novela', { bg: rosa, say: `Si ${r.month ? r.name : 'tu año'} fuera una novela se titularía «${r.novel}».` },
    checker('#ff8ab3', 0, 0, 108, 10, 18)
    + title(r.month ? `Si ${r.name} fuera una novela` : 'Si tu año fuera una novela', M, 190, { h: 200, lines: 2, max: 110, i: 0 }).svg
    + move('cae', 1, `<defs><linearGradient id="${shade}"><stop stop-color="#000" stop-opacity=".45"/><stop offset=".05" stop-color="#fff" stop-opacity=".16"/><stop offset=".1" stop-color="#000" stop-opacity=".3"/><stop offset=".16" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>
      <g transform="rotate(2 ${MID} 1000)">${rect(negro, x + 34, y + 34, w, h)}${rect('#f0dfb4', x + 14, y + 14, w, h)}${rect(leather(r.novel), x, y, w, h)}${rect(`url(#${shade})`, x, y, w, h)}
      <rect x="${x + 84}" y="${y + 46}" width="${w - 130}" height="${h - 92}" fill="none" stroke="${oro}" stroke-width="7"/><rect x="${x + 102}" y="${y + 64}" width="${w - 166}" height="${h - 128}" fill="none" stroke="${oro}" stroke-width="2.500"/>
      ${emblem(r.emotions[0].motif, x + w / 2 + 20, y + h - 330, 190, oro, C.oroHondo)}${text(by, x + w / 2 + 20, y + h - 130, sizeFor(by, w - 260, 56, 600, -0.02), { fill: oro, weight: 600, anchor: 'middle', track: -0.02 })}</g>`)
    + `<g transform="rotate(2 ${MID} 1000) translate(20 0)">${t.svg}</g>`
    + sticker(['léela', 'ya'], 900, 1560, 130, { bg: rojo, ink: nieve, turn: 10, i: 5 }));
}

// ── 15. El resumen para compartir ────────────────────────────────
function summary(r) {
  const tile = (bg, x, y, w, h, i, body) => move('crece', i, `<g>${rect(bg, x, y, w, h)}${body}</g>`);
  const x2 = 560;
  const left = x2 - M - 16;
  const right = W - M - x2;
  const label = (s, x, y, fill) => text(s, x, y, 34, { fill, weight: 600, track: -0.02 });
  const fit = (s, w, max) => sizeFor(s, w, max);
  const a = r.authors[0];
  const g = r.genres[0];
  const e = r.emotions[0];
  const b = r.best?.book;
  const head = title(r.month ? first(r.long) : `Mi ${r.year}`, M, 150, { w: 730, h: 200, lines: 1, max: 190, fill: nieve });
  const mins = num(r.minutes);
  const books = num(r.done.length);
  const pages = num(r.pages);
  const jw = b ? Math.min(right - 60, 430 * Math.min(0.8, Math.max(0.56, b.ratio ?? 0.66))) : 0;
  return card(r, 'resumen', { bg: negro, ink: nieve, say: `Resumen: ${plural(r.done.length, 'libro', 'libros')}, ${pages} páginas y unos ${mins} minutos leyendo.${a ? ` Autor o autora: ${a.name}.` : ''}${g ? ` Género: ${g.name}.` : ''}` },
    move('crece', 0, icon(r.me.icon, W - M - 150, 130, 150)) + head.svg + text(standing().title, M, 380, 42, { fill: rosa, weight: 600, track: -0.02 })
    + tile(rosa, M, 430, W - M * 2, 300, 1, label('minutos leyendo', M + 36, 690, negro) + text(mins, M + 30, 628, fit(mins, W - M * 2 - 80, 230), { fill: negro }))
    + tile(rojo, M, 746, left, 270, 2, label(r.done.length === 1 ? 'libro terminado' : 'libros terminados', M + 32, 980, nieve) + text(books, M + 26, 920, fit(books, left - 60, 190), { fill: nieve }))
    + tile(hueso, M, 1032, left, 270, 3, label('páginas', M + 32, 1266, negro) + text(pages, M + 26, 1206, fit(pages, left - 60, 190), { fill: rojo }))
    + tile(nieve, x2, 746, right, 556, 4, b ? `${label(r.month ? 'libro del mes' : 'libro del año', x2 + 30, 1270, negro)}${jacket(b, x2 + (right - jw) / 2, 780, jw, { drop: 10 })}` : label('A medias todavía', x2 + 30, 1030, negro))
    + tile(granate, M, 1318, W - M * 2, 196, 5, a ? `${label(r.month ? 'mi firma del mes' : 'mi firma del año', M + 32, 1478, rosa)}${text(a.name, M + 30, 1418, fit(a.name, W - M * 2 - 70, 88), { fill: nieve })}` : label('Sin autor favorito, de momento', M + 32, 1430, nieve))
    + tile(hueso, M, 1530, left, 196, 6, g ? `${label('género', M + 32, 1690, rojo)}${text(g.name, M + 30, 1628, fit(g.name, left - 64, 72), { fill: negro })}` : '')
    + tile(rosa, x2, 1530, right, 196, 7, e ? `${label('he sentido', x2 + 30, 1690, negro)}${text(e.name, x2 + 28, 1628, fit(e.name, right - 60, 72), { fill: negro })}` : ''));
}

/** Las tarjetas que tocan: las que no tienen nada que contar no salen. */
export function stories(r) {
  const n = r.done.length;
  return [
    opening(r),
    r.minutes && minutes(r),
    n && finished(r),
    r.pages && (r.month ? calendar(r) : wall(r)),
    r.authors.length > 2 && quiz(r),
    r.authors.length && author(r),
    r.genres.length && genre(r),
    r.emotions.length && feelings(r),
    n > 1 && r.best && favourite(r),
    !r.month && n > 3 && receipt(r),
    !r.month && r.born && age(r),
    r.half.length && halfway(r),
    r.novel && novel(r),
    r.cast && character(r),
    summary(r),
  ].filter(Boolean);
}
