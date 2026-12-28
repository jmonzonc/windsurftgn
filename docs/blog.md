# Blog

- **Textos**: `content/blog/<entrada>/<idioma>.md`, uno por cada uno de los seis idiomas. Si falta uno, el build falla.
- **Datos comunes** (fechas, foto, fichas relacionadas y fuentes): `lib/posts.ts`. El orden de `POST_SLUGS` es el del índice, y las tres primeras salen en la portada.
- **Precios y plazas**: no se escriben a mano. `{{windsurf.soloH}}` y `{{kayak.max}}` salen de `lib/catalog.ts`; un nombre que no existe rompe el build.
- **Enlaces internos**: sin idioma (`/escuela/windsurf`), la web lo añade.
- **Preguntas**: detrás de `<!-- faq -->`, con `### ` delante de cada una y la respuesta en texto plano.
- El HTML incrustado se ignora.

Cada entrada genera sola su canónica, hreflang, `BlogPosting` y `FAQPage`, y entra en `sitemap.xml` y `llms.txt`. Al cambiar un texto, actualizar `updated` en `lib/posts.ts`. Al publicar en producción, poner en `published` la fecha real.
