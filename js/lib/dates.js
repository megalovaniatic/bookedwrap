// Las fechas se guardan como texto «AAAA-MM-DD» y siempre en hora local.
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(parse(s)) === s;
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
/** Días que abarca una lectura, contando el primero y el último. */
export const span = (a, b) => Math.round((parse(b) - parse(a)) / 864e5) + 1;
export const daysIn = (y, m) => new Date(y, m, 0).getDate();
/** 0 = lunes … 6 = domingo */
export const weekday = (s) => (parse(s).getDay() + 6) % 7;

export function longDate(s, { year = true } = {}) {
  const [y, m, d] = s.split('-').map(Number);
  return `${d} de ${MONTHS[m - 1]}${year ? ` de ${y}` : ''}`;
}

/** «del 3 al 17 de diciembre de 2026» */
export function range(a, b) {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb] = b.split('-').map(Number);
  if (a === b) return `el ${longDate(a)}`;
  if (ya !== yb) return `del ${longDate(a)} al ${longDate(b)}`;
  if (ma !== mb) return `del ${da} de ${MONTHS[ma - 1]} al ${longDate(b)}`;
  return `del ${da} al ${longDate(b)}`;
}

/** «hoy», «ayer», «hace 6 días» */
export function ago(s) {
  const days = span(s, today()) - 1;
  return days <= 0 ? 'hoy' : days === 1 ? 'ayer' : `hace ${days} días`;
}

/** Los años de un libro: los negativos son antes de Cristo. */
export const yearText = (y) => (y < 0 ? `${-y} a. C.` : String(y));
