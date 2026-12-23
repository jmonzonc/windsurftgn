"use client";

import { useState } from "react";

/** Recorta los textos muy largos con un botón para leerlos enteros. */
export function Clamp({ text, more, less }: { text: string; more: string; less: string }) {
  const [open, setOpen] = useState(false);
  if (text.length < 340) return <p>{text}</p>;
  return (
    <>
      <p className={open ? "" : "line-clamp-6"}>{text}</p>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-[44px] font-semibold underline decoration-2 underline-offset-4">{open ? less : more}</button>
    </>
  );
}
