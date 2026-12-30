import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Slug } from "@/lib/catalog";
import { COURSES, itemPath } from "@/lib/catalog";
import { locales } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { ItemPage } from "@/components/pages/ItemPage";

type Props = { params: Promise<{ locale: string; curso: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((locale) => COURSES.map((curso) => ({ locale, curso })));

async function load(params: Props["params"]) {
  const { curso } = await params;
  const slug = (COURSES as readonly Slug[]).find((s) => s === curso);
  if (!slug) notFound();
  return { slug, ...(await loadPage(params)) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale, dict } = await load(params);
  const t = dict.items[slug];
  return pageMetadata({ locale, path: itemPath(slug), title: t.seoTitle, description: t.seoDesc });
}

export default async function Page({ params }: Props) {
  return <ItemPage {...await load(params)} />;
}
