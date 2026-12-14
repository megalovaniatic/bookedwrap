// Los números del wrapped. Todo sale de lo que hay en la biblioteca: si algo no se sabe, no se inventa.
import { EMOTION, VERDICT } from '../data/tags.js';
import { GENRE } from '../data/genres.js';
import { MONTHS, addDays, daysIn, span, today, ymd } from '../lib/dates.js';
import * as store from '../store.js';

const AUDIO = 1.35; // escuchar un libro lleva más tiempo que leerlo en silencio
const OPENING = '12-01'; // el del año se abre en diciembre, como manda la tradición

/** «2026» o «2026-12» → de qué día a qué día va y cómo se llama. */
export function period(id) {
  const [, y, m] = /^(\d{4})(?:-(\d{2}))?$/.exec(id ?? '') ?? [];
  if (!y || (m && (m < 1 || m > 12))) return null;
  const year = Number(y);
  const month = m ? Number(m) : null;
  const now = today();
  const from = month ? ymd(year, month, 1) : ymd(year, 1, 1);
  const end = month ? ymd(year, month, daysIn(year, month)) : ymd(year, 12, 31);
  if (from > now) return null;
  return {
    id, year, month, from, end, to: end < now ? end : now, going: end >= now,
    name: month ? MONTHS[month - 1] : y,
    long: month ? `${MONTHS[month - 1]} de ${y}` : y,
    open: !!month || now >= `${y}-${OPENING}`,
  };
}

/** Meses y años con algo dentro, los últimos delante. */
export function periods() {
  const days = [...store.reads().flatMap((r) => [r.start, r.end]), ...store.shelf('leyendo').map((s) => s.start).filter(Boolean)].sort();
  const now = today();
  const first = days[0] ?? now;
  const years = [];
  for (let y = Number(now.slice(0, 4)); y >= Number(first.slice(0, 4)); y--) years.push(String(y));
  return years;
}

const overlap = (a, b, from, to) => (a <= to && b >= from ? [a < from ? from : a, b > to ? to : b] : null);
const top = (tally) => [...tally.entries()].sort((a, b) => b[1].score - a[1].score).map(([id, x]) => ({ id, ...x }));
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };

/** A quién te pareces, según lo que sientes al leer. Personajes y escenas de los clásicos. */
const CAST = [
  { icon: 'molino', name: 'Quijote sin frenos', from: 'Don Quijote de la Mancha', feels: ['risa', 'esperanza', 'alegria'], line: 'Si el libro dice que son gigantes, son gigantes. Y allá que vas.' },
  { icon: 'conejo', name: 'Conejo con prisa', from: 'Alicia en el país de las maravillas', feels: ['asombro', 'extraneza', 'alegria'], line: 'Entras en cada libro como quien se cae por un agujero. Y sin soltar el reloj.' },
  { icon: 'rosa', name: 'Rosa con carácter', from: 'El principito', feels: ['amor', 'ternura', 'nostalgia'], line: 'Te encariñas con un personaje y ya es para siempre. Con espinas y todo.' },
  { icon: 'cuervo', name: 'Cuervo en la ventana', from: 'El cuervo', feels: ['tristeza', 'vacio', 'nostalgia'], line: 'Llegas de noche, te posas en lo más triste y de ahí no te mueve nadie.' },
  { icon: 'escafandra', name: 'Nemo sin cobertura', from: 'Veinte mil leguas de viaje submarino', feels: ['soledad', 'paz', 'nostalgia'], line: 'Tú, el silencio y veinte mil leguas sin mirar el móvil.' },
  { icon: 'murcielago', name: 'Conde con insomnio', from: 'Drácula', feels: ['miedo', 'tension', 'extraneza'], line: 'Lees con la luz apagada por principios.' },
  { icon: 'hacha', name: 'Raskólnikov, pero bien', from: 'Crimen y castigo', feels: ['tension', 'rabia', 'vacio'], line: 'Te va lo intenso. Duermes poco, le das vueltas a todo y no te arrepientes de nada.' },
  { icon: 'lampara', name: 'Genio con pereza', from: 'Las mil y una noches', feels: ['aburrimiento', 'paz', 'risa'], line: 'Solo sales si el libro lo merece. Tres capítulos de margen y a la lámpara.' },
];

