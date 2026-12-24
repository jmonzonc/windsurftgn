# Viento

- **Medido**: AEMET OpenData, estación 0042Y (Tarragona ciudad, 55 m de altitud, a unos 6 km de Playa Larga). Código en `lib/measured.ts`. Necesita `AEMET_API_KEY` en las variables de entorno de Vercel. Después de añadirla o cambiarla hay que volver a desplegar.
- **Previsión**: MET Norway, para Playa Larga y el puerto. Código en `lib/wind.ts`.

Sin clave, si AEMET falla o si el último dato es viejo, la web enseña solo la previsión. El límite es de 3 horas en la portada y de 6 en la página de viento (`MEASURED_HOURS` en `lib/wind-band.ts`), porque AEMET publica con retraso: el 24-12-2026 a las 01:34 UTC lo último era de las 22:00 UTC, y a las 09:58 UTC, de las 06:00 UTC. La página sale de caché y puede tener horas si no ha habido visitas, así que la previsión se recoloca en el navegador en la hora actual (`useUpcoming`). El motivo de que falte el dato medido queda en el registro de Vercel como «Viento medido no disponible».

AEMET publica `vv` (media de 10 minutos) y `vmax` (racha de la última hora) en m/s y `fint` en UTC. La nota legal pide citar la fuente y la hora del dato: no quitar esos textos. El consejo del simulador de la portada usa la previsión de Playa Larga, no el dato de la ciudad.
