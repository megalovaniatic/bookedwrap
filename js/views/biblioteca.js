// Tu biblioteca: una sala de palacio. La araña tiene una vela por cada libro del año.
import { EMOTION } from '../data/tags.js';
import { $, $$, on, esc, clamp, debounce, num, plural, reduced } from '../lib/dom.js';
import { MONTHS, ago, longDate, range, today } from '../lib/dates.js';
import { cover, gold, rating, spine, spineWidth, volume } from '../ui/book.js';
import { crest, furnish } from '../ui/palacio.js';
import { DECOR, dress } from '../ui/decorados.js';
import { setClock } from '../ui/scene.js';
import { trinket, trinketBox } from '../ui/trinkets.js';
import * as store from '../store.js';

const TABS = [['leidos', 'Leídos'], ['leyendo', 'Leyendo'], ['por-leer', 'Por leer']];
const SORTS = [['fecha', 'Lo último leído'], ['nota', 'Mejor nota'], ['titulo', 'Título'], ['autor', 'Autor'], ['paginas', 'Más largos']];

// Cómo se mira la biblioteca se recuerda entre visitas.
const VIEW = 'booked.vista';
const prefs = { look: 'lomos', sort: 'fecha', decor: 'palacio', emotion: '' };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(VIEW))); } catch { /* se usa lo de siempre */ }
if (!Object.hasOwn(DECOR, prefs.decor)) prefs.decor = 'palacio';
const decor = () => DECOR[prefs.decor];
const remember = () => { try { localStorage.setItem(VIEW, JSON.stringify({ look: prefs.look, sort: prefs.sort, decor: prefs.decor })); } catch { /* da igual */ } };

// ── Qué hay en cada pestaña ──────────────────────────────────────
const surname = (a) => a.split(' ').at(-1);
function entries(tab) {
  if (tab !== 'leidos') return store.shelf(tab === 'leyendo' ? 'leyendo' : 'pendientes').map((s) => ({ book: s.book, start: s.start, since: s.since, emotions: [] }));
  let items = store.reads().map((r) => ({ book: store.book(r.bookId), read: r, emotions: r.emotions }));
  if (prefs.emotion) items = items.filter((x) => x.emotions.includes(prefs.emotion));
  const by = {
    nota: (a, b) => (b.read.rating ?? 0) - (a.read.rating ?? 0),
    titulo: (a, b) => a.book.title.localeCompare(b.book.title, 'es'),
    autor: (a, b) => surname(a.book.author).localeCompare(surname(b.book.author), 'es') || a.book.title.localeCompare(b.book.title, 'es'),
    paginas: (a, b) => (b.book.pages ?? 0) - (a.book.pages ?? 0),
  }[prefs.sort];
  return by ? items.sort(by) : items;
}
const count = { leidos: () => store.reads().length, leyendo: () => store.shelf('leyendo').length, 'por-leer': () => store.shelf('pendientes').length };
const tabOf = (params) => (TABS.some(([id]) => id === params[0]) ? params[0] : 'leidos');

// ── La araña: cada libro del año enciende su vela ────────────────
const CANDLES = 24;
const MOST = 36;
function lights() {
  const year = today().slice(0, 4);
  const read = store.reads().filter((r) => r.end.startsWith(year)).length;
  const { goal } = store.profile();
  if (!goal) {
    return { total: CANDLES, lit: Math.min(CANDLES, read), text: !read ? `Cada libro que leas en ${year} encenderá una vela.` : read < CANDLES ? `Cada libro que lees en ${year} enciende una vela: llevas ${num(read)}.` : `Llevas ${num(read)} libros en ${year} y no queda ninguna vela por encender.` };
  }
  const each = goal < 5 ? Math.ceil(6 / goal) : 1; // con pocos libros, cada uno enciende varias
  const total = Math.min(goal * each, MOST);
  const lit = goal > MOST ? Math.max(read ? 1 : 0, Math.floor((read * MOST) / goal)) : read * each;
  const text = read >= goal ? `Te propusiste ${plural(goal, 'libro', 'libros')} en ${year} y llevas ${num(read)}: no queda ninguna vela por encender.`
    : `Llevas ${num(read)} de los ${num(goal)} libros de ${year}: ${goal > MOST ? 'la araña se va encendiendo con ellos' : `cada uno enciende ${each > 1 ? `${each} velas` : 'una vela'}`}.`;
  return { total, lit: Math.min(total, lit), text };
}

