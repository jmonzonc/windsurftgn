"use client";

import { useEffect, useState } from "react";

/** Quien tiene «reducir movimiento» en su sistema puede activar las animaciones, y al revés. */
export function MotionToggle({ on, off, onlyWhenReduced, className = "" }: { on: string; off: string; onlyWhenReduced?: boolean; className?: string }) {
  const [full, setFull] = useState(true);
  useEffect(() => {
    const read = () => setFull(document.documentElement.dataset.mov === "todo");
    read();
    window.addEventListener("mov", read);
    return () => window.removeEventListener("mov", read);
  }, []);
  if (onlyWhenReduced && full) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        document.documentElement.dataset.mov = full ? "menos" : "todo";
        window.dispatchEvent(new Event("mov"));
      }}
    >
      {full ? off : on}
    </button>
  );
}
