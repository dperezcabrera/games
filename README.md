# Catálogo de juegos

## Juegos propios

En cada repositorio de juego, coloca `game.json` junto al `index.html` que sirve GitHub Pages. Si el repositorio genera una carpeta de salida, incluye la ficha y sus archivos multimedia en esa carpeta. Puedes copiar esta plantilla y sustituir los valores.

```json
{
  "title": "Murcia Driver",
  "author": "dperezcabrera",
  "category": "Conducción",
  "description": "Conduce por las calles de Murcia en un mapa basado en la ciudad real.",
  "tags": ["Exploración", "Mapa real"],
  "cover": "./portada.webp",
  "video": "./trailer.mp4"
}
```

`title`, `category` y `description` son obligatorios. `author` es el nombre o alias que aparecerá en la ficha. `author`, `tags`, `cover` y `video` son opcionales. Omite los campos opcionales que todavía no tengas.

Publica el juego y añade el topic `portal-game` al repositorio público. Comprueba que `https://dperezcabrera.github.io/NOMBRE-DEL-REPO/game.json` devuelve tu ficha. El portal la descubre al abrir o recargar la portada.

### Catálogo de respaldo

Para incluir un juego propio en el catálogo de respaldo, añade `{"repository": "murcia-driver"}` a [`data/games.source.json`](data/games.source.json). Usa el nombre exacto del repositorio bajo `dperezcabrera`, incluidas las mayúsculas. Si todavía no publica `game.json`, añade a esa misma entrada los campos de la plantilla. El orden de la lista determina el orden del catálogo.

Desde la raíz, ejecuta con Python 3.8 o posterior:

```sh
python3 scripts/update_catalog.py
```

El generador comprueba que la página devuelve HTML con estado HTTP 200 y título, y recupera su descriptor. Los cuatro juegos iniciales tienen una ficha local de transición que solo se usa si el descriptor devuelve HTTP 404. Tras publicar el descriptor puedes dejar solo el campo `repository` en la lista. Un fallo de red o una ficha inválida detiene la actualización y conserva el último catálogo.

Publica el archivo generado `games.json` en la raíz del portal. El frontend puede cargar `./games.json` y leer el array `games`.

## Descubrimiento en el navegador

Publica `index.html`, `portal.js`, `portal.css`, `games.json` y las carpetas `assets` y `data/external` conservando sus rutas. Al abrir o recargar el portal, la portada consulta las páginas de la API pública de GitHub para enumerar los repositorios públicos de `dperezcabrera` que tienen Pages activo y el topic `portal-game`. Para incorporar otro juego basta con añadir ese topic en su repositorio y publicar su `game.json` en la URL estándar del proyecto. No requiere editar la lista local ni desplegar otra vez el portal. La ficha debe poder leerse desde el navegador del visitante.

La portada comprueba también los descriptores de los juegos del catálogo estático. Este catálogo sirve de respaldo para los juegos incluidos en él si falla la API o alguna ficha. El descubrimiento usa consultas anónimas, sujetas a la caché y al límite de peticiones de GitHub.

## Juegos de terceros

Edita la lista `games` de [`data/external/games.json`](data/external/games.json). La carpeta contiene una [plantilla y una guía de los campos](data/external/README.md).

## Etiquetas

Usa `category` para el género principal, como «Estrategia» o «Cartas», y añade una lista opcional `tags` para estilos o mecánicas, como `["RTS", "Un jugador"]`. El campo funciona en la selección local, en los descriptores remotos de juegos propios y en las fichas de terceros.

## Portada y vídeo

Las fichas admiten dos campos opcionales, `cover` para la imagen de portada y `video` para el enlace a un vídeo o a una página que lo reproduzca. Se pueden usar URL HTTP/HTTPS o rutas relativas. En `data/external/games.json` y `data/games.source.json` las rutas se escriben desde la raíz del portal, como `./assets/covers/mi-juego.webp`. En el `game.json` de un juego se escriben desde la página de ese juego, como `./portada.webp` y `./trailer.mp4`.

Si `video` apunta directamente a un archivo MP4, WebM, OGV o M4V que el navegador puede reproducir, la ficha muestra una vista previa en silencio al pasar el ratón por encima. En pantallas táctiles, con movimiento reducido y para enlaces a páginas de vídeo se puede usar «Ver vídeo».

Los juegos se abren dentro del portal. El reproductor incluye «Abrir en otra pestaña» para sitios que bloquean la inserción en iframes y para juegos que necesiten abrirse directamente.
