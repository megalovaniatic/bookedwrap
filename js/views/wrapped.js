// El wrapped: un escaparate con todos tus periodos y el reproductor de tarjetas.
import { $, $$, download, esc, num, on, plural, reduced, toast } from '../lib/dom.js';
import { MONTHS, today } from '../lib/dates.js';
import { CLOSE, NEXT, PAUSE, PLAY, PREV } from '../ui/icons.js';
import { period, periods, recap } from '../wrapped/recap.js';
import { stories } from '../wrapped/stories.js';
import { toPNG, zip } from '../wrapped/export.js';
import * as store from '../store.js';

const TIME = 7000; // lo que dura cada tarjeta
const DOWN = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3v10M5.500 9l4.500 4.500L14.500 9M3.500 17h13"/></svg>';
const SHARE = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13V3M5.500 7.500L10 3l4.500 4.500M3.500 11.500V17h13v-5.500"/></svg>';

// ── El escaparate ────────────────────────────────────────────────
const poster = (r) => stories(r)[0].svg;
const tally = (r) => [r.done.length ? plural(r.done.length, 'libro', 'libros') : '', r.minutes ? `${num(r.minutes)} minutos` : ''].filter(Boolean).join(' y ');

function yearRow(y) {
  const r = recap(y);
  const p = period(y);
  if (!p.open) return `<div class="wr-ano cerrado"><h2 class="titulo">Tu ${y} se abre el 1 de diciembre</h2><p class="entradilla">Hasta entonces, puedes abrir el de cada mes.</p></div>`;
  if (r.empty) return '';
  return `<div class="wr-ano">
    <a class="wr-cartel" href="#/wrapped/${y}" aria-label="Abrir tu wrapped de ${y}">${poster(r)}</a>
    <div><h2 class="titulo">Tu ${y}, de principio a fin</h2><p class="entradilla">${tally(r)}${p.going ? ', y todavía no ha terminado' : ''}.</p>
    <p class="acciones"><a class="btn" href="#/wrapped/${y}">Abrir el wrapped de ${y}</a></p></div>
  </div>`;
}
function monthGrid(y) {
  return `<ul class="wr-meses">${MONTHS.map((name, i) => {
    const id = `${y}-${String(i + 1).padStart(2, '0')}`;
    const r = recap(id);
    const past = y < today().slice(0, 4); // de los años pasados solo salen los meses con lecturas
    if (!r || (r.empty && past)) return past ? '' : `<li class="wr-hueco"><span>${name}</span></li>`;
    if (r.empty) return `<li class="wr-hueco"><span>${name}</span><small>Sin lecturas</small></li>`;
    return `<li><a href="#/wrapped/${id}">${poster(r)}<b>${name}</b><small>${tally(r) || 'Un libro a medias'}</small></a></li>`;
  }).join('')}</ul>`;
}
const shop = () => {
  const years = periods();
  const { pace } = store.profile();
  return `
  <section class="wr-cabeza"><h1><span data-ajusta data-lineas="1" data-max="420" data-lh="1">wrapped</span></h1><p>Lo que has leído, contado como se merece. Cada mes tiene el suyo y en diciembre se abre el del año entero.</p></section>
  <div class="hoja wr-tienda">
    ${store.isEmpty() ? `<div class="wr-vacio"><h2 class="titulo">Aún no hay nada que envolver</h2><p class="entradilla">Registra una lectura y aquí saldrá el wrapped de ese mes. O mira cómo queda con una biblioteca de ejemplo.</p><p class="acciones"><a class="btn" href="#/registrar">Registrar lectura</a><button class="btn hueco" type="button" data-ejemplo>Ver el ejemplo</button></p></div>`
      : years.map((y) => `<section class="wr-bloque" aria-label="${y}">${yearRow(y)}${monthGrid(y)}</section>`).join('')}
    <p class="nota-al-pie wr-cuentas">Los minutos son una estimación: calculamos ${num(pace)} páginas por hora y algo más de rato para los audiolibros. <a class="enlace" href="#/crear-perfil">Cambia tu ritmo</a> si lees a otra velocidad. Las páginas de cada libro se reparten entre los días que duró, así que uno que empieza en un mes y acaba en otro cuenta en los dos.</p>
  </div>`;
};

const nothing = (p) => `<div class="hoja wr-tienda"><h1 class="titulo">${p.open ? `Sin lecturas en ${esc(p.long)}` : `Tu ${p.year} se abre el 1 de diciembre`}</h1>
  <p class="entradilla">${p.open ? 'Si leíste algo entonces, regístralo con sus fechas y tendrá su wrapped.' : 'Hasta entonces, puedes abrir el de cada mes.'}</p>
  <p class="acciones">${p.open ? '<a class="btn" href="#/registrar">Registrar lectura</a>' : ''}<a class="btn hueco" href="#/wrapped">Ver todos los wrapped</a></p></div>`;

