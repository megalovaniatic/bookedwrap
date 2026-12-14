// El catálogo de la web: dos bases de datos públicas y gratuitas, sin claves.
//  · Open Library (openlibrary.org), la principal.
//  · Inventaire (inventaire.io), que se apoya en Wikidata y entra cuando la primera falla o se queda corta.
import { PICKS, PICK } from './data/books.js';
import { guessGenres } from './data/genres.js';

const OL = 'https://openlibrary.org';
const INV = 'https://inventaire.io';

/** Un número es una portada de Open Library; «i:…», una de Inventaire; «data:…», una subida a mano. */
export function coverURL(cover, size = 'L') {
  if (typeof cover === 'number') return `https://covers.openlibrary.org/b/id/${cover}-${size}.jpg`;
  if (typeof cover !== 'string') return null;
  if (cover.startsWith('i:')) return `${INV}/img/entities/${size === 'L' ? '600x600' : '300x300'}/${cover.slice(2)}`;
  return cover.startsWith('data:image/') ? cover : null;
}

// ── Libros ya vistos en esta visita ──────────────────────────────
const CACHE = 'booked.vistos';
const seen = new Map();
try {
  for (const b of JSON.parse(sessionStorage.getItem(CACHE) ?? '[]')) seen.set(b.id, b);
} catch { /* sin caché no pasa nada */ }
export function remember(books) {
  for (const b of books) seen.set(b.id, { ...seen.get(b.id), ...b });
  try {
    sessionStorage.setItem(CACHE, JSON.stringify([...seen.values()].slice(-240)));
  } catch { /* almacenamiento lleno o bloqueado */ }
}
export const peek = (id) => (PICK[id] ? { ...seen.get(id), ...PICK[id] } : seen.get(id));

// ── Peticiones ───────────────────────────────────────────────────
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const aborted = (e) => e?.name === 'AbortError';

async function getJSON(url, signal) {
  const limit = AbortSignal.timeout(14000);
  const res = await fetch(url, { signal: signal && AbortSignal.any ? AbortSignal.any([signal, limit]) : signal ?? limit });
  if (!res.ok) throw new Error(`${new URL(url).host} respondió ${res.status}`);
  return res.json();
}

// Open Library pide no pasar de una petición por segundo: aquí se guarda el turno.
let last = 0;
let queue = Promise.resolve();
function myTurn(signal) {
  const mine = queue.then(async () => {
    signal?.throwIfAborted();
    const left = last + 1050 - Date.now();
    if (left > 0) await pause(left);
    signal?.throwIfAborted();
    last = Date.now();
  });
  queue = mine.catch(() => {});
  return mine;
}
async function fromOL(path, signal) {
  await myTurn(signal);
  return getJSON(OL + path, signal);
}

const FIELDS = [
  'key', 'title', 'author_name', 'author_key', 'author_alternative_name', 'cover_i', 'number_of_pages_median',
  'first_publish_year', 'edition_count', 'editions', 'editions.title', 'editions.cover_i', 'editions.language',
].join(',');
const ask = async (params, signal) => (await fromOL(`/search.json?${new URLSearchParams({ fields: FIELDS, lang: 'es', ...params })}`, signal)).docs ?? [];

