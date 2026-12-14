export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Todo texto que venga de fuera (o de quien escribe) pasa por aquí antes de entrar en el HTML. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ENT[c]);

export function on(root, type, sel, fn, opts) {
  const handler = (e) => {
    const hit = e.target.closest?.(sel);
    if (hit && root.contains(hit)) fn(e, hit);
  };
  root.addEventListener(type, handler, opts);
  return () => root.removeEventListener(type, handler, opts);
}

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

const nf = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });
const nf1 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
export const num = (n) => nf.format(Math.round(n));
export const dec = (n) => nf1.format(n);
export const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
/** «uno, dos y tres», con la «e» que toca delante de i. */
export function list(items) {
  if (items.length < 2) return items.join('');
  const last = items.at(-1);
  return `${items.slice(0, -1).join(', ')} ${/^h?i(?!e)/i.test(last) ? 'e' : 'y'} ${last}`;
}

let toastTimer;
export function toast(message, { label, action } = {}) {
  const box = $('#avisos');
  clearTimeout(toastTimer);
  box.innerHTML = `<div class="aviso"><span>${esc(message)}</span>${label ? `<button type="button">${esc(label)}</button>` : ''}</div>`;
  if (label) $('button', box).onclick = () => { box.innerHTML = ''; action(); };
  toastTimer = setTimeout(() => { box.innerHTML = ''; }, label ? 8000 : 4200);
}

export function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