function summary() {
  const reads = store.reads();
  if (!reads.length) return 'Los libros que leas se irán colocando aquí, por meses.';
  const pages = reads.reduce((s, r) => s + (store.book(r.bookId).pages ?? 0), 0);
  return `${plural(reads.length, 'lectura', 'lecturas')} y ${num(pages)} páginas desde ${MONTHS[Number(reads.at(-1).end.slice(5, 7)) - 1]} de ${reads.at(-1).end.slice(0, 4)}.`;
}

// ── Los lomos, colocados en baldas ───────────────────────────────
const monthOf = (x) => x.read?.end.slice(0, 7);
/** La etiqueta del mes, en el canto de la balda. El año solo se dice cuando cambia. */
function card(ym, before) {
  const [y, m] = ym.split('-').map(Number);
  const text = `${MONTHS[m - 1]}${before?.slice(0, 4) !== String(y) ? ` ${y}` : ''}`;
  return { width: Math.ceil(gold(text) * 0.15) + 26, html: `<span class="balda-mes">${text}</span>` };
}
const facts = (x) => (x.read ? `${x.book.title}, de ${x.book.author}. ${x.read.rating ? `${String(x.read.rating).replace('.', ',')} de 5. ` : ''}Leído ${range(x.read.start, x.read.end)}` : `${x.book.title}, de ${x.book.author}`);

const GAP = 12; // aire entre un mes y otro
function shelves(items, { width, height, seed, ladder }) {
  const months = prefs.sort === 'fecha' && items[0]?.read;
  const rows = [];
  let row = { used: 0, html: '' };
  let group = null; // los libros de un mes, encima de su etiqueta
  const close = () => {
    if (!group) return;
    row.html += `<div class="balda-grupo" style="min-width:${group.min}px">${group.html}</div>`;
    row.used += Math.max(group.used, group.min) + GAP;
    group = null;
  };
  const turn = () => { close(); rows.push(row); row = { used: 0, html: '' }; };
  items.forEach((x, i) => {
    const before = i ? monthOf(items[i - 1]) : null;
    const sign = months && monthOf(x) !== before ? card(monthOf(x), before) : null;
    const w = spineWidth(x.book);
    if (sign) close();
    const need = row.used + (group ? Math.max(group.used + w, group.min) : Math.max(w, sign?.width ?? 0));
    if ((row.used || group) && need > width) turn();
    group ??= { used: 0, min: sign?.width ?? 0, html: sign?.html ?? '' };
    group.html += spine(x.book, { emotions: x.emotions, label: facts(x), i, height });
    group.used += w;
  });
  if (group) turn();
  const next = trinketBox(seed, decor().things ?? undefined);
  return rows.map((r, i) => {
    const climb = ladder && i === rows.length - 1 && width - r.used > height * 0.6;
    let free = width - r.used - (climb ? height * 0.56 : 0);
    let extra = '';
    for (let n = 0; free > height * 0.56 && n < 4; n++) { extra += next(); free -= height * 0.62; }
    return `<div class="balda ${climb ? 'con-escalera' : ''}">${r.html}${extra ? `<div class="balda-trastos">${extra}</div>` : ''}${climb ? trinket('escalera') : ''}</div>`;
  }).join('');
}

// ── Las portadas, enmarcadas ─────────────────────────────────────
const frame = (x, i) => `<li style="--i:${i % 14}"><a class="cuadro" href="#/libro/${x.book.id}"><span class="cuadro-marco">${cover(x.book)}</span><b>${esc(x.book.title)}</b><span>${esc(x.book.author)}</span>${x.read?.rating ? rating(x.read.rating, { size: 15 }) : ''}</a></li>`;

// ── Lo que estás leyendo, en su hornacina ────────────────────────
const onTheGo = (items) => items.map((x) => `
  <article class="hornacina">
    <a class="hornacina-hueco" href="#/libro/${x.book.id}" aria-label="${esc(x.book.title)}">${crest()}<span class="hornacina-arco"></span>${volume(x.book)}${trinket(decor().piece)}</a>
    <div class="hornacina-texto"><h2 class="titulo">${esc(x.book.title)}</h2><p class="entradilla">${esc(x.book.author)}</p>
      <p>${x.start ? `Lo empezaste el ${longDate(x.start, { year: false })}, ${ago(x.start)}.` : ''}</p>
      <label class="marcapaginas" style="--leido:${x.page && x.book.pages ? Math.min(1, x.page / x.book.pages).toFixed(3) : 0}"><span>Voy por la página</span><input type="number" min="1" max="${x.book.pages ?? 20000}" inputmode="numeric" value="${x.page ?? ''}" data-pagina="${x.book.id}">${x.book.pages ? `<span>de ${num(x.book.pages)}</span>` : ''}<i></i></label>
      <p class="acciones"><a class="btn" href="#/registrar/${x.book.id}">Lo he terminado</a><button class="btn hueco" type="button" data-dejar="${x.book.id}">Dejarlo</button></p></div>
  </article>`).join('');

