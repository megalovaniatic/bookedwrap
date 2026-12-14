// Cuentas. Hoy viven en este navegador; las funciones son asíncronas para poder cambiar este archivo
// por uno que hable con un servidor sin tocar nada más. Mientras no lo haya, que un nombre de usuario
// esté libre solo se puede comprobar entre las cuentas de este navegador.
import { fold } from './catalog.js';
import * as store from './store.js';

const ACCOUNTS = 'booked.cuentas';
const SESSION = 'booked.sesion';
const ROUNDS = 600000;
export const POLICY = '2026-12';
export const PASSWORD_MIN = 8;

const all = () => { try { return JSON.parse(localStorage.getItem(ACCOUNTS) ?? '[]'); } catch { return []; } };
const keepAll = (list) => localStorage.setItem(ACCOUNTS, JSON.stringify(list));
const lower = (s) => String(s ?? '').trim().toLowerCase();

export const current = () => { const id = localStorage.getItem(SESSION); return all().find((a) => a.id === id) ?? null; };
export const anyone = () => all().length > 0;

// ── Nombre de usuario ────────────────────────────────────────────
const RESERVED = new Set(['booked', 'admin', 'ayuda', 'soporte', 'privacidad', 'wrapped', 'inicio', 'perfil', 'biblioteca', 'moderacion', 'root', 'null', 'undefined']);
export const slugify = (s) => fold(s).replace(/\s+/g, '_').replace(/[^a-z0-9._]/g, '').replace(/^[^a-z]+/, '').slice(0, 20);
/** Devuelve qué le pasa al nombre, o una cadena vacía si se puede usar. */
export async function usernameTrouble(name) {
  const u = lower(name);
  if (u.length < 3) return 'Tiene que tener al menos 3 caracteres.';
  if (u.length > 20) return 'Como mucho, 20 caracteres.';
  if (!/^[a-z]/.test(u)) return 'Tiene que empezar por una letra.';
  if (!/^[a-z0-9._]+$/.test(u)) return 'Solo letras sin tilde, números, puntos y guiones bajos.';
  if (RESERVED.has(u)) return 'Ese nombre está reservado.';
  return all().some((a) => a.username === u && a.id !== current()?.id) ? `@${u} ya está cogido.` : '';
}
export async function suggestions(name) {
  const base = slugify(name).slice(0, 13) || 'lectora';
  const out = [];
  for (const s of ['.lee', '_1866', '.insomne', '_enero', '.subraya']) if (!(await usernameTrouble(base + s))) out.push(base + s);
  return out.slice(0, 3);
}

// ── Contraseña: nunca se guarda, solo su huella ──────────────────
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (s) => new Uint8Array(s.match(/../g).map((h) => parseInt(h, 16)));
async function digest(password, salt, iterations = ROUNDS) {
  if (!globalThis.crypto?.subtle) throw new Error('Para crear una cuenta hay que abrir la web con https.');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(salt), iterations }, key, 256));
}
async function lock(password) {
  if (password.length < PASSWORD_MIN) throw new Error(`La contraseña necesita al menos ${PASSWORD_MIN} caracteres.`);
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, iterations: ROUNDS, hash: await digest(password, salt) };
}
const fits = async (a, password) => (await digest(password, a.salt, a.iterations)) === a.hash;

// ── Entrar y salir ───────────────────────────────────────────────
export async function create({ username, email, password, profile }) {
  const trouble = await usernameTrouble(username);
  if (trouble) throw new Error(trouble);
  if (all().some((a) => a.email === lower(email))) throw new Error('Ya hay una cuenta con ese correo en este navegador.');
  const account = { id: store.newId(), username: lower(username), email: lower(email), ...(await lock(password)), createdAt: Date.now(), policy: POLICY };
  keepAll([...all(), account]);
  localStorage.setItem(SESSION, account.id);
  store.openLibrary(account.id, { adopt: true }); // lo que apuntaste antes de tener cuenta se viene contigo
  store.saveProfile({ ...profile, username: account.username });
  return account;
}
export async function enter(who, password) {
  const w = lower(who).replace(/^@/, '');
  const a = all().find((x) => x.email === w || x.username === w);
  // Se tarda lo mismo exista o no la cuenta, y el mensaje no dice cuál de las dos cosas falla.
  const ok = a ? await fits(a, password) : await digest(password, '00'.repeat(16)).then(() => false);
  if (!ok) throw new Error('El usuario o la contraseña no coinciden.');
  localStorage.setItem(SESSION, a.id);
  store.openLibrary(a.id);
  return a;
}
export function leave() {
  localStorage.removeItem(SESSION);
  store.openLibrary(null);
}

// ── Cambios ──────────────────────────────────────────────────────
const patch = (changes) => { const me = current(); keepAll(all().map((a) => (a.id === me.id ? { ...a, ...changes } : a))); };
export async function rename(username) {
  const trouble = await usernameTrouble(username);
  if (trouble) throw new Error(trouble);
  patch({ username: lower(username) });
  store.saveProfile({ username: lower(username) });
}
export async function changePassword(old, fresh) {
  if (!(await fits(current(), old))) throw new Error('La contraseña actual no es esa.');
  patch(await lock(fresh));
}
export async function remove(password) {
  const me = current();
  if (!(await fits(me, password))) throw new Error('La contraseña no es esa.');
  store.dropLibrary(me.id);
  keepAll(all().filter((a) => a.id !== me.id));
  leave();
}
