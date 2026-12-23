import type { LegalDictionary } from "@/lib/dictionary";

/** Los datos que faltan van entre [[…]] en los textos y aquí se ven marcados. */
const withGaps = (text: string) =>
  text.split(/(\[\[.+?\]\])/).map((part, i) =>
    part.startsWith("[[") ? <mark key={i} className="rounded bg-carpa px-1 text-petroli">{part.slice(1, -1)}</mark> : part
  );

export function LegalPage({ doc, legal }: { doc: LegalDictionary["legal"]; legal: LegalDictionary }) {
  const gaps = JSON.stringify(doc).includes("[[");
  return (
    <article className="marco pb-24 pt-[calc(var(--cabecera)+48px)] lg:pt-[calc(var(--cabecera)+80px)]">
      <h1 className="t-2">{doc.title}</h1>
      <p className="mt-4 text-tinta-2">{legal.updated}</p>
      {gaps && <p className="mt-6 max-w-[70ch] rounded-xl bg-carpa px-4 py-3 font-medium">{legal.note}</p>}
      <div className="mt-12 max-w-[70ch] space-y-10">
        {doc.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-2xl">{s.h}</h2>
            {s.p.map((p) => <p key={p} className="mt-3 [overflow-wrap:anywhere]">{withGaps(p)}</p>)}
          </section>
        ))}
      </div>
    </article>
  );
}
