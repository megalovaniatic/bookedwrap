// El perfil: quién eres sobre un muro con tus portadas, y tres pestañas (resumen, nivel y ajustes).
import * as account from '../account.js';
import { APP } from '../config.js';
import { LEVELS, WORTH, standing } from '../levels.js';
import { EMOTION } from '../data/tags.js';
import { GENRE } from '../data/genres.js';
import { portrait } from '../portraits.js';
import { $, $$, on, esc, num, dec, plural, toast, download } from '../lib/dom.js';
import { MONTHS, today } from '../lib/dates.js';
import { motif, paperURL } from '../motifs.js';
import { cover, rating } from '../ui/book.js';
import { dialog } from '../ui/dialog.js';
import * as store from '../store.js';

// ── Cabecera ─────────────────────────────────────────────────────
const TABS = [['', 'Resumen'], ['nivel', 'Nivel'], ['ajustes', 'Ajustes']];
const tabOf = (params) => (TABS.some(([id]) => id === params?.[0]) ? params[0] : '');
const unique = (reads) => [...new Map(reads.map((r) => [r.bookId, store.book(r.bookId)])).values()];

/** El fondo está hecho con las portadas de tus libros, en rojo y negro. */
function wall() {
  const mine = [...unique(store.reads()), ...store.shelf('leyendo').map((e) => e.book), ...store.shelf('pendientes').map((e) => e.book)];
  if (mine.length < 4) return `<div class="yo-muro yo-muro-vacio" style='background-image:${paperURL({ cols: 8, rows: 4, motifs: ['estrella', 'luna', 'pajaro', 'llama', 'barco', 'flor', 'ojo', 'gato'] })}' aria-hidden="true"></div>`;
  const row = (r) => Array.from({ length: 16 }, (_, i) => cover(mine[(i + r * 5) % mine.length])).join('');
  return `<div class="yo-muro" aria-hidden="true"><div class="yo-muro-filas">${[0, 1, 2].map((r) => `<div>${row(r)}</div>`).join('')}</div></div>`;
}

function hero() {
  const p = store.profile();
  const s = standing();
  const reads = store.reads();
  const pages = reads.reduce((sum, r) => sum + (store.book(r.bookId).pages ?? 0), 0);
  const known = p.username || store.isDemo();
  const figures = [
    [num(reads.length), reads.length === 1 ? 'libro' : 'libros'],
    [num(pages), 'páginas'],
    [num(s.reviews), s.reviews === 1 ? 'reseña' : 'reseñas'],
  ];
  const name = p.name || 'Tu perfil';
  return `<section class="yo">
    ${wall()}
    <div class="yo-fila">
      <div class="yo-retrato">${portrait(p.icon)}</div>
      <div class="yo-texto">
        <h1 class="${name.length > 14 ? 'yo-largo' : ''}">${esc(name)}</h1>
        <p class="yo-firma">${p.username ? `<span>@${esc(p.username)}</span>` : ''}<a href="#/perfil/nivel"><b data-titulo>${esc(s.title)}</b></a></p>
        <p class="yo-bio">${esc(p.bio || (known ? 'Aún no has escrito nada sobre ti.' : 'Elige icono, nombre de usuario y lo que te gusta leer. Lo que ya hayas apuntado se viene contigo.'))}</p>
        <p class="acciones">${known ? '<a class="btn claro" href="#/crear-perfil">Editar perfil</a>' : '<a class="btn claro" href="#/crear-perfil">Crear perfil</a><a class="btn yo-entrar" href="#/entrar">Entrar</a>'}</p>
      </div>
    </div>
    <div class="yo-base"><nav class="yo-pestanas" aria-label="Tu perfil">${TABS.map(([id, label]) => `<a href="#/perfil${id ? `/${id}` : ''}" data-pestana="${id}">${label}</a>`).join('')}</nav>
      ${reads.length ? `<dl class="yo-cifras">${figures.map(([n, what]) => `<div><dt>${what}</dt><dd>${n}</dd></div>`).join('')}</dl>` : ''}</div>
  </section>`;
}

