// Géneros: sirven para recomendar, para el perfil y para el wrapped.
// `mote` es cómo te llama el wrapped cuando es el que más has leído.
export const GENRES = [
  { id: 'rusa', name: 'Literatura rusa', mote: 'Alma eslava', guino: 'Tres nombres por personaje y ni una queja.' },
  { id: 'clasica', name: 'Novela clásica', mote: 'Corazón del XIX', guino: 'Spoilers caducados hace ciento cincuenta años.' },
  { id: 'contemporanea', name: 'Contemporánea', mote: 'Aquí y ahora', guino: 'Gente normal con problemas carísimos de terapia.' },
  { id: 'magico', name: 'Realismo mágico', mote: 'Llueven flores', guino: 'Pasa algo imposible y nadie levanta la vista del plato.' },
  { id: 'gotica', name: 'Terror y gótico', mote: 'Vela y pasadizo', guino: 'Oyes un ruido en el sótano y bajas. Siempre bajas.' },
  { id: 'fantasia', name: 'Fantasía', mote: 'Mapa en la solapa', guino: 'Si no hay mapa al principio, sospechas.' },
  { id: 'scifi', name: 'Ciencia ficción', mote: 'Cabeza en órbita', guino: 'Tienes opiniones sobre planetas que no existen.' },
  { id: 'distopia', name: 'Distopía', mote: 'Esto acaba mal', guino: 'Lees el futuro y te suena de algo.' },
  { id: 'negra', name: 'Novela negra', mote: 'Gabardina y sospecha', guino: 'Sabías quién era desde la página 40. O eso dices.' },
  { id: 'romance', name: 'Romance', mote: 'Carta sin abrir', guino: 'Se van a besar. Llevas trescientas páginas esperándolo.' },
  { id: 'historica', name: 'Histórica', mote: 'Otro siglo', guino: 'Naciste tarde y lo sabes.' },
  { id: 'aventura', name: 'Aventura', mote: 'Maleta en la puerta', guino: 'Cruzas océanos sin moverte del sofá.' },
  { id: 'poesia', name: 'Poesía', mote: 'Verso suelto', guino: 'Subrayas tanto que ya es otro libro.' },
  { id: 'teatro', name: 'Teatro', mote: 'Telón arriba', guino: 'Lees haciendo las voces.' },
  { id: 'cuentos', name: 'Cuentos', mote: 'Corto y al cuello', guino: 'Diez páginas y ya no eres la misma persona.' },
  { id: 'ensayo', name: 'Ensayo', mote: 'Sí, pero ¿por qué?', guino: 'Has empezado muchas frases con «pues leí que».' },
  { id: 'filosofia', name: 'Filosofía', mote: 'Mirada a la pared', guino: 'Acabas el capítulo y miras el techo un rato.' },
  { id: 'memorias', name: 'Memorias y biografía', mote: 'Vidas ajenas', guino: 'El cotilleo, pero con índice y notas.' },
  { id: 'humor', name: 'Humor', mote: 'Carcajada en el metro', guino: 'Te han mirado raro en el transporte público.' },
  { id: 'juvenil', name: 'Infantil y juvenil', mote: 'Linterna bajo la manta', guino: 'Los libros de niños no son de niños.' },
  { id: 'comic', name: 'Cómic', mote: 'Viñeta a viñeta', guino: 'También es leer. Fin del debate.' },
];
export const GENRE = Object.fromEntries(GENRES.map((g) => [g.id, g]));

