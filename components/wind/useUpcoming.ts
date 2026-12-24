import type { WindPoint } from "@/lib/wind-band";
import { useEffect, useState } from "react";

const HOUR = 3600_000;

/** La página se sirve desde caché y puede tener horas: la previsión empieza siempre en la hora actual del visitante. */
export function useUpcoming(points: WindPoint[], hours: number) {
  const [from, setFrom] = useState(0);
  useEffect(() => {
    const check = () => {
      const next = points.findIndex((p) => Date.parse(p.time) + HOUR > Date.now());
      setFrom(next < 0 ? points.length : next);
    };
    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, [points]);
  return points.slice(from, from + hours);
}