// ── Resumen ──────────────────────────────────────────────────────
function favourites() {
  const favs = store.profile().favs.map(store.book).filter(Boolean);
  const read = store.reads().length;
  return `<section class="yo-favoritos" aria-labelledby="favoritos-titulo">
    <div class="yo-cabeza"><h2 id="favoritos-titulo">Tus cuatro favoritos</h2>${read ? `<button class="enlace" type="button" data-favoritos>${favs.length ? 'Cambiarlos' : 'Elegirlos'}</button>` : ''}</div>
    <ul>${favs.map((b) => `<li><a href="#/libro/${b.id}">${cover(b, { size: 'L' })}<b>${esc(b.title)}</b><span>${esc(b.author)}</span></a></li>`).join('')}${Array.from({ length: 4 - favs.length }, () => `<li><button class="yo-hueco" type="button" data-favoritos ${read ? '' : 'disabled'} aria-label="Elegir un favorito">${motif('mas')}</button></li>`).join('')}</ul>
    ${read ? '' : '<p class="yo-apunte">Podrás elegirlos en cuanto registres tu primera lectura.</p>'}
  </section>`;
}

function now() {
  const [e, ...rest] = store.shelf('leyendo');
  if (!e) {
    const next = store.shelf('pendientes').length;
    return `<section class="yo-ahora yo-ahora-nada"><h2>Ahora no lees nada</h2><p>${next ? `Tienes ${plural(next, 'libro', 'libros')} esperando turno.` : 'Busca el siguiente y empieza.'}</p><p class="acciones"><a class="btn claro" href="${next ? '#/biblioteca/por-leer' : '#/buscar'}">${next ? 'Ver los que esperan' : 'Buscar un libro'}</a></p></section>`;
  }
  const { book: b, page } = e;
  const part = page && b.pages ? Math.min(1, page / b.pages) : 0;
  return `<section class="yo-ahora">
    <a href="#/libro/${b.id}" aria-label="${esc(b.title)}">${cover(b, { size: 'L' })}</a>
    <div><h2>Leyendo ahora</h2><p class="yo-ahora-titulo">${esc(b.title)}</p><p>${esc(b.author)}</p>
      <div class="yo-avance" style="--parte:${part.toFixed(3)}" aria-hidden="true"></div>
      <p>${part ? `Página ${num(page)} de ${num(b.pages)}` : `<a href="#/biblioteca/leyendo">Apuntar por qué página voy</a>`}</p>
      ${rest.length ? `<p><a href="#/biblioteca/leyendo">Y ${plural(rest.length, 'libro', 'libros')} más a medias</a></p>` : ''}</div>
  </section>`;
}

const years = () => [...new Set([today().slice(0, 4), ...store.reads().map((r) => r.end.slice(0, 4))])].sort().reverse();

