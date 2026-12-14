// Las estanterías del inicio: cada una, con los libros que la explican.
// Los datos y las portadas vienen de Open Library, igual que en books.js.
import { PICKS } from './books.js';
import { MORE } from './shelf-books.js';

const BY_SLUG = new Map([...PICKS, ...MORE].map((b) => [b.slug, b]));

export const SHELVES = [
  { id: 'rusa', tab: 'Rusa', name: 'La estantería rusa', note: 'Para un invierno largo.', iron: 'estrella', books: 'crimen karenina guerra karamazov maestro oblomov almas idiota noches oneguin zhivago vida' },
  { id: 'espanola', tab: 'Española', name: 'La estantería española', note: 'Pueblos pequeños, secretos enormes.', iron: 'sol', books: 'regenta fortunata pazos niebla bohemia ciencia alba duarte nada camino visillos inocentes' },
  { id: 'oro', tab: 'Siglo de Oro', name: 'El Siglo de Oro', note: 'Honor, hambre y versos de ocho sílabas.', iron: 'flor', books: 'quijote lazarillo buscon sueno fuenteovejuna ejemplares hortelano burlador olmedo guzman soledades teresa' },
  { id: 'romanticismo', tab: 'Romanticismo', name: 'El Romanticismo', note: 'Tormentas, ruinas y gente que se muere de amor.', iron: 'corazon', books: 'werther frankenstein miserables rimas montecristo tenorio notredame ivanhoe oneguin salamanca cumbres arena' },
  { id: 'filosofia', tab: 'Filosofía', name: 'Filosofía', note: 'Más preguntas que cuando empezaste.', iron: 'ojo', books: 'republica banquete nicomaco meditaciones brevedad principe metodo razon zaratustra walden segundosexo sisifo' },
  { id: 'gotico', tab: 'Gótico', name: 'Lo gótico', note: 'Hay alguien más en la casa.', iron: 'llama', books: 'dracula jekyll tuerca gray carmilla otranto monje rebeca hillhouse castillo opera noche' },
  { id: 'america', tab: 'Latinoamérica', name: 'La estantería latinoamericana', note: 'Del boom a los fantasmas de ahora.', iron: 'pajaro', books: 'cien rayuela paramo aleph perros colera cruz morel detectives estrella espiritus distancia' },
  { id: 'futuro', tab: 'Otros futuros', name: 'Otros futuros', note: 'Ciencia ficción y distopías que ya te suenan.', iron: 'aro', books: 'orwell dune fahrenheit feliz fundacion solaris androides leguin neuromante naranja criada sembrador' },
  { id: 'clasicos', tab: 'Grecia y Roma', name: 'Grecia y Roma', note: 'Todo lo demás es una versión de esto.', iron: 'barco', books: 'iliada odisea antigona edipo medea orestiada lisistrata bacantes eneida ovidio asno republica' },
  { id: 'poesia', tab: 'Poesía', name: 'Poesía', note: 'Para leer dos páginas y cerrar el libro un rato.', iron: 'luna', books: 'neoyork romancero veinte castilla flores hojas comedia trilce tierra ariel infierno pizarnik' },
].map((s) => ({ ...s, books: s.books.split(' ').map((slug) => BY_SLUG.get(slug)).filter(Boolean) }));
