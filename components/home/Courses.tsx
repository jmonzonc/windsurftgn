import Link from "next/link";
import { ViewTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { CATALOG, COURSES, itemPath } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { ITEM_CLIP } from "@/lib/media";
import { Clip } from "@/components/motion/Clip";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { PriceTag } from "@/components/ui/Price";

const TONE = [
  { box: "sobre-claro bg-carpa text-negre", soft: "text-negre", button: "boton-negre" },
  { box: "sobre-oscuro bg-negre text-white", soft: "text-grafit-clar", button: "boton-carpa" },
  { box: "sobre-claro bg-arena text-negre", soft: "text-grafit", button: "boton-negre" },
];

/** Un curso por pantalla. En escritorio cada panel se posa sobre el anterior. */
export function Courses({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <div data-m="pila" className="bg-negre">
      {COURSES.map((slug, i) => {
        const t = dict.items[slug];
        const tone = TONE[i];
        const clip = slug === "windsurf" ? undefined : ITEM_CLIP[slug];
        return (
          <article key={slug} data-panel className="lg:tall:sticky lg:tall:top-0">
            <Link href={`/${locale}${itemPath(slug)}`} data-morfo data-dentro data-cursor={dict.common.view} className={`group relative grid overflow-hidden no-underline lg:h-svh lg:min-h-[600px] lg:grid-cols-[1fr_1.15fr] ${tone.box}`}>
              <div className="marco flex flex-col justify-center py-14 max-lg:order-last lg:pl-[max(3.5rem,calc((100vw-1560px)/2+3.5rem))] lg:pr-0">
                <h3 className="t-1 relative z-10 lg:-mr-[14vw]"><span className="escora">{t.name}</span></h3>
                <p className={`entrada mt-6 max-w-[34ch] ${tone.soft}`}>{t.short}</p>
                <p className="mt-6 text-xl font-bold"><PriceTag slug={slug} dict={dict} locale={locale} /></p>
                <p className={tone.soft}>{dict.places[CATALOG[slug].place].name}</p>
                <span className={`boton ${tone.button} mt-8 self-start`}>{t.h1}<Icon name="arrow" className="h-5 w-5 transition-transform duration-500 ease-racha group-hover:translate-x-1.5" /></span>
              </div>
              <ViewTransition name={`foto-${slug}`} share="foto" default="none">
                <div className="corte-izq grupo-foto relative min-h-[78vw] overflow-hidden sm:min-h-[60vw] lg:min-h-0">
                  {clip ? <Clip {...clip} /> : <Photo photo={CATALOG[slug].photo} alt={t.alt} className="respira" sizes="(min-width: 1024px) 56vw, 100vw" />}
                </div>
              </ViewTransition>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
