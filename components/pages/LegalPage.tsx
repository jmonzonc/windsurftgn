import type { LegalDictionary } from "@/lib/dictionary";
import { Rise } from "@/components/motion/Rise";

/** Los datos que faltan van entre [[…]] en los textos y aquí se ven marcados. */
const withGaps = (text: string) =>
  text.split(/(\[\[.+?\]\])/).map((part, i) =>
    part.startsWith("[[") ? <mark key={i} className="rounded bg-carpa px-1 text-negre">{part.slice(1, -1)}</mark> : part
  );

export function LegalPage({ doc, legal }: { doc: LegalDictionary["legal"]; legal: LegalDictionary }) {
  const gaps = JSON.stringify(doc).includes("[[");
  return (
    <article>
      <header data-barra="negra" className="sobre-claro bg-carpa pb-14 pt-[calc(var(--cabecera)+72px)] lg:pb-20 lg:pt-[calc(var(--cabecera)+130px)]">
        <div className="marco">
          <h1 className="t-1"><Rise text={doc.title} /></h1>
          <p className="luego mt-6 font-semibold">{legal.updated}</p>
        </div>
      </header>
      <div className="marco pb-24 pt-14">
      {gaps && <p className="mt-6 max-w-[70ch] rounded-xl bg-carpa px-4 py-3 font-medium">{legal.note}</p>}
      <div className="mt-12 max-w-[70ch] space-y-10">
        {doc.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-2xl">{s.h}</h2>
            {s.p.map((p) => <p key={p} className="mt-3 [overflow-wrap:anywhere]">{withGaps(p)}</p>)}
          </section>
        ))}
      </div>
      </div>
    </article>
  );
}
