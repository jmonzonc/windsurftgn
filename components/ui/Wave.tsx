type Props = { className?: string; flip?: boolean };

/** Ola entre secciones. El color es el de la sección siguiente; el motor le da vida y la levanta con el scroll. */
export function Wave({ className = "", flip }: Props) {
  return (
    <svg data-ola viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" className={`pointer-events-none absolute z-10 inset-x-0 bottom-full -mb-px block h-[clamp(34px,5vw,84px)] w-full ${flip ? "-scale-x-100" : ""} ${className}`}>
      <path fill="currentColor" opacity=".4" d="M0 40C250 92 440 96 660 54C890 12 1160 4 1440 58V122H0Z" />
      <path fill="currentColor" d="M0 62C250 112 440 116 660 74C890 32 1160 24 1440 78V122H0Z" />
    </svg>
  );
}
