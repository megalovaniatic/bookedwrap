import * as account from '../account.js';
import { LEVELS, WORTH, standing } from '../levels.js';
import { EMOTION } from '../data/tags.js';
import { portrait } from '../portraits.js';
import { kremlin, setClock } from '../ui/scene.js';
import { VIEWS } from '../ui/header.js';
import { $, $$, on, esc, num, plural, toast, download } from '../lib/dom.js';
import { MONTHS, today } from '../lib/dates.js';
import { motif } from '../motifs.js';
import { cover, leather, volume } from '../ui/book.js';
import { trinket } from '../ui/trinkets.js';
import { dialog } from '../ui/dialog.js';
import * as store from '../store.js';

// ── Piezas ───────────────────────────────────────────────────────
const favourites = () => {
  const favs = store.profile().favs.map(store.book).filter(Boolean);
  const read = store.reads().length;
  return `
    <div class="favoritos-balda">
      ${favs.map((b) => `<a href="#/libro/${b.id}" aria-label="${esc(b.title)}">${volume(b)}</a>`).join('')}
      ${Array.from({ length: 4 - favs.length }, () => `<button class="favoritos-hueco" type="button" data-favoritos ${read ? '' : 'disabled'} aria-label="Elegir un favorito">${motif('mas')}</button>`).join('')}
      ${trinket('matrioska')}
    </div>
    <p class="favoritos-pie">${read ? `Tus cuatro favoritos. <button class="enlace" type="button" data-favoritos>${favs.length ? 'Cambiarlos' : 'Elegirlos'}</button>` : 'Cuando registres lecturas, aquí pondrás tus cuatro favoritos.'}</p>`;
};

function yearBox(year) {
  const reads = store.reads().filter((r) => r.end.startsWith(year));
  const months = Array.from({ length: 12 }, (_, i) => reads.filter((r) => Number(r.end.slice(5, 7)) === i + 1).reverse());
  const pages = reads.reduce((s, r) => s + (store.book(r.bookId).pages ?? 0), 0);
  const { goal } = store.profile();
  const now = year === today().slice(0, 4);
  const left = goal - reads.length;
  const aim = now && goal ? (left > 0 ? ` Te ${left === 1 ? 'falta 1' : `faltan ${num(left)}`} para llegar a los ${num(goal)} que te propusiste.` : ` Te propusiste ${num(goal)}: conseguido.`) : '';
  return `
    <p class="entradilla">${reads.length ? `${plural(reads.length, 'libro', 'libros')} y ${num(pages)} páginas.${aim}` : `Todavía no hay nada en ${year}.${aim}`}</p>
    <ol class="meses">${months.map((list, i) => `<li class="${list.length ? 'encendida' : ''}">
      <span class="meses-hueco" aria-hidden="true">${list.slice(0, 6).map((r) => `<i style="--cuero:${leather(r.bookId)}"></i>`).join('')}</span>
      <span class="meses-nombre">${MONTHS[i]}<span class="oculto">, ${list.length ? plural(list.length, 'libro', 'libros') : 'sin libros'}</span></span></li>`).join('')}</ol>`;
}

function feelings() {
  const tally = {};
  store.reads().forEach((r) => r.emotions.forEach((e) => { tally[e] = (tally[e] ?? 0) + 1; }));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (top.length < 2) return '';
  const max = top[0][1];
  return `<section class="perfil-parte"><h2 class="titulo">Lo que más has sentido</h2>
    <ul class="sentido-top">${top.map(([id, n]) => `<li style="--peso:${(n / max).toFixed(2)}">${motif(EMOTION[id].motif)}<b>${EMOTION[id].name}</b><span>${n === 1 ? 'en un libro' : `en ${num(n)} libros`}</span></li>`).join('')}</ul></section>`;
}

const years = () => [...new Set([today().slice(0, 4), ...store.reads().map((r) => r.end.slice(0, 4))])].sort().reverse();

function level() {
  const s = standing();
  const copos = (n, worth) => `<b>${num(n * worth)} ${n * worth === 1 ? 'copo' : 'copos'}</b>`;
  return `<section class="perfil-parte" aria-labelledby="nivel-titulo">
    <h2 class="titulo" id="nivel-titulo">Tu nivel</h2>
    <div class="nivel">
      <div class="nivel-ventana" style="--parte:${s.part.toFixed(3)};--mira:${VIEWS.catedral}" aria-hidden="true"><div class="vista">${kremlin()}</div><div class="nivel-nieve"></div><span class="nivel-num">${s.level + 1}</span></div>
      <div>
        <h3>${esc(LEVELS[s.level].title)}</h3>
        <p class="entradilla">${esc(LEVELS[s.level].note)} ${s.next ? `Te ${s.left === 1 ? 'falta un copo' : `faltan ${num(s.left)} copos`} para el nivel ${s.level + 2}.` : 'Has llegado arriba del todo.'}</p>
        <ul class="nivel-cuentas">
          <li><span>${plural(s.days, 'día', 'días')} por aquí</span>${copos(s.days, WORTH.day)}</li>
          <li><span>${plural(s.books, 'libro leído', 'libros leídos')}</span>${copos(s.books, WORTH.book)}</li>
          <li><span>${plural(s.reviews, 'reseña escrita', 'reseñas escritas')}</span>${copos(s.reviews, WORTH.review)}</li>
        </ul>
      </div>
    </div>
    <fieldset style="margin-top:clamp(28px,3vw,46px)"><legend class="entradilla" style="margin:0">El título que firma tus reseñas</legend>
      <div class="titulos">${LEVELS.map((l, i) => `<label title="${i <= s.level ? esc(l.note) : `Se desbloquea en el nivel ${i + 1}`}"><input type="radio" name="titulo" value="${esc(l.title)}" ${l.title === s.title ? 'checked' : ''} ${i <= s.level ? '' : 'disabled'}><span>${i <= s.level ? esc(l.title) : `Nivel ${i + 1}`}</span></label>`).join('')}</div>
    </fieldset>
  </section>`;
}

