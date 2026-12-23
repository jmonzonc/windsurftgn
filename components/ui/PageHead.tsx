import type { ReactNode } from "react";

export function PageHead({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <header className="marco pb-12 pt-[calc(var(--cabecera)+clamp(36px,7vh,84px))] lg:pb-16">
      <h1 className="t-1 entra max-w-[17ch] origin-left">{title}</h1>
      <p className="entrada mt-6 max-w-[58ch] text-tinta-2">{lead}</p>
      {children}
    </header>
  );
}
