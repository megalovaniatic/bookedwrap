import { CLAIM } from '../config.js';
import { PICKS, bySlug } from '../data/books.js';
import { SHELVES } from '../data/shelves.js';
import { EMOTIONS, EMOTION } from '../data/tags.js';
import { $, $$, on, esc, list, reduced, dec, clamp } from '../lib/dom.js';
import { ago } from '../lib/dates.js';
import { setFitted } from '../lib/type.js';
import { motif } from '../motifs.js';
import { binding, cover, spineWidth, volume } from '../ui/book.js';
import { kremlin, snow, setClock, arcade } from '../ui/scene.js';
import { GENRE } from '../data/genres.js';
import * as account from '../account.js';
import { toggleWant } from '../ui/actions.js';
import { PREV, NEXT, PAUSE, PLAY } from '../ui/icons.js';
import * as store from '../store.js';

const SILL = bySlug('quijote', 'frankenstein', 'orgullo', 'karenina', 'noches', 'maestro', 'guerra', 'cumbres', 'eyre');
const START = 4;
const CLASSICS = PICKS.filter((b) => b.rusa || b.year <= 1970);

const wanted = (b) => store.shelfOf(b.id)?.state === 'pendientes';

// ── La ventana: libros en el alféizar y el Kremlin detrás ────────
const nook = () => `
  <section class="rincon pared" aria-roledescription="carrusel" aria-label="Clásicos recomendados">
    <div class="ventanal" aria-hidden="true"><div class="vista">${kremlin()}<canvas class="nieve"></canvas></div><svg class="ventanal-marco"></svg></div>
    <div class="mesa">${SILL.map((b, i) => `<button type="button" class="mesa-libro" data-i="${i}" aria-label="${esc(b.title)}, de ${esc(b.author)}">${volume(b, { band: b.faja })}</button>`).join('')}</div>
    <div class="rincon-pie">
      <div class="rincon-titulo"><h1 data-ajusta data-lineas="1" data-lineas-movil="2" data-alto-movil="122" data-lh="1.02" data-max="112"></h1><p class="rincon-autor"></p></div>
      <div class="rincon-lado">
        <p class="rincon-lema">${esc(CLAIM)}</p>
        <div class="rincon-acciones">
          <a class="btn" data-ver>Ver el libro</a><button class="btn hueco" type="button" data-quiero></button>
          <span class="rincon-mandos">
            <button class="redondo" type="button" data-paso="-1" aria-label="Libro anterior">${PREV}</button>
            <button class="redondo" type="button" data-pausa></button>
            <button class="redondo" type="button" data-paso="1" aria-label="Libro siguiente">${NEXT}</button>
          </span>
        </div>
      </div>
    </div>
  </section>`;

