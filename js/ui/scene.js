// Lo que se ve por la ventana: el Kremlin de noche, nevando.
// Todo se dibuja con figuras sencillas; el reloj de la torre da la hora de verdad.

const W = 1600, H = 620, GROUND = 486;
const p = (v) => Math.round(v * 10) / 10;
const rect = (x, y, w, h, cls = '') => `<path class="${cls}" d="M${p(x)} ${p(y)}h${p(w)}v${p(h)}h${p(-w)}z"/>`;
const tri = (x, y, w, h, cls = '', top = 0) => `<path class="${cls}" d="M${p(x - w / 2)} ${p(y)}L${p(x - top / 2)} ${p(y - h)}H${p(x + top / 2)}L${p(x + w / 2)} ${p(y)}z"/>`;
const arch = (x, y, w, h, cls = 'luz') => `<path class="${cls}" d="M${p(x - w / 2)} ${p(y)}v${p(-(h - w / 2))}a${p(w / 2)} ${p(w / 2)} 0 0 1 ${p(w)} 0v${p(h - w / 2)}z"/>`;
const star = (x, y, r) => `<path class="estrella" d="M${Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * (Math.PI / 180), k = i % 2 ? r * 0.42 : r; return `${p(x + k * Math.cos(a))} ${p(y + k * Math.sin(a))}`; }).join('L')}z"/>`;

const onion = (x, y, r) => `M${p(x - 0.56 * r)} ${y}C${p(x - 1.2 * r)} ${p(y - 0.28 * r)} ${p(x - 1.22 * r)} ${p(y - 0.98 * r)} ${p(x - 0.54 * r)} ${p(y - 1.46 * r)}C${p(x - 0.24 * r)} ${p(y - 1.68 * r)} ${p(x - 0.06 * r)} ${p(y - 1.95 * r)} ${x} ${p(y - 2.5 * r)}C${p(x + 0.06 * r)} ${p(y - 1.95 * r)} ${p(x + 0.24 * r)} ${p(y - 1.68 * r)} ${p(x + 0.54 * r)} ${p(y - 1.46 * r)}C${p(x + 1.22 * r)} ${p(y - 0.98 * r)} ${p(x + 1.2 * r)} ${p(y - 0.28 * r)} ${p(x + 0.56 * r)} ${y}z`;
let ids = 0;
/** Cúpula de cebolla con su tambor. `turns` gira las franjas. */
function dome(x, base, r, drum, { cls = 'muro', skin = '', turns = 0 } = {}) {
  const y = base - drum;
  const id = `cup${++ids}`;
  const stripes = skin ? `<clipPath id="${id}"><path d="${onion(x, y, r)}"/></clipPath><g clip-path="url(#${id})"><g class="${skin}" transform="rotate(${turns} ${x} ${p(y - r)})">${Array.from({ length: 7 }, (_, i) => rect(x - r * 2 + i * r * 0.62, y - r * 3.4, r * 0.31, r * 4.8)).join('')}</g></g>` : '';
  return rect(x - r * 0.56, y, r * 1.12, drum, cls)
    + Array.from({ length: 2 }, (_, i) => arch(x - r * 0.24 + i * r * 0.48, y + Math.min(drum * 0.62, r * 1.1), r * 0.2, r * 0.62)).join('')
    + `<path class="cupula" d="${onion(x, y, r)}"/>${stripes}`
    + `<path class="nieve-tejado" d="M${p(x - 0.9 * r)} ${p(y - 0.98 * r)}C${p(x - 0.7 * r)} ${p(y - 1.32 * r)} ${p(x - 0.2 * r)} ${p(y - 1.5 * r)} ${x} ${p(y - 2.5 * r)}C${p(x - 0.04 * r)} ${p(y - 1.6 * r)} ${p(x - 0.42 * r)} ${p(y - 1.3 * r)} ${p(x - 0.9 * r)} ${p(y - 0.98 * r)}z"/>`
    + rect(x - 0.8, y - 2.5 * r - r * 0.5, 1.6, r * 0.55, 'cruz') + rect(x - r * 0.15, y - 2.5 * r - r * 0.34, r * 0.3, 1.6, 'cruz');
}

