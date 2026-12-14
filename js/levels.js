// Niveles: el tiempo que llevas aquí, los libros que terminas y las reseñas que escribes caen como copos.
import { span, today } from './lib/dates.js';
import * as store from './store.js';

export const WORTH = { day: 1, book: 40, review: 20 };
export const LEVELS = [
  { at: 0, title: 'Página en blanco', note: 'Todo el mundo empieza aquí. Hasta Tolstói.' },
  { at: 40, title: 'Huella en la nieve', note: 'La primera. Se nota que alguien ha pasado.' },
  { at: 120, title: 'Luz en la ventana', note: 'Son las dos de la mañana y sigues leyendo.' },
  { at: 260, title: 'Alma de noches blancas', note: 'Por el soñador de San Petersburgo.' },
  { at: 480, title: 'Personaje secundario de Tolstói', note: 'Tienes tres nombres y una finca.' },
  { at: 800, title: 'Insomnio con lámpara', note: 'Un capítulo más. Mentira.' },
  { at: 1250, title: 'Amistades de Behemot', note: 'El gato de «El maestro y Margarita» te guarda sitio.' },
  { at: 1850, title: 'Voz del subsuelo', note: 'Opiniones fuertes, calefacción regular.' },
  { at: 2700, title: 'Con un duelo pendiente', note: 'Como Pushkin, como Lérmontov. Mejor no ir.' },
  { at: 3900, title: 'De la familia Karamázov', note: 'Las cenas contigo son intensas.' },
  { at: 5600, title: 'Manuscrito que no arde', note: 'Lo dijo Woland y tenía razón.' },
  { at: 8000, title: 'Clásico universal', note: 'Ya te leen a ti en los institutos.' },
];

export function standing() {
  const { since, title } = store.profile();
  const reads = store.reads();
  const days = span(since <= today() ? since : today(), today());
  const reviews = reads.filter((r) => r.review).length;
  const points = days * WORTH.day + reads.length * WORTH.book + reviews * WORTH.review;
  const level = LEVELS.findLastIndex((l) => points >= l.at);
  const next = LEVELS[level + 1];
  const worn = LEVELS.findIndex((l) => l.title === title);
  return {
    days, books: reads.length, reviews, points, level, next,
    left: next ? next.at - points : 0,
    part: next ? (points - LEVELS[level].at) / (next.at - LEVELS[level].at) : 1,
    title: LEVELS[worn >= 0 && worn <= level ? worn : level].title, // el que firma tus reseñas
  };
}