const EMPTY = {
  leidos: ['Aquí todavía no hay ningún libro', 'Empieza por el último que hayas terminado y tira del hilo hacia atrás.', '<a class="btn" href="#/registrar">Registrar lectura</a><button class="btn hueco" type="button" data-ejemplo>Ver una biblioteca de ejemplo</button>', ['busto', 'candelabro'], ['huevo', 'reloj']],
  leyendo: ['No estás leyendo nada', 'Busca un libro y pulsa «Lo estoy leyendo». Aquí sabrás cuántos días llevas con él.', '<a class="btn" href="#/buscar">Buscar un libro</a>', ['gato', 'candelabro'], ['samovar', 'globo']],
  'por-leer': ['No tienes nada pendiente', 'Guarda aquí los libros que te recomienden antes de que se te olviden.', '<a class="btn" href="#/buscar">Buscar un libro</a>', ['matrioska', 'globo'], ['vela', 'escalera']],
};
const empty = ([title, text, act, left, right]) => {
  if (decor().things) ({ left, right } = decor());
  return `<div class="balda vitrina"><div class="vitrina-lado">${left.map(trinket).join('')}</div>
  <div class="vitrina-texto"><h2 class="titulo">${title}</h2><p class="entradilla">${text}</p><p class="acciones">${act}</p></div>
  <div class="vitrina-lado">${right.map(trinket).join('')}</div></div>`;
};

// ── La sala ──────────────────────────────────────────────────────
const rooms = new WeakMap(); // cada página sabe cómo cambiar de estantería

