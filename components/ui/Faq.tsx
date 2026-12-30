import type { Dictionary } from "@/lib/dictionary";
import { Icon } from "./Icon";

export function Faq({ items }: { items: Dictionary["faq"] }) {
  return (
    <div data-m="sube" className="border-t-2 border-negre">
      {items.map((f) => (
        <details key={f.q} name="faq" className="group border-b-2 border-negre">
          <summary className="flex min-h-(--cabecera) list-none items-center justify-between gap-6 py-6 text-[clamp(1.25rem,1.1rem+0.7vw,1.8rem)] font-bold leading-tight tracking-tight">
            <span className="transition-[font-variation-settings,translate] duration-500 ease-racha group-hover:translate-x-3 group-hover:inclina">{f.q}</span>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-carpa transition-transform duration-700 ease-racha group-open:rotate-[135deg]"><Icon name="plus" className="h-6 w-6" /></span>
          </summary>
          <p className="max-w-[65ch] pb-8 text-lg text-grafit">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
