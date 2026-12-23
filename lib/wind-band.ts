export type WindDir = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";
export type WindPoint = { time: string; knots: number; gust: number | null; deg: number; dir: WindDir; temp: number };

const DIRS: WindDir[] = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export const toDir = (deg: number) => DIRS[Math.round(deg / 45) % 8];

export const windBand = (knots: number) => (knots < 6 ? "b0" : knots < 12 ? "b1" : knots < 21 ? "b2" : knots < 30 ? "b3" : "b4") as "b0" | "b1" | "b2" | "b3" | "b4";