/** Las portadas de cada mes, apiladas: cuanto más alta la pila, más leíste. */
function yearBox(year) {
  const reads = store.reads().filter((r) => r.end.startsWith(year));
  const months = MONTHS.map((_, i) => reads.filter((r) => Number(r.end.slice(5, 7)) === i + 1).reverse());
  const most = Math.max(1, ...months.map((m) => Math.min(m.length, 8)));
  const { goal } = store.profile();
  const left = goal - reads.length;
  const aim = year === today().slice(0, 4) && goal > 0;
  const step = most <= 2 ? 1.54 : 1.9 / (most - 1); // en anchos de columna: si hay muchas, se montan unas sobre otras
  return `
    <p class="yo-ano-cuenta"><b>${num(reads.length)}</b> ${reads.length === 1 ? 'libro' : 'libros'} en ${year}</p>
    ${aim ? `<div class="yo-meta"><div class="yo-avance" style="--parte:${Math.min(1, reads.length / goal).toFixed(3)}" aria-hidden="true"></div><p>${left > 0 ? `Te ${left === 1 ? 'falta uno' : `faltan ${num(left)}`} para los ${num(goal)} que te propusiste` : `Te propusiste ${num(goal)}: conseguido`}</p></div>` : ''}
    <ol class="yo-meses" style="--monta:${((step - 1.5) * 100).toFixed(1)}%;--pila:${(1.5 + step * (most - 1)).toFixed(3)}">${months.map((list, i) => `<li>
      <span class="yo-pila">${list.slice(-8).map((r) => { const b = store.book(r.bookId); return `<a href="#/libro/${b.id}" aria-label="${esc(b.title)}" title="${esc(b.title)}">${cover(b)}</a>`; }).join('')}</span>
      <span class="yo-mes">${MONTHS[i].slice(0, 3)}<span class="oculto">${MONTHS[i].slice(3)}, ${list.length ? plural(list.length, 'libro', 'libros') : 'sin libros'}</span>${list.length > 8 ? ` <b>${list.length}</b>` : ''}</span></li>`).join('')}</ol>`;
}

function ratings() {
  const rated = store.reads().filter((r) => r.rating);
  if (!rated.length) return '';
  const bars = Array.from({ length: 10 }, (_, i) => rated.filter((r) => r.rating === (i + 1) / 2).length);
  const max = Math.max(...bars);
  const mean = rated.reduce((s, r) => s + r.rating, 0) / rated.length;
  const word = mean >= 4.5 ? 'Te enamoras con facilidad.' : mean >= 3.75 ? 'Eliges bien, o perdonas mucho.' : mean >= 3 ? 'Ni fácil ni imposible de contentar.' : 'Hay que ganarse cada disco.';
  return `<section class="yo-cartel yo-notas"><h2>Cómo puntúas</h2>
    <p class="yo-media">${dec(mean)}</p><p>${word}</p>
    <ol>${bars.map((n, i) => `<li style="--h:${(n / max).toFixed(3)}"><i></i><span class="oculto">${dec((i + 1) / 2)}: ${plural(n, 'libro', 'libros')}</span></li>`).join('')}</ol>
    <p class="yo-escala" aria-hidden="true"><span>0,5</span><span>5</span></p></section>`;
}

function feelings() {
  const tally = {};
  store.reads().forEach((r) => r.emotions.forEach((e) => { tally[e] = (tally[e] ?? 0) + 1; }));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (!top.length) return '';
  const [[first, times], ...rest] = top;
  return `<section class="yo-cartel yo-siente"><h2>Lo que más sientes</h2>
    ${motif(EMOTION[first].motif)}<p class="yo-grande">${EMOTION[first].name}</p><p>${times === 1 ? 'En un libro' : `En ${num(times)} libros`}</p>
    ${rest.length ? `<ul>${rest.map(([id, n]) => `<li>${motif(EMOTION[id].motif)}<span>${EMOTION[id].name}<span class="oculto">, ${plural(n, 'libro', 'libros')}</span></span></li>`).join('')}</ul>` : ''}</section>`;
}

function tastes() {
  const books = unique(store.reads());
  const count = (items) => { const t = new Map(); items.forEach((x) => t.set(x, (t.get(x) ?? 0) + 1)); return [...t].sort((a, b) => b[1] - a[1]); };
  const genres = count(books.flatMap((b) => b.genres ?? [])).slice(0, 5);
  if (!genres.length) return '';
  const max = genres[0][1];
  const [author, times] = count(books.map((b) => b.author))[0];
  return `<section class="yo-cartel yo-lee"><h2>De qué va tu estantería</h2>
    <ol>${genres.map(([id, n]) => `<li style="--peso:${(n / max).toFixed(2)}"><span>${GENRE[id].name}</span><b>${num(n)}</b></li>`).join('')}</ol>
    ${times > 1 ? `<p>Con quien más repites es ${esc(author)}: ${num(times)} libros.</p>` : ''}</section>`;
}

