import type { LegalDictionary } from "@/lib/dictionary";
import { Rise } from "@/components/motion/Rise";

/** Los datos que faltan van entre [[…]] en los textos. La frase que los lleva no se publica hasta que estén. */
const complete = (text: string) =>
  text.includes("[[") ? text.split(/(?<=\.)\s+/).filter((sentence) => !/\[\[|\]\]/.test(sentence)).join(" ") : text;

export function LegalPage({ doc, legal }: { doc: LegalDictionary["legal"]; legal: LegalDictionary }) {
  const gaps = JSON.stringify(doc).includes("[[");
  const sections = doc.sections.map((s) => ({ ...s, p: s.p.map(complete).filter(Boolean) })).filter((s) => s.p.length);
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
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-2xl">{s.h}</h2>
            {s.p.map((p) => <p key={p} className="mt-3 [overflow-wrap:anywhere]">{p}</p>)}
          </section>
        ))}
      </div>
      </div>
    </article>
  );
}
