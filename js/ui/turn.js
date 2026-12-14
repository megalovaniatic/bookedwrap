// Coger un libro y darle vueltas con el dedo o el ratón.
import { $, clamp, reduced } from '../lib/dom.js';

/** `rest` es el ángulo al que vuelve cuando se suelta. */
export function turnable(tomo, { rest = -28 } = {}) {
  const body = $('.tomo-cuerpo', tomo);
  let turn = rest;
  let tilt = 0;
  let grab = null;
  const set = () => { tomo.style.setProperty('--giro', `${turn}deg`); tomo.style.setProperty('--vuelco', `${tilt}deg`); };

  const down = (e) => {
    grab = { x: e.clientX, y: e.clientY, turn, tilt };
    tomo.setPointerCapture(e.pointerId);
    body.style.transition = 'none';
  };
  const move = (e) => {
    if (!grab) return;
    turn = grab.turn + (e.clientX - grab.x) * 0.55;
    tilt = clamp(grab.tilt - (e.clientY - grab.y) * 0.22, -24, 24);
    set();
  };
  const up = () => {
    if (!grab) return;
    grab = null;
    body.style.transition = '';
    turn = rest + Math.round((turn - rest) / 360) * 360; // vuelve por el camino corto
    tilt = 0;
    set();
  };
  tomo.classList.add('tomo-vivo');
  tomo.addEventListener('pointerdown', down);
  tomo.addEventListener('pointermove', move);
  tomo.addEventListener('pointerup', up);
  tomo.addEventListener('pointercancel', up);

  return {
    /** Da una vuelta entera y se queda de medio lado. */
    present() {
      if (reduced()) { set(); return; }
      body.style.transition = 'transform 1.7s cubic-bezier(.2, .8, .2, 1)';
      turn = rest - 360;
      set();
      setTimeout(() => {
        body.style.transition = 'none';
        turn = rest;
        set();
        requestAnimationFrame(() => requestAnimationFrame(() => { body.style.transition = ''; }));
      }, 1750);
    },
  };
}
