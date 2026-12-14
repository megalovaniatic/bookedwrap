// Todo lo que apuntas se guarda en este navegador (localStorage). Cada cuenta tiene su biblioteca.
import { PICK } from './data/books.js';
import { EMOTION, VERDICT, FORMATS } from './data/tags.js';
import { GENRE } from './data/genres.js';
import { PORTRAIT } from './portraits.js';
import { BOOK_ID, peek } from './catalog.js';
import { isDate, today, addDays, iso } from './lib/dates.js';

const GUEST = 'booked.v1';
const SESSION = 'booked.sesion';
const keyOf = (account) => (account ? `${GUEST}.${account}` : GUEST);
let KEY = GUEST;
try { KEY = keyOf(localStorage.getItem(SESSION)); } catch { /* sin almacenamiento no hay cuenta */ }
const DEMO = 'booked.ejemplo';

// ── Limpieza: nada entra en la biblioteca sin pasar por aquí ─────
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const whole = (v, min, max) => (Number.isFinite(Number(v)) && v !== null && v !== '' && Number(v) >= min && Number(v) <= max ? Math.round(Number(v)) : null);
const goodCover = (c) => (Number.isInteger(c) && c > 0) || (typeof c === 'string' && /^(i:[0-9a-f]{40}|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/.test(c));

const pick = (list, known, max) => (Array.isArray(list) ? [...new Set(list.filter((id) => typeof id === 'string' && Object.hasOwn(known, id)))].slice(0, max) : []);

export function cleanBook(b) {
  if (!b || !BOOK_ID.test(b.id ?? '')) return null;
  return {
    id: b.id,
    title: text(b.title, 300) || 'Sin título',
    author: text(b.author, 200) || 'Autor desconocido',
    authorKey: /^OL\d+A$/.test(b.authorKey ?? '') ? b.authorKey : null,
    year: whole(b.year, -3000, 2100),
    pages: whole(b.pages, 1, 20000),
    cover: goodCover(b.cover) ? b.cover : null,
    ratio: b.ratio >= 0.4 && b.ratio <= 1.2 ? b.ratio : 0.66,
    measured: !!b.measured || !!PICK[b.id],
    genres: pick(b.genres, GENRE, 4).length ? pick(b.genres, GENRE, 4) : PICK[b.id]?.genres ?? [],
  };
}

function cleanRead(r) {
  if (!r || !isDate(r.start) || !isDate(r.end) || r.start > r.end || r.end > today()) return null;
  const rating = Math.round(Number(r.rating) * 2) / 2;
  return {
    id: /^[\w-]{4,40}$/.test(r.id ?? '') ? r.id : newId(),
    bookId: r.bookId,
    start: r.start,
    end: r.end,
    rating: rating >= 0.5 && rating <= 5 ? rating : null,
    verdicts: [...new Set((r.verdicts ?? []).filter((v) => VERDICT[v]))],
    emotions: [...new Set((r.emotions ?? []).filter((e) => EMOTION[e]))],
    format: FORMATS.some((f) => f.id === r.format) ? r.format : null,
    band: text(r.band, 80),
    review: text(r.review, 20000),
    quote: text(r.quote, 2000),
    createdAt: Number(r.createdAt) || Date.now(),
    updatedAt: Number(r.updatedAt) || Date.now(),
  };
}

export const PACE = 50; // páginas por hora, si nadie dice otra cosa
const blankProfile = () => ({ name: '', username: '', bio: '', icon: 'noche', title: '', goal: 0, pace: PACE, since: today(), genres: [], authors: [], favs: [] });
const blank = () => ({ v: 1, profile: blankProfile(), books: {}, shelf: {}, reads: [] });

// Las bibliotecas de antes de los niveles no saben desde cuándo existen: se cuenta desde lo primero que se apuntó.
const earliest = (reads) => {
  const first = Math.min(...(Array.isArray(reads) ? reads : []).map((r) => Number(r?.createdAt) || Infinity));
  return first < Date.now() ? iso(new Date(first)) : today();
};

function clean(raw) {
  const s = blank();
  if (!raw || typeof raw !== 'object') return s;
  const p = raw.profile ?? {};
  s.profile = {
    name: text(p.name, 40),
    bio: text(p.bio, 240),
    username: /^[a-z][a-z0-9._]{2,19}$/.test(p.username ?? '') ? p.username : '',
    icon: Object.hasOwn(PORTRAIT, p.icon ?? '') ? p.icon : 'noche',
    title: text(p.title, 60),
    goal: whole(p.goal, 0, 999) ?? 0,
    pace: whole(p.pace, 5, 400) ?? PACE,
    since: isDate(p.since) && p.since <= today() ? p.since : earliest(raw.reads),
    genres: pick(p.genres, GENRE, 30),
    authors: (Array.isArray(p.authors) ? p.authors : []).filter((a) => /^OL\d+A$/.test(a?.key ?? '') && text(a.name, 120)).map((a) => ({ key: a.key, name: text(a.name, 120) })).slice(0, 30),
    favs: Array.isArray(p.favs) ? p.favs.filter((id) => typeof id === 'string').slice(0, 4) : [],
  };
  for (const b of Object.values(raw.books ?? {})) { const ok = cleanBook(b); if (ok) s.books[ok.id] = ok; }
  for (const [id, e] of Object.entries(raw.shelf ?? {})) {
    if (s.books[id] && (e?.state === 'leyendo' || e?.state === 'pendientes')) {
      s.shelf[id] = { state: e.state, since: isDate(e.since) ? e.since : today(), start: isDate(e.start) && e.start <= today() ? e.start : null, page: whole(e.page, 1, 20000) };
    }
  }
  const ids = new Set();
  for (const r of Array.isArray(raw.reads) ? raw.reads : []) {
    const ok = cleanRead(r);
    if (ok && s.books[ok.bookId] && !ids.has(ok.id)) { ids.add(ok.id); s.reads.push(ok); }
  }
  s.profile.favs = s.profile.favs.filter((id) => s.books[id]);
  return s;
}

// ── Estado ───────────────────────────────────────────────────────
const subs = new Set();
export const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };
const tell = () => subs.forEach((fn) => fn());