// ── Nombres y títulos presentables ───────────────────────────────
const AUTHORS = Object.fromEntries(Object.values(PICK).filter((b) => b.slug !== 'picnic' && b.slug !== 'lazarillo').map((b) => [b.authorKey, b.author]));
const LATIN = /^[\p{Script=Latin}\p{M}\s.,'’\-]+$/u;
const CLUMSY = /[ʹʺ︠︡ĭǐ͡]|\s{2,}/u;

function niceAuthor(name, key, alts = []) {
  if (AUTHORS[key]) return AUTHORS[key];
  if (!name) return 'Autor desconocido';
  const flip = (s) => (s.includes(',') ? s.split(',').map((p) => p.trim()).reverse().join(' ') : s).replace(/\s+/g, ' ').trim();
  if (LATIN.test(name) && !CLUMSY.test(name)) return flip(name);
  const best = alts
    .filter((a) => LATIN.test(a) && !CLUMSY.test(a) && !a.includes(',') && a !== a.toUpperCase())
    .map((a) => a.trim())
    .filter((a) => /^\p{Lu}/u.test(a) && a.split(/\s+/).length >= 2 && a.split(/\s+/).length <= 4)
    .map((a) => ({ a, score: (/[áéíóúñ]/i.test(a) ? 2 : 0) - (/[àèìòùçšžčëïäöü]/i.test(a) ? 2 : 0) - Math.abs(a.split(/\s+/).length - 2) - (/\b\p{L}\./u.test(a) ? 1 : 0) }))
    .sort((x, y) => y.score - x.score)[0];
  return best?.a ?? flip(name);
}

function niceTitle(title) {
  let t = String(title ?? 'Sin título').replace(/\s*\((spanish|english|french|german|large print)[^)]*\)\s*$/i, '').replace(/\s+/g, ' ').trim();
  if (t.length > 4 && t === t.toUpperCase() && /\p{L}/u.test(t)) t = t[0] + t.slice(1).toLowerCase();
  return t;
}

function normalize(doc) {
  const id = doc.key.split('/').pop();
  const ed = doc.editions?.docs?.[0];
  const authorKey = doc.author_key?.[0];
  return {
    id,
    title: niceTitle(ed?.title ?? doc.title),
    original: niceTitle(doc.title),
    author: niceAuthor(doc.author_name?.[0], authorKey, doc.author_alternative_name),
    authorKey,
    year: doc.first_publish_year,
    pages: doc.number_of_pages_median,
    cover: ed?.cover_i > 0 ? ed.cover_i : doc.cover_i > 0 ? doc.cover_i : null,
    spanish: ed?.language?.includes('spa') ?? false,
    editions: doc.edition_count ?? 1,
    ...PICK[id],
  };
}

// ── Orden de los resultados ──────────────────────────────────────
const STOP = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'y', 'e', 'a', 'en', 'the', 'of', 'and', 'an']);
export const fold = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const tokens = (s) => fold(s).split(' ').filter((t) => t && !STOP.has(t));

// «dostoyevski» y «dostoievski» tienen que encontrarse.
function close(a, b) {
  if (a === b || (a.length > 2 && b.startsWith(a))) return 1;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 2) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length] <= (a.length > 7 ? 2 : 1) ? 0.85 : 0;
}
const covered = (query, bag) => (query.length ? query.reduce((s, q) => s + Math.max(0, ...bag.map((w) => close(q, w))), 0) / query.length : 0);

function rank(doc, book, query) {
  const title = [...new Set([...tokens(book.title), ...tokens(doc.title)])];
  const author = [...new Set([...tokens(book.author), ...(doc.author_name ?? []).flatMap(tokens), ...(doc.author_alternative_name ?? []).slice(0, 60).flatMap(tokens)])];
  const all = covered(query, [...title, ...author]);
  if (all < 0.6) return -1;
  const own = tokens(book.title);
  const exact = covered(query, own) * covered(own, query);
  return all * 3 + exact * 1.6 + covered(query, author) * 0.5 + Math.log10((doc.edition_count ?? 1) + 1) * 0.75 + (book.cover ? 0.5 : 0) + (book.spanish ? 0.35 : 0);
}

const results = new Map();

/**
 * Busca por título, autor o ISBN. Va entregando la lista según mejora:
 * primero las obras más editadas, después las que mejor encajan.
 */