const accountBox = () => {
  if (store.isDemo()) return '';
  const me = account.current();
  return me ? `
  <section class="perfil-parte zona-cuenta">
    <h2 class="titulo">Tu cuenta</h2>
    <p class="entradilla">@${esc(me.username)}, ${esc(me.email)}. Vive solo en este navegador.</p>
    <p class="acciones"><button class="btn" type="button" data-salir>Cerrar sesión</button><button class="btn hueco" type="button" data-clave>Cambiar contraseña</button><button class="btn hueco" type="button" data-borrar-cuenta>Borrar cuenta</button></p>
  </section>` : `
  <section class="perfil-parte zona-cuenta">
    <h2 class="titulo">Todavía no tienes perfil</h2>
    <p class="entradilla">Elige icono, nombre de usuario y lo que te gusta leer. Lo que ya hayas apuntado se viene contigo.</p>
    <p class="acciones"><a class="btn" href="#/crear-perfil">Crear perfil</a><a class="btn hueco" href="#/entrar">Entrar</a></p>
  </section>`;
};

const backup = () => (store.isDemo() ? '' : `
  <section class="perfil-parte copia">
    <h2 class="titulo">Tu copia de seguridad</h2>
    <p class="entradilla">Tu biblioteca se guarda solo en este navegador. Si borras sus datos o cambias de ordenador, se queda atrás. Descarga una copia de vez en cuando.</p>
    <p class="acciones"><button class="btn" type="button" data-descargar>Descargar copia</button><label class="btn hueco">Recuperar una copia<input class="oculto" type="file" accept="application/json,.json" data-recuperar></label><button class="btn hueco" type="button" data-borrar-todo>Borrar todo</button></p>
  </section>`);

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
  html() {
    const p = store.profile();
    const list = years();
    const notes = store.reads().filter((r) => r.review || r.band || r.quote).length;
    return `
    <section class="perfil pared almenas">
      <div class="exlibris">
        <div class="exlibris-emblema">${portrait(p.icon)}</div>
        <p>ex libris</p>
        <h1>${esc(p.name || '¿de quién?')}</h1>
        ${p.username ? `<p class="exlibris-usuario">@${esc(p.username)}</p>` : ''}
        <p class="exlibris-titulo">${esc(standing().title)}</p>
      </div>
      <div class="perfil-datos">
        ${p.bio ? `<p class="perfil-bio">${esc(p.bio)}</p>` : `<p class="perfil-bio">${p.name ? `Esta es tu habitación, ${esc(p.name)}.` : 'Esta habitación está por estrenar. Ponle tu nombre.'}</p>`}
        <p class="acciones"><a class="btn" href="#/crear-perfil">${p.username ? 'Editar perfil' : 'Crear perfil'}</a>${notes ? `<a class="btn hueco" href="#/resenas">Leer tus ${num(notes)} reseñas</a>` : ''}</p>
        <div class="favoritos">${favourites()}</div>
      </div>
    </section>
    <div class="hoja">
      <section>
        <h2 class="titulo">Tu año, ventana a ventana</h2>
        ${list.length > 1 ? `<div class="mirar mirar-anos" role="group" aria-label="Año">${list.slice(0, 6).map((y, i) => `<button type="button" data-ano="${y}" aria-pressed="${!i}">${y}</button>`).join('')}</div>` : ''}
        <div class="perfil-ano">${yearBox(list[0])}</div>
      </section>
      ${level()}
      ${feelings()}
      ${accountBox()}
      ${backup()}
    </div>`;
  },
  mount(root, _, ctx) {
    setClock($('.nivel-ventana', root));
    on(root, 'click', '[data-salir]', () => { account.leave(); toast('Sesión cerrada'); ctx.go('#/'); });
    on(root, 'click', '[data-clave]', changePassword);
    on(root, 'click', '[data-borrar-cuenta]', () => removeAccount(() => ctx.go('#/')));
    on(root, 'change', '[name="titulo"]', (e, el) => { store.saveProfile({ title: el.value }); $('.exlibris-titulo', root).textContent = el.value; toast('Así firmarás tus reseñas'); });
    on(root, 'click', '[data-favoritos]', () => chooseFavourites(ctx.refresh));
    on(root, 'click', '[data-ano]', (e, el) => {
      $$('[data-ano]', root).forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      $('.perfil-ano', root).innerHTML = yearBox(el.dataset.ano);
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
