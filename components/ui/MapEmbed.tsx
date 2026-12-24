"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "./Icon";

type Props = { embed: string; title: string; load: string; note: string; className: string; children: ReactNode };

/** Foto del sitio con un botón que la cambia por el mapa. Google no recibe nada hasta entonces. */
export function MapEmbed({ embed, title, load, note, className, children }: Props) {
  const [on, setOn] = useState(false);
  return (
    <div data-agua={on ? undefined : ""} className={`sobre-oscuro group relative overflow-hidden bg-carbo ${className}`}>
      {on ? <iframe src={embed} title={title} className="absolute inset-0 h-full w-full border-0" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /> : children}
      {!on && (
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-4 gap-y-2 bg-linear-to-t from-negre/85 to-transparent p-4 pt-16 lg:p-5 lg:pt-20">
          <button type="button" onClick={() => setOn(true)} className="boton boton-carpa min-h-12! px-5!">
            <Icon name="pin" />
            {load}
          </button>
          <p className="min-w-0 flex-1 basis-40 text-[0.85rem] leading-snug text-white">{note}</p>
        </div>
      )}
    </div>
  );
}
