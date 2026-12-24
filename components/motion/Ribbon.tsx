type Props = { items: string[]; dir?: 1 | -1; className?: string; textClass?: string };

/** Cinta continua. Decorativa: los mismos nombres están enlazados en la página. */
export function Ribbon({ items, dir = 1, className = "", textClass = "t-2" }: Props) {
  const row = (k: number) => (
    <span key={k} className="flex shrink-0 items-center">
      {items.map((t) => (
        <span key={t} className={`inclina flex items-center whitespace-nowrap font-extrabold tracking-tight ${textClass}`}>
          {t}
          <svg viewBox="0 0 60 24" className="mx-[0.45em] h-[0.34em] w-auto" aria-hidden="true"><path d="M2 8c11 13 19 13 29 5s15-7 27-1" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className={`overflow-clip ${className}`} aria-hidden="true">
      <div className="cinta" data-cinta={dir}>{Array.from({ length: items.length > 2 ? 4 : 16 }, (_, k) => row(k))}</div>
    </div>
  );
}
