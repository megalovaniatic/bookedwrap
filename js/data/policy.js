// Política de privacidad. Cuenta lo que la web hace hoy: si cambia lo que se guarda o dónde, cambia aquí
// y en `POLICY` (js/account.js). Es un borrador honesto, no asesoramiento legal.
import { OWNER } from '../config.js';
import { esc } from '../lib/dom.js';

const a = (href, text) => `<a class="enlace" href="${href}" target="_blank" rel="noopener">${text}</a>`;
export const POLICY_DATE = 'diciembre de 2026';

export const policy = () => `
  <p class="politica-corta">En corto: lo que apuntas se queda en tu navegador. No hay anuncios, ni cookies, ni nadie midiendo lo que haces.</p>

  <h2>Quién responde de tus datos</h2>
  <p>${OWNER.name ? esc(OWNER.name) : 'Responsable: pendiente de completar antes de abrir la web al público'}. ${OWNER.contact ? `Para cualquier cosa sobre tus datos, escribe a ${esc(OWNER.contact)}.` : 'Contacto: pendiente de completar.'}</p>

  <h2>Qué se guarda y para qué</h2>
  <ul>
    <li><b>Tu cuenta:</b> correo, nombre de usuario y una huella de la contraseña. Sirven para que entres en tu biblioteca.</li>
    <li><b>Tu perfil:</b> nombre, descripción, icono, géneros y autores que te gustan. Sirven para enseñar tu perfil y recomendarte libros.</li>
    <li><b>Tu biblioteca:</b> libros, fechas, notas, emociones, reseñas y citas. Sirven para tu estantería, tu nivel y tu wrapped.</li>
  </ul>
  <p>Solo son obligatorios el correo, el nombre, el usuario y la contraseña. Lo demás lo cuentas si quieres. Lo que te recomendamos sale de una cuenta sencilla que se hace en tu navegador y no tiene ningún efecto fuera de esta web.</p>

  <h2>Dónde se guarda</h2>
  <p>En el almacenamiento de este navegador, en tu dispositivo. No llega a ningún servidor nuestro, así que no podemos verlo ni recuperarlo: si borras los datos del navegador, desaparece. Por eso puedes descargar una copia desde tu perfil.</p>
  <p>La contraseña no se guarda: se guarda una huella calculada con PBKDF2, de la que no se puede sacar la contraseña directamente. Esa huella protege la entrada a tu cuenta, pero no cifra tu biblioteca: quien pueda usar tu ordenador con tu usuario podría leerla.</p>

  <h2>Por qué podemos tratarlos</h2>
  <p>Porque nos das tu consentimiento al crear la cuenta y porque hacen falta para prestarte el servicio que pides (artículo 6.1, letras a y b, del ${a('https://eur-lex.europa.eu/eli/reg/2016/679/oj', 'Reglamento General de Protección de Datos')}). Puedes retirarlo cuando quieras borrando tu cuenta.</p>

  <h2>Quién más interviene</h2>
  <p>No vendemos ni cedemos tus datos. Para que haya libros, tu navegador pide títulos y portadas a dos catálogos públicos, que reciben tu dirección IP y lo que buscas, pero no tu cuenta ni tu biblioteca:</p>
  <ul>
    <li>${a('https://openlibrary.org', 'Open Library')}, del Internet Archive, en Estados Unidos. ${a('https://archive.org/about/terms.php', 'Sus condiciones')}.</li>
    <li>${a('https://inventaire.io', 'Inventaire')}, una asociación francesa.</li>
  </ul>
  <p>Si abres la web desde GitHub Pages, GitHub registra la dirección IP de quien la visita por motivos de seguridad. ${a('https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement', 'Su declaración de privacidad')}.</p>

  <h2>Cookies y almacenamiento</h2>
  <p>No usamos cookies, ni analítica, ni publicidad. Guardamos en el navegador solo lo necesario para que la web funcione:</p>
  <ul>
    <li><code>booked.v1</code>: tu biblioteca y tu perfil, con una copia aparte para cada cuenta.</li>
    <li><code>booked.cuentas</code> y <code>booked.sesion</code>: las cuentas de este navegador y cuál está abierta.</li>
    <li><code>booked.borrador</code>, <code>booked.vistos</code> y <code>booked.ejemplo</code>: lo que estabas escribiendo, los libros que acabas de ver y si estás mirando la biblioteca de ejemplo. Se borran al cerrar la pestaña.</li>
  </ul>

  <h2>Cuánto tiempo</h2>
  <p>Hasta que lo borres. Al borrar tu cuenta se elimina todo en el momento y no queda copia en ningún otro sitio, salvo las que hayas descargado.</p>

  <h2>Tus derechos</h2>
  <p>Puedes consultar, corregir, descargar y borrar tus datos desde tu perfil, sin pedir permiso a nadie. También puedes oponerte a su uso o pedir que se limite escribiendo al contacto de arriba. Si crees que algo no se ha hecho bien, puedes reclamar ante la ${a('https://www.aepd.es', 'Agencia Española de Protección de Datos')}.</p>

  <h2>Edad</h2>
  <p>Para crear una cuenta hay que tener 14 años. Si tienes menos, necesitas el consentimiento de tu madre, tu padre o quien te tutele.</p>

  <h2>Cambios</h2>
  <p>Esta versión es de ${POLICY_DATE}. Si algún día las cuentas pasan a un servidor, esta página cambiará antes y te volveremos a pedir permiso.</p>`;
