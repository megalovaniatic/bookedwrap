// Calendario para elegir de qué día a qué día se ha leído un libro.
import { $, $$, on, clamp, plural, reduced } from '../lib/dom.js';
import { MONTHS, DAYS, ymd, daysIn, weekday, today, addDays, longDate, isDate, range, span } from '../lib/dates.js';
import { PREV, NEXT } from './icons.js';

const YEARS_BACK = 90;
const oldest = () => `${Number(today().slice(0, 4)) - YEARS_BACK + 1}-01-01`;

export const calendar = () => {
  const now = Number(today().slice(0, 4));
  return `
  <div class="fechas">
    <label class="fecha"><span>Lo empecé el</span><input type="date" name="start" data-que="start" min="${oldest()}" max="${today()}"></label>
    <label class="fecha"><span>Lo terminé el</span><input type="date" name="end" data-que="end" min="${oldest()}" max="${today()}"></label>
  </div>
  <div class="calendario">
    <div class="calendario-cabeza">
      <select data-mes aria-label="Mes">${MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select>
      <select data-ano aria-label="Año">${Array.from({ length: YEARS_BACK }, (_, i) => `<option>${now - i}</option>`).join('')}</select>
      <button class="redondo" type="button" data-salto="-1" aria-label="Mes anterior">${PREV}</button>
      <button class="redondo" type="button" data-salto="1" aria-label="Mes siguiente">${NEXT}</button>
    </div>
    <table role="grid" aria-label="Días">
      <thead><tr>${DAYS.map((d) => `<th scope="col"><abbr title="${d}">${d.slice(0, 1)}</abbr></th>`).join('')}</tr></thead>
      <tbody></tbody>
    </table>
    <p class="calendario-atajos"><button class="etiqueta-boton" type="button" data-fin="0">Lo he terminado hoy</button><button class="etiqueta-boton" type="button" data-fin="1">Lo terminé ayer</button></p>
  </div>
  <p class="calendario-resumen" role="status"></p>`;
};

