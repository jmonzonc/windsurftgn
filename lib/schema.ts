import type { Dictionary } from "./dictionary";
import type { Locale } from "./i18n";
import type { Article } from "./blog";
import { ALL_SLUGS, CATALOG, itemPath, rateLabel, type Slug } from "./catalog";
import { postPath, POSTS } from "./posts";
import { OPENING_HOURS, PLACES, SITE, type PlaceKey, type PlaceRef } from "./site";

const BUSINESS_ID = `${SITE.url}/#business`;
const placeId = (k: PlaceKey) => `${SITE.url}/#${k === "playa" ? "playa-larga" : "puerto-tarragona"}`;
const placeRefs = (p: PlaceRef) => (p === "ambas" ? [{ "@id": placeId("playa") }, { "@id": placeId("puerto") }] : { "@id": placeId(p) });

const address = (k: PlaceKey) => ({
  "@type": "PostalAddress",
  streetAddress: PLACES[k].street,
  postalCode: PLACES[k].postalCode,
  addressLocality: "Tarragona",
  addressRegion: "Catalunya",
  addressCountry: "ES",
});
const geo = (k: PlaceKey) => ({ "@type": "GeoCoordinates", latitude: PLACES[k].lat, longitude: PLACES[k].lng });

const hours = OPENING_HOURS.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes }));

const offers = (slug: Slug, dict: Dictionary, locale: Locale) =>
  CATALOG[slug].rates.map((r) => ({
    "@type": "Offer",
    name: `${dict.items[slug].name}, ${rateLabel(r, dict.units)}`,
    price: r.amount,
    priceCurrency: "EUR",
    url: `${SITE.url}/${locale}${itemPath(slug)}`,
    availableAtOrFrom: placeRefs(CATALOG[slug].place),
  }));

export function businessGraph(locale: Locale, dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "SportsActivityLocation"],
        "@id": BUSINESS_ID,
        name: SITE.name,
        description: dict.home.seoDesc,
        url: `${SITE.url}/${locale}`,
        telephone: SITE.phoneIntl,
        email: SITE.email,
        foundingDate: SITE.founded,
        priceRange: "20 € – 200 €",
        currenciesAccepted: "EUR",
        logo: `${SITE.url}/marca/icon-512.png`,
        image: ["base-playa-larga", "actividad-banana", "curso-windsurf"].map((n) => `${SITE.url}/images/${n}.jpg`),
        address: address("playa"),
        geo: geo("playa"),
        hasMap: PLACES.playa.maps,
        location: placeRefs("ambas"),
        openingHoursSpecification: hours,
        sameAs: [SITE.instagram, SITE.facebook, PLACES.playa.maps],
        areaServed: ["Tarragona", "Salou", "Cambrils", "Costa Daurada"].map((name) => ({ "@type": "Place", name })),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${dict.nav.escuela} · ${dict.nav.actividades}`,
          itemListElement: ALL_SLUGS.map((slug) => ({
            "@type": "Offer",
            url: `${SITE.url}/${locale}${itemPath(slug)}`,
            itemOffered: { "@type": "Service", name: dict.items[slug].name, description: dict.items[slug].seoDesc },
          })),
        },
      },
      ...(["playa", "puerto"] as const).map((k) => ({
        "@type": "SportsActivityLocation",
        "@id": placeId(k),
        name: `${SITE.name}, ${dict.places[k].name}`,
        description: dict.places[k].text,
        telephone: SITE.phoneIntl,
        image: `${SITE.url}${PLACES[k].image}`,
        address: address(k),
        geo: geo(k),
        hasMap: PLACES[k].maps,
        openingHoursSpecification: hours,
        parentOrganization: { "@id": BUSINESS_ID },
      })),
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        inLanguage: locale,
        publisher: { "@id": BUSINESS_ID },
      },
    ],
  };
}

export function itemSchema(slug: Slug, locale: Locale, dict: Dictionary) {
  const item = CATALOG[slug];
  const t = dict.items[slug];
  const base = {
    "@context": "https://schema.org",
    name: t.h1,
    description: t.seoDesc,
    url: `${SITE.url}/${locale}${itemPath(slug)}`,
    image: [item.photo, ...(item.extra ?? [])].map((p) => `${SITE.url}${p.src}`),
    provider: { "@id": BUSINESS_ID },
    ...(item.rates.length ? { offers: offers(slug, dict, locale) } : {}),
  };
  if (item.kind === "escuela")
    return {
      ...base,
      "@type": "Course",
      inLanguage: locale,
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Onsite", location: placeRefs(item.place) },
    };
  return { ...base, "@type": "Service", serviceType: t.name, areaServed: { "@type": "City", name: "Tarragona" }, availableChannel: { "@type": "ServiceChannel", serviceLocation: placeRefs(item.place), servicePhone: SITE.phoneIntl } };
}

const articleNode = (a: Article, locale: Locale) => {
  const url = `${SITE.url}/${locale}${postPath(a.slug)}`;
  const { published, updated, photo } = POSTS[a.slug];
  return {
    "@type": "BlogPosting",
    "@id": `${url}#articulo`,
    headline: a.title,
    description: a.description,
    url,
    image: `${SITE.url}${photo.src}`,
    datePublished: published,
    dateModified: updated,
    inLanguage: locale,
    author: { "@id": BUSINESS_ID },
    publisher: { "@id": BUSINESS_ID },
  };
};

export const blogSchema = (articles: Article[], locale: Locale, dict: Dictionary) => ({
  "@context": "https://schema.org",
  "@type": "Blog",
  "@id": `${SITE.url}/${locale}/blog#blog`,
  name: dict.blog.h1,
  description: dict.blog.seoDesc,
  url: `${SITE.url}/${locale}/blog`,
  inLanguage: locale,
  publisher: { "@id": BUSINESS_ID },
  blogPost: articles.map((a) => articleNode(a, locale)),
});

export function articleSchema(a: Article, locale: Locale, dict: Dictionary) {
  const post = POSTS[a.slug];
  const node = articleNode(a, locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...node,
        mainEntityOfPage: node.url,
        abstract: a.summary,
        wordCount: a.words,
        isPartOf: { "@id": `${SITE.url}/${locale}/blog#blog` },
        about: post.items.map((s) => ({ "@type": "Thing", name: dict.items[s].name, url: `${SITE.url}/${locale}${itemPath(s)}` })),
        ...(post.sources.length ? { citation: post.sources.map((s) => ({ "@type": "CreativeWork", name: s.name, url: s.url })) } : {}),
      },
      ...(a.faq.length
        ? [{ "@type": "FAQPage", "@id": `${node.url}#preguntas`, inLanguage: locale, mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }]
        : []),
    ],
  };
}

export const breadcrumbSchema = (locale: Locale, crumbs: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE.url}/${locale}${c.path}` })),
});

export const faqSchema = (dict: Dictionary, locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: locale,
  mainEntity: dict.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
