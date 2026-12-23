# Procedencia de los vídeos

Todos de Pexels (licencia Pexels: uso comercial permitido, sin atribución obligatoria). Alojados en `public/video` para que la visita no se conecte con terceros.

| Archivo | Pexels ID |
|---|---|
| surf, portada (0 s) | 5504892 |
| portada (4 s, windsurf) | 5491966 |
| barco, portada (7 s) | 5382532 (color virado a azul) |
| ola, portada (11,2 s) | 17092117 |

Si cambia el montaje de portada, actualizar los cortes `FILM` en `lib/media.ts`.

No usar los de Mixkit sin mirar su ficha: los de deportes acuáticos que comprobamos llevan licencia restringida, solo para uso personal.

## Efecto agua

La ondulación al pasar el cursor solo actúa donde hay agua. Cada foto o vídeo lleva su máscara en `public/images/agua/<nombre>.webp`: blanco es agua, negro es todo lo demás.

- Fotos: una máscara del mismo encuadre. Los nombres válidos están en `WATER` (`lib/media.ts`). Una foto que no esté ahí no ondula.
- Vídeos: una rejilla con un cuadro cada cierto tiempo. `clip(nombre, "columnas,filas,cuadros por segundo")` dice cómo leerla. La de la portada se indica en `HeroFilm.tsx`.
- Si se cambia una foto o un vídeo hay que rehacer su máscara. Sin máscara la imagen se queda quieta, no falla.