const merlons = (x1, x2, y) => {
  let d = '';
  for (let x = x1; x < x2; x += 17) d += `M${x} ${y}v-15l5.500 5 5.500-5v15z`;
  return `<path class="muro" d="${d}"/>`;
};
const wall = (x1, x2, y = GROUND, h = 44) => rect(x1, y - h, x2 - x1, h + 6, 'muro') + merlons(x1 + 3, x2 - 8, y - h)
  + `<path class="nieve-tejado" d="M${x1} ${y - h}H${x2}v5H${x1}z"/>`;

/** Torre de la muralla con su tejado de carpa. */
const tower = (x, w, h, roof) => rect(x - w / 2, GROUND - h, w, h, 'muro') + rect(x - w / 2 - 4, GROUND - h, w + 8, 7, 'piedra')
  + arch(x, GROUND - h * 0.5, w * 0.16, w * 0.4) + tri(x, GROUND - h, w * 0.94, roof, 'tejado', 3)
  + `<path class="nieve-tejado" d="M${p(x - w * 0.47)} ${GROUND - h}L${x} ${GROUND - h - roof}L${p(x - w * 0.2)} ${GROUND - h}z"/>`;

/** La torre Spásskaya, con su estrella y su reloj en hora. */
function spasskaya(x) {
  const b = GROUND;
  const t1 = b - 150, t2 = t1 - 84, t3 = t2 - 40, t4 = t3 - 98;
  const cy = t1 - 42;
  const pin = (px, y, h = 22) => tri(px, y, 9, h, 'piedra', 1);
  return rect(x - 54, t1, 108, 152, 'muro') + arch(x, b - 4, 34, 62, 'sombra') + arch(x - 34, b - 78, 9, 24) + arch(x + 34, b - 78, 9, 24) + arch(x, b - 88, 11, 30)
    + rect(x - 60, t1, 120, 12, 'piedra') + [-56, -38, 38, 56].map((d) => pin(x + d, t1 + 2, 26)).join('')
    + rect(x - 38, t2, 76, 84, 'muro') + rect(x - 42, t2, 84, 8, 'piedra') + [-38, 38].map((d) => pin(x + d, t2 + 2, 22)).join('')
    + `<circle class="esfera" cx="${x}" cy="${cy}" r="27"/><circle class="esfera-luz" cx="${x}" cy="${cy}" r="23"/>`
    + Array.from({ length: 12 }, (_, i) => `<path class="marca-hora" d="M${x} ${cy - 21}v${i % 3 ? 3 : 6}" transform="rotate(${i * 30} ${x} ${cy})"/>`).join('')
    + `<path class="aguja" data-aguja="h" d="M${x} ${cy + 3}V${cy - 12}" transform="rotate(0 ${x} ${cy})"/><path class="aguja fina" data-aguja="m" d="M${x} ${cy + 4}V${cy - 19}" transform="rotate(0 ${x} ${cy})"/><circle class="estrella" cx="${x}" cy="${cy}" r="2.600"/>`
    + rect(x - 26, t3, 52, 40, 'muro') + [-15, 0, 15].map((d) => arch(x + d, t2, 10, 30)).join('') + rect(x - 29, t3, 58, 5, 'piedra')
    + tri(x, t3, 54, 98, 'tejado', 4) + `<path class="nieve-tejado" d="M${x - 27} ${t3}L${x - 2} ${t4}L${x - 11} ${t3}z"/>`
    + `<circle class="halo" cx="${x}" cy="${t4 - 13}" r="46"/>` + star(x, t4 - 13, 17);
}

