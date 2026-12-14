import { APP } from './config.js';
import { $, $$, on, reduced, wait } from './lib/dom.js';
import { fitAll, fonts } from './lib/type.js';
import { motif, paperURL } from './motifs.js';
import { portrait } from './portraits.js';
import * as account from './account.js';
import { header, mountHeader } from './ui/header.js';
import { logo, wordmark } from './ui/logo.js';
import { mountQuickSearch } from './ui/quick.js';
import { kremlin, setClock } from './ui/scene.js';
import { closeDialogs } from './ui/dialog.js';
import * as store from './store.js';

const ROUTES = {
  inicio: () => import('./views/inicio.js'),
  buscar: () => import('./views/buscar.js'),
  registrar: () => import('./views/registrar.js'),
  libro: () => import('./views/libro.js'),
  biblioteca: () => import('./views/biblioteca.js'),
  resenas: () => import('./views/resenas.js'),
  perfil: () => import('./views/perfil.js'),
  'crear-perfil': () => import('./views/crear.js'),
  entrar: () => import('./views/entrar.js'),
  privacidad: () => import('./views/privacidad.js'),
  wrapped: () => import('./views/wrapped.js'),
};

const main = $('#contenido');
const sheet = $('#guarda');

function parse(hash) {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [name, ...params] = path.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  return { name: name ?? 'inicio', params, query: new URLSearchParams(query) };
}

// ── Navegación ───────────────────────────────────────────────────
const scrolls = new Map();
let current = null;   // { hash, name, leave }
let controller = null;
let forward = true;
let pending = null;   // portada que viaja a la página siguiente

async function turnPage() {
  sheet.className = 'entra';
  await wait(430);
}
function pageTurned() {
  sheet.className = 'sale';
  setTimeout(() => { if (sheet.className === 'sale') sheet.className = ''; }, 740);
}

