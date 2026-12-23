/** Separador de marca (marca/recursos/ola-divisor.svg). El color es el de la sección siguiente. */
export function Wave({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" className={`ola -mb-px block h-[clamp(36px,6vw,96px)] w-full overflow-hidden ${className}`}>
      <path fill="currentColor" d="M0 50C250 122 440 126 660 74C890 22 1160 14 1440 78V122H0Z" />
    </svg>
  );
}