/** La catedral de San Basilio. */
const basil = (x) => dome(x - 118, GROUND, 25, 84, { skin: 'franja', turns: 38 }) + dome(x + 118, GROUND, 25, 92, { skin: 'franja', turns: -38 })
  + dome(x - 66, GROUND, 31, 122, { skin: 'franja' }) + dome(x + 66, GROUND, 31, 114, { skin: 'franja', turns: 90 })
  + rect(x - 33, GROUND - 168, 66, 170, 'muro') + [-18, 0, 18].map((d) => arch(x + d, GROUND - 118, 9, 34)).join('') + rect(x - 37, GROUND - 168, 74, 7, 'piedra')
  + tri(x, GROUND - 168, 64, 118, 'tejado', 13) + `<path class="nieve-tejado" d="M${x - 32} ${GROUND - 168}L${x - 6} ${GROUND - 286}L${x - 12} ${GROUND - 168}z"/>` + dome(x, GROUND - 280, 13, 12)
  + dome(x - 32, GROUND, 21, 62, { skin: 'franja', turns: -32 }) + dome(x + 34, GROUND, 21, 66, { skin: 'franja', turns: 32 })
  + rect(x - 150, GROUND - 38, 300, 42, 'muro') + Array.from({ length: 11 }, (_, i) => arch(x - 134 + i * 26.8, GROUND - 5, 14, 24)).join('') + `<path class="nieve-tejado" d="M${x - 154} ${GROUND - 41}h308v6h-308z"/>`;

const ivan = (x) => rect(x - 32, GROUND - 156, 64, 158, 'claro') + rect(x - 25, GROUND - 246, 50, 92, 'claro') + rect(x - 19, GROUND - 296, 38, 52, 'claro')
  + [-14, 14].map((d) => arch(x + d, GROUND - 176, 11, 38)).join('') + arch(x, GROUND - 262, 12, 26) + [156, 246, 296].map((h, i) => rect(x - 36 + i * 7, GROUND - h, 72 - i * 14, 5, 'piedra')).join('') + dome(x, GROUND - 292, 23, 8, { cls: 'claro' });

const cathedral = (x) => rect(x - 78, GROUND - 92, 156, 94, 'claro') + [-52, 0, 52].map((d) => `<path class="claro" d="M${x + d - 26} ${GROUND - 90}a26 26 0 0 1 52 0z"/>${arch(x + d, GROUND - 34, 11, 44)}`).join('')
  + dome(x - 46, GROUND - 104, 16, 34, { cls: 'claro' }) + dome(x + 46, GROUND - 104, 16, 34, { cls: 'claro' }) + dome(x, GROUND - 110, 22, 42, { cls: 'claro' });

const far = () => `<path d="M-400 ${GROUND}V410h190v-30h90v30H0V392h60v-26h44v34h70v-52h22l16-46 16 46h20v60h70v-34h90v28h84v-60h30v-24h44v24h26v70h110v-40h64v-34h50v44h80v-64h18l14-40 14 40h20v74h92v-30h110v-34h40v44h96v-58h60v34h70v-26h66v46h60v-30h88v20h400V${GROUND}z"/>`;

/** El paisaje completo. */
export const kremlin = () => `<svg class="kremlin" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="halo-luna"><stop offset=".3" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="halo-estrella"><stop stop-color="#ff1f3d" stop-opacity=".75"/><stop offset="1" stop-color="#ff1f3d" stop-opacity="0"/></radialGradient>
    <linearGradient id="bruma" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".62"/></linearGradient>
  </defs>
  <circle class="luna-halo" cx="742" cy="148" r="250"/><circle class="luna" cx="742" cy="148" r="92"/>
  <g class="lejos">${far()}</g>
  <g class="medio">${ivan(500)}${cathedral(404)}${cathedral(905)}${tower(1120, 46, 120, 66)}</g>
  <rect class="bruma" x="-400" y="250" width="${W + 800}" height="240"/>
  <g class="cerca">${wall(-400, W + 400)}${tower(640, 58, 112, 84)}${tower(980, 64, 104, 88)}<g data-sitio="1333">${basil(1333)}</g><g data-sitio="271">${spasskaya(271)}</g></g>
    <path class="nieve-lejos" d="M-400 474H0C180 452 330 486 520 472S860 458 1040 476s330-22 560-4H2000V${H}H-400z"/>
  <path class="nieve-cerca" d="M-400 520H0C210 492 420 536 640 516S1010 498 1210 522s280-16 390-4H2000V${H}H-400z"/>
</svg>`;

