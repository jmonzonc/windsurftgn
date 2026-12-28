import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/blog";
import { intlLocale, locales } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { isPost, POST_SLUGS, postPath, POSTS } from "@/lib/posts";
import { articleSchema, breadcrumbSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { headings, Markdown } from "@/components/blog/Markdown";
import { PostRow } from "@/components/blog/PostRow";
import { Rise } from "@/components/motion/Rise";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { Depth } from "@/components/ui/Depth";
import { Faq } from "@/components/ui/Faq";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { ItemCard } from "@/components/ui/ItemCard";
import { JsonLd } from "@/components/ui/JsonLd";

type Props = { params: Promise<{ locale: string; post: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((locale) => POST_SLUGS.map((post) => ({ locale, post })));

async function load(params: Props["params"]) {
  const { post } = await params;
  if (!isPost(post)) notFound();
  const page = await loadPage(params);
  return { ...page, article: await getArticle(post, page.locale), post: POSTS[post] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, article, post } = await load(params);
  return pageMetadata({ locale, path: postPath(article.slug), title: article.seoTitle, description: article.description, article: { ...post, alt: article.alt } });
}

export default async function Post({ params }: Props) {
  const { locale, dict, article, post } = await load(params);
  const t = dict.blog;
  const toc = headings(article.body);
  const at = POST_SLUGS.indexOf(article.slug);
  const next = [...POST_SLUGS.slice(at + 1), ...POST_SLUGS.slice(0, at)];
  const date = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long", timeZone: "UTC" }).format(new Date(post.updated));

  return (
    <>
      <article>
        <header data-barra="negra-lg" className="tela sobre-claro grid overflow-hidden bg-carpa lg:min-h-[min(82svh,860px)] lg:grid-cols-[1.25fr_1fr]">
          <div className="relative z-20 flex flex-col justify-center px-5 pb-12 pt-8 sm:px-8 lg:pb-12 lg:pl-[max(3.5rem,calc((100vw-1560px)/2+3.5rem))] lg:pr-0 lg:pt-[calc(var(--cabecera)+32px)]">
            <nav aria-label="Breadcrumb" className="mb-4 text-[0.95rem]">
              <ol className="flex flex-wrap items-center gap-x-2">
                <li><Link href={`/${locale}`} className="inline-block py-2 underline-offset-4 hover:underline">{dict.common.home}</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link href={`/${locale}/blog`} className="inline-block py-2 underline-offset-4 hover:underline">{dict.nav.blog}</Link></li>
              </ol>
            </nav>
            <h1 className="t-2 max-w-[20ch]"><Rise text={article.title} /></h1>
            <p className="entrada luego mt-5 max-w-[46ch]">{article.description}</p>
            <p className="luego mt-5 font-semibold">{SITE.name}, <time dateTime={post.updated}>{date}</time></p>
          </div>
          <div data-agua className="hondo relative z-10 order-first min-h-[52svh] lg:order-none lg:min-h-0">
            <Depth photo={{ ...post.photo, depth: undefined }} alt={article.alt} priority frame="corte-izq" sizes="(min-width: 1024px) max(50vw, 120vh), 140vw" />
          </div>
        </header>

        <div className="marco grid grid-cols-[minmax(0,1fr)] gap-10 pb-20 pt-12 lg:grid-cols-[minmax(0,17rem)_minmax(0,46rem)] lg:justify-center lg:gap-20 lg:pb-28 lg:pt-20">
          <nav aria-labelledby="indice" className="self-start max-lg:order-1 lg:sticky lg:top-28">
            <h2 id="indice" className="text-lg font-bold tracking-tight">{t.toc}</h2>
            <ul className="mt-3 border-l-2 border-negre/15">
              {toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="block py-2 pl-4 leading-snug text-grafit no-underline hover:text-negre hover:underline">{h.text}</a></li>)}
            </ul>
          </nav>
          <div className="max-lg:order-2">
            <div className="rounded-[28px] bg-arena p-6 sm:p-8">
              <h2 className="text-lg font-bold tracking-tight">{t.summary}</h2>
              <p className="mt-2 text-[1.15rem] font-medium leading-relaxed">{article.summary}</p>
            </div>
            <div className="mt-8 text-[1.12rem] leading-[1.7]">
              <Markdown body={article.body} locale={locale} />
            </div>
            <a href={`${SITE.whatsapp}?text=${encodeURIComponent(`${dict.planner.hello}. (${article.title})`)}`} target="_blank" rel="noreferrer" className="boton boton-carpa mt-10"><WhatsAppIcon />{t.ask}</a>
            {post.sources.length > 0 && (
              <aside className="mt-14 border-t-2 border-negre/15 pt-6 text-[0.98rem] text-grafit">
                <h2 className="text-lg font-bold tracking-tight text-negre">{t.sources}</h2>
                <ul className="mt-3 space-y-1">
                  {post.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener" className="inline-block py-1 underline underline-offset-4 hover:text-negre">{s.name}</a></li>)}
                </ul>
              </aside>
            )}
          </div>
        </div>

        {article.faq.length > 0 && (
          <section className="marco grid gap-8 pb-24 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:pb-32">
            <h2 data-m="titulo" className="t-2 self-start lg:sticky lg:top-28">{t.faq}</h2>
            <Faq items={article.faq} />
          </section>
        )}
      </article>

      <PlannerSection locale={locale} dict={dict} initial={post.planner ?? post.items[0]} />

      <section className="marco pt-(--aire)">
        <h2 data-m="titulo" className="t-2 mb-8 lg:mb-[calc(var(--u)*3.5)]">{t.related}</h2>
        <div data-m="sube" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {post.items.map((s, i) => <ItemCard key={s} slug={s} locale={locale} dict={dict} className={`aspect-[4/5] lg:aspect-auto lg:h-[min(66svh,560px)] ${i === 2 ? "sm:max-lg:col-span-2 sm:max-lg:aspect-[4/3]" : ""}`} sizes="(min-width: 1024px) max(48vw, 100vh), 150vw" />)}
        </div>
      </section>
      <PostRow slugs={next} title={t.more} locale={locale} dict={dict} />

      <JsonLd data={articleSchema(article, locale, dict)} />
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.blog, path: "/blog" }, { name: article.title, path: postPath(article.slug) }])} />
    </>
  );
}
