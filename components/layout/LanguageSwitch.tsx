"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localeNames, locales, type Locale } from "@/lib/i18n";
import { Icon } from "@/components/ui/Icon";

export const useLocalePath = (locale: Locale) => {
  const pathname = usePathname() ?? `/${locale}`;
  return (target: Locale) => `/${target}${pathname.replace(new RegExp(`^/${locale}(?=/|$)`), "")}`;
};

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const to = useLocalePath(locale);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      ref.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-label={`${label}: ${localeNames[locale]}`} onClick={() => setOpen(!open)} className="flex min-h-[44px] items-center gap-1 rounded-full px-3 font-semibold uppercase transition-colors hover:bg-white/15">
        {locale}
        <Icon name="chevron" className={`h-4 w-4 transition-transform duration-300 ease-racha ${open ? "rotate-180" : ""}`} />
      </button>
      <ul className={`absolute right-0 top-full mt-2 min-w-[180px] origin-top-right rounded-3xl bg-carpa p-2 text-negre sobre-claro shadow-[0_18px_50px_-12px_rgb(0_0_0/.35)] transition duration-300 ease-racha ${open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"}`}>
        {locales.map((l) => (
          <li key={l}>
            <Link href={to(l)} hrefLang={l} lang={l} prefetch={false} onClick={() => setOpen(false)} aria-current={l === locale ? "true" : undefined} className={`flex min-h-[44px] items-center rounded-xl px-4 no-underline transition-colors ${l === locale ? "bg-negre text-white" : "hover:bg-negre/10"}`}>
              {localeNames[l]}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
