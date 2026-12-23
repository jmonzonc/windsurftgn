"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { Dictionary } from "@/lib/dictionary";
import { BRAND } from "@/lib/brand";
import { Rise } from "@/components/motion/Rise";
import { defaultLocale } from "@/lib/i18n";

type Texts = Dictionary["notFound"] & { nav: Dictionary["nav"]; home: string };

export function NotFoundView({ texts }: { texts: Record<string, Texts> }) {
  const p = useParams<{ locale?: string }>();
  const locale = p?.locale && p.locale in texts ? p.locale : defaultLocale;
  const t = texts[locale];
  return (
    <section data-barra="negra" className="tela sobre-claro bg-carpa">
      <div className="marco flex min-h-svh flex-col justify-center pb-20 pt-32">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={BRAND.simboloAnimado} alt="" width={160} height={160} className="mb-8 h-[clamp(96px,18svh,150px)] w-auto self-start" />
      <h1 className="t-1 max-w-[14ch]"><Rise text={t.title} /></h1>
      <p className="entrada luego mt-6">{t.text}</p>
      <ul className="mt-8 flex flex-wrap gap-3">
        <li><Link href={`/${locale}`} className="boton boton-negre">{t.home}</Link></li>
        {(["escuela", "actividades", "contacto"] as const).map((k) => <li key={k}><Link href={`/${locale}/${k}`} className="boton boton-linea">{t.nav[k]}</Link></li>)}
      </ul>
    </div>
    </section>
  );
}