function load() {
  try { return clean(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return blank(); }
}
let state = load();
let demo = false;

function save() {
  if (!demo) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      state = load();
      throw new Error('Este navegador no deja guardar más datos. Exporta tu biblioteca desde el perfil y libera espacio.');
    }
  }
  tell();
}
// Si la web está abierta en dos pestañas, las dos enseñan lo mismo.
addEventListener('storage', (e) => {
  if (e.key === SESSION) KEY = keyOf(e.newValue);
  if ((e.key === KEY || e.key === SESSION) && !demo) { state = load(); tell(); }
});

// ── De quién es la biblioteca abierta ────────────────────────────
/** Con `adopt`, lo que hubiera sin cuenta pasa a ser de la cuenta nueva. */
export function openLibrary(account, { adopt = false } = {}) {
  if (demo) leaveDemo();
  const before = adopt ? state : null;
  KEY = keyOf(account);
  state = load();
  if (before) {
    state = before;
    save();
    localStorage.removeItem(GUEST);
  } else tell();
}
export const dropLibrary = (account) => localStorage.removeItem(keyOf(account));

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// ── Consultas ────────────────────────────────────────────────────
export const profile = () => state.profile;
export const book = (id) => state.books[id];
export const books = () => Object.values(state.books);
/** El libro con todo lo que se sabe de él: lo guardado manda sobre lo que dice el catálogo. */
export function find(id) {
  const mine = state.books[id];
  const known = peek(id);
  if (!mine || !known) return mine ?? known;
  return { ...known, ...Object.fromEntries(Object.entries(mine).filter(([, v]) => v !== null)) };
}
export const reads = () => [...state.reads].sort((a, b) => b.end.localeCompare(a.end) || b.start.localeCompare(a.start) || b.createdAt - a.createdAt);
export const readsOf = (bookId) => reads().filter((r) => r.bookId === bookId);
export const read = (id) => state.reads.find((r) => r.id === id);
export const shelfOf = (bookId) => state.shelf[bookId];
export const shelf = (name) => Object.entries(state.shelf)
  .filter(([, e]) => e.state === name)
  .sort(([, a], [, b]) => b.since.localeCompare(a.since))
  .map(([id, e]) => ({ ...e, book: state.books[id] }));
export const isEmpty = () => !state.reads.length && !Object.keys(state.shelf).length;

// ── Cambios ──────────────────────────────────────────────────────
export function saveProfile(patch) {
  state.profile = clean({ profile: { ...state.profile, ...patch } , books: state.books }).profile;
  save();
}

function keep(b) {
  const ok = cleanBook({ ...state.books[b.id], ...b });
  if (ok) state.books[ok.id] = ok;
  return ok;
}
export function updateBook(id, patch) {
  if (!state.books[id]) return;
  keep({ ...state.books[id], ...patch, id });
  save();
}

