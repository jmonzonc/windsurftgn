import type { Metadata } from "next";
import { getArticle } from "@/lib/blog";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { POST_SLUGS } from "@/lib/posts";
import { blogSchema, breadcrumbSchema } from "@/lib/schema";
import { PostCard } from "@/components/blog/PostCard";
import { Rise } from "@/components/motion/Rise";
import { JsonLd } from "@/components/ui/JsonLd";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/blog", title: dict.blog.seoTitle, description: dict.blog.seoDesc });
}

export default async function Blog({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const articles = await Promise.all(POST_SLUGS.map((s) => getArticle(s, locale)));
  return (
    <>
      <header data-barra="negra" className="tela sobre-claro bg-carpa pb-12 pt-[calc(var(--cabecera)+48px)] lg:pb-[calc(var(--u)*5)] lg:pt-[calc(var(--cabecera)+var(--u)*6)]">
        <div className="marco grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h1 className="t-1"><Rise text={dict.blog.h1} /></h1>
          <p className="entrada luego max-w-[44ch]">{dict.blog.lead}</p>
        </div>
      </header>
      <div className="marco grid gap-x-6 gap-y-14 pb-24 pt-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-20 lg:pb-32 lg:pt-16">
        {articles.map((a, i) => <PostCard key={a.slug} article={a} locale={locale} dict={dict} heading="h2" priority={i === 0} />)}
      </div>
      <JsonLd data={blogSchema(articles, locale, dict)} />
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.blog, path: "/blog" }])} />
    </>
  );
}
