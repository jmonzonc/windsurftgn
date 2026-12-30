import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const vercelTools = process.env.VERCEL_ENV === "preview" ? " https://vercel.live" : "";

// Copias del proyecto en otra dirección: visibles, pero fuera de los buscadores
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const copy = !!host && !/(^|\.)windsurftarragona\.com$/.test(host);

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${vercelTools}`,
  `style-src 'self' 'unsafe-inline'${vercelTools}`,
  `img-src 'self' data: blob:${vercelTools}`,
  `font-src 'self'${vercelTools}`,
  `connect-src 'self'${dev ? " ws:" : ""}${vercelTools}`,
  `frame-src https://www.google.com https://maps.google.com${vercelTools}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const L = ":locale(es|ca|en|de|fr|ru)";
const legacyPhp: [string, string][] = [
  ["/:l(es|ca|en)/index.php", "/:l"],
  ["/index.php", "/"],
  ["/es/actividades.php", "/es/actividades"],
  ["/es/cursos_y_actividades.php", "/es/actividades"],
  ["/en/activities.php", "/en/actividades"],
  ["/ca/activitats.php", "/ca/actividades"],
  ["/es/temporada.php", "/es/contacto"],
  ["/en/season.php", "/en/contacto"],
  ["/es/como_llegar.php", "/es/contacto"],
  ["/en/how_to_get_here.php", "/en/contacto"],
  ["/en/contact_us.php", "/en/contacto"],
  ["/es/meteorologia.php", "/es/viento"],
  ["/:l(es|ca|en)/:rest*.php", "/:l"],
];

const moved: [string, string][] = [
  [`/${L}/escuela/surf`, "/:locale/actividades/alquiler-surf"],
  [`/${L}/escuela/paddle-surf`, "/:locale/actividades/alquiler-surf"],
  [`/${L}/escuela/wakesurf`, "/:locale/escuela/esqui-wake"],
  [`/${L}/escuela/:old(vela|catamaran|patin-catalan)`, "/:locale/escuela"],
  [`/${L}/actividades/aquamarina`, "/:locale/actividades/big-paddle-surf"],
  [`/${L}/actividades/donut`, "/:locale/actividades/banana-boat"],
];

const config: NextConfig = {
  poweredByHeader: false,
  // Las páginas que se regeneran en el servidor leen las entradas del blog del disco
  outputFileTracingIncludes: { "/**": ["./content/blog/**/*"] },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82], deviceSizes: [390, 640, 828, 1080, 1440, 1920, 2400], minimumCacheTTL: 2592000 },
  async redirects() {
    return [...legacyPhp, ...moved].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          ...(copy ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
      { source: "/:dir(images|marca|3d|og)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default config;
