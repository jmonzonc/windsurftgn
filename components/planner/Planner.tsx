"use client";

import { useEffect, useId, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { ACTIVITIES, ALL_SLUGS, CATALOG, COURSES, estimate, formatPrice, type Slug } from "@/lib/catalog";
import { intlLocale, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";

type Choice = Slug | "grupo";
type Props = {
  locale: Locale;
  t: Dictionary["planner"];
  units: Dictionary["units"];
  nav: Dictionary["nav"];
  onRequest: string;
  names: Record<Slug, string>;
  /** Textos en español para que el equipo entienda la reserva venga en el idioma que venga. */
  es: { t: Dictionary["planner"]; names: Record<Slug, string> };
  initial?: Choice;
};

const MAX_PEOPLE = 150;

export function Planner({ locale, t, units, nav, onRequest, names, es, initial = "windsurf" }: Props) {
  const id = useId();
  const [what, setWhat] = useState<Choice>(initial);
  const [day, setDay] = useState("");
  const [people, setPeople] = useState(initial === "grupo" ? 20 : 2);
  const [note, setNote] = useState("");
  const [today, setToday] = useState<string>();

  useEffect(() => {
    setToday(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" }));
    const q = new URLSearchParams(window.location.search).get("a");
    if (q && (q === "grupo" || ALL_SLUGS.includes(q as Slug))) setWhat(q as Choice);
  }, []);

  const compose = (d: Dictionary["planner"], n: Record<Slug, string>, l: Locale) => {
    const name = what === "grupo" ? d.group : n[what];
    const date = day ? new Intl.DateTimeFormat(intlLocale[l], { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${day}T12:00`)) : d.dayPending;
    const count = people === 1 ? d.one : d.many.replace("{n}", String(people));
    return `${d.hello}: ${name}, ${date}, ${count}`.replace(/\.?$/, ".");
  };
  const text = [
    compose(t, names, locale),
    note.trim(),
    locale === "es" || locale === "ca" ? "" : `(ES) ${compose(es.t, es.names, "es")}`,
  ].filter(Boolean).join("\n\n");

  const total = what === "grupo" ? null : estimate(what, people);
  const rates = what === "grupo" ? [] : CATALOG[what].rates;
  const step = (n: number) => setPeople((p) => Math.max(1, Math.min(MAX_PEOPLE, p + n)));
  const round = "flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-linia transition-colors hover:border-negre hover:bg-negre hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-current";

  return (
    <form className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14" onSubmit={(e) => { e.preventDefault(); window.open(`${SITE.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener"); }}>
      <div className="grid content-start gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${id}w`} className="mb-2 block font-semibold">{t.what}</label>
          <div className="relative">
            <select id={`${id}w`} value={what} onChange={(e) => setWhat(e.target.value as Choice)} className="campo cursor-pointer appearance-none pr-12 text-lg font-semibold">
              <optgroup label={nav.escuela}>{COURSES.map((s) => <option key={s} value={s}>{names[s]}</option>)}</optgroup>
              <optgroup label={nav.actividades}>{ACTIVITIES.map((s) => <option key={s} value={s}>{names[s]}</option>)}</optgroup>
              <option value="grupo">{t.group}</option>
            </select>
            <Icon name="chevron" className="pointer-events-none absolute right-4 top-4 h-5 w-5" />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}d`} className="mb-2 block font-semibold">{t.when}</label>
          <input id={`${id}d`} type="date" min={today} value={day} onChange={(e) => setDay(e.target.value)} className="campo" />
        </div>
        <div>
          <label htmlFor={`${id}p`} className="mb-2 block font-semibold">{t.people}</label>
          <div className="flex items-center gap-2">
            <button type="button" className={round} onClick={() => step(-1)} disabled={people <= 1} aria-label={t.less}><Icon name="minus" /></button>
            <input id={`${id}p`} type="number" inputMode="numeric" min={1} max={MAX_PEOPLE} value={people} onChange={(e) => setPeople(Math.max(1, Math.min(MAX_PEOPLE, Math.round(Number(e.target.value)) || 1)))} className="campo text-center text-lg font-bold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
            <button type="button" className={round} onClick={() => step(1)} disabled={people >= MAX_PEOPLE} aria-label={t.more}><Icon name="plus" /></button>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}n`} className="mb-2 block font-semibold">{t.note}</label>
          <textarea id={`${id}n`} rows={3} maxLength={400} value={note} placeholder={t.notePh} onChange={(e) => setNote(e.target.value)} className="campo resize-y" />
        </div>
      </div>

      <div className="sobre-oscuro flex flex-col rounded-[32px] bg-negre p-6 text-white sm:p-10">
        <div className="min-h-[92px]" aria-live="polite">
          <p className="text-white/80">{total != null ? t.estimate : t.rates}</p>
          {total != null ? (
            <p className="mt-1 text-[clamp(3rem,6vw,5rem)] font-black leading-none tabular-nums tracking-tight text-carpa">{formatPrice(total, locale)}</p>
          ) : rates.length ? (
            <ul className="mt-1 leading-snug">
              {rates.map((r) => <li key={r.unit}><strong className="tabular-nums text-carpa">{formatPrice(r.amount, locale)}</strong> {units[r.unit]}</li>)}
            </ul>
          ) : (
            <p className="mt-1 text-2xl font-bold text-carpa">{onRequest}</p>
          )}
        </div>
        <p className="mb-2 mt-6 text-white/80">{t.message}</p>
        <p className="flex-1 whitespace-pre-line rounded-2xl rounded-tl-none bg-white p-4 leading-snug text-negre [overflow-wrap:anywhere]">{text}</p>
        <button type="submit" className="boton boton-carpa mt-6 w-full">
          <WhatsAppIcon />
          {t.send}
        </button>
        <p className="mt-4 text-center">
          <a className="enlace" href={`mailto:${SITE.email}?subject=${encodeURIComponent(what === "grupo" ? t.group : names[what])}&body=${encodeURIComponent(text)}`}>{t.email}</a>
        </p>
        <p className="mt-4 text-center text-sm text-white/75">{t.privacy}</p>
      </div>
    </form>
  );
}
