import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CATALOG, formatPrice, type Slug } from "./catalog";
import type { Locale } from "./i18n";
import type { PostSlug } from "./posts";

const FIELDS = ["title", "seoTitle", "description", "summary", "alt"] as const;
export type Article = Record<(typeof FIELDS)[number], string> & { slug: PostSlug; body: string; faq: { q: string; a: string }[]; words: number };

/** {{windsurf.soloH}} → precio de esa tarifa; {{kayak.max}} → plazas. Un nombre que no existe rompe el build a propósito. */
function fill(text: string, locale: Locale, file: string) {
  return text.replace(/\{\{([\w-]+)\.(\w+)\}\}/g, (tag, slug: string, key: string) => {
    const item = CATALOG[slug as Slug];
    if (key === "max" && item?.max) return String(item.max);
    const rate = item?.rates.find((r) => r.unit === key);
    if (!rate) throw new Error(`${file}: ${tag} no está en el catálogo`);
    return formatPrice(rate.amount, locale);
  });
}

/** Lee content/blog/<slug>/<idioma>.md: cabecera, cuerpo y, tras <!-- faq -->, preguntas en ### . */
export async function getArticle(slug: PostSlug, locale: Locale): Promise<Article> {
  const file = `content/blog/${slug}/${locale}.md`;
  const raw = fill(await readFile(join(process.cwd(), file), "utf8"), locale, file);
  const [, head, rest] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (!head) throw new Error(`${file}: falta la cabecera`);
  const meta = Object.fromEntries(head.split("\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim()]));
  for (const f of FIELDS) if (!meta[f]) throw new Error(`${file}: falta ${f}`);
  const [body, questions = ""] = rest.split("<!-- faq -->");
  const faq = questions.split(/^### /m).slice(1).map((block) => {
    const cut = block.indexOf("\n");
    return { q: block.slice(0, cut).trim(), a: block.slice(cut).trim() };
  });
  return { ...(meta as Record<(typeof FIELDS)[number], string>), slug, body: body.trim(), faq, words: body.split(/\s+/).length };
}

export const anchor = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
