import type { ReactNode } from "react";
import Link from "next/link";
import { lexer, type Token, type Tokens } from "marked";
import type { Locale } from "@/lib/i18n";
import { anchor } from "@/lib/blog";

export const headings = (body: string) =>
  lexer(body).filter((t): t is Tokens.Heading => t.type === "heading" && t.depth === 2).map((t) => ({ id: anchor(t.text), text: t.text }));

const plain = (s: string) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[e] ?? "");

/** Pinta Markdown con los estilos de la web. El HTML incrustado se ignora y los enlaces internos llevan el idioma. */
export function Markdown({ body, locale }: { body: string; locale: Locale }) {
  const kids = (tokens?: Token[]): ReactNode => tokens?.map((t, i) => <Piece key={i} t={t} />);

  function Piece({ t }: { t: Token }): ReactNode {
    switch (t.type) {
      case "heading": {
        const h = t as Tokens.Heading;
        return h.depth === 2 ? <h2 id={anchor(h.text)} className="t-2 mt-14 lg:mt-[calc(var(--u)*5)] lg:text-[calc(var(--u)*3.1)]!">{kids(h.tokens)}</h2> : <h3 className="t-3 mt-9">{kids(h.tokens)}</h3>;
      }
      case "paragraph":
        return <p className="mt-5">{kids(t.tokens)}</p>;
      case "list": {
        const l = t as Tokens.List;
        const L = l.ordered ? "ol" : "ul";
        return (
          <L className={`mt-5 space-y-3 pl-6 marker:font-bold ${l.ordered ? "list-decimal" : "list-disc"}`}>
            {l.items.map((item, i) => <li key={i} className="pl-1">{kids(item.tokens)}</li>)}
          </L>
        );
      }
      case "table": {
        const table = t as Tokens.Table;
        return (
          <div className="relative mt-8 tabla overflow-x-auto rounded-[24px] bg-arena" tabIndex={0} role="region" aria-label={table.header.map((c) => c.text).join(", ")} data-lenis-prevent-touch>
            <table className="w-full min-w-[34rem] border-collapse text-left text-[1.02rem] leading-snug">
              <thead className="bg-negre text-white">
                <tr>{table.header.map((c, i) => <th key={i} scope="col" className="px-4 py-3.5 font-semibold first:pl-6 last:pr-6">{kids(c.tokens)}</th>)}</tr>
              </thead>
              <tbody>
                {table.rows.map((row, r) => (
                  <tr key={r} className="border-t-2 border-negre/10 first:border-0">
                    {row.map((c, i) => i === 0 ? <th key={i} scope="row" className="py-3.5 pl-6 pr-4 font-bold">{kids(c.tokens)}</th> : <td key={i} className="px-4 py-3.5 tabular-nums last:pr-6">{kids(c.tokens)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      case "strong":
        return <strong className="font-bold">{kids(t.tokens)}</strong>;
      case "em":
        return <em className="inclina not-italic">{kids(t.tokens)}</em>;
      case "link": {
        const { href, tokens } = t as Tokens.Link;
        if (href.startsWith("/")) return <Link href={`/${locale}${href}`} className="enlace">{kids(tokens)}</Link>;
        if (/^https:\/\//.test(href)) return <a href={href} target="_blank" rel="noopener" className="enlace">{kids(tokens)}</a>;
        return kids(tokens);
      }
      case "text":
      case "escape":
        return "tokens" in t && t.tokens ? kids(t.tokens) : plain((t as Tokens.Text).text);
      default:
        return null;
    }
  }

  return kids(lexer(body));
}
