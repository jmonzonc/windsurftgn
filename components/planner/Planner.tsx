"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { ACTIVITIES, ALL_SLUGS, CATALOG, COURSES, estimate, formatPrice, rateLabel, type Slug } from "@/lib/catalog";
import { intlLocale, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";

type Choice = Slug | "grupo";
type Props = {
  locale: Locale;
  t: Dictionary["planner"];
  units: Dictionary["units"];
  onRequest: string;
  names: Record<Slug, string>;
  /** Textos en español para que el equipo entienda la reserva venga en el idioma que venga. */
  es: { t: Dictionary["planner"]; names: Record<Slug, string> };
  initial?: Choice;
};

const MAX_PEOPLE = 150;

export function Planner({ locale, t, units, onRequest, names, es, initial = "windsurf" }: Props) {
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
  const round = "flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-2 border-negre transition-colors duration-300 hover:bg-negre hover:text-white disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-current";
  const days = today ? Array.from({ length: 7 }, (_, i) => { const d = new Date(`${today}T12:00`); d.setDate(d.getDate() + i); return d; }) : [];
  const iso = (d: Date) => d.toLocaleDateString("sv-SE");
  const inStrip = days.some((d) => iso(d) === day);
  const part = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intlLocale[locale], o).format(d).replace(".", "");
  const choices: { value: Choice; label: string; src: string; focus?: string }[] = [
    ...[...COURSES, ...ACTIVITIES].map((s) => ({ value: s as Choice, label: names[s], src: CATALOG[s].photo.src, focus: CATALOG[s].photo.focus })),
    { value: "grupo", label: t.group, src: "/images/grupo-playa.jpg", focus: "50% 80%" },
  ];
  const picked = choices.find((c) => c.value === what)!;

  return (
    <form className="grid items-start gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-[calc(var(--u)*4.5)]" onSubmit={(e) => { e.preventDefault(); window.open(`${SITE.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener"); }}>
      <div className="grid gap-8">
        <fieldset>
          <legend className="mb-3 text-lg font-bold">{t.what}</legend>
          <div className="flex flex-wrap gap-2">
            {choices.map((c) => (
              <label key={c.value} className="group relative inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border-2 border-negre/15 bg-white py-1 pl-1 pr-3.5 text-[0.94rem] sm:min-h-[50px] sm:gap-2.5 sm:pr-4 sm:text-[0.98rem] font-semibold leading-tight transition-[background-color,border-color,color] duration-300 hover:border-negre has-checked:border-negre has-checked:bg-negre has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-negre">
                <input type="radio" name={`${id}w`} value={c.value} checked={what === c.value} onChange={() => setWhat(c.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                <span className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full bg-carbo-linia">
                  <Image src={c.src} alt="" fill sizes="120px" className="scale-[1.5] object-cover transition-transform duration-700 ease-racha group-hover:scale-[1.9]" style={{ objectPosition: c.focus }} />
                </span>
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-lg font-bold">{t.when}</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {(days.length ? days : Array.from({ length: 7 }, () => null)).map((d, i) => {
              const v = d ? iso(d) : "";
              const active = !!v && v === day;
              return (
                <button key={i} type="button" disabled={!d} aria-pressed={active} onClick={() => setDay(active ? "" : v)} className={`flex h-[72px] flex-col items-center justify-center rounded-2xl border-2 transition-colors duration-300 ${active ? "border-negre bg-negre text-carpa" : "border-negre/15 bg-white hover:border-negre"}`}>
                  <span className="sr-only">{d && part(d, { weekday: "long", day: "numeric", month: "long" })}</span>
                  <span aria-hidden="true" className="text-[0.9rem] leading-none">{d && part(d, { weekday: "short" })}</span>
                  <span aria-hidden="true" className="mt-1 text-[1.6rem] font-extrabold leading-none tabular-nums tracking-tight">{d?.getDate()}</span>
                </button>
              );
            })}
            <div className={`relative flex h-[72px] items-center justify-center rounded-2xl border-2 px-1 text-center text-[0.9rem] font-semibold leading-tight transition-colors duration-300 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 ${day && !inStrip ? "border-negre bg-negre text-carpa" : "border-negre/15 bg-white hover:border-negre"}`}>
              {day && !inStrip ? part(new Date(`${day}T12:00`), { day: "numeric", month: "short" }) : t.otherDay}
              <input type="date" aria-label={t.otherDay} min={today} value={day} onChange={(e) => setDay(e.target.value)} onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* sin selector nativo: se escribe */ } }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            </div>
          </div>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:gap-8">
          <div>
            <label htmlFor={`${id}p`} className="mb-3 block text-lg font-bold">{t.people}</label>
            <div className="flex items-center gap-2">
              <button type="button" className={round} onClick={() => step(-1)} disabled={people <= 1} aria-label={t.less}><Icon name="minus" /></button>
              <input id={`${id}p`} type="number" inputMode="numeric" min={1} max={MAX_PEOPLE} value={people} onChange={(e) => setPeople(Math.max(1, Math.min(MAX_PEOPLE, Math.round(Number(e.target.value)) || 1)))} className="w-[2.4ch] min-w-[84px] rounded-xl bg-transparent text-center text-[2.6rem] font-black leading-none tabular-nums tracking-tight [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
              <button type="button" className={round} onClick={() => step(1)} disabled={people >= MAX_PEOPLE} aria-label={t.more}><Icon name="plus" /></button>
            </div>
          </div>
          <div>
            <label htmlFor={`${id}n`} className="mb-3 block text-lg font-bold">{t.note}</label>
            <textarea id={`${id}n`} rows={2} maxLength={400} value={note} placeholder={t.notePh} onChange={(e) => setNote(e.target.value)} className="campo resize-y" />
          </div>
        </div>
      </div>

      <div className="sobre-oscuro billete text-white lg:sticky lg:top-[calc(var(--cabecera)+16px)]">
        <div data-agua className="relative h-[150px] overflow-hidden rounded-t-[28px] bg-carbo">
          <Image key={picked.src} src={picked.src} alt="" fill sizes="(min-width: 1024px) 42vw, 100vw" quality={82} data-capa="" className="asoma object-cover" style={{ objectPosition: picked.focus }} />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-negre via-negre/45 to-transparent" />
          <div className="absolute inset-x-6 bottom-3 sm:inset-x-8">
            <p className="text-[0.95rem] text-white/85">{t.ticket}</p>
            <p className="text-[clamp(1.4rem,calc(var(--u)*2.1),2.1rem)] font-extrabold leading-tight tracking-tight">{picked.label}</p>
          </div>
        </div>
        <div className="tela tela-negra billete-corte bg-negre px-6 pb-5 pt-4 sm:px-8">
          <div className="flex min-h-[64px] items-center justify-between gap-6" aria-live="polite">
            <p className="text-white/80">{total != null ? t.estimate : t.rates}</p>
            {total != null ? (
              <p className="text-[clamp(2.6rem,calc(var(--u)*4.4),4rem)] font-black leading-none tabular-nums tracking-tight text-carpa">{formatPrice(total, locale)}</p>
            ) : rates.length ? (
              <ul className="text-right leading-snug">
                {rates.map((r) => <li key={r.unit}><strong className="tabular-nums text-carpa">{formatPrice(r.amount, locale)}</strong> {rateLabel(r, units)}</li>)}
              </ul>
            ) : (
              <p className="text-xl font-bold text-carpa">{onRequest}</p>
            )}
          </div>
        </div>
        <div className="tela tela-negra rounded-b-[28px] bg-negre px-6 pb-6 pt-5 sm:px-8">
          <p className="mb-2 text-[0.95rem] text-white/80">{t.message}</p>
          <p className="whitespace-pre-line rounded-2xl rounded-tl-none bg-white p-4 leading-snug text-negre [overflow-wrap:anywhere]">{text}</p>
          <button type="submit" className="boton boton-carpa mt-4 w-full">
            <WhatsAppIcon />
            {t.send}
          </button>
          <p className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[0.85rem] text-white/75">
            <a className="enlace text-base" href={`mailto:${SITE.email}?subject=${encodeURIComponent(what === "grupo" ? t.group : names[what])}&body=${encodeURIComponent(text)}`}>{t.email}</a>
            <span className="min-w-0 flex-1 basis-48">{t.privacy}</span>
          </p>
        </div>
      </div>
    </form>
  );
}
