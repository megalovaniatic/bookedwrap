// Crear el perfil y editarlo: es el mismo formulario. A la izquierda se va escribiendo el carné de lectura.
import * as account from '../account.js';
import { searchAuthors } from '../catalog.js';
import { PICKS } from '../data/books.js';
import { GENRES, GENRE } from '../data/genres.js';
import { policy } from '../data/policy.js';
import { $, $$, debounce, esc, list, on, toast, wait } from '../lib/dom.js';
import { today, MONTHS } from '../lib/dates.js';
import { PORTRAITS, PORTRAIT_GROUPS, PORTRAIT, portrait } from '../portraits.js';
import { VIEWS } from '../ui/header.js';
import { dialog } from '../ui/dialog.js';
import { leather } from '../ui/book.js';
import { kremlin, setClock, snow } from '../ui/scene.js';
import * as store from '../store.js';

const BIO_MAX = 240;
const KNOWN = [...new Map(PICKS.map((b) => [b.authorKey, { key: b.authorKey, name: b.author }])).values()].slice(0, 22);

const card = () => `
  <div class="carne">
    <div class="carne-icono"></div>
    <div class="carne-datos"><p class="carne-tipo">Carné de lectura</p><p class="carne-nombre"></p><p class="carne-usuario"></p></div>
    <p class="carne-bio"></p>
    <dl><div><dt>Lee</dt><dd data-lee></dd></div><div><dt>Se fía de</dt><dd data-fia></dd></div></dl>
    <p class="carne-sello"></p>
  </div>`;

const authorChip = (a, yes) => `<label><input type="checkbox" name="author" value="${esc(a.key)}" data-nombre="${esc(a.name)}" ${yes ? 'checked' : ''}><span>${esc(a.name)}</span></label>`;

const icons = (p, group) => `
  <div class="mirar crear-grupos" role="group" aria-label="Iconos">${PORTRAIT_GROUPS.map((g) => `<button type="button" data-grupo="${g.id}" aria-pressed="${g.id === group}">${g.name}</button>`).join('')}</div>
  ${PORTRAIT_GROUPS.map((g) => `<div class="iconos" data-de="${g.id}" ${g.id === group ? '' : 'hidden'}>${PORTRAITS.filter((x) => x.group === g.id).map((x) => `<label title="${esc(x.note)}"><input type="radio" name="icon" value="${x.id}" ${x.id === p.icon ? 'checked' : ''}>${portrait(x.id)}<span>${esc(x.name)}</span></label>`).join('')}</div>`).join('')}
  <p class="cuenta" data-icono></p>`;

const entry = () => `<fieldset class="paso"><legend>Para volver a entrar</legend>
  <div class="crear-campos">
    <label class="campo"><span>Correo</span><input name="email" type="email" required autocomplete="email"></label>
    <label class="campo"><span>Contraseña</span><input name="password" type="password" required minlength="${account.PASSWORD_MIN}" autocomplete="new-password" aria-describedby="clave-nota"></label>
  </div>
  <label class="crear-ver"><input type="checkbox" data-ver-clave> Enseñar la contraseña</label>
  <p class="cuenta" id="clave-nota">Al menos ${account.PASSWORD_MIN} caracteres. Apúntala: no hay forma de recuperarla.</p>
  <label class="acepto"><input type="checkbox" name="ok" required><span>He leído y acepto la <button type="button" class="enlace" data-politica>política de privacidad</button>, y tengo 14 años o más.</span></label>
  <p class="nota-al-pie">De momento tu cuenta vive en este navegador, sin servidor. Por eso solo podemos comprobar que tu nombre de usuario está libre entre las cuentas de aquí.</p>
</fieldset>`;