// Tu año como novela: lo que más has sentido y el mundo en el que más has vivido.
const FEEL = { alegria: 'La alegría', tristeza: 'La pena', amor: 'El amor', ternura: 'La ternura', risa: 'La risa', asombro: 'El asombro', nostalgia: 'La nostalgia', esperanza: 'La esperanza', paz: 'La calma', tension: 'La tensión', miedo: 'El miedo', rabia: 'La rabia', extraneza: 'Lo raro', soledad: 'La soledad', vacio: 'El vacío', aburrimiento: 'El bostezo' };
const PLACE = { rusa: 'bajo la nieve', clasica: 'en el salón de baile', contemporanea: 'en el piso compartido', magico: 'y las flores amarillas', gotica: 'en el sótano', fantasia: 'al otro lado del mapa', scifi: 'en órbita', distopia: 'bajo vigilancia', negra: 'en la escena del crimen', romance: 'en el último baile', historica: 'en otro siglo', aventura: 'en alta mar', poesia: 'en endecasílabos', teatro: 'entre bambalinas', cuentos: 'en diez páginas', ensayo: 'a pie de página', filosofia: 'y la pregunta', memorias: 'en primera persona', humor: 'y el malentendido', juvenil: 'bajo la manta', comic: 'en la última viñeta' };

