import { windowPane, mountHeader } from '../ui/header.js';
import { searchForm, mountSearch, wall } from '../ui/search.js';

const TRY = ['Dostoievski', 'Virginia Woolf', 'Juan Rulfo', 'Mary Shelley', 'Chéjov', 'Emily Brontë'];

const href = (b) => `#/libro/${b.id}`;

export default {
  title: 'Buscar',
  html: (_, { query }) => `
    <header class="cabecera pared almenas cabecera-buscar">
      <div class="cabecera-texto">
        <h1 class="oculto">Buscar libros</h1>
        ${searchForm({ q: query.get('q') ?? '', label: 'Título, autor o ISBN', placeholder: '¿Qué libro buscas?' })}
        <p class="cabecera-nota">Por título, por autor o por ISBN. Prueba con ${TRY.map((a, i) => `${i ? (i === TRY.length - 1 ? ' o ' : ', ') : ''}<button class="enlace" type="button" data-busca="${a}">${a}</button>`).join('')}.</p>
      </div>
      ${windowPane('catedral')}
    </header>
    <div class="hoja">
      <p class="resultados-estado" role="status"></p>
      <div class="resultados"></div>
    </div>`,
  mount(root, _, ctx) {
    const stops = [
      mountHeader(root),
      mountSearch(root, {
        href,
        idle: () => wall({ title: 'Por si no sabes qué buscar', href }),
        onQuery: (q) => ctx.rename(`#/buscar${q ? `?q=${encodeURIComponent(q)}` : ''}`),
        chosen: (b) => ctx.go(href(b)),
      }),
    ];
    if (!ctx.query.get('q') && matchMedia('(pointer: fine)').matches) root.querySelector('#q').focus({ preventScroll: true });
    return () => stops.forEach((fn) => fn());
  },
};
