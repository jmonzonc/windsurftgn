import type { CSSProperties } from "react";

/** Texto de primera pantalla: cada palabra sale de su máscara. Se lee como una frase normal. */
export function Rise({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((w, i) => (
    <span key={`${w}${i}`}>
      {i > 0 && " "}
      <span className="sale"><span style={{ "--n": i + from } as CSSProperties}>{w}</span></span>
    </span>
  ));
}