// ── El reproductor ───────────────────────────────────────────────
const player = (r, cards) => `
  <div class="wr" role="dialog" aria-modal="true" aria-label="Wrapped de ${esc(r.long)}">
    <h1 class="oculto">Wrapped de ${esc(r.long)}</h1>
    <div class="wr-barras" aria-hidden="true">${cards.map(() => '<i></i>').join('')}</div>
    <div class="wr-escena"><button class="wr-lado wr-antes" type="button" tabindex="-1" aria-hidden="true"></button><div class="wr-tarjeta" aria-live="polite"></div><button class="wr-lado wr-luego" type="button" tabindex="-1" aria-hidden="true"></button></div>
    <div class="wr-mandos">
      <button class="redondo" type="button" data-wr="antes" aria-label="Tarjeta anterior">${PREV}</button>
      <button class="redondo" type="button" data-wr="pausa"></button>
      <button class="redondo" type="button" data-wr="luego" aria-label="Tarjeta siguiente">${NEXT}</button>
      <span class="wr-guardar"><button class="btn" type="button" data-wr="bajar">${DOWN}<span>Descargar</span></button><button class="btn" type="button" data-wr="compartir" aria-label="Compartir esta tarjeta" hidden>${SHARE}<span>Compartir</span></button><button class="btn" type="button" data-wr="todas" aria-label="Descargar todas las tarjetas">Todas</button></span>
      <button class="redondo wr-cerrar" type="button" data-wr="cerrar" aria-label="Cerrar el wrapped">${CLOSE}</button>
    </div>
  </div>`;