function mountNook(box, ctx) {
  const books = $$('.mesa-libro', box);
  const title = $('h1', box);
  const want = $('[data-quiero]', box);
  const pauseBtn = $('[data-pausa]', box);
  const view = $('.vista', box);
  let active = START;
  let playing = !reduced();
  let inside = false;
  let timer;

  const label = () => {
    const b = SILL[active];
    want.textContent = wanted(b) ? 'Está en Por leer' : 'Quiero leerlo';
    want.setAttribute('aria-pressed', String(wanted(b)));
  };
  const show = (i, { user = false } = {}) => {
    const n = SILL.length;
    active = (i + n) % n;
    const b = SILL[active];
    books.forEach((el, k) => {
      let d = k - active; // el alféizar es una rueda: se va por el camino más corto
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const was = Number(el.style.getPropertyValue('--d') || 0);
      el.classList.toggle('salta', Math.abs(d - was) > n / 2);
      for (const [key, v] of [['--d', d], ['--a', Math.abs(d)], ['--s', Math.sign(d)]]) el.style.setProperty(key, v);
      el.classList.toggle('activo', !d);
      el.classList.toggle('fuera', Math.abs(d) > 2);
      el.tabIndex = Math.abs(d) > 2 ? -1 : 0;
    });
    setFitted(title, b.title);
    $('.rincon-autor', box).textContent = `${b.author}, ${b.year}`;
    $('[data-ver]', box).href = `#/libro/${b.id}`;
    label();
    if (user) title.setAttribute('aria-live', 'polite');
  };
  const tick = () => {
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => { if (!inside && !document.hidden) show(active + 1); tick(); }, 6500);
  };
  const setPlaying = (v) => {
    playing = v;
    pauseBtn.innerHTML = v ? PAUSE : PLAY;
    pauseBtn.setAttribute('aria-label', v ? 'Parar el paso de libros' : 'Pasar los libros solos');
    tick();
  };
  const choose = (i) => { setPlaying(false); show(i, { user: true }); };

  // Arrastrar la fila de libros
  const table = $('.mesa', box);
  let from = null;
  let dragged = false;
  table.addEventListener('pointerdown', (e) => { from = { x: e.clientX, i: active }; dragged = false; });
  const move = (e) => {
    if (!from) return;
    const steps = Math.round((from.x - e.clientX) / clamp(box.clientWidth * 0.12, 60, 150));
    if (steps) { dragged = true; choose(from.i + steps); from = { x: e.clientX, i: active }; }
  };
  const drop = () => { from = null; };
  addEventListener('pointermove', move);
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  on(box, 'click', '.mesa-libro', (e, el) => {
    if (dragged) { dragged = false; return; }
    const i = Number(el.dataset.i);
    if (i === active) ctx.go(`#/libro/${SILL[i].id}`); else choose(i);
  });
  on(box, 'click', '[data-paso]', (e, el) => choose(active + Number(el.dataset.paso)));
  pauseBtn.onclick = () => setPlaying(!playing);
  want.onclick = () => { setPlaying(false); toggleWant(SILL[active]); };
  box.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    choose(active + step);
    if (document.activeElement?.matches('.mesa-libro')) books[active].focus({ preventScroll: true });
  });
  for (const [type, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) box.addEventListener(type, () => { inside = v; });

  show(active);
  setPlaying(playing);
  setClock(view);
  const clock = setInterval(() => setClock(view), 20000);
  const stops = [
    snow($('canvas', view)),
    arcade(view, $('.ventanal-marco', box), (w) => (w > 760 ? { n: 5, gap: 20, edge: 6 } : { n: 1, gap: 0, edge: 5, first: w * 0.5, last: w * 1.7 })),
    store.subscribe(label),
  ];
  return () => {
    clearTimeout(timer); clearInterval(clock); stops.forEach((fn) => fn());
    removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop);
  };
}

// ── Estás leyendo ────────────────────────────────────────────────
const nowReading = () => {
  const items = store.shelf('leyendo');
  return items.length ? `<section class="leyendo" aria-label="Estás leyendo">${items.map(({ book: b, start }) => `
    <div class="leyendo-libro">
      <a class="leyendo-portada" href="#/libro/${b.id}" aria-label="${esc(b.title)}">${cover(b)}</a>
      <div><h2>Estás leyendo ${esc(b.title)}</h2><p>${start ? `Empezaste ${ago(start)}. ` : ''}Cuando lo acabes, cuéntalo.</p><a class="btn claro" href="#/registrar/${b.id}">Lo he terminado</a></div>
    </div>`).join('')}</section>` : '';
};

// ── ¿Qué quieres sentir? Ventanas que se encienden ───────────────
const bookList = (books) => `<ul class="recomendados">${books.map((b, i) => `<li style="--i:${i}"><a href="#/libro/${b.id}">${cover(b)}<span class="recomendados-faja">${esc(b.faja)}</span><span class="recomendados-libro">${esc(b.title)}, de ${esc(b.author)}</span></a></li>`).join('')}</ul>`;

const feelings = (active) => `
  <section class="sentir" aria-labelledby="sentir-titulo">
    <div class="fachada pared almenas">
      <h2 class="titulo" id="sentir-titulo">¿Qué quieres sentir?</h2>
      <p class="entradilla">Detrás de cada ventana hay unos cuantos clásicos.</p>
      <div class="ventanitas">${EMOTIONS.map((e) => `<button type="button" class="ventanita" data-emocion="${e.id}" aria-pressed="${e.id === active}"><span class="ventanita-hueco">${motif(e.motif)}</span><span class="ventanita-nombre">${e.name}</span></button>`).join('')}</div>
    </div>
    <div class="sentir-panel" id="sentir-panel" aria-live="polite">${feelingPanel(active)}</div>
  </section>`;

