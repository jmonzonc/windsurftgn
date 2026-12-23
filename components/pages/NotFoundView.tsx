"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { Dictionary } from "@/lib/dictionary";
import { defaultLocale } from "@/lib/i18n";

type Texts = Dictionary["notFound"] & { nav: Dictionary["nav"]; home: string };

export function NotFoundView({ texts }: { texts: Record<string, Texts> }) {
  const p = useParams<{ locale?: string }>();
  const locale = p?.locale && p.locale in texts ? p.locale : defaultLocale;
  const t = texts[locale];
  return (
    <section className="marco pb-28 pt-[calc(var(--cabecera)+72px)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marca/simbolo-animado.svg" alt="" width={160} height={160} className="mb-8 h-36 w-36" />
      <h1 className="t-1 entra max-w-[14ch] origin-left">{t.title}</h1>
      <p className="entrada mt-6 text-tinta-2">{t.text}</p>
      <ul className="mt-8 flex flex-wrap gap-3">
        <li><Link href={`/${locale}`} className="boton boton-carpa">{t.home}</Link></li>
        {(["escuela", "actividades", "contacto"] as const).map((k) => <li key={k}><Link href={`/${locale}/${k}`} className="boton boton-linea">{t.nav[k]}</Link></li>)}
      </ul>
    </section>
  );
}