function latest() {
  const all = store.reads().filter((r) => r.review || r.band || r.quote);
  if (!all.length) return '';
  return `<section class="yo-resenas" aria-labelledby="resenas-titulo">
    <div class="yo-cabeza"><h2 id="resenas-titulo">Lo último que has escrito</h2><a class="enlace" href="#/resenas">${all.length > 3 ? `Leer las ${num(all.length)}` : 'Ir a tus reseñas'}</a></div>
    <ul>${all.slice(0, 3).map((r) => {
    const b = store.book(r.bookId);
    return `<li><a href="#/libro/${b.id}" aria-label="${esc(b.title)}">${cover(b)}</a><div><h3>${esc(b.title)}</h3>${r.rating ? rating(r.rating, { size: 17 }) : ''}${r.band ? `<p class="yo-faja">${esc(r.band)}</p>` : ''}${r.review || r.quote ? `<p class="yo-trozo">${esc(r.review || `«${r.quote}»`)}</p>` : ''}</div></li>`;
  }).join('')}</ul></section>`;
}

function summary() {
  const list = years();
  const posters = [ratings(), feelings(), tastes()].filter(Boolean);
  return `<div class="yo-hoja"><div class="yo-primera">${favourites()}${now()}</div></div>
    <section class="yo-ano" aria-label="Tu año">
      ${list.length > 1 ? `<div class="yo-anos" role="group" aria-label="Año">${list.slice(0, 6).map((y, i) => `<button type="button" data-ano="${y}" aria-pressed="${!i}">${y}</button>`).join('')}</div>` : ''}
      <div data-caja-ano>${yearBox(list[0])}</div>
    </section>
    ${posters.length ? `<div class="yo-carteles" style="--n:${posters.length}">${posters.join('')}</div>` : ''}
    <div class="yo-hoja">${latest()}</div>`;
}

// ── Nivel ────────────────────────────────────────────────────────
function level() {
  const s = standing();
  const earned = [[s.days, 'día por aquí', 'días por aquí', WORTH.day], [s.books, 'libro leído', 'libros leídos', WORTH.book], [s.reviews, 'reseña escrita', 'reseñas escritas', WORTH.review]];
  return `<div class="yo-hoja yo-nivel">
    <div class="yo-nivel-lado">
      <p class="yo-nivel-num"><span class="oculto">Nivel </span>${s.level + 1}</p>
      <h2>${esc(LEVELS[s.level].title)}</h2>
      <p>${esc(LEVELS[s.level].note)}</p>
      <div class="yo-avance" style="--parte:${s.part.toFixed(3)}" aria-hidden="true"></div>
      <p><b>${num(s.points)} copos.</b> ${s.next ? `Te ${s.left === 1 ? 'falta uno' : `faltan ${num(s.left)}`} para el nivel ${s.level + 2}.` : 'Has llegado arriba del todo.'}</p>
      <dl>${earned.map(([n, one, many, worth]) => `<div><dt>${plural(n, one, many)}</dt><dd>${num(n * worth)}</dd></div>`).join('')}</dl>
    </div>
    <fieldset><legend>Elige el título que firma tus reseñas</legend>
      <ol class="yo-escalones">${LEVELS.map((l, i) => { const open = i <= s.level; return `<li class="${open ? 'abierto' : ''}"><label><input type="radio" name="titulo" value="${esc(l.title)}" ${l.title === s.title ? 'checked' : ''} ${open ? '' : 'disabled'}><span class="yo-escalon-num">${i + 1}</span><span><b>${open ? esc(l.title) : 'Por descubrir'}</b><span>${open ? esc(l.note) : `Se abre con ${num(l.at)} copos`}</span></span></label></li>`; }).join('')}</ol>
    </fieldset>
  </div>`;
}

