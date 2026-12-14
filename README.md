# booked

Un diario de los libros que lees y de lo que te hicieron sentir. Con wrapped.

## Qué hay

- **Inicio** con clásicos recomendados, propuestas según tus gustos y un buscador por emoción.
- **Buscador** sobre [Open Library](https://openlibrary.org) e [Inventaire](https://inventaire.io), dos catálogos públicos y gratuitos. Si un libro no está, se añade a mano.
- **Registrar lectura**: de qué día a qué día, nota en lunas, etiquetas, emociones, reseña y cita.
- **Biblioteca** en un salón de palacio, con los libros en piel roja y pan de oro.
- **Reseñas**, firmadas con tu icono y tu título.
- **Perfil** con icono, nombre de usuario, descripción, gustos, niveles y copia de seguridad.
- **Wrapped** de cada mes y del año (el del año en curso se abre el 1 de diciembre). Cada tarjeta se descarga en PNG de 1080 × 1920, o todas juntas en un ZIP.

## Verla en tu ordenador

Hace falta [Node](https://nodejs.org). No hay nada que instalar ni que compilar.

```
npm start
```

Se abre en <http://localhost:4173>.

## Dónde se guarda todo

En el navegador (`localStorage`). No hay servidor: las cuentas existen solo en el navegador donde se crean, y el nombre de usuario solo se compara con las cuentas de ese navegador. Para pasar tus datos a otro sitio, descarga una copia desde el perfil y recupérala allí.

## Cómo se calculan los minutos

Páginas leídas entre tu ritmo (50 por hora si no lo cambias en el perfil). Los audiolibros cuentan un 35 % más. Las páginas de un libro se reparten por igual entre los días que duró.

## Antes de publicarla

- Rellena `OWNER` en `js/config.js`: quién es responsable de los datos y cómo contactar. Sale en la política de privacidad.
- Haz que alguien con criterio legal revise la política (`js/data/policy.js`).

## Carpetas

| Carpeta | Qué tiene |
| --- | --- |
| `css/` | Un archivo por zona. Colores y medidas en `base.css` |
| `js/views/` | Las páginas |
| `js/wrapped/` | Números, dibujo, tarjetas y descarga del wrapped |
| `js/data/` | Clásicos recomendados, géneros, etiquetas, política y biblioteca de ejemplo |
| `js/store.js`, `js/account.js` | Biblioteca y cuentas |
| `tools/` | El servidor local y el generador de logos |

## Créditos

Tipografía [Glacial Indifference](fonts/OFL-GlacialIndifference.txt), de Alfredo Marco Pradil, con licencia SIL Open Font. Datos y portadas de Open Library e Inventaire.
