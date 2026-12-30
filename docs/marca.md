# Cambiar o revertir la marca

El cliente todavía valida la identidad «Vela y ola» en amarillo y negro. Para cambiarla:

1. **Colores**: `lib/brand.ts`. Alimenta el CSS (sustituye los valores de `@theme` en `app/globals.css`), el campo de viento, el visor 3D, el manifest y la barra del navegador. El texto sobre `carpa` es siempre `negre`: el par debe dar 4,5:1 como mínimo.
2. **Logo**: sustituir los SVG y PNG de `public/marca` con los mismos nombres, o cambiar las rutas en `lib/brand.ts`. El tamaño de la cabecera lo fija la altura, así que admite otra proporción.
3. **Favicon**: `app/icon.svg`, `app/favicon.ico` y `app/apple-icon.png`.
4. **Símbolo en la vela 3D**: constante `MARK` de `components/three/rig.ts` (un solo trazado de 512 × 512).
5. **Forma del cursor**: trazado `cursor-punta` en `components/motion/Motion.tsx`.
6. **Imágenes para redes**: `public/og/*.jpg`, llevan el logo y el lema incrustados.
7. **Lema**: `home.slogan` en `messages/*.json`.

Los archivos maestros están en el kit de marca del proyecto, no en este repositorio.