export async function* search(text, { signal } = {}) {
  const q = text.trim();
  const key = fold(q);
  if (results.has(key)) { yield results.get(key); return; }

  const digits = q.replace(/[-\s]/g, '');
  if (/^(97[89])?\d{9}[\dxX]$/.test(digits)) { yield await byISBN(digits, signal); return; }

  const query = tokens(q).length ? tokens(q) : key.split(' ');
  const pool = new Map();
  let shown = [];
  const add = (docs) => {
    for (const doc of docs) {
      const book = doc.book ?? normalize(doc);
      const score = rank(doc, book, query);
      if (score < 0) continue;
      const same = `${tokens(book.title).join(' ')}|${fold(book.author)}`;
      if (!pool.has(same) || pool.get(same).score < score) pool.set(same, { book, score });
    }
    const sorted = [...pool.values()].sort((a, b) => b.score - a.score).slice(0, 36);
    // Si lo primero que se enseñó sigue siendo lo mejor, lo nuevo se añade al final y nada salta de sitio.
    const keep = shown.length && sorted[0].score <= shown[0].score + 0.05;
    const ids = new Set(shown.map((s) => s.book.id));
    shown = keep ? [...shown, ...sorted.filter((s) => !ids.has(s.book.id))] : sorted;
    const books = shown.map((s) => s.book);
    remember(books);
    return books;
  };

  let answered = false;
  const step = async (load) => {
    try {
      const docs = await load();
      answered = true;
      return docs;
    } catch (e) {
      if (signal?.aborted || aborted(e)) throw e;
      return null;
    }
  };

  const popular = await step(() => ask({ q, sort: 'editions', limit: 30 }, signal));
  if (popular) yield add(popular);
  let backup = false;
  if (!popular) {
    backup = true;
    const docs = await step(() => searchInventaire(q, signal));
    if (docs) yield add(docs);
  }
  const best = await step(() => ask({ q, limit: 40 }, signal));
  if (best) yield add(best);
  if (!backup && shown.length < 4) {
    const docs = await step(() => searchInventaire(q, signal));
    if (docs) yield add(docs);
  }
  if (!answered) throw new Error('Ninguna base de datos responde');
  if (shown.length && popular && best) results.set(key, shown.map((s) => s.book));
}

async function byISBN(isbn, signal) {
  let books = [];
  let failed = null;
  try { books = (await ask({ q: `isbn:${isbn}`, limit: 3 }, signal)).map(normalize); } catch (e) { if (aborted(e)) throw e; failed = e; }
  if (!books.length) {
    try {
      const { entities = {} } = await getJSON(`${INV}/api/entities/by-uris?${new URLSearchParams({ uris: `isbn:${isbn}`, relatives: 'wdt:P629|wdt:P50' })}`, signal);
      const edition = Object.values(entities).find((e) => e.type === 'edition');
      const work = Object.values(entities).find((e) => e.type === 'work');
      if (work) books = [fromEntity(work, entities, { title: edition?.claims?.['wdt:P1476']?.[0], image: edition?.image?.url, pages: edition?.claims?.['wdt:P1104']?.[0] })];
    } catch (e) { if (aborted(e) || failed) throw e; }
  }
  remember(books);
  return books;
}

// ── Inventaire ───────────────────────────────────────────────────
const label = (e) => e?.labels?.es ?? e?.labels?.mul ?? e?.labels?.en ?? Object.values(e?.labels ?? {})[0];
function fromEntity(e, entities, extra = {}) {
  const ol = e.claims?.['wdt:P648']?.find((id) => /^OL\d+W$/.test(id));
  const author = entities[e.claims?.['wdt:P50']?.[0]];
  const image = (extra.image ?? e.image?.url ?? '').match(/^\/img\/entities\/([0-9a-f]{40})$/)?.[1];
  const id = ol ?? (e.uri.startsWith('wd:') ? e.uri.slice(3) : `I${e.uri.slice(4)}`);
  const authorKey = author?.claims?.['wdt:P648']?.find((k) => /^OL\d+A$/.test(k));
  return {
    id,
    title: niceTitle(extra.title ?? label(e)),
    author: AUTHORS[authorKey] ?? label(author) ?? 'Autor desconocido',
    authorKey,
    year: Number(e.claims?.['wdt:P577']?.[0]?.slice(0, 4)) || undefined,
    pages: extra.pages,
    cover: image ? `i:${image}` : null,
    spanish: !!e.labels?.es,
    editions: 1,
    ...PICK[id],
  };
}

async function entitiesOf(uris, signal) {
  const params = new URLSearchParams({ uris: uris.join('|'), relatives: 'wdt:P50' });
  return (await getJSON(`${INV}/api/entities/by-uris?${params}`, signal)).entities ?? {};
}