export function mountCalendar(box, { start = null, end = null, onChange }) {
  const max = today();
  const [maxYear, maxMonth] = max.split('-').map(Number);
  const s = { start, end };
  let picking = start ? 'end' : 'start';
  let hover = null;
  let typing = null; // la casilla en la que se está escribiendo no se toca hasta que se acabe
  let note = '';
  let cursor = end ?? start ?? max; // el día que recibe el foco con el teclado
  let [y, m] = cursor.split('-').map(Number);

  const body = $('tbody', box);
  const monthBox = $('[data-mes]', box);
  const yearBox = $('[data-ano]', box);
  const inputs = { start: $('[data-que="start"]', box), end: $('[data-que="end"]', box) };

  const classes = (day) => {
    const from = s.start;
    const to = s.end ?? (picking === 'end' && hover && from && hover >= from ? hover : null);
    const tentative = !s.end && to;
    const out = [];
    if (from && to && day >= from && day <= to) out.push(tentative ? 'tentativa' : 'dentro');
    if (day === from) out.push('inicio');
    if (day === to) out.push('fin');
    if (day === max) out.push('hoy');
    return out.join(' ');
  };
  const name = (day) => `${DAYS[weekday(day)]} ${longDate(day)}${day === s.start ? ', el día que lo empezaste' : ''}${day === s.end ? ', el día que lo terminaste' : ''}`;

  const draw = () => {
    const first = weekday(ymd(y, m, 1));
    const cells = [...Array(first).fill(null), ...Array.from({ length: daysIn(y, m) }, (_, i) => ymd(y, m, i + 1))];
    while (cells.length % 7) cells.push(null);
    const shown = cells.includes(cursor) ? cursor : cells.find((d) => d && d <= max);
    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    body.innerHTML = rows.map((row) => `<tr>${row.map((d) => (d
      ? `<td class="${classes(d)}" aria-selected="${!!s.start && d >= s.start && d <= (s.end ?? s.start)}"><button type="button" data-dia="${d}" tabindex="${d === shown ? 0 : -1}" aria-label="${name(d)}" ${d > max ? 'disabled' : ''}>${Number(d.slice(8))}</button></td>`
      : '<td></td>')).join('')}</tr>`).join('');
    monthBox.value = m;
    yearBox.value = y;
    $('[data-salto="1"]', box).disabled = y === maxYear && m === maxMonth;
    for (const k of ['start', 'end']) {
      if (k !== typing && inputs[k].value !== (s[k] ?? '')) inputs[k].value = s[k] ?? '';
      inputs[k].closest('label').classList.toggle('toca', picking === k);
    }
    $('.calendario-resumen', box).textContent = note || (s.start && s.end ? `${plural(span(s.start, s.end), 'día', 'días')}, ${range(s.start, s.end)}.`
      : s.start ? 'Ahora elige el día en que lo terminaste.' : 'Elige el día en que lo empezaste.');
  };
  const recolor = () => $$('[data-dia]', body).forEach((b) => { b.parentElement.className = classes(b.dataset.dia); });

  const changed = () => { draw(); onChange({ ...s }); };
  const look = (day) => { cursor = day; [y, m] = day.split('-').map(Number); };
  const move = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    if (d.getFullYear() > maxYear || (d.getFullYear() === maxYear && d.getMonth() + 1 > maxMonth)) return;
    y = d.getFullYear(); m = d.getMonth() + 1;
    draw();
  };

  const choose = (day) => {
    note = '';
    if (picking === 'start' || !s.start) {
      s.start = day;
      if (s.end && s.end < day) s.end = null;
      picking = 'end';
    } else if (day < s.start) s.start = day;
    else s.end = day;
    cursor = day;
    hover = null;
    changed();
  };

  on(box, 'click', '[data-dia]', (e, el) => {
    const keyboard = document.activeElement === el;
    choose(el.dataset.dia);
    if (keyboard) $(`[data-dia="${cursor}"]`, body)?.focus({ preventScroll: true });
  });
  on(box, 'pointerover', '[data-dia]', (e, el) => { if (e.pointerType === 'mouse' && !s.end) { hover = el.dataset.dia; recolor(); } });
  body.addEventListener('pointerleave', () => { if (hover) { hover = null; recolor(); } });
  on(box, 'click', '[data-salto]', (e, el) => move(Number(el.dataset.salto)));
  const jump = () => { y = Number(yearBox.value); m = y === maxYear ? Math.min(maxMonth, Number(monthBox.value)) : Number(monthBox.value); draw(); };
  monthBox.onchange = jump;
  yearBox.onchange = jump;

  on(box, 'click', '[data-fin]', (e, el) => {
    const day = addDays(max, -Number(el.dataset.fin));
    note = '';
    s.end = day;
    if (s.start && s.start > day) s.start = null;
    picking = s.start ? 'end' : 'start';
    look(day);
    changed();
  });

  for (const k of ['start', 'end']) {
    inputs[k].addEventListener('focus', () => { picking = k; draw(); });
    inputs[k].addEventListener('change', () => { // salta también a medio escribir, con años como 0002
      const v = inputs[k].value;
      typing = k;
      note = isDate(v) && v > max ? 'Ese día todavía no ha llegado.' : '';
      if (!isDate(v) || v > max || v < oldest()) s[k] = null;
      else {
        s[k] = v;
        if (s.start && s.end && s.start > s.end) s[k === 'start' ? 'end' : 'start'] = null;
        if (k === 'start') picking = 'end';
        look(v);
      }
      changed();
      typing = null;
    });
  }

  body.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const from = e.target.dataset.dia;
    if (!from) return;
    let to = null;
    if (step) to = addDays(from, step);
    else if (e.key === 'Home') to = addDays(from, -weekday(from));
    else if (e.key === 'End') to = addDays(from, 6 - weekday(from));
    else if (e.key === 'PageUp' || e.key === 'PageDown') {
      const d = new Date(y, m - 1 + (e.key === 'PageUp' ? -1 : 1), 1);
      to = ymd(d.getFullYear(), d.getMonth() + 1, clamp(Number(from.slice(8)), 1, daysIn(d.getFullYear(), d.getMonth() + 1)));
    }
    if (!to) return;
    e.preventDefault();
    look(to > max ? max : to);
    draw();
    $(`[data-dia="${cursor}"]`, body).focus({ preventScroll: true });
  });

  draw();
  return {
    /** Señala lo que falta y lleva el foco hasta allí. */
    complain() {
      box.classList.add('falta');
      const k = s.start ? 'end' : 'start';
      box.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
      inputs[k].focus({ preventScroll: true });
      $('.calendario-resumen', box).textContent = s.start ? 'Falta el día en que lo terminaste.' : s.end ? 'Falta el día en que lo empezaste.' : 'Hacen falta el día en que lo empezaste y el día en que lo terminaste.';
      setTimeout(() => box.classList.remove('falta'), 900);
    },
  };
}
