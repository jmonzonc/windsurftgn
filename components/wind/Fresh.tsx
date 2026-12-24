"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";

/** La página se sirve desde caché: si el dato ha envejecido mientras tanto, no se enseña como actual. */
export function Fresh({ time, hours, fallback = null, children }: { time: string; hours: number; fallback?: ReactNode; children: ReactNode }) {
  const [old, setOld] = useState(false);
  useEffect(() => {
    const check = () => setOld(Date.now() - Date.parse(time) > hours * 3600_000);
    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, [time, hours]);
  return old ? fallback : children;
}