async function searchInventaire(q, signal) {
  const found = (await getJSON(`${INV}/api/search?${new URLSearchParams({ types: 'works', search: q, lang: 'es', limit: 12 })}`, signal)).results ?? [];
  if (!found.length) return [];
  const entities = await entitiesOf(found.map((r) => r.uri), signal);
  return found.filter((r) => entities[r.uri]).map((r) => {
    const book = fromEntity(entities[r.uri], entities, { title: r.label, image: r.image });
    return { book, title: book.title, author_name: [book.author], edition_count: 1 };
  });
}

// ── Un libro concreto ────────────────────────────────────────────
export const BOOK_ID = /^(OL\d+W|Q\d+|I[0-9a-f]{32}|m-[a-z0-9-]+)$/;

export async function bookById(id, { signal } = {}) {
  const known = peek(id);
  if (known) return known;
  let book = null;
  if (/^OL\d+W$/.test(id)) {
    const [doc] = await ask({ q: `key:/works/${id}`, limit: 1 }, signal);
    if (doc) book = normalize(doc);
  } else if (/^(Q\d+|I[0-9a-f]{32})$/.test(id)) {
    const uri = id[0] === 'Q' ? `wd:${id}` : `inv:${id.slice(1)}`;
    const entities = await entitiesOf([uri], signal);
    if (entities[uri]) book = fromEntity(entities[uri], entities);
  }
  if (book) remember([book]);
  return book;
}

export async function moreByAuthor(book, { signal } = {}) {
  if (!book.authorKey) return [];
  const docs = await ask({ q: `author_key:${book.authorKey} language:spa`, sort: 'editions', limit: 24 }, signal);
  const out = new Map();
  const own = tokens(book.title).join(' ');
  for (const doc of docs) {
    const b = normalize(doc);
    const same = tokens(b.title).join(' ');
    if (b.id !== book.id && b.cover && same !== own && !out.has(same)) out.set(same, b);
  }
  const books = [...out.values()].slice(0, 12);
  remember(books);
  return books;
}

const works = new Map();
async function workOf(id, signal) {
  if (!/^OL\d+W$/.test(id)) return null;
  if (!works.has(id)) works.set(id, await fromOL(`/works/${id}.json`, signal));
  return works.get(id);
}

/** Los géneros de un libro: los sabemos, o se deducen de los temas que le pone Open Library. */
export async function genresOf(b, { signal } = {}) {
  if (b.genres?.length) return b.genres;
  const work = await workOf(b.id, signal);
  const genres = guessGenres(work?.subjects, b.year);
  if (genres.length) remember([{ id: b.id, genres }]);
  return genres;
}

/** Autoras y autores por nombre, los que más obras tienen delante. */
export async function searchAuthors(q, { signal } = {}) {
  const known = Object.entries(AUTHORS).filter(([, name]) => fold(name).split(' ').some((w) => w.startsWith(fold(q))) || fold(name).includes(fold(q))).map(([key, name]) => ({ key, name }));
  const { docs = [] } = await fromOL(`/search/authors.json?${new URLSearchParams({ q, limit: 12 })}`, signal);
  const found = docs.filter((d) => /^OL\d+A$/.test(d.key) && d.work_count > 1).sort((a, b) => b.work_count - a.work_count).map((d) => ({ key: d.key, name: niceAuthor(d.name, d.key, d.alternate_names) }));
  const names = new Set();
  return [...known, ...found].filter((a) => !names.has(fold(a.name)) && names.add(fold(a.name))).slice(0, 8);
}

/** Sinopsis de la obra, con el idioma en el que está escrita. */
export async function synopsis(id, { signal } = {}) {
  const work = await workOf(id, signal);
  if (!work) return null;
  const raw = typeof work.description === 'string' ? work.description : work.description?.value;
  const text = raw
    ?.split(/\r?\n-{4,}|\(\[source\]|\[source\]|\(source:|Also contained in|Contains:/i)[0]
    .replace(/\[([^\]]+)\](\[\d+\]|\([^)]*\))/g, '$1')
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1')
    .replace(/\r/g, '')
    .trim();
  if (!text || text.length < 40) return null;
  const count = (re) => (text.match(re) ?? []).length;
  return { text, lang: count(/\b(el|la|los|las|de|que|una|con|por|su)\b/gi) >= count(/\b(the|of|and|is|his|her|with|in|to)\b/gi) ? 'es' : 'en' };
}