function mountPlayer(root, { r, cards }, ctx) {
  const box = $('.wr', root);
  const stage = $('.wr-tarjeta', box);
  const bars = $$('.wr-barras i', box);
  const button = (name) => $(`[data-wr="${name}"]`, box);
  const answers = {};
  let at = 0;
  let playing = !reduced();
  let held = false;
  let spent = 0;
  let last = performance.now();
  let frame = 0;
  document.documentElement.classList.add('con-wr');

  const still = (svg) => svg.replace('<svg ', '<svg aria-hidden="true" ');
  const count = () => {
    if (reduced()) return;
    for (const el of $$('[data-cuenta]', stage)) {
      const end = Number(el.dataset.cuenta);
      const from = performance.now() + 350;
      const full = el.textContent;
      const tick = (t) => {
        const k = Math.min(1, Math.max(0, (t - from) / 1300));
        el.textContent = k === 1 ? full : num(end * (1 - (1 - k) ** 4));
        if (k < 1 && el.isConnected) requestAnimationFrame(tick);
      };
      el.textContent = num(0);
      requestAnimationFrame(tick);
    }
  };
  const label = () => {
    button('pausa').innerHTML = playing ? PAUSE : PLAY;
    button('pausa').setAttribute('aria-label', playing ? 'Parar' : 'Reproducir');
  };
  const show = (i, dir = 1) => {
    at = Math.min(cards.length - 1, Math.max(0, i));
    const c = cards[at];
    spent = 0;
    box.style.setProperty('--fondo', c.bg);
    stage.innerHTML = `<div class="wr-lamina ${dir < 0 ? 'vuelve' : ''}" role="img" aria-label="${esc(c.say)}">${still(c.svg)}</div>${c.quiz ? `<div class="wr-preguntas">${c.quiz.options.map((o) => `<button type="button" data-respuesta="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}`;
    if (answers[at]) settle(answers[at]);
    $('.wr-antes', box).innerHTML = cards[at - 1] ? still(cards[at - 1].svg) : '';
    $('.wr-luego', box).innerHTML = cards[at + 1] && !c.quiz ? still(cards[at + 1].svg) : ''; // la respuesta no se chiva
    bars.forEach((b, k) => b.style.setProperty('--lleno', k < at ? 1 : 0));
    button('antes').disabled = !at;
    button('luego').disabled = at === cards.length - 1;
    button('bajar').disabled = !!c.quiz;
    button('compartir').disabled = !!c.quiz;
    count();
  };
  const settle = (choice) => {
    const { answer } = cards[at].quiz;
    for (const b of $$('[data-respuesta]', stage)) {
      b.disabled = true;
      b.classList.toggle('acierto', b.dataset.respuesta === answer);
      b.classList.toggle('fallo', b.dataset.respuesta === choice && choice !== answer);
    }
  };
  const step = (d) => { if (cards[at + d]) show(at + d, d); };
  const loop = (t) => {
    const dt = t - last;
    last = t;
    if (playing && !held && !document.hidden && !cards[at].quiz && at < cards.length - 1 && dt < 400) {
      spent += dt;
      bars[at].style.setProperty('--lleno', Math.min(1, spent / TIME));
      if (spent >= TIME) step(1);
    } else if (at === cards.length - 1) bars[at].style.setProperty('--lleno', 1);
    frame = requestAnimationFrame(loop);
  };
  const close = () => ctx.go('#/wrapped');
  const nameOf = (c, i) => `booked-wrapped-${r.id}-${String(i + 1).padStart(2, '0')}-${c.id}.png`;

  // Guardar la imagen: mientras se hace, la tarjeta espera.
  const busy = async (btn, work) => {
    const was = playing;
    playing = false;
    btn.disabled = true;
    btn.classList.add('trabaja');
    try { await work(); } catch (e) { if (e.name !== 'AbortError') toast('No se ha podido crear la imagen. Prueba otra vez.'); } finally {
      btn.disabled = false;
      btn.classList.remove('trabaja');
      playing = was;
    }
  };
  const acts = {
    antes: () => step(-1),
    luego: () => step(1),
    pausa: () => { playing = !playing; label(); },
    cerrar: close,
    bajar: (btn) => busy(btn, async () => { const c = cards[at]; download(await toPNG(c.svg), nameOf(c, at)); toast('Tarjeta descargada'); }),
    todas: (btn) => busy(btn, async () => {
      toast('Preparando todas las tarjetas…');
      const files = [];
      for (const [i, c] of cards.entries()) if (!c.quiz) files.push({ name: nameOf(c, i), blob: await toPNG(c.svg) });
      download(await zip(files), `booked-wrapped-${r.id}.zip`);
      toast(`${files.length} tarjetas descargadas`);
    }),
    compartir: (btn) => busy(btn, async () => { const c = cards[at]; await navigator.share({ files: [new File([await toPNG(c.svg)], nameOf(c, at), { type: 'image/png' })] }); }),
  };
  on(box, 'click', '[data-wr]', (e, el) => acts[el.dataset.wr](el));
  on(box, 'click', '[data-respuesta]', (e, el) => {
    answers[at] = el.dataset.respuesta;
    const right = answers[at] === cards[at].quiz.answer;
    settle(answers[at]);
    const here = at;
    setTimeout(() => { if (at === here && box.isConnected) step(1); }, right ? 1300 : 1700);
  });
  $('.wr-antes', box).onclick = () => step(-1);
  $('.wr-luego', box).onclick = () => step(1);

  // Tocar a un lado u otro pasa de tarjeta; mantener pulsado la para.
  let press = 0;
  let x0 = 0;
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; press = e.timeStamp; x0 = e.clientX; held = true; });
  const drop = (e) => {
    if (!held) return;
    held = false;
    if (e.type !== 'pointerup') return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 45) { step(dx < 0 ? 1 : -1); return; }
    if (e.timeStamp - press > 320) return;
    const area = stage.getBoundingClientRect();
    step(e.clientX < area.left + area.width * 0.32 ? -1 : 1);
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  const keys = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Escape') close();
    else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); acts.pausa(); } else if (e.key === 'Tab') { // el foco no sale del reproductor
      const all = $$('button:not([disabled]):not([tabindex="-1"])', box).filter((b) => b.offsetParent);
      const edge = e.shiftKey ? all[0] : all.at(-1);
      if (document.activeElement === edge || !box.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0]).focus(); }
    }
  };
  addEventListener('keydown', keys);

  const probe = new File([''], 'a.png', { type: 'image/png' });
  button('compartir').hidden = !navigator.canShare?.({ files: [probe] });
  label();
  show(0);
  root.addEventListener('llegada', () => { last = performance.now(); show(0); }, { once: true });
  frame = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('pointerup', drop);
    removeEventListener('pointercancel', drop);
    removeEventListener('keydown', keys);
    document.documentElement.classList.remove('con-wr');
  };
}

export default {
  title: (data) => (data.r ? `Wrapped de ${data.r.long}` : 'Wrapped'),
  load({ params: [id] }) {
    if (!id) return {};
    const p = period(id);
    if (!p) return null;
    const r = p.open ? recap(id) : null;
    return r && !r.empty ? { r, cards: stories(r) } : { none: p };
  },
  html: (data) => (data.none ? nothing(data.none) : data.r ? player(data.r, data.cards) : shop()),
  mount(root, data, ctx) {
    if (data.r) return mountPlayer(root, data, ctx);
    const demo = $('[data-ejemplo]', root);
    if (demo) demo.onclick = async () => { await store.enterDemo(); ctx.refresh(); };
    return null;
  },
};
