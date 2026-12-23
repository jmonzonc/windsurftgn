/** Separador de marca con dos olas a distinta velocidad. El color es el de la sección siguiente. */
export function Wave({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" className={`ola -mb-px block h-[clamp(48px,8vw,130px)] w-full overflow-hidden ${className}`}>
      <path fill="currentColor" opacity=".35" d="M0 30C250 102 440 106 660 54C890 2 1160 -6 1440 58V122H0Z" />
      <path fill="currentColor" d="M0 50C250 122 440 126 660 74C890 22 1160 14 1440 78V122H0Z" />
    </svg>
  );
}
