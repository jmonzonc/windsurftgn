import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import type { PostSlug } from "@/lib/posts";
import { getArticle } from "@/lib/blog";
import { PostCard } from "./PostCard";

/** Hasta tres entradas con enlace al blog. */
export async function PostRow({ slugs, title, locale, dict }: { slugs: readonly PostSlug[]; title: string; locale: Locale; dict: Dictionary }) {
  const articles = await Promise.all(slugs.slice(0, 3).map((s) => getArticle(s, locale)));
  if (!articles.length) return null;
  return (
    <section className="marco aire">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:mb-[calc(var(--u)*3.5)]">
        <h2 data-m="titulo" className="t-2 max-w-[18ch]">{title}</h2>
        <Link href={`/${locale}/blog`} className="enlace">{dict.blog.all}</Link>
      </div>
      <div data-m="sube" className={`grid gap-x-6 gap-y-12 sm:grid-cols-2 ${articles.length > 2 ? "lg:grid-cols-3" : ""}`}>
        {articles.map((a) => <PostCard key={a.slug} article={a} locale={locale} dict={dict} />)}
      </div>
    </section>
  );
}
