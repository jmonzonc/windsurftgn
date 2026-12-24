"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";

const MAX_AGE = 3 * 3600_000;

/** La página se sirve desde caché: si el dato ha envejecido mientras tanto, no se enseña como actual. */
export function Fresh({ time, children }: { time: string; children: ReactNode }) {
  const [old, setOld] = useState(false);
  useEffect(() => {
    const check = () => setOld(Date.now() - Date.parse(time) > MAX_AGE);
    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, [time]);
  return old ? null : children;
}
