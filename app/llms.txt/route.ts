import { ALL_SLUGS, CATALOG, formatPrice, itemPath, rateLabel } from "@/lib/catalog";
import { getArticle } from "@/lib/blog";
import { getDictionary } from "@/lib/dictionary";
import { localeNames, locales } from "@/lib/i18n";
import { POST_SLUGS, postPath } from "@/lib/posts";
import { PLACES, SITE } from "@/lib/site";

export const dynamic = "force-static";

/** Resumen en texto plano para asistentes de IA, generado del mismo catálogo que pinta la web. */
export async function GET() {
  const d = await getDictionary("en");
  const articles = await Promise.all(POST_SLUGS.map((s) => getArticle(s, "en")));
  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${d.home.seoDesc}`,
    "",
    `- Phone and WhatsApp: ${SITE.phoneIntl}`,
    `- Email: ${SITE.email}`,
    ...(["playa", "puerto"] as const).map((k) => `- ${d.places[k].name}: ${PLACES[k].street}, ${PLACES[k].postalCode} Tarragona, Spain (${PLACES[k].lat}, ${PLACES[k].lng})`),
    `- ${d.schedule.title}: ${d.schedule.week}. ${d.schedule.weekend}. ${d.schedule.winter}`,
    "",
    "## Courses, activities and prices",
    "",
    ...ALL_SLUGS.map((s) => {
      const rates = CATALOG[s].rates.map((r) => `${formatPrice(r.amount, "en")} ${rateLabel(r, d.units)}`).join("; ") || d.common.onRequest;
      return `- [${d.items[s].h1}](${SITE.url}/en${itemPath(s)}): ${d.items[s].short} ${rates}. ${d.places[CATALOG[s].place].name}.`;
    }),
    "",
    "## Guides",
    "",
    ...articles.map((a) => `- [${a.title}](${SITE.url}/en${postPath(a.slug)}): ${a.summary}`),
    "",
    "## Questions",
    "",
    ...d.faq.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Languages",
    "",
    ...locales.map((l) => `- [${localeNames[l]}](${SITE.url}/${l})`),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
