import type { Photo, Slug } from "./catalog";
import { CATALOG } from "./catalog";

export const POST_SLUGS = [
  "aprender-windsurf",
  "viento-windsurf-tarragona",
  "actividades-acuaticas-tarragona",
  "kayak-playa-larga-cala-fonda",
  "wing-foil-o-windsurf",
  "excursion-fin-de-curso-tarragona",
] as const;
export type PostSlug = (typeof POST_SLUGS)[number];

type Post = {
  /** Fecha de la primera publicación y del último cambio de contenido (AAAA-MM-DD). */
  published: string;
  updated: string;
  photo: Photo;
  /** Fichas relacionadas. La primera es la que abre el planificador, salvo que haya `planner`. */
  items: Slug[];
  planner?: "grupo";
  sources: { name: string; url: string }[];
};

const RYA = { name: "RYA, Start Windsurfing", url: "https://www.rya.org.uk/training/courses/start-windsurfing-wsc" };
const VDWS = { name: "VDWS, Windsurfing Beginners", url: "https://www.vdws.de/en/courses/windsurfing" };
const SEA = { name: "SeaTemperature.info, Tarragona", url: "https://seatemperature.info/spain/tarragona-water-temperature.html" };

export const POSTS: Record<PostSlug, Post> = {
  "aprender-windsurf": {
    published: "2026-12-28",
    updated: "2026-12-28",
    photo: CATALOG.windsurf.photo,
    items: ["windsurf", "alquiler-windsurf", "wing-foil"],
    sources: [RYA, VDWS],
  },
  "viento-windsurf-tarragona": {
    published: "2026-12-28",
    updated: "2026-12-28",
    photo: { src: "/images/windsurf-salto.jpg", w: 1400, h: 933, focus: "50% 40%" },
    items: ["windsurf", "alquiler-windsurf", "alquiler-surf"],
    sources: [
      { name: "A. Cardona i Mercadé, Estudi climàtic de la vila de Torredembarra i del seu entorn (RACO)", url: "https://raco.cat/index.php/EstudisAltafulla/article/download/204774/290427" },
      SEA,
      { name: "betevé, La marinada", url: "https://beteve.cat/medi-ambient/marinada-vent-regula-calor-barcelona/" },
    ],
  },
  "actividades-acuaticas-tarragona": {
    published: "2026-12-28",
    updated: "2026-12-28",
    photo: CATALOG["big-paddle-surf"].photo,
    items: ["banana-boat", "alquiler-surf", "big-paddle-surf"],
    sources: [],
  },
  "kayak-playa-larga-cala-fonda": {
    published: "2026-12-28",
    updated: "2026-12-28",
    photo: CATALOG.kayak.photo,
    items: ["kayak", "alquiler-surf", "big-paddle-surf"],
    sources: [
      { name: "Tarragona Turisme, Guia de platges", url: "https://tarragonaturisme.cat/sites/default/files/2014-07/1889814288tgn_guiaplatgesdef13jul.pdf" },
      { name: "Enciclopèdia Catalana, La punta de la Móra", url: "https://www.enciclopedia.cat/historia-natural-dels-paisos-catalans/la-punta-de-la-mora" },
      { name: "Ajuntament de Tarragona, Àmbit mediambiental: litoral", url: "https://tarragona.cat/seguretat/guardia-urbana/pla-de-seguretat-local/ambit-mediambiental-litoral" },
      { name: "Costa Daurada, From Tarragona to Tamarit", url: "https://costadaurada.info/en/activities/beaches-and-coves/coastal-trails-and-route-proposals/2-from-tarragona-to-tamarit-the" },
      { name: "Puertos del Estado, balizamiento de playas", url: "https://www.puertos.es/es-es/BibliotecaV2/playas.pdf" },
    ],
  },
  "wing-foil-o-windsurf": {
    published: "2026-12-28",
    updated: "2026-12-28",
    photo: CATALOG["wing-foil"].photo,
    items: ["wing-foil", "windsurf", "alquiler-windsurf"],
    sources: [
      RYA,
      { name: "RYA, Learn to Wingsurf", url: "https://www.rya.org.uk/course-finder/learn-to-wingsurf/" },
      { name: "RYA, Wingfoiling First Flights", url: "https://www.rya.org.uk/training/courses/wingfoiling-first-flight-wgfoil" },
      { name: "surf-magazin, windsurf foiling or wing foiling", url: "https://www.surf-magazin.de/en/windsurfing/scene-and-events/take-off-speed-handling-windsurf-foiling-or-wing-foiling-the-duel/" },
      { name: "Surf Store, wing foiling vs windsurfing", url: "https://www.surf-store.com/posts/wing-foiling-vs-windsurfing-2026" },
    ],
  },
  "excursion-fin-de-curso-tarragona": {
    published: "2026-12-28",
    updated: "2026-12-28",
    photo: { src: "/images/grupo-playa.jpg", w: 1400, h: 1050, focus: "50% 80%" },
    items: ["big-paddle-surf", "banana-boat", "kayak"],
    planner: "grupo",
    sources: [SEA],
  },
};

export const postPath = (slug: PostSlug) => `/blog/${slug}`;
export const isPost = (v: string): v is PostSlug => (POST_SLUGS as readonly string[]).includes(v);
export const postsFor = (item: Slug) => POST_SLUGS.filter((p) => POSTS[p].items.includes(item));