export default {
  title: 'Biblioteca',
  html: () => {
    furnish();
    return `<div class="palacio" data-decorado="${prefs.decor}">
      <div class="cornisa"></div><div class="pilastras"></div>
      <header class="salon">
        <div class="salon-texto">
          <div class="salon-titulo"><h1 data-ajusta data-lineas="1" data-lineas-movil="2" data-lh="1.02" data-max="104">Tu biblioteca</h1></div>
          <p class="salon-nota"></p>
          <nav class="pestanas" aria-label="Estanterías">${TABS.map(([id, name]) => `<a href="#/biblioteca${id === 'leidos' ? '' : `/${id}`}" data-estante="${id}">${name} <span></span></a>`).join('')}</nav>
        </div>
        <div class="salon-arana" aria-hidden="true"></div>
        <div class="salon-puerta" aria-hidden="true"></div>
      </header>
      <div class="mueble">
        <div class="friso"></div>
        <div class="sala-fondo"></div>
        <div class="zocalo"></div>
      </div>
      <div class="parque" aria-hidden="true"></div>
    </div>`;
  },
  move: (page, { params }) => rooms.get(page)?.(tabOf(params)),

  mount(root, _, ctx) {
    const palace = $('.palacio', root);
    const box = $('.sala-fondo', root);
    const tools = $('.friso', root);
    let tab = tabOf(ctx.params);
    let width = 0;
    prefs.emotion = '';

    const decorate = () => {
      const look = dress(palace, prefs.decor);
      $('.pilastras', root).innerHTML = look.posts('izquierda') + look.posts('derecha');
      $('.salon-puerta', root).innerHTML = look.view();
    };
    const paintHall = () => {
      const { total, lit, text: said } = lights();
      const text = decor().bulbs ? said.replace(/velas/g, 'bombillas').replace(/vela/g, 'bombilla').replace('la araña', 'la lámpara') : prefs.decor === 'academia' ? said.replace('la araña', 'la lámpara') : said;
      $('.salon-nota', root).textContent = `${summary()} ${text}`;
      const lamp = $('.salon-arana', root);
      const key = `${prefs.decor} ${lit}/${total}`;
      if (lamp.dataset.velas !== key) {
        lamp.dataset.velas = key;
        lamp.innerHTML = decor().lamp(lit, total);
        palace.style.setProperty('--llama', (lit / total).toFixed(2));
      }
      for (const a of $$('[data-estante]', root)) {
        $('span', a).textContent = num(count[a.dataset.estante]());
        if (a.dataset.estante === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      }
    };
    const paintTools = () => {
      const felt = [...new Set(store.reads().flatMap((r) => r.emotions))].sort((a, b) => EMOTION[a].name.localeCompare(EMOTION[b].name, 'es'));
      const select = (name, label, options, value, cls = '') => `<label class="orden ${cls}"><span class="oculto">${label}</span><select name="${name}">${options.map(([id, text]) => `<option value="${id}" ${id === value ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`;
      const books = count[tab]() > 0 && tab !== 'leyendo';
      tools.innerHTML = `${books && tab === 'leidos' ? select('sort', 'Ordenar por', SORTS, prefs.sort) + (felt.length > 1 ? select('emotion', 'Filtrar por emoción', [['', 'Cualquier emoción'], ...felt.map((id) => [id, EMOTION[id].name])], prefs.emotion) : '') : ''}
        ${select('decor', 'Aspecto de la biblioteca', Object.entries(DECOR).map(([id, d]) => [id, d.name]), prefs.decor, 'decorado')}
        <p class="friso-cartela" aria-hidden="true"></p>
        ${books ? `<div class="mirar" role="group" aria-label="Cómo verlos">${[['lomos', 'Lomos'], ['portadas', 'Portadas']].map(([id, name]) => `<button type="button" data-mirar="${id}" aria-pressed="${id === prefs.look}">${name}</button>`).join('')}</div>` : ''}`;
    };
    const paint = ({ calm = false } = {}) => {
      const items = entries(tab);
      box.classList.toggle('quieta', calm);
      if (!items.length) box.innerHTML = empty(EMPTY[tab]);
      else if (tab === 'leyendo') box.innerHTML = onTheGo(items);
      else if (prefs.look === 'portadas') box.innerHTML = `<ul class="galeria">${items.map(frame).join('')}</ul>`;
      else {
        width = box.clientWidth;
        const height = Math.round(clamp(innerHeight * 0.36, innerWidth < 1000 ? 216 : 250, 380));
        const pad = innerWidth < 1000 ? 12 : 40;
        box.style.setProperty('--balda', `${height}px`);
        box.innerHTML = shelves(items, { width: width - pad, height, seed: tab, ladder: tab === 'por-leer' && decor().ladder !== false });
      }
      if (!items.length || tab === 'leyendo') box.style.removeProperty('--balda');
      setClock(box);
    };
    on(box, 'change', '[data-pagina]', (e, el) => {
      store.setPage(el.dataset.pagina, el.value);
      const { page, book: b } = { ...store.shelfOf(el.dataset.pagina), book: store.book(el.dataset.pagina) };
      el.value = page ?? '';
      el.parentElement.style.setProperty('--leido', page && b.pages ? Math.min(1, page / b.pages) : 0);
    });
    const all = (options) => { paintHall(); paintTools(); paint(options); };

    rooms.set(root, (to) => {
      const step = TABS.findIndex(([id]) => id === to) - TABS.findIndex(([id]) => id === tab);
      tab = to;
      if (step) { // se cruza una puerta de la enfilada, hacia delante o hacia atrás
        prefs.emotion = '';
        const door = $('.enfilada-fondo', root);
        door?.classList.remove('pasa', 'vuelve');
        door?.getBoundingClientRect();
        door?.classList.add(step > 0 ? 'pasa' : 'vuelve');
      }
      all();
    });

    on(tools, 'click', '[data-mirar]', (e, el) => { prefs.look = el.dataset.mirar; remember(); $$('[data-mirar]', tools).forEach((b) => b.setAttribute('aria-pressed', String(b === el))); paint(); });
    on(tools, 'change', 'select', (e, el) => { prefs[el.name] = el.value; remember(); if (el.name === 'decor') { decorate(); all(); $('[name="decor"]', tools).focus(); } else paint(); });
    on(box, 'click', '[data-dejar]', (e, el) => { store.setShelf(store.book(el.dataset.dejar), null); all(); });
    on(box, 'click', '[data-ejemplo]', async () => { await store.enterDemo(); all(); });
    on(box, 'click', '.huevo-boton', (e, el) => el.setAttribute('aria-expanded', String(el.getAttribute('aria-expanded') !== 'true')));
    // Al pasar por un lomo, el friso dice qué libro es.
    const tell = (e) => { const plate = $('.friso-cartela', tools); if (plate) plate.textContent = e.target.closest?.('.canto')?.getAttribute('aria-label') ?? ''; };
    for (const type of ['pointerover', 'focusin']) box.addEventListener(type, tell);
    box.addEventListener('pointerleave', tell);

    decorate();
    all({ calm: reduced() });
    const ro = new ResizeObserver(debounce(() => { if (box.isConnected && width && box.clientWidth !== width && $('.canto', box)) paint({ calm: true }); }, 120));
    ro.observe(box);
    const tick = setInterval(() => setClock(box), 20000);
    return () => { ro.disconnect(); clearInterval(tick); };
  },
};
