// La nota se pone en lunas: nueva, media o llena. Cinco llenas es lo máximo.
import { $, clamp, dec } from '../lib/dom.js';

const R = 46;
const moon = (i) => `<g class="luna-nota" data-i="${i}"><circle cx="${60 + i * 120}" cy="50" r="${R}"/><path/></g>`;

export const moons = () => `
  <div class="lunas">
    <input type="range" min="0" max="5" step="0.5" value="0" aria-label="Nota en lunas, de cero a cinco">
    <svg viewBox="8 0 584 100" aria-hidden="true">${[0, 1, 2, 3, 4].map(moon).join('')}</svg>
  </div>
  <p class="lunas-texto"><span></span> <button class="enlace" type="button" hidden>Quitar la nota</button></p>`;

export function mountMoons(root, { value = null, onChange }) {
  const box = $('.lunas', root);
  const input = $('input', box);
  const svg = $('svg', box);
  const clear = $('.lunas-texto button', root);
  let now = value ?? 0;
  let dragging = false;

  const draw = (v, preview = false) => {
    box.classList.toggle('tantea', preview);
    svg.querySelectorAll('.luna-nota').forEach((g, i) => {
      const x = 60 + i * 120;
      const fill = v - i;
      g.classList.toggle('puesta', fill > 0);
      g.lastElementChild.setAttribute('d', fill >= 1 ? `M${x - R} 50a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0z` : fill > 0 ? `M${x} ${50 - R}a${R} ${R} 0 0 0 0 ${2 * R}z` : '');
    });
    $('.lunas-texto span', root).textContent = v ? `${dec(v)} de 5` : 'Sin nota, si lo prefieres.';
  };
  const set = (v, tell = true) => {
    now = v;
    input.value = v;
    input.setAttribute('aria-valuetext', v ? `${dec(v)} de 5` : 'Sin nota');
    clear.hidden = !v;
    draw(v);
    if (tell) onChange(v || null);
  };
  const at = (e) => {
    const r = svg.getBoundingClientRect();
    return clamp(Math.ceil(((e.clientX - r.left) / r.width) * 10) / 2, 0.5, 5);
  };

  box.addEventListener('pointerdown', (e) => { dragging = true; box.setPointerCapture(e.pointerId); set(at(e)); input.focus({ preventScroll: true }); e.preventDefault(); });
  box.addEventListener('pointermove', (e) => { if (dragging) { if (at(e) !== now) set(at(e)); } else if (e.pointerType === 'mouse') draw(at(e), true); });
  box.addEventListener('pointerup', () => { dragging = false; });
  box.addEventListener('pointercancel', () => { dragging = false; });
  box.addEventListener('pointerleave', () => { if (!dragging) draw(now); });
  input.addEventListener('input', () => set(Number(input.value)));
  clear.onclick = () => { set(0); input.focus({ preventScroll: true }); };
  set(now, false);
}
