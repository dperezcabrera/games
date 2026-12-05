# Juegos de terceros

Edita [`games.json`](games.json). Copia un objeto por cada juego dentro de la lista `games` y separa los objetos con comas.

Para proponer un juego desde GitHub, inicia sesión y abre el editor del catálogo. Añade tu ficha al final de la lista. Si GitHub te ofrece crear un fork, acéptalo. Guarda el cambio en una rama y pulsa «Create pull request». [Editar el catálogo en GitHub](https://github.com/dperezcabrera/games/edit/main/data/external/games.json)

```json
{
  "games": [
    {
      "url": "https://example.com/juego/",
      "title": "Nombre del juego",
      "author": "Nombre o alias del creador",
      "category": "Puzles",
      "tags": ["Lógica", "Por turnos"],
      "cover": "https://example.com/juego/portada.webp",
      "video": "https://example.com/juego/trailer.mp4"
    }
  ]
}
```

| Campo | Qué poner |
|---|---|
| `url` | Obligatorio. URL completa HTTP o HTTPS donde se puede jugar. |
| `title` | Obligatorio. Nombre público del juego. |
| `category` | Obligatorio. Género principal, como «Estrategia», «Cartas» o «Puzles». |
| `author` | Opcional. Nombre o alias que se mostrará debajo del título. |
| `tags` | Opcional. Lista de estilos o mecánicas, como `["RTS", "Multijugador"]`. |
| `cover` | Opcional. URL directa de la imagen o ruta desde la raíz del portal, como `./assets/covers/mi-juego.webp`. |
| `video` | Opcional. URL del vídeo o de su página. Un MP4 o WebM directo puede reproducirse al pasar el cursor sobre la ficha. |

Sustituye las URL de ejemplo por las reales y omite los campos opcionales que todavía no tengas. Al publicar los cambios en GitHub Pages, los enlaces aparecerán al recargar el portal. La portada lee este archivo directamente.