// ── Ajustes ──────────────────────────────────────────────────────
function settings() {
  if (store.isDemo()) return '<div class="yo-hoja yo-ajustes"><h2>Ajustes</h2><p>Esto es el perfil de ejemplo. Los ajustes aparecen en el tuyo.</p></div>';
  const me = account.current();
  const row = (title, text, act) => `<li><div><h3>${title}</h3><p>${text}</p></div><div class="acciones">${act}</div></li>`;
  return `<div class="yo-hoja yo-ajustes"><h2>Ajustes</h2><ul>
    ${me ? row('Tu cuenta', `@${esc(me.username)}, ${esc(me.email)}. Vive solo en este navegador.`, '<button class="btn hueco" type="button" data-salir>Cerrar sesión</button>')
    + row('Contraseña', 'Cámbiala cuando quieras. Necesitarás la de ahora.', '<button class="btn hueco" type="button" data-clave>Cambiar contraseña</button>')
    : row('Todavía no tienes cuenta', 'Créala para tener nombre de usuario y título propio.', '<a class="btn" href="#/crear-perfil">Crear perfil</a><a class="btn hueco" href="#/entrar">Entrar</a>')}
    ${row('Copia de seguridad', 'Tu biblioteca se guarda solo en este navegador. Si borras sus datos o cambias de ordenador, se pierde. Descarga una copia de vez en cuando.', '<button class="btn" type="button" data-descargar>Descargar copia</button><label class="btn hueco">Recuperar una copia<input class="oculto" type="file" accept="application/json,.json" data-recuperar></label>')}
    ${row('Empezar de cero', 'Borra tus lecturas y tus estanterías. No se puede deshacer.', '<button class="btn hueco" type="button" data-borrar-todo>Borrar biblioteca</button>')}
    ${me ? row('Borrar la cuenta', 'Se van tu perfil, tu nombre de usuario y todo lo que has apuntado.', '<button class="btn hueco" type="button" data-borrar-cuenta>Borrar cuenta</button>') : ''}
  </ul></div>`;
}
const PANELS = { '': summary, nivel: level, ajustes: settings };
const TITLES = { '': 'Perfil', nivel: 'Tu nivel', ajustes: 'Ajustes' };

