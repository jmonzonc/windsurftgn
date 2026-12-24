# Viento

- **Medido**: AEMET OpenData, estación 0042Y (Tarragona ciudad, 55 m de altitud, a unos 6 km de Playa Larga). Código en `lib/measured.ts`. Necesita `AEMET_API_KEY` en las variables de entorno de Vercel. Después de añadirla o cambiarla hay que volver a desplegar.
- **Previsión**: MET Norway, para Playa Larga y el puerto. Código en `lib/wind.ts`.

Sin clave, si AEMET falla o si el último dato tiene más de 3 horas, la web enseña solo la previsión.

AEMET publica `vv` (media de 10 minutos) y `vmax` (racha de la última hora) en m/s y `fint` en UTC. La nota legal pide citar la fuente y la hora del dato: no quitar esos textos. El consejo del simulador de la portada usa la previsión de Playa Larga, no el dato de la ciudad.
