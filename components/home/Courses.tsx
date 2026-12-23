"use client";

import Link from "next/link";
import { useState, ViewTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { CATALOG, COURSES, itemPath, type CourseSlug } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { Photo } from "@/components/ui/Photo";
import { PriceTag } from "@/components/ui/Price";

type Props = { locale: Locale; common: Dictionary["common"]; places: Dictionary["places"]; items: Record<CourseSlug, { name: string; short: string; alt: string }> };

/** Lista de cursos: la foto cambia con el curso que se señala. En móvil cada curso lleva la suya. */
export function Courses({ locale, common, places, items }: Props) {
  const [on, setOn] = useState<CourseSlug>("windsurf");
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,1.05fr)] lg:gap-16">
      <ul className="grid content-start gap-10 lg:gap-0">
        {COURSES.map((slug) => (
          <li key={slug} className="lg:border-b lg:border-petroli/20 lg:first:border-t">
            <Link href={`/${locale}${itemPath(slug)}`} onMouseEnter={() => setOn(slug)} onFocus={() => setOn(slug)} className="group block no-underline lg:py-8">
              <div className="grupo-foto relative mb-5 aspect-[4/3] rounded-2xl lg:hidden">
                <Photo photo={CATALOG[slug].photo} alt={items[slug].alt} sizes="(min-width: 1024px) 1px, 100vw" />
              </div>
              <h3 className={`escora t-2 origin-left ${on === slug ? "lg:text-llarga" : ""}`}>{items[slug].name}</h3>
              <p className="mt-3 max-w-[46ch] text-tinta-2">{items[slug].short}</p>
              <p className="mt-3 font-semibold">
                <PriceTag slug={slug} dict={{ common }} locale={locale} />
                <span className="font-normal text-tinta-2">, {places[CATALOG[slug].place].name}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="relative hidden min-h-[560px] overflow-hidden rounded-3xl bg-petroli lg:block" aria-hidden="true">
        {COURSES.map((slug) => (
          <div key={slug} className={`absolute inset-0 transition-[clip-path,scale] duration-700 ease-racha ${on === slug ? "z-10 scale-100 [clip-path:inset(0)]" : "scale-105 [clip-path:inset(0_0_100%_0)]"}`}>
            {on === slug ? (
              <ViewTransition name={`foto-${slug}`} share="foto" default="none">
                <div className="absolute inset-0"><Photo photo={CATALOG[slug].photo} alt="" sizes="(min-width: 1024px) 50vw, 1px" /></div>
              </ViewTransition>
            ) : (
              <Photo photo={CATALOG[slug].photo} alt="" sizes="(min-width: 1024px) 50vw, 1px" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