function feelingPanel(id) {
  const books = CLASSICS.filter((b) => b.emotions.includes(id)).sort((a, b) => a.emotions.indexOf(id) - b.emotions.indexOf(id)).slice(0, 6);
  return `<h3 class="titulo">${esc(EMOTION[id].para)}</h3>${books.length ? bookList(books)
    : '<p class="entradilla">Pero si un libro se te hace bola, apúntalo igual: saber lo que no te gusta también cuenta. <a class="enlace" href="#/registrar">Registrar esa lectura</a></p>'}`;
}

function mountFeelings(box) {
  const panes = $$('.ventanita', box);
  const light = (el, v) => el.classList.toggle('encendida', v);
  panes.forEach((el, i) => light(el, [0, 3, 4, 6, 9, 10, 13].includes(i)));
  on(box, 'click', '[data-emocion]', (e, el) => {
    panes.forEach((t) => t.setAttribute('aria-pressed', String(t === el)));
    const panel = $('#sentir-panel', box);
    panel.innerHTML = feelingPanel(el.dataset.emocion);
    if (panel.getBoundingClientRect().top > innerHeight * 0.8) panel.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
  });
  // De noche siempre hay quien apaga la luz y quien la enciende.
  if (reduced()) return () => {};
  const timer = setInterval(() => {
    if (document.hidden) return;
    const el = panes[Math.floor(Math.random() * panes.length)];
    light(el, !el.classList.contains('encendida'));
  }, 2600);
  return () => clearInterval(timer);
}

// ── Las estanterías: se elige una y sus lomos se abren y enseñan la portada ──
let shelf = Math.floor(Date.now() / 864e5) % SHELVES.length; // cada día empieza por una distinta
const bookcase = () => `
  <section class="estanterias" aria-labelledby="estanteria-titulo">
    <div class="estanterias-cabeza"><h2 class="titulo" id="estanteria-titulo" aria-live="polite"></h2><p class="entradilla"></p></div>
    <div class="estanterias-elegir" role="group" aria-label="Elegir estantería">${SHELVES.map((s, i) => `<button type="button" data-estanteria="${i}" aria-pressed="${i === shelf}">${esc(s.tab)}</button>`).join('')}</div>
    <div class="repisa"></div>
  </section>`;

function mountShelf(box) {
  const board = $('.repisa', box);
  let books = [], items = [], width = 0, ready = false;
  const open = (el) => {
    const face = $('.repisa-portada', el);
    if (!face.innerHTML) face.innerHTML = cover(books[items.indexOf(el)], { size: 'L', lazy: false });
    items.forEach((x) => x.classList.toggle('abierto', x === el));
  };
  const paint = ({ enter = false } = {}) => {
    const { name, note, iron, books: all } = SHELVES[shelf];
    books = all;
    width = board.clientWidth;
    const height = Math.round(innerWidth < 1000 ? 350 : clamp(innerHeight * 0.54, 330, 520));
    const natural = books.map(spineWidth);
    const spare = width - Math.max(...books.map((b) => b.ratio)) * height;
    const scale = clamp(spare / natural.reduce((s, w) => s + w, 0), innerWidth < 1000 ? 1 : 0.84, 1.3); // en pantallas estrechas la balda se desliza
    $('.titulo', box).textContent = name;
    $('.entradilla', box).textContent = note;
    board.style.setProperty('--alto', `${height}px`);
    board.classList.toggle('llega', enter && !reduced());
    board.scrollLeft = 0;
    board.innerHTML = books.map((b, i) => {
      const s = binding(b, { width: Math.round(natural[i] * scale), height, iron });
      return `<a class="${s.cls}" href="#/libro/${b.id}" aria-label="${esc(b.title)}, de ${esc(b.author)}" style="${s.vars};--ratio:${b.ratio};--i:${i}">${s.html}<span class="repisa-portada"></span></a>`;
    }).join('');
    items = $$('.canto', board);
    if (ready) open(items[0]);
  };
  paint();
  const seen = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { ready = true; open(items[0]); seen.disconnect(); } }, { rootMargin: '300px' });
  seen.observe(box);
  const ro = new ResizeObserver(() => { if (board.isConnected && board.clientWidth !== width) paint(); });
  ro.observe(board);
  on(box, 'click', '[data-estanteria]', (e, el) => {
    shelf = Number(el.dataset.estanteria);
    $$('[data-estanteria]', box).forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    paint({ enter: true });
  });
  on(board, 'pointerover', '.canto', (e, el) => { if (e.pointerType === 'mouse') open(el); });
  on(board, 'focusin', '.canto', (e, el) => { if (el.matches(':focus-visible')) open(el); });
  // En pantallas táctiles el primer toque abre y el segundo lleva al libro.
  board.addEventListener('click', (e) => {
    const el = e.target.closest('.canto');
    if (el && !el.classList.contains('abierto')) { e.preventDefault(); e.stopPropagation(); open(el); }
  }, true);
  return () => { seen.disconnect(); ro.disconnect(); };
}

