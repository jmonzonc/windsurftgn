import type { Dictionary } from "@/lib/dictionary";
import { CATALOG, COURSES, itemPath, type Slug } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { CLIPS } from "@/lib/media";
import { Panels } from "@/components/ui/Panels";
import { PriceTag, RateList } from "@/components/ui/Price";

/** Los tres cursos, uno por pantalla. En la página de escuela llevan todas las tarifas. */
export function Courses({ locale, dict, full }: { locale: Locale; dict: Dictionary; full?: boolean }) {
  return (
    <Panels
      heading={full ? "h2" : "h3"}
      cursor={dict.common.view}
      cta={(p) => ({ href: `/${locale}${itemPath(p.id as Slug)}`, label: dict.common.seeCourse })}
      items={COURSES.map((slug) => ({
        id: slug,
        morph: slug,
        title: dict.items[slug].name,
        text: dict.items[slug].short,
        photo: CATALOG[slug].photo,
        alt: dict.items[slug].alt,
        clip: slug === "esqui-wake" ? CLIPS.barco : undefined,
        cropped: slug === "wing-foil",
        body: (
          <>
            {full ? <RateList slug={slug} dict={dict} locale={locale} /> : <p className="text-xl font-bold"><PriceTag slug={slug} dict={dict} locale={locale} /></p>}
            <p className={full ? "mt-3 font-semibold" : ""}>{dict.places[CATALOG[slug].place].name}</p>
          </>
        ),
      }))}
    />
  );
}
