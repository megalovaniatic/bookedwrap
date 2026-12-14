import { EMOTION } from '../data/tags.js';
import { $, $$, on, plural } from '../lib/dom.js';
import { motif } from '../motifs.js';
import { header, mountHeader } from '../ui/header.js';
import { mountLetters, pile } from '../ui/letter.js';
import * as store from '../store.js';

const written = () => store.reads().filter((r) => r.review || r.band || r.quote);
const ORDER = { nuevas: () => 0, nota: (a, b) => (b.rating ?? 0) - (a.rating ?? 0), largas: (a, b) => b.review.length - a.review.length };
const NAMES = { nuevas: 'Las últimas', nota: 'Mejor nota', largas: 'Las más largas' };

export default {
  title: 'Reseñas',
  html() {
    const n = written().length;
    return `${header({ title: 'Tus reseñas', note: n ? `${plural(n, 'carta cerrada', 'cartas cerradas')} con el sello de lo que más sentiste.` : 'Cartas sobre lo que lees, cerradas con el sello de lo que más sentiste.', view: 'luna', lines: 1 })}
    <section class="buzon"><div class="sala-mandos"></div><div class="buzon-cartas"></div></section>`;
  },
  mount(root) {
    const box = $('.buzon-cartas', root);
    const tools = $('.sala-mandos', root);
    let order = 'nuevas';
    let seal = '';

    const paintTools = () => {
      const felt = [...new Set(written().flatMap((r) => r.emotions))];
      tools.hidden = written().length < 2;
      tools.innerHTML = `<label class="orden"><span class="oculto">Ordenar por</span><select>${Object.entries(NAMES).map(([id, name]) => `<option value="${id}" ${id === order ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
        <div class="filtro" role="group" aria-label="Filtrar por emoción">${felt.map((id) => `<button type="button" data-emocion="${id}" aria-pressed="${id === seal}" title="${EMOTION[id].name}" aria-label="${EMOTION[id].name}">${motif(EMOTION[id].motif)}</button>`).join('')}</div>`;
    };
    const paint = () => {
      const items = written().filter((r) => !seal || r.emotions.includes(seal)).sort(ORDER[order]);
      if (items.length) {
        box.innerHTML = '<div class="cartas"></div>';
        pile(box.firstChild, items);
        return;
      }
      box.innerHTML = seal ? '<p class="entradilla">Ya no queda ninguna con esa emoción.</p>'
        : '<div class="sala-vacia"><h2 class="titulo">Todavía no has escrito ninguna</h2><p class="entradilla">Al registrar una lectura puedes ponerle su faja, contar qué te pareció y guardar una cita.</p><p class="acciones"><a class="btn" href="#/registrar">Registrar lectura</a></p></div>';
    };
    const all = () => { paintTools(); paint(); };

    on(tools, 'change', 'select', (e, el) => { order = el.value; paint(); });
    on(tools, 'click', '[data-emocion]', (e, el) => {
      seal = seal === el.dataset.emocion ? '' : el.dataset.emocion;
      $$('[data-emocion]', tools).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.emocion === seal)));
      paint();
    });
    mountLetters(box, all);
    all();
    const wide = matchMedia('(min-width: 1100px)');
    wide.addEventListener('change', paint);
    const stop = mountHeader(root);
    return () => { stop(); wide.removeEventListener('change', paint); };
  },
};