/** Recomendaciones a partir de la última lectura que gustó: libros que provocan lo mismo. */
function because() {
  const liked = store.reads().find((r) => r.rating >= 4 && r.emotions.length);
  if (!liked) return '';
  const known = new Set([...store.reads().map((r) => r.bookId), ...store.shelf('leyendo').map((s) => s.book.id)]);
  const near = PICKS
    .filter((b) => !known.has(b.id))
    .map((b) => ({ b, hits: b.emotions.filter((e) => liked.emotions.includes(e)).length }))
    .filter((x) => x.hits)
    .sort((x, y) => y.hits - x.hits)
    .slice(0, 6)
    .map((x) => x.b);
  if (near.length < 3) return '';
  return `<section class="porque" aria-labelledby="porque-titulo">
    <h2 class="titulo" id="porque-titulo">Porque le pusiste un ${dec(liked.rating)} a ${esc(store.book(liked.bookId).title)}</h2>
    <p class="entradilla">Te dejó ${esc(list(liked.emotions.slice(0, 3).map((e) => EMOTION[e].name.toLowerCase())))}. Estos van por ahí.</p>
    ${bookList(near)}
  </section>`;
}

/** Lo que dijiste en tu perfil: géneros y autores. Cambia un poco cada día. */
function forYou() {
  const { genres, authors } = store.profile();
  if (!genres.length && !authors.length) return '';
  const known = new Set([...store.reads().map((r) => r.bookId), ...store.shelf('leyendo').map((s) => s.book.id)]);
  const keys = new Set(authors.map((a) => a.key));
  const day = Math.floor(Date.now() / 864e5);
  const books = PICKS
    .filter((b) => !known.has(b.id))
    .map((b, i) => ({ b, score: b.genres.reduce((s, g, k) => s + (genres.includes(g) ? 3 - k : 0), 0) + (keys.has(b.authorKey) ? 5 : 0), mix: (i * 37 + day * 11) % 97 }))
    .filter((x) => x.score)
    .sort((x, y) => y.score - x.score || x.mix - y.mix)
    .slice(0, 6).map((x) => x.b);
  if (books.length < 3) return '';
  const why = [...genres.slice(0, 2).map((g) => GENRE[g].name.toLowerCase()), ...authors.slice(0, 1).map((a) => a.name)];
  return `<section class="porque" aria-labelledby="para-ti"><h2 class="titulo" id="para-ti">Elegidos para ti</h2>
    <p class="entradilla">Por lo que dice tu carné: ${esc(list(why))}.</p>${bookList(books)}</section>`;
}

const firstTime = () => (store.isEmpty() && !store.isDemo() ? `
  <section class="estreno">
    <h2 class="titulo">¿Cuál es el último libro que has terminado?</h2>
    <p><a class="btn" href="#/registrar">Registrar lectura</a>${account.current() ? '' : '<a class="btn hueco" href="#/crear-perfil">Crear perfil</a>'}<button class="btn hueco estreno-ejemplo" type="button" data-ejemplo>Ver una biblioteca de ejemplo</button></p>
  </section>` : '');

export default {
  title: 'Inicio',
  html() {
    const day = Math.floor(Date.now() / 864e5);
    const first = EMOTIONS[(day * 5) % (EMOTIONS.length - 1)].id;
    return nook() + nowReading() + forYou() + feelings(first) + bookcase() + because() + firstTime();
  },
  mount(root, _, ctx) {
    const stops = [mountNook($('.rincon', root), ctx), mountFeelings($('.sentir', root)), mountShelf($('.estanterias', root))];
    const demo = $('[data-ejemplo]', root);
    if (demo) demo.onclick = async () => { await store.enterDemo(); ctx.go('#/biblioteca'); };
    return () => stops.forEach((fn) => fn());
  },
};