export function recap(id) {
  const p = period(id);
  if (!p) return null;
  const me = store.profile();
  const perPage = 60 / me.pace;
  const reads = store.reads();
  const done = reads.filter((r) => r.end >= p.from && r.end <= p.to).map((r) => ({ ...r, book: store.book(r.bookId) })).reverse();
  const now = store.shelf('leyendo');

  // Las páginas de un libro se reparten por igual entre los días que duró: así un libro a caballo entre dos meses cuenta en los dos.
  const days = new Map();
  const open = new Set(); // días con un libro entre manos
  let unknown = 0;
  const spread = (a, b, pages, slow) => {
    const part = overlap(a, b, p.from, p.to);
    if (!part) return false;
    const each = pages / span(a, b);
    for (let d = part[0]; d <= part[1]; d = addDays(d, 1)) {
      const x = days.get(d) ?? { pages: 0, minutes: 0 };
      x.pages += each;
      x.minutes += each * perPage * slow;
      days.set(d, x);
      open.add(d);
    }
    return true;
  };
  for (const r of reads) {
    const b = store.book(r.bookId);
    if (spread(r.start, r.end, b.pages ?? 0, r.format === 'audio' ? AUDIO : 1) && !b.pages) unknown += 1;
  }
  for (const s of now) if (s.start) spread(s.start, today(), s.page ?? 0, 1);

  const sum = (key, filter = () => true) => [...days].reduce((t, [d, x]) => t + (filter(d) ? x[key] : 0), 0);
  const pages = Math.round(sum('pages'));
  const minutes = Math.round(sum('minutes'));

  // Barras: meses de un año o días de un mes
  const bars = p.month
    ? Array.from({ length: daysIn(p.year, p.month) }, (_, i) => { const d = ymd(p.year, p.month, i + 1); return { day: i + 1, pages: days.get(d)?.pages ?? 0, on: open.has(d), future: d > today(), ends: done.filter((r) => r.end === d).length }; })
    : MONTHS.map((name, i) => { const key = `${p.year}-${String(i + 1).padStart(2, '0')}`; return { name, pages: Math.round(sum('pages', (d) => d.startsWith(key))), books: done.filter((r) => r.end.startsWith(key)).length, future: key > today().slice(0, 7) }; });

  let streak = 0;
  for (let d = p.from, run = 0; d <= p.to; d = addDays(d, 1)) { run = open.has(d) ? run + 1 : 0; streak = Math.max(streak, run); }

  // A medias: lo que lees ahora, o lo que tenías abierto al acabar un periodo pasado
  const half = p.going
    ? now.map((s) => ({ book: s.book, start: s.start, part: s.page && s.book.pages ? Math.min(1, s.page / s.book.pages) : null, page: s.page }))
    : [...reads.filter((r) => r.start <= p.end && r.end > p.end).map((r) => ({ book: store.book(r.bookId), start: r.start, part: span(r.start, p.end) / span(r.start, r.end), page: null })),
      ...now.filter((s) => s.start && s.start <= p.end).map((s) => ({ book: s.book, start: s.start, part: null, page: null }))];

  const genres = new Map();
  const authors = new Map();
  const emotions = new Map();
  const verdicts = new Map();
  const add = (map, key, score, extra = {}) => { const x = map.get(key) ?? { score: 0, n: 0, pages: 0, books: [], ...extra }; x.score += score; x.n += 1; map.set(key, x); return x; };
  for (const r of done) {
    r.book.genres.forEach((g, i) => add(genres, g, i ? 0.55 : 1));
    const a = add(authors, r.book.authorKey ?? r.book.author, 1 + (r.rating ?? 3) / 100 + (r.book.pages ?? 0) / 1e6, { name: r.book.author, key: r.book.authorKey });
    a.pages += r.book.pages ?? 0;
    a.books.push(r.book);
    r.emotions.forEach((e, i) => add(emotions, e, i ? 1 : 1.1)); // la primera es la que sella la carta
    r.verdicts.forEach((v) => add(verdicts, v, 1));
  }
  const topGenres = top(genres).map((g) => ({ ...g, ...GENRE[g.id] }));
  const topEmotions = top(emotions).map((e) => ({ ...e, ...EMOTION[e.id] }));

  const rated = done.filter((r) => r.rating);
  const best = [...rated].sort((a, b) => b.rating - a.rating || (b.band || b.review ? 1 : 0) - (a.band || a.review ? 1 : 0) || b.review.length - a.review.length)[0] ?? done.at(-1) ?? null;
  const worst = rated.length > 2 ? [...rated].sort((a, b) => a.rating - b.rating)[0] : null;
  const sized = done.filter((r) => r.book.pages).map((r) => ({ ...r, days: span(r.start, r.end), pace: r.book.pages / span(r.start, r.end) }));
  const by = (f) => [...sized].sort((a, b) => f(b) - f(a))[0] ?? null;

  const years = done.map((r) => r.book.year).filter(Boolean);
  const score = (c) => c.feels.reduce((s, f, i) => s + (emotions.get(f)?.score ?? 0) * (1.2 - i * 0.2), 0);
  const cast = [...CAST].sort((a, b) => score(b) - score(a))[0];
  const feel = topEmotions[0]?.id;
  const place = topGenres[0]?.id;

  return {
    ...p, me, done, half, unknown, pages, minutes, bars, streak, readingDays: open.size,
    genres: topGenres, emotions: topEmotions, verdicts: top(verdicts).map((v) => ({ ...v, ...VERDICT[v.id] })),
    authors: top(authors), best, worst: worst && worst.rating <= 3 && worst.id !== best?.id ? worst : null,
    longest: by((r) => r.book.pages), shortest: by((r) => -r.book.pages), fastest: by((r) => r.pace), slowest: by((r) => r.days),
    average: rated.length ? rated.reduce((s, r) => s + r.rating, 0) / rated.length : null,
    born: done.length > 1 ? median(years) : null, oldest: [...done].filter((r) => r.book.year).sort((a, b) => a.book.year - b.book.year)[0] ?? null,
    cast: topEmotions.length ? cast : null,
    novel: feel && place ? `${FEEL[feel]} ${PLACE[place]}` : null,
    empty: !done.length && !minutes && !half.length,
  };
}