/** Los de los libros recomendados. El primero es el que manda. */
const OF = {
  maestro: 'rusa fantasia humor', crimen: 'rusa clasica', oblomov: 'rusa clasica humor', karenina: 'rusa clasica romance', karamazov: 'rusa clasica filosofia', idiota: 'rusa clasica', almas: 'rusa clasica humor',
  heroe: 'rusa clasica aventura', vida: 'rusa historica', nosotros: 'rusa distopia scifi', zhivago: 'rusa historica romance', ilich: 'rusa clasica filosofia', perro: 'rusa humor scifi', oneguin: 'rusa poesia clasica',
  padres: 'rusa clasica', noches: 'rusa clasica romance', perrito: 'rusa cuentos clasica', subsuelo: 'rusa filosofia clasica', picnic: 'rusa scifi', guerra: 'rusa historica clasica', denisovich: 'rusa historica',
  paramo: 'magico clasica', cien: 'magico', espiritus: 'magico historica', rayuela: 'contemporanea', nada: 'clasica contemporanea', ficciones: 'cuentos fantasia filosofia', diamante: 'historica contemporanea', noche: 'gotica contemporanea',
  viento: 'negra historica', tunel: 'negra clasica', quijote: 'clasica humor aventura', patria: 'contemporanea historica', junco: 'ensayo historica', chocolate: 'magico romance', tregua: 'romance contemporanea', rebeca: 'gotica clasica negra',
  frankenstein: 'gotica clasica scifi', dracula: 'gotica clasica', campana: 'clasica contemporanea', guia: 'scifi humor', persepolis: 'comic memorias', cumbres: 'clasica gotica romance', gatsby: 'clasica', vegetariana: 'contemporanea',
  kitchen: 'contemporanea', momo: 'juvenil fantasia', metamorfosis: 'clasica magico', extranjero: 'filosofia clasica', orwell: 'distopia clasica', amiga: 'contemporanea', aquiles: 'fantasia romance historica', circe: 'fantasia contemporanea',
  conjura: 'humor', criada: 'distopia contemporanea', eyre: 'clasica romance gotica', orgullo: 'clasica romance humor', feliz: 'distopia scifi clasica', guardian: 'clasica juvenil', stoner: 'contemporanea clasica', nunca: 'scifi distopia contemporanea',
  leguin: 'scifi', blues: 'contemporanea romance', indigno: 'clasica contemporanea', principito: 'juvenil clasica', lexico: 'memorias', ladrona: 'historica juvenil', rosa: 'negra historica', habitacion: 'ensayo', mujercitas: 'clasica juvenil',
  matilda: 'juvenil humor', ana: 'juvenil clasica', siddhartha: 'filosofia clasica', viejo: 'clasica aventura', erizo: 'contemporanea filosofia', interminable: 'fantasia juvenil', charing: 'memorias', durrell: 'memorias humor',
};
export const genresOfSlug = (slug) => (OF[slug] ?? '').split(' ').filter(Boolean);

// Open Library guarda los temas en inglés y sin orden. Lo que aparece más veces va delante.
const SIGNS = {
  rusa: /\brussian (fiction|literature|drama|poetry)|literatura rusa/i,
  scifi: /science.?fiction|ciencia ficci/i,
  distopia: /dystopia|distop/i,
  fantasia: /\bfantasy|fantas[ií]a|\bmagic\b|wizards/i,
  gotica: /horror|gothic|ghost stor|vampires|terror/i,
  negra: /detective|mystery|thriller|\bcrime\b|murder|noir|policiac/i,
  romance: /romance|love stories|romántic/i,
  historica: /historical fiction|fiction, historical|novela histórica/i,
  aventura: /adventure|aventuras|sea stories/i,
  poesia: /\bpoetry|poes[ií]a|\bpoems\b/i,
  teatro: /\bdrama\b|\bplays\b|teatro/i,
  cuentos: /short stories|cuentos/i,
  filosofia: /philosophy|filosof|existentialism/i,
  memorias: /biograph|memoir|autobiograph|diaries|correspondence/i,
  ensayo: /\bessays?\b|ensayo|popular science|social science|feminism|\bpsychology\b/i,
  humor: /humou?r|satire|comic novel/i,
  juvenil: /juvenile|children'?s|young adult/i,
  comic: /comic books|graphic novels|manga\b/i,
  magico: /magic realism|magical realism|realismo mágico/i,
  clasica: /classic|english literature|literatura clásica/i,
};
export function guessGenres(subjects = [], year) {
  const hits = Object.entries(SIGNS).map(([id, re]) => [id, subjects.filter((s) => re.test(s)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  if (year && year < 1930 && !hits.includes('clasica')) hits.splice(1, 0, 'clasica');
  return hits.slice(0, 3);
}