/** Pone el reloj de la torre en hora. */
export function setClock(root) {
  const now = new Date();
  const m = now.getMinutes();
  for (const [k, deg] of [['h', (now.getHours() % 12) * 30 + m / 2], ['m', m * 6]]) {
    root.querySelectorAll(`[data-aguja="${k}"]`).forEach((a) => a.setAttribute('transform', a.getAttribute('transform').replace(/rotate\(\S+/, `rotate(${deg}`)));
  }
}

/** Nieve en un canvas. Solo cae mientras se ve. Devuelve cómo pararla. */
export function snow(canvas, { density = 1 } = {}) {
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flakes = [], w = 0, h = 0, raf = 0, last = 0, visible = false;

  const size = () => {
    const k = Math.min(1.5, devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * k; canvas.height = h * k;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const count = Math.round(Math.min(260, (w * h) / 3600) * density);
    flakes = Array.from({ length: count }, () => {
      const z = Math.random() ** 2;
      return { x: Math.random() * w, y: Math.random() * h, r: 0.7 + z * 2.7, v: 14 + z * 40, sway: 6 + Math.random() * 16, t: Math.random() * 6.3, a: 0.45 + Math.random() * 0.5 };
    });
    draw(0);
  };
  const draw = (dt) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.t += dt * 0.8;
      f.y += f.v * dt;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(f.t) * f.sway, f.y, f.r, 0, 6.3);
      ctx.fill();
    }
  };
  const loop = (now) => {
    draw(Math.min(0.05, (now - last) / 1000));
    last = now;
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => { if (visible && !raf && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const ro = new ResizeObserver(size);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  ro.observe(canvas); io.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  return () => { cancelAnimationFrame(raf); visible = false; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', wake); };
}

/** Centra la torre Spásskaya y San Basilio en dos puntos de la vista (en píxeles). */
function place(view, first, lastX) {
  const svg = view.querySelector('.kremlin');
  if (!svg) return;
  const k = view.clientHeight / H;
  const [basilG, spassG] = svg.querySelectorAll('[data-sitio]');
  for (const [g, x] of [[basilG, lastX], [spassG, first]]) {
    const want = (x - view.clientWidth / 2) / k + W / 2;
    g.setAttribute('transform', `translate(${p(want - Number(g.dataset.sitio))} 0)`);
  }
}

/** Recorta un elemento en forma de arcada y dibuja sus marcos encima. */
export function arcade(view, frame, bays) {
  const draw = () => {
    const w = view.clientWidth, h = view.clientHeight;
    if (!w || !h) return;
    const { n, gap, edge, first, last } = bays(w);
    const bay = (w - edge * 2 - gap * (n - 1)) / n;
    const rx = bay / 2, ry = Math.min(rx, h * 0.46);
    let d = '', bars = '', frames = '';
    for (let i = 0; i < n; i++) {
      const x = edge + i * (bay + gap);
      const bow = `M${p(x)} ${h}V${p(ry)}A${p(rx)} ${p(ry)} 0 0 1 ${p(x + bay)} ${p(ry)}V${h}`;
      d += `${bow}Z`;
      frames += bow;
      bars += `M${p(x)} ${p(ry)}H${p(x + bay)}M${p(x + rx)} 0V${p(ry)}`;
      for (const a of [45, 135]) bars += `M${p(x + rx)} ${p(ry)}L${p(x + rx - rx * Math.cos((a * Math.PI) / 180))} ${p(ry - ry * Math.sin((a * Math.PI) / 180))}`;
    }
    view.style.clipPath = `path("${d}")`;
    place(view, first ?? edge + rx, last ?? w - edge - rx);
    frame.setAttribute('viewBox', `0 0 ${w} ${h}`);
    frame.innerHTML = `<path class="barrotes" d="${bars}" style="clip-path:path('${d}')"/><path class="marco" d="${frames}"/>`;
  };
  const ro = new ResizeObserver(draw);
  ro.observe(view);
  draw();
  return () => ro.disconnect();
}