async function go() {
  const hash = location.hash || '#/';
  const { name, params, query } = parse(hash);
  if (current) scrolls.set(current.hash, scrollY);
  closeDialogs();
  if (current?.name === name && current.move) { // se queda en la misma página: solo cambia lo de dentro
    controller?.abort();
    if (sheet.className === 'entra') pageTurned();
    forward = false;
    pending = null;
    current.hash = hash;
    current.move({ params, query });
    $('#anuncio').textContent = document.title;
    return;
  }
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  const scrollTo = forward ? 0 : scrolls.get(hash) ?? 0;
  forward = false;
  const flying = pending;
  pending = null;

  const work = (async () => {
    if (!ROUTES[name]) return { view: lost };
    const view = (await ROUTES[name]()).default;
    const data = await view.load?.({ params, query, signal });
    return view.load && !data ? { view: lost } : { view, data }; // un libro o una lectura que no existen
  })();
  work.catch(() => {});

  // La portada vuela a su página si ya sabemos todo lo necesario; si no, pasa una hoja.
  const quick = reduced() || !current;
  const morph = !quick && flying && document.startViewTransition && (await Promise.race([work.then(() => true, () => false), wait(220).then(() => false)]));
  const slow = setTimeout(() => sheet.classList.add('espera'), 650);
  if (!quick && !morph) await turnPage();

  let result;
  try {
    result = await work;
  } catch (e) {
    if (signal.aborted) { clearTimeout(slow); return; }
    console.error(e);
    result = { view: broken };
  }
  clearTimeout(slow);
  if (signal.aborted) return;

  const paint = () => {
    current?.leave?.();
    const { view, data } = result;
    const ctx = {
      signal, params, query, refresh: go,
      go: (to) => { forward = true; location.hash = to; },
      rename: (to) => { history.replaceState(null, '', to); current.hash = to; }, // cambia la dirección sin cambiar de página
    };
    const page = document.createElement('div');
    page.className = 'pagina';
    page.dataset.vista = name;
    page.innerHTML = view.html(data, ctx);
    main.replaceChildren(page);
    current = { hash, name, page };
    current.leave = view.mount?.(page, data, ctx);
    current.move = view.move && ((at) => view.move(page, at));
    const title = typeof view.title === 'function' ? view.title(data) : view.title;
    document.title = name === 'inicio' ? APP : `${title} | ${APP}`;
    const nav = view.nav ?? name;
    document.body.dataset.nav = nav;
    $$('[data-nav]').forEach((a) => (a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    fitAll(main);
    window.scrollTo(0, scrollTo);
    if (scrollTo) requestAnimationFrame(() => window.scrollTo(0, scrollTo)); // hay páginas que terminan de pintarse un instante después
  };

  if (morph) {
    for (const el of $$('.tomo', main)) el.style.viewTransitionName = 'none'; // en la página de un libro ya hay una portada con ese nombre
    flying.style.viewTransitionName = 'portada';
    const t = document.startViewTransition(paint);
    await t.updateCallbackDone.catch(() => {});
    await t.finished.catch(() => {});
    current.page.dispatchEvent(new CustomEvent('llegada'));
  } else {
    const first = main.innerHTML === '';
    paint();
    if (reduced()) sheet.className = ''; else pageTurned();
    current.page.dispatchEvent(new CustomEvent('llegada'));
    if (first) return;
  }
  // Quien navega con teclado o lector de pantalla empieza por el principio de la página nueva.
  main.focus({ preventScroll: true });
  $('#anuncio').textContent = document.title;
}

addEventListener('hashchange', go);
on(document, 'click', 'a[href^="#"]', (e, a) => {
  const to = a.getAttribute('href');
  if (to === '#contenido') { e.preventDefault(); main.focus(); return; }
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (to === (location.hash || '#/')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); return; }
  forward = true;
  if (to.startsWith('#/libro/')) {
    const c = $('.portada', a) ?? (a.closest('[data-tarjeta]') && $('.portada', a.closest('[data-tarjeta]')));
    if (c && !c.closest('.tomo')) pending = c;
  }
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const lost = {
  title: 'Página no encontrada',
  nav: '',
  html: () => `${header({ title: 'Aquí no hay ningún libro', view: 'luna' })}
    <div class="hoja"><p class="entradilla">Esta dirección no lleva a ninguna parte.</p><p style="margin-top:28px"><a class="btn" href="#/">Volver al inicio</a></p></div>`,
  mount: mountHeader,
};
const broken = {
  title: 'Algo ha fallado',
  nav: '',
  html: () => `${header({ title: 'No se ha podido abrir la página', view: 'luna' })}
    <div class="hoja"><p class="entradilla">Puede ser la conexión, o que la base de datos de libros no responda. Tu biblioteca está a salvo en este navegador.</p><p style="margin-top:28px"><button class="btn" type="button" id="reintentar">Intentarlo otra vez</button></p></div>`,
  mount: (root, _, ctx) => { $('#reintentar', root).onclick = ctx.refresh; return mountHeader(root); },
};

// ── Marco ────────────────────────────────────────────────────────
const here = (id) => (id === (document.body.dataset.nav ?? '') ? 'aria-current="page"' : '');
function frame() {
  const me = store.profile();
  const known = store.isDemo() || !!account.current();
  const links = { inicio: ['#/', 'casa', 'Inicio'], buscar: ['#/buscar', 'lupa', 'Buscar'], registrar: ['#/registrar', 'mas', 'Registrar'], biblioteca: ['#/biblioteca', 'lomos', 'Biblioteca'], resenas: ['#/resenas', 'voz', 'Reseñas'], perfil: ['#/perfil', me.icon, 'Perfil'] };
  const pic = (id) => (id === 'perfil' ? portrait(me.icon) : motif(links[id][1]));
  $('#menu').innerHTML = ['biblioteca', 'resenas', 'perfil'].map((id) => `<a href="${links[id][0]}" data-nav="${id}" ${here(id)}>${id === 'perfil' && known ? portrait(me.icon) : ''}${links[id][2]}</a>`).join('') + (known ? '' : '<a class="menu-crear" href="#/crear-perfil">Crear perfil</a>');
  $('#nav-movil').innerHTML = ['inicio', 'buscar', 'registrar', 'biblioteca', 'perfil'].map((id) => `<a class="nav-${id}" href="${links[id][0]}" data-nav="${id}" ${here(id)}>${pic(id)}<span>${links[id][2]}</span></a>`).join('');

  const box = $('#ejemplo');
  box.hidden = !store.isDemo();
  document.body.classList.toggle('con-ejemplo', store.isDemo());
  box.innerHTML = store.isDemo() ? '<span>Esto es un ejemplo: nada se guarda</span><button class="enlace" type="button" id="salir-ejemplo">Salir del ejemplo</button>' : '';
}

document.documentElement.style.setProperty('--papel-pintado', paperURL({ cols: 1, rows: 1, fillers: ['hojas'], palette: 'pared' }));
for (const spot of $$('[data-logo]')) spot.innerHTML = logo();
$('[data-nombre]').innerHTML = wordmark();
$('#pie').innerHTML = `
  <div class="pie-fila">
    <div><blockquote class="pie-cita">¡Un minuto entero de felicidad! ¿Acaso es poco para toda una vida?</blockquote>
    <p>Fiódor Dostoievski, Noches blancas, 1848</p></div>
    <div class="pie-texto">
      <p>Los datos y las portadas vienen de <a class="enlace" href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a> y de <a class="enlace" href="https://inventaire.io" target="_blank" rel="noopener">Inventaire</a>, dos catálogos públicos y abiertos.</p>
      <p>Lo que apuntas se guarda solo en este navegador. <a class="enlace" href="#/perfil">Haz una copia</a> de vez en cuando.</p>
      <p><a class="enlace" href="#/privacidad">Política de privacidad</a></p>
    </div>
  </div>
  <div class="pie-horizonte recortable" aria-hidden="true">${kremlin()}</div>`;
setClock($('#pie'));

on(document, 'click', '#salir-ejemplo', () => { store.leaveDemo(); location.hash === '#/' || location.hash === '' ? go() : (location.hash = '#/'); });
store.subscribe(frame);

addEventListener('scroll', () => document.body.classList.toggle('bajada', scrollY > 6), { passive: true });

let resizing;
addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => fitAll()); });

await Promise.all([fonts, store.resumeDemo()]);
frame();
mountQuickSearch($('.barra-buscar'), { go: (to) => { forward = true; location.hash = to; } });
go();
