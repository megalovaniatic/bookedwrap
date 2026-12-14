// De la tarjeta en pantalla a un PNG de 1080 × 1920, sin pasar por ningún servidor.
import { H, W } from './draw.js';

const asDataURL = (blob) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(blob); });
const cache = new Map();
function inline(url) {
  if (!cache.has(url)) {
    cache.set(url, fetch(url, { signal: AbortSignal.timeout(12000) }).then((r) => (r.ok ? r.blob() : Promise.reject(new Error('sin imagen')))).then(asDataURL).catch(() => { cache.delete(url); return null; }));
  }
  return cache.get(url);
}

let faces;
const fonts = () => (faces ??= Promise.all([500, 600, 700].map(async (w) => `@font-face{font-family:Glacial;font-weight:${w};src:url(${await inline(new URL(`fonts/glacial-${w}.woff2`, document.baseURI).href)}) format('woff2')}`)).then((x) => x.join('')));

/** Una imagen dentro de otra no puede pedir nada a la red: letras y portadas van metidas dentro. */
async function standalone(svg) {
  const urls = [...new Set([...svg.matchAll(/<image href="([^"]+)"/g)].map((m) => m[1]))];
  const data = await Promise.all(urls.map((u) => (u.startsWith('data:') ? u : inline(u.replaceAll('&amp;', '&')))));
  const map = new Map(urls.map((u, i) => [u, data[i]]));
  return svg
    .replace(/<image href="([^"]+)"([^>]*)\/>/g, (all, u, rest) => (map.get(u) ? `<image href="${map.get(u)}"${rest}/>` : ''))
    .replace(/(<svg[^>]*>)/, (tag) => `${tag}<style>${fontsReady}</style>`);
}
let fontsReady = '';

export async function toPNG(svg) {
  fontsReady = await fonts();
  const url = URL.createObjectURL(new Blob([await standalone(svg)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, W, H);
    await new Promise((r) => setTimeout(r, 60)); // Safari pinta las letras en la segunda pasada
    ctx.drawImage(img, 0, 0, W, H);
    return await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('No se ha podido crear la imagen.'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ── Un ZIP sin comprimir: los PNG ya lo están ────────────────────
const TABLE = Uint32Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (bytes) => { let c = ~0; for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
export async function zip(files) {
  const parts = [];
  const index = [];
  let offset = 0;
  const now = new Date();
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  for (const { name, blob } of files) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const title = new TextEncoder().encode(name);
    const common = new DataView(new ArrayBuffer(26));
    [[0, 20], [2, 0x800], [4, 0], [6, 0], [8, date]].forEach(([at, v]) => common.setUint16(at, v, true));
    [[10, crc(bytes)], [14, bytes.length], [18, bytes.length]].forEach(([at, v]) => common.setUint32(at, v, true));
    common.setUint16(22, title.length, true);
    const sign = (s) => new Uint8Array([0x50, 0x4b, ...s]);
    parts.push(sign([3, 4]), common.buffer, title, bytes);
    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, offset, true);
    index.push(sign([1, 2]), new Uint8Array([20, 0]), common.buffer, tail.buffer.slice(0, 0), tail.buffer, title);
    offset += 30 + title.length + bytes.length;
  }
  const size = index.reduce((s, p) => s + (p.byteLength ?? p.length), 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...index, end.buffer], { type: 'application/zip' });
}
