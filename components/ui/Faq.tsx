import type { Dictionary } from "@/lib/dictionary";
import { Icon } from "./Icon";

export function Faq({ items }: { items: Dictionary["faq"] }) {
  return (
    <div className="border-t border-petroli/20">
      {items.map((f) => (
        <details key={f.q} name="faq" className="group border-b border-petroli/20">
          <summary className="flex min-h-[64px] list-none items-center justify-between gap-6 py-5 text-lg font-semibold leading-snug transition-colors hover:text-llarga">
            {f.q}
            <Icon name="plus" className="h-6 w-6 text-llarga transition-transform duration-500 ease-racha group-open:rotate-[135deg]" />
          </summary>
          <p className="max-w-[65ch] pb-6 text-tinta-2">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