export default {
  title: ({ edit }) => (edit ? 'Editar perfil' : 'Crear perfil'),
  nav: 'perfil',
  load: () => ({ edit: !!account.current() || store.isDemo() }),
  html({ edit }) {
    const p = store.profile();
    const authors = [...new Map([...p.authors, ...KNOWN].map((a) => [a.key, a])).values()];
    return `
    <div class="registro crear">
      <aside class="registro-lado pared" aria-hidden="true">
        <div class="registro-ventana" style="--mira:${VIEWS.luna}"><div class="vista">${kremlin()}<canvas class="nieve"></canvas></div></div>
        ${card()}
      </aside>
      <form class="registro-hoja" novalidate>
        <h1 data-ajusta data-lineas="2" data-lh="1.04" data-max="80">${edit ? 'Tu carné de lectura' : 'Hazte tu carné'}</h1>
        ${edit ? '' : '<p class="paso-nota crear-entrada">¿Ya tienes uno? <a class="enlace" href="#/entrar">Entrar</a></p>'}

        <fieldset class="paso"><legend>¿Quién te representa?</legend>${icons(p, PORTRAIT[p.icon].group)}</fieldset>

        <fieldset class="paso"><legend>¿Cómo te llamas?</legend>
          <div class="crear-campos">
            <label class="campo"><span>Nombre</span><input name="name" maxlength="40" required value="${esc(p.name)}" autocomplete="nickname"></label>
            <label class="campo"><span>Nombre de usuario</span><span class="arroba"><input name="username" maxlength="20" required value="${esc(p.username)}" autocomplete="${edit ? 'off' : 'username'}" autocapitalize="off" spellcheck="false" aria-describedby="usuario-estado"></span></label>
          </div>
          <div class="usuario-estado" id="usuario-estado" aria-live="polite"></div>
          <label class="campo"><span>Descripción</span><textarea name="bio" maxlength="${BIO_MAX}" rows="3" placeholder="Qué lees, cuándo, con qué taza">${esc(p.bio)}</textarea></label>
          <p class="cuenta" data-cuenta></p>
        </fieldset>

        <fieldset class="paso"><legend>¿Qué te gusta leer?</legend><p class="paso-nota">Saca de la balda los géneros que quieras que te recomendemos.</p>
          <div class="generos">${GENRES.map((g, i) => `<label style="--cuero:${leather(g.id)};--alto:${[190, 206, 178, 198][i % 4]}px"><input type="checkbox" name="genre" value="${g.id}" ${p.genres.includes(g.id) ? 'checked' : ''}><span>${g.name}</span></label>`).join('')}</div>
        </fieldset>

        <fieldset class="paso"><legend>¿Y a quién?</legend>
          <label class="campo crear-buscar"><span>Busca a tus autoras y autores favoritos</span><input type="search" data-buscar-autor autocomplete="off" spellcheck="false" enterkeyhint="search"></label>
          <div class="etiquetas etiquetas-marcar" data-autores>${authors.map((a) => authorChip(a, p.authors.some((x) => x.key === a.key))).join('')}</div>
          <p class="cuenta" data-autores-estado role="status"></p>
        </fieldset>

        <fieldset class="paso"><legend>Tu ritmo</legend>
          <div class="crear-campos">
            <label class="campo"><span>Libros que quieres leer este año</span><input name="goal" type="number" min="0" max="999" inputmode="numeric" value="${p.goal || ''}" placeholder="Sin meta"></label>
            <label class="campo"><span>Páginas que lees en una hora</span><input name="pace" type="number" min="5" max="400" inputmode="numeric" value="${p.pace}"></label>
          </div>
          <p class="cuenta">Con esto el wrapped calcula cuántos minutos has pasado leyendo. Si no lo sabes, deja ${store.PACE}.</p>
        </fieldset>

        ${edit ? '' : entry()}

        <div class="guardar"><button class="btn">${edit ? 'Guardar cambios' : 'Crear perfil'}</button><p class="guardar-resumen campo-aviso" role="alert"></p></div>
      </form>
    </div>`;
  },

  mount(root, { edit }, ctx) {
    const form = $('form', root);
    const f = form.elements;
    const checked = (name) => $$(`[name="${name}"]:checked`, form);
    const warning = $('.guardar .campo-aviso', form);
    const data = () => ({
      icon: checked('icon')[0]?.value ?? 'noche', name: f.name.value.trim(), bio: f.bio.value.trim(), goal: Number(f.goal.value) || 0, pace: Number(f.pace.value) || store.PACE,
      genres: checked('genre').map((i) => i.value), authors: checked('author').map((i) => ({ key: i.value, name: i.dataset.nombre })),
    });

    let icon = '';
    const paint = () => {
      const d = data();
      if (icon !== d.icon) { icon = d.icon; $('.carne-icono', root).innerHTML = portrait(icon); }
      $('[data-icono]', root).textContent = `${PORTRAIT[icon].name}. ${PORTRAIT[icon].note}`;
      $('.carne-nombre', root).textContent = d.name || 'Tu nombre';
      $('.carne-usuario', root).textContent = `@${f.username.value || 'usuario'}`;
      $('.carne-bio', root).textContent = d.bio;
      $('[data-lee]', root).textContent = d.genres.length ? list(d.genres.slice(0, 3).map((g) => GENRE[g].name.toLowerCase())) : 'De todo, de momento';
      $('[data-fia]', root).textContent = d.authors.length ? list(d.authors.slice(0, 2).map((a) => a.name)) : 'Nadie todavía';
      $('[data-cuenta]', root).textContent = `${f.bio.value.length} de ${BIO_MAX}`;
    };
    form.addEventListener('input', () => { paint(); warning.textContent = ''; });
    paint();

    on(form, 'click', '[data-grupo]', (e, el) => {
      $$('[data-grupo]', form).forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      $$('[data-de]', form).forEach((b) => { b.hidden = b.dataset.de !== el.dataset.grupo; });
    });

    // El nombre de usuario se comprueba mientras se escribe.
    const state = $('.usuario-estado', form);
    const mine = edit ? store.profile().username : '';
    const check = async () => {
      const name = f.username.value;
      if (!name || name === mine) { state.innerHTML = ''; return ''; }
      const trouble = await account.usernameTrouble(name);
      const others = /cogido|reservado/.test(trouble) ? await account.suggestions(name) : [];
      if (name !== f.username.value) return trouble; // ya se ha escrito otra cosa
      state.innerHTML = trouble
        ? `<span class="mal">${esc(trouble)}</span>${others.map((s) => `<button type="button" class="enlace" data-sugerido="${s}">@${s}</button>`).join('')}`
        : `<span class="bien">@${esc(name)} está libre.</span>`;
      return trouble;
    };
    const checkSoon = debounce(check, 220);
    let touched = !!f.username.value;
    f.username.addEventListener('input', () => { touched = true; f.username.value = f.username.value.toLowerCase().replace(/^@|\s/g, ''); checkSoon(); });
    f.name.addEventListener('input', () => { if (!touched) { f.username.value = account.slugify(f.name.value); checkSoon(); } });
    on(form, 'click', '[data-sugerido]', (e, el) => { f.username.value = el.dataset.sugerido; touched = true; paint(); check(); f.username.focus(); });

    // Autores: los elegidos se quedan delante al buscar otros.
    const chips = $('[data-autores]', form);
    const note = $('[data-autores-estado]', form);
    const look = $('[data-buscar-autor]', form);
    let ask = null;
    const paintAuthors = (found) => {
      const picked = checked('author').map((i) => ({ key: i.value, name: i.dataset.nombre }));
      const rest = found.filter((a) => !picked.some((x) => x.key === a.key));
      chips.innerHTML = [...picked.map((a) => authorChip(a, true)), ...rest.map((a) => authorChip(a, false))].join('');
    };
    const find = debounce(async () => {
      ask?.abort();
      const q = look.value.trim();
      if (q.length < 3) { note.textContent = ''; paintAuthors(KNOWN); return; }
      ask = new AbortController();
      const { signal } = ask;
      note.textContent = 'Buscando…';
      try {
        const found = await searchAuthors(q, { signal });
        if (signal.aborted || ctx.signal.aborted) return;
        paintAuthors(found);
        note.textContent = found.length ? '' : 'Nadie con ese nombre. Prueba solo con el apellido.';
      } catch { if (!signal.aborted) note.textContent = 'Open Library no responde. Prueba dentro de un rato.'; }
    }, 420);
    look.addEventListener('input', find);
    look.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });

    on(form, 'click', '[data-politica]', (e) => {
      e.preventDefault(); // está dentro de la casilla y no tiene que marcarla
      const box = dialog('Política de privacidad', `<div class="politica politica-hoja" tabindex="0">${policy()}</div><p class="dialogo-pie"><button class="btn">Entendido</button></p>`, { wide: true });
      $('.politica', box).focus();
    });
    on(form, 'change', '[data-ver-clave]', (e, el) => { f.password.type = el.checked ? 'text' : 'password'; });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fail = (input, text) => { warning.textContent = text; input.focus({ preventScroll: true }); input.scrollIntoView({ block: 'center' }); };
      if (!f.name.value.trim()) { fail(f.name, 'Falta tu nombre.'); return; }
      const trouble = f.username.value ? await check() : 'Elige un nombre de usuario.';
      if (trouble) { fail(f.username, trouble); return; }
      if (!edit) {
        if (!f.email.validity.valid) { fail(f.email, 'Escribe un correo válido.'); return; }
        if (f.password.value.length < account.PASSWORD_MIN) { fail(f.password, `La contraseña necesita al menos ${account.PASSWORD_MIN} caracteres.`); return; }
        if (!f.ok.checked) { fail(f.ok, 'Para crear el perfil hay que aceptar la política de privacidad.'); return; }
      }
      const btn = $('.guardar .btn', form);
      btn.disabled = true;
      try {
        if (edit) {
          if (store.isDemo()) store.saveProfile({ username: f.username.value });
          else if (f.username.value !== mine) await account.rename(f.username.value);
          store.saveProfile(data());
          toast('Perfil guardado');
        } else {
          await account.create({ username: f.username.value, email: f.email.value, password: f.password.value, profile: data() });
          const [y, m, d] = today().split('-').map(Number);
          $('.carne-sello', root).innerHTML = `<span class="tampon">En vigor desde el ${d} ${MONTHS[m - 1].slice(0, 3)} ${y}</span>`;
          toast(`Te damos la bienvenida, @${f.username.value}`);
          await wait(900);
        }
        ctx.go('#/perfil');
      } catch (err) { warning.textContent = err.message; btn.disabled = false; }
    });

    const view = $('.registro-ventana', root);
    setClock(view);
    return snow($('canvas', view), { density: 1.3 });
  },
};