/** Pone un libro en «leyendo» o «pendientes», o lo quita con null. Devuelve cómo deshacerlo. */
export function setShelf(b, name, start) {
  const before = state.shelf[b.id];
  if (name) {
    if (!keep(b)) throw new Error('Este libro no se puede guardar.');
    state.shelf[b.id] = { state: name, since: today(), start: name === 'leyendo' ? start ?? before?.start ?? today() : null, page: name === 'leyendo' ? before?.page ?? null : null };
  } else {
    delete state.shelf[b.id];
  }
  save();
  return () => {
    if (before) state.shelf[b.id] = before; else delete state.shelf[b.id];
    save();
  };
}

/** Por qué página vas de un libro que tienes a medias. */
export function setPage(id, page) {
  if (state.shelf[id]?.state !== 'leyendo') return;
  const max = state.books[id].pages ?? 20000;
  state.shelf[id] = { ...state.shelf[id], page: Number(page) >= 1 ? Math.min(Math.round(Number(page)), max) : null };
  save();
}

export function saveRead(data, b) {
  if (!keep(b)) throw new Error('Este libro no se puede guardar.');
  const now = Date.now();
  const old = data.id && read(data.id);
  const ok = cleanRead({ ...data, bookId: b.id, createdAt: old?.createdAt ?? now, updatedAt: now });
  if (!ok) throw new Error('Revisa las fechas de la lectura.');
  if (old) state.reads = state.reads.map((r) => (r.id === ok.id ? ok : r));
  else state.reads.push(ok);
  delete state.shelf[b.id];
  save();
  return ok;
}

export function removeRead(id) {
  const gone = read(id);
  state.reads = state.reads.filter((r) => r.id !== id);
  save();
  return () => { state.reads.push(gone); save(); };
}

// ── Copia de seguridad ───────────────────────────────────────────
export const exportData = () => JSON.stringify({ app: 'booked', exportedAt: new Date().toISOString(), ...state }, null, 2);
/** Junta la copia con lo que ya hay. Si una lectura está en los dos sitios, gana la que se tocó más tarde. */
export function importData(json) {
  const raw = JSON.parse(json);
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.reads) || !raw.books || typeof raw.books !== 'object') throw new Error('Ese archivo no es una copia de booked.');
  const incoming = clean(raw);
  const all = new Map(state.reads.map((r) => [r.id, r]));
  let fresh = 0;
  for (const r of incoming.reads) {
    if (all.get(r.id)?.updatedAt >= r.updatedAt) continue;
    all.set(r.id, r);
    fresh += 1;
  }
  const mine = Object.fromEntries(Object.entries(state.profile).filter(([, v]) => (Array.isArray(v) ? v.length : v)));
  if (!state.profile.name) for (const k of ['icon', 'pace']) delete mine[k]; // lo que viene de serie no pisa lo de la copia
  mine.username = state.profile.username; // el nombre de usuario es de la cuenta, no de la copia
  mine.since = [state.profile.since, incoming.profile.since].sort()[0];
  const done = (id, e) => state.reads.some((r) => r.bookId === id && r.end >= e.since);
  state = clean({
    profile: { ...incoming.profile, ...mine },
    books: { ...incoming.books, ...state.books },
    shelf: { ...Object.fromEntries(Object.entries(incoming.shelf).filter(([id, e]) => !done(id, e))), ...state.shelf },
    reads: [...all.values()],
  });
  save();
  return fresh;
}
/** Borra la biblioteca, pero no quién eres. */
export function wipe() {
  const { name, username, icon, since } = state.profile;
  state = blank();
  if (username) Object.assign(state.profile, { name, username, icon, since });
  save();
}

// ── Biblioteca de ejemplo: vive en memoria y nunca se mezcla con la tuya ──
export const isDemo = () => demo;
export async function enterDemo() {
  const { sample } = await import('./data/sample.js');
  demo = true;
  state = clean(sample(today(), addDays));
  try { sessionStorage.setItem(DEMO, '1'); } catch { /* se perderá al recargar */ }
  tell();
}
export function leaveDemo() {
  demo = false;
  state = load();
  try { sessionStorage.removeItem(DEMO); } catch { /* nada que limpiar */ }
  tell();
}
export async function resumeDemo() {
  let on = false;
  try { on = sessionStorage.getItem(DEMO) === '1'; } catch { /* sin sessionStorage no hay ejemplo que retomar */ }
  if (on) await enterDemo();
}
