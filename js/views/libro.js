import { bookById, moreByAuthor, synopsis } from '../catalog.js';
import { $, esc, num, plural } from '../lib/dom.js';
import { ago, longDate, yearText } from '../lib/dates.js';
import { kremlin, setClock, snow } from '../ui/scene.js';
import { VIEWS } from '../ui/header.js';
import { actions, mountActions } from '../ui/actions.js';
import { cover, volume } from '../ui/book.js';
import { letter, mountLetters } from '../ui/letter.js';
import { turnable } from '../ui/turn.js';
import { hash } from '../motifs.js';
import * as store from '../store.js';

/** La lectura recién guardada enseña cómo se estampa su sello. */
let fresh = null;
export const justSaved = (id) => { fresh = id; };

const facts = (b) => [b.year ? `Publicado en ${b.year < 0 ? 'el ' : ''}${yearText(b.year)}` : '', b.pages ? `${num(b.pages)} páginas` : ''].filter(Boolean).map((s) => `${s}.`).join(' ');

function status(b) {
  const s = store.shelfOf(b.id);
  if (s?.state === 'leyendo') return s.start ? `Lo empezaste el ${longDate(s.start, { year: false })}, ${ago(s.start)}.` : 'Lo estás leyendo.';
  const n = store.readsOf(b.id).length;
  return n > 1 ? `Lo has leído ${plural(n, 'vez', 'veces')}.` : '';
}

const letters = (b) => {
  const reads = store.readsOf(b.id);
  return reads.length ? `<h2 class="titulo">${reads.length > 1 ? 'Tus lecturas' : 'Tu lectura'}</h2><div class="cartas cartas-una">${reads.map((r) => letter(r, { withBook: false })).join('')}</div>` : '';
};

export default {
  nav: '',
  title: (b) => b.title,
  load: async ({ params: [id], signal }) => store.find(id ?? '') ?? bookById(id ?? '', { signal }),

  html(b) {
    const band = store.readsOf(b.id).find((r) => r.band)?.band ?? b.faja ?? null;
    const view = Object.keys(VIEWS)[hash(b.id) % 5];
    return `
    <section class="obra pared almenas">
      <div class="obra-fila">
        <div class="obra-escena">
          <div class="obra-ventana" style="--mira:${VIEWS[view]}" aria-hidden="true"><div class="vista">${kremlin()}<canvas class="nieve"></canvas></div></div>
          <div class="obra-libro">${volume(b, { band })}</div>
        </div>
        <div class="obra-datos">
          <h1 data-ajusta data-lineas="3" data-lineas-movil="4" data-lh="1.02" data-max="112">${esc(b.title)}</h1>
          <p class="obra-autor"><a href="#/buscar?q=${encodeURIComponent(b.author)}">${esc(b.author)}</a></p>
          <p class="obra-ficha">${facts(b)}</p>
          ${actions(b)}
          <p class="obra-estado">${status(b)}</p>
        </div>
      </div>
      <div class="obra-lecturas">${letters(b)}</div>
    </section>
    <div class="hoja obra-mas">
      <section class="sinopsis" hidden><h2 class="titulo">De qué va</h2><div class="sinopsis-texto"></div></section>
      <section class="del-autor" hidden><h2 class="titulo">Más de ${esc(b.author)}</h2><ul class="fichas"></ul></section>
    </div>`;
  },

  mount(root, b, ctx) {
    const view = $('.obra-ventana', root);
    setClock(view);
    const book = turnable($('.tomo', root));
    root.addEventListener('llegada', book.present, { once: true });

    const repaint = () => {
      $('.obra-lecturas', root).innerHTML = letters(b);
      $('.obra-estado', root).textContent = status(b);
    };
    if (fresh) {
      const card = $(`[data-lectura="${fresh}"]`, root);
      fresh = null;
      if (card) {
        card.classList.add('recien');
        setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 900);
      }
    }

    synopsis(b.id, ctx).then((s) => {
      if (!s || ctx.signal.aborted) return;
      const box = $('.sinopsis', root);
      $('.sinopsis-texto', box).innerHTML = `<div lang="${s.lang}">${esc(s.text).split(/\n+/).map((p) => `<p>${p}</p>`).join('')}</div>${s.lang === 'en' ? '<p class="nota-al-pie">Open Library solo la tiene en inglés.</p>' : ''}`;
      box.hidden = false;
    }).catch(() => {});
    moreByAuthor(b, ctx).then((books) => {
      if (!books.length || ctx.signal.aborted) return;
      const box = $('.del-autor', root);
      $('.fichas', box).innerHTML = books.slice(0, 6).map((x) => `<li><a class="ficha" href="#/libro/${x.id}">${cover(x)}<b>${esc(x.title)}</b><span>${x.year ? yearText(x.year) : ''}</span></a></li>`).join('');
      box.hidden = false;
    }).catch(() => {});

    const stops = [
      snow($('canvas', view), { density: 1.3 }), mountActions(root), mountLetters(root, repaint),
      store.subscribe(() => { $('.obra-estado', root).textContent = status(b); }),
    ];
    return () => stops.forEach((fn) => fn());
  },
};
