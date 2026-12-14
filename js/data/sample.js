// Biblioteca de ejemplo. Nástenka no existe (salvo en «Noches blancas»): las notas y las reseñas
// están inventadas para enseñar cómo queda la web con libros dentro.
import { PICKS } from './books.js';

// [libro, hace cuántos días se terminó, cuántos días duró, nota, etiquetas, emociones, formato, faja, reseña, cita]
const READS = [
  ['noches', 4, 3, 5, ['corto', 'escrito', 'releer'], ['nostalgia', 'ternura', 'soledad'], 'papel', 'Cuatro noches. Llevo una semana sin dormir.',
    'El soñador habla como hablaría yo si alguien me dejara hablar tanto rato seguido.\n\nNo pasa casi nada: un puente, dos personas, una carta que no llega. Y aun así cerré el libro y me quedé mirando la ventana.',
    '¡Dios mío! ¡Un minuto entero de felicidad! ¿Acaso es poco, aunque sea para toda una vida?'],
  ['cumbres', 21, 16, 4.5, ['personajes', 'denso'], ['rabia', 'amor', 'tristeza'], 'papel', 'No es una historia de amor. Es una venganza con buenas vistas.',
    'Todo el mundo me había dicho que era romántico. Heathcliff es lo peor que le puede pasar a una familia, y pasé las últimas páginas queriendo que alguien le diera un abrazo.\n\nEl mejor personaje es el viento.'],
  ['frankenstein', 43, 9, 4, ['esperaba', 'escrito'], ['soledad', 'tristeza', 'miedo'], 'ebook', 'El monstruo lee a Milton. Victor sale corriendo.',
    'Esperaba rayos y tornillos en el cuello. Encontré a alguien que aprende a hablar mirando a una familia por una rendija y que solo quiere que le dejen entrar.'],
  ['orgullo', 60, 12, 4.5, ['entretenido', 'releer', 'regalar'], ['risa', 'amor', 'alegria'], 'audio', 'Dos pedidas de mano desastrosas y una buena.',
    'Me reí en el metro con el señor Collins. Luego caí en que conozco a tres.'],
  ['perrito', 72, 1, 4.5, ['corto', 'final'], ['amor', 'nostalgia'], 'papel', 'Lo complicado acaba de empezar. Y ahí se acaba.', ''],
  ['maestro', 84, 20, 5, ['maestra', 'personajes', 'regalar'], ['extraneza', 'risa', 'asombro'], 'papel', 'Vine por el diablo y me quedé por el gato.',
    'Un gato enorme que bebe vodka, juega al ajedrez e intenta pagar su billete de tranvía. No sé qué más se le puede pedir a una novela.\n\nY de repente, entre carcajada y carcajada, Pilatos con dolor de cabeza y la luna llena. Voy a tener que empezarlo otra vez.'],
  ['ilich', 118, 2, 4.5, ['corto', 'cabeza'], ['vacio', 'tristeza'], 'papel', 'Cien páginas para replantearte la tuya.',
    'Lo empecé un domingo después de comer. A la hora de la cena ya no era el mismo domingo.'],
  ['dracula', 131, 11, 4, ['soltar', 'entretenido'], ['miedo', 'tension'], 'ebook', 'Tengo ajo en la mesilla, por si acaso.', ''],
  ['viejo', 152, 2, 4, ['corto', 'escrito'], ['soledad', 'paz', 'esperanza'], 'papel', 'Ochenta y cuatro días sin pescar y yo quejándome del lunes.', ''],
  ['oblomov', 187, 31, 4.5, ['esperaba', 'personajes', 'denso'], ['risa', 'nostalgia', 'ternura'], 'papel', 'Por fin alguien que me entiende.',
    'Tarda una eternidad en levantarse de la cama. Yo tardé bastante menos en cogerle cariño.'],
  ['gatsby', 206, 4, 3, ['sobrevalorado', 'escrito'], ['vacio', 'nostalgia'], 'ebook', 'Las fiestas, muy bien. La gente, regular.', ''],
  ['paramo', 221, 3, 5, ['maestra', 'cabeza', 'releer'], ['extraneza', 'soledad', 'asombro'], 'papel', 'Vine a Comala porque me lo recomendaron.',
    'Lo terminé sin saber quién estaba vivo. Volví a la primera página y entonces lo entendí: daba igual.'],
  ['siddhartha', 247, 14, 2.5, ['nopara', 'bola'], ['aburrimiento'], 'papel', 'Yo también escuché al río. Decía que lo dejara.', ''],
  ['crimen', 268, 19, 5, ['maestra', 'soltar', 'cabeza'], ['tension', 'vacio', 'rabia'], 'papel', 'El castigo empieza mucho antes que la condena.',
    'Pasé dos semanas con fiebre ajena. Raskólnikov no me cae bien y no podía dejarlo solo ni para cenar.'],
  ['eyre', 301, 13, 5, ['soltar', 'personajes'], ['amor', 'esperanza', 'tension'], 'papel', 'Lector, me lo leí del tirón.',
    'No es guapa, no tiene dinero y no se calla. La quiero muchísimo.'],
  ['metamorfosis', 322, 2, 4, ['corto', 'cabeza'], ['extraneza', 'soledad'], 'ebook', 'Llegar tarde al trabajo era lo de menos.', ''],
  ['mujercitas', 341, 10, 4, ['entretenido', 'releer'], ['alegria', 'ternura', 'esperanza'], 'papel', 'Para leer en Navidad con una manta.', ''],
  ['idiota', 372, 34, 4.5, ['denso', 'personajes'], ['ternura', 'tristeza'], 'papel', 'Ser bueno sale carísimo.',
    'El príncipe Myshkin entra en un salón lleno de gente lista y es el único que entiende algo.'],
];

const SHELF = [['guerra', 'leyendo', 12], ['karamazov', 'pendientes', 5], ['stoner', 'pendientes', 22], ['habitacion', 'pendientes', 47], ['rebeca', 'pendientes', 80], ['padres', 'pendientes', 110]];

export function sample(today, addDays) {
  const bySlug = Object.fromEntries(PICKS.map((b) => [b.slug, b]));
  const used = [...READS.map(([slug]) => slug), ...SHELF.map(([slug]) => slug)];
  return {
    profile: {
      name: 'Nástenka',
      bio: 'Leo de noche, aunque aquí en junio no anochezca.',
      username: 'nastenka.lee',
      icon: 'noche',
      since: addDays(today, -405),
      genres: ['rusa', 'clasica', 'gotica'],
      authors: [{ key: 'OL22242A', name: 'Fiódor Dostoievski' }, { key: 'OL52940A', name: 'Mijaíl Bulgákov' }],
      goal: 24,
      favs: ['noches', 'maestro', 'eyre', 'paramo'].map((s) => bySlug[s].id),
    },
    books: Object.fromEntries(used.map((s) => [bySlug[s].id, bySlug[s]])),
    shelf: Object.fromEntries(SHELF.map(([slug, state, ago]) => [bySlug[slug].id, { state, since: addDays(today, -ago), start: state === 'leyendo' ? addDays(today, -ago) : null, page: slug === 'guerra' ? 412 : null }])),
    reads: READS.map(([slug, ago, days, rating, verdicts, emotions, format, band, review = '', quote = '']) => ({
      id: `ejemplo-${slug}`, bookId: bySlug[slug].id, start: addDays(today, -ago - days + 1), end: addDays(today, -ago),
      rating, verdicts, emotions, format, band, review, quote,
    })),
  };
}
