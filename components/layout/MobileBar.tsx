"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";

/** Barra fija de reserva en móvil. Aparece al pasar la primera pantalla y se aparta del planificador. */
export function MobileBar({ book, call }: { book: string; call: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => {
      const plan = document.getElementById("reserva")?.getBoundingClientRect();
      const covered = !!plan && plan.top < window.innerHeight * 0.8 && plan.bottom > 120;
      setOn(window.scrollY > window.innerHeight * 0.7 && !covered);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <div role="region" aria-label={book} className={`fixed inset-x-0 bottom-0 z-40 flex gap-2 sobre-oscuro bg-negre p-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_-10px_rgb(0_0_0/.3)] transition-[translate,visibility] duration-500 ease-racha sm:hidden ${on ? "visible translate-y-0" : "invisible translate-y-full"}`}>
      <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="boton boton-carpa flex-1 px-4">
        <WhatsAppIcon />
        {book}
      </a>
      <a href={SITE.phoneHref} aria-label={`${call} ${SITE.phone}`} className="boton w-[56px] border-2 border-carbo-linia px-0 text-carpa">
        <Icon name="phone" />
      </a>
    </div>
  );
}
