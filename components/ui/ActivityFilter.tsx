"use client";

import { useState, type ReactNode } from "react";
import type { PlaceRef } from "@/lib/site";

type Option = { value: PlaceRef; label: string };

/** Las tarjetas llegan ya pintadas del servidor; aquí solo se ocultan las que no tocan. */
export function ActivityFilter({ label, options, cards }: { label: string; options: Option[]; cards: { key: string; place: PlaceRef; node: ReactNode }[] }) {
  const [on, setOn] = useState<PlaceRef>("ambas");
  const visible = cards.filter((c) => on === "ambas" || c.place === on);
  return (
    <>
      <div role="group" aria-label={label} className="mb-8 flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={on === o.value} onClick={() => setOn(o.value)} className={`min-h-[48px] rounded-full border-2 border-negre px-6 font-semibold transition-colors duration-300 ${on === o.value ? "bg-negre text-white" : "hover:bg-carpa"}`}>
            {o.label}
          </button>
        ))}
      </div>
      <ul data-m="sube" className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((c) => <li key={c.key}>{c.node}</li>)}
      </ul>
    </>
  );
}
