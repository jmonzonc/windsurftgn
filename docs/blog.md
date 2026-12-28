# Blog

- **Textos**: `content/blog/<entrada>/<idioma>.md`, uno por cada uno de los seis idiomas. Si falta uno, el build falla.
- **Datos comunes** (fechas, foto, fichas relacionadas y fuentes): `lib/posts.ts`. El orden de `POST_SLUGS` es el del índice, y las tres primeras salen en la portada.
- **Precios y plazas**: no se escriben a mano. `{{windsurf.soloH}}` y `{{kayak.max}}` salen de `lib/catalog.ts`; un nombre que no existe rompe el build.
- **Enlaces internos**: sin idioma (`/escuela/windsurf`), la web lo añade.
- **Preguntas**: detrás de `<!-- faq -->`, con `### ` delante de cada una y la respuesta en texto plano.
- El HTML incrustado se ignora.

Cada entrada genera sola su canónica, hreflang, `BlogPosting` y `FAQPage`, y entra en `sitemap.xml` y `llms.txt`. Al cambiar un texto, actualizar `updated` en `lib/posts.ts`. Al publicar en producción, poner en `published` la fecha real.

## Conectar BlogSEO

Su webhook (https://www.blogseo.io/docs/integrations/custom-webhook) envía Markdown, un POST por idioma, con `article.id` común y un `slug` que puede cambiar en cada idioma. Este blog usa el mismo slug en los seis: al recibir hay que guardar cada artículo por `(id, locale)` y quedarse con el slug del español. El receptor no está hecho: depende de la suscripción y de la clave del webhook.