function show(page, { params }) {
  const tab = tabOf(params);
  $$('[data-pestana]', page).forEach((a) => (a.dataset.pestana === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('.yo-panel', page).innerHTML = PANELS[tab]();
  document.title = `${TITLES[tab]} | ${APP}`;
}

// ── Hojas para editar ────────────────────────────────────────────
/** Un diálogo que comprueba algo antes de cerrarse. */
function ask(title, body, act) {
  const box = dialog(title, `${body}<p class="campo-aviso" role="alert"></p>`);
  $('form', box).addEventListener('submit', async (e) => {
    e.preventDefault();
    try { await act(new FormData(e.target)); box.close(); } catch (err) { $('.campo-aviso', box).textContent = err.message; }
  });
  return box;
}
const secret = (name, label, auto) => `<label class="campo"><span>${label}</span><input name="${name}" type="password" required autocomplete="${auto}"></label>`;

function changePassword() {
  ask('Cambiar contraseña', `${secret('old', 'La de ahora', 'current-password')}${secret('fresh', `La nueva, de al menos ${account.PASSWORD_MIN} caracteres`, 'new-password')}<p class="dialogo-pie"><button class="btn">Cambiar contraseña</button></p>`,
    async (data) => { await account.changePassword(data.get('old'), data.get('fresh')); toast('Contraseña cambiada'); });
}
function removeAccount(done) {
  ask('¿Borrar tu cuenta?', `<p>Se borran tu perfil, tu nombre de usuario y todas tus lecturas. No se puede deshacer. Si quieres conservarlas, descarga antes una copia.</p>${secret('password', 'Tu contraseña', 'current-password')}<p class="dialogo-pie"><button class="btn">Borrar cuenta</button><button class="btn hueco" type="button" data-cerrar>No borrar nada</button></p>`,
    async (data) => { await account.remove(data.get('password')); toast('Cuenta borrada'); done(); });
}

function chooseFavourites(done) {
  const favs = store.profile().favs;
  const books = [...new Map(store.reads().map((r) => [r.bookId, store.book(r.bookId)])).values()];
  const box = dialog('Elige cuatro favoritos', `
    <p class="cuenta" role="status"></p>
    <ul class="elegir">${books.map((b) => `<li><label><input type="checkbox" name="fav" value="${b.id}" ${favs.includes(b.id) ? 'checked' : ''} aria-label="${esc(b.title)}">${cover(b)}</label></li>`).join('')}</ul>
    <p class="dialogo-pie"><button class="btn">Guardar favoritos</button></p>`, { wide: true });
  const inputs = $$('input', box);
  let order = favs.filter((id) => books.some((b) => b.id === id));
  const sync = () => {
    inputs.forEach((i) => { i.disabled = !i.checked && order.length >= 4; });
    $('.cuenta', box).textContent = `${order.length} de 4`;
  };
  on(box, 'change', 'input', (e, el) => { order = el.checked ? [...order, el.value] : order.filter((id) => id !== el.value); sync(); });
  sync();
  $('form', box).addEventListener('submit', () => { store.saveProfile({ favs: order }); toast('Favoritos guardados'); done(); });
}

function confirmWipe(done) {
  const n = store.reads().length;
  const box = dialog('¿Borrar toda tu biblioteca?', `<p>Se borrarán ${plural(n, 'lectura', 'lecturas')}, tus estanterías y tus gustos. No se puede deshacer: si quieres conservarlos, descarga antes una copia.</p>
    <p class="dialogo-pie"><button class="btn" data-si>Borrar todo</button><button class="btn hueco" type="button" data-no>No borrar nada</button></p>`);
  $('[data-no]', box).onclick = () => box.close();
  $('[data-no]', box).focus();
  $('form', box).addEventListener('submit', () => { store.wipe(); toast('Biblioteca borrada'); done(); });
}

// ── Página ───────────────────────────────────────────────────────
export default {
  title: 'Perfil',
  html: () => `${hero()}<div class="yo-panel"></div>`,
  move: show,
  mount(root, _, ctx) {
    show(root, ctx);
    on(root, 'click', '[data-salir]', () => { account.leave(); toast('Sesión cerrada'); ctx.go('#/'); });
    on(root, 'click', '[data-clave]', changePassword);
    on(root, 'click', '[data-borrar-cuenta]', () => removeAccount(() => ctx.go('#/')));
    on(root, 'change', '[name="titulo"]', (e, el) => { store.saveProfile({ title: el.value }); $('[data-titulo]', root).textContent = el.value; toast('Así firmarás tus reseñas'); });
    on(root, 'click', '[data-favoritos]', () => chooseFavourites(ctx.refresh));
    on(root, 'click', '[data-ano]', (e, el) => {
      $$('[data-ano]', root).forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      $('[data-caja-ano]', root).innerHTML = yearBox(el.dataset.ano);
    });
    on(root, 'click', '[data-descargar]', () => {
      download(new Blob([store.exportData()], { type: 'application/json' }), `booked-${today()}.json`);
      toast('Copia descargada');
    });
    on(root, 'click', '[data-borrar-todo]', () => confirmWipe(ctx.refresh));
    on(root, 'change', '[data-recuperar]', async (e, el) => {
      try {
        const n = store.importData(await el.files[0].text());
        toast(n ? `${plural(n, 'lectura recuperada', 'lecturas recuperadas')}` : 'Esa copia no trae nada que no tuvieras');
        ctx.refresh();
      } catch (err) {
        toast(err instanceof SyntaxError ? 'Ese archivo no es una copia de booked.' : err.message);
        el.value = '';
      }
    });
  },
};
