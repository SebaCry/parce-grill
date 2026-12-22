"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { CtaLink } from "@/components/ui/cta";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { SITE } from "@/data/site";
import type { Dictionary, Locale } from "@/lib/i18n";
import { NAV } from "@/lib/links";

/**
 * Sin barra de fondo: el logo, la botonera y el botón flotan como piezas
 * sueltas, cada una con su propio fondo, para leerse igual sobre la foto, los
 * colores de la carta o el blanco.
 */
export function SiteHeader({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const other: Locale = lang === "es" ? "en" : "es";

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      // Se esconde al bajar y vuelve al subir: al bajar se está leyendo, al
      // subir se está buscando algo.
      const show = gsap.quickTo(ref.current, "yPercent", { duration: 0.4, ease: "power3.out" });
      const trigger = ScrollTrigger.create({
        start: "top -120",
        end: "max",
        onUpdate: (self) => show(self.direction === 1 ? -130 : 0),
        onLeaveBack: () => show(0),
      });
      return () => trigger.kill();
    },
    { scope: ref },
  );

  return (
    <header ref={ref} className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="gutter flex h-16 items-center justify-between gap-4 md:h-20">
        <a href={`/${lang}`} className="pointer-events-auto shrink-0" aria-label={SITE.name}>
          <Image src="/logo.png" alt="" width={56} height={56} loading="eager" className="size-11 rounded-full md:size-14" />
        </a>

        <nav
          aria-label={dict.footer.nav}
          className="pointer-events-auto hidden items-center gap-1 rounded-full bg-papel p-1 text-tinta md:flex"
        >
          {NAV.map((item) => (
            <a
              key={item.key}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-tinta hover:text-white"
            >
              {dict.nav[item.key]}
            </a>
          ))}
          <a
            href={`/${other}`}
            hrefLang={other}
            aria-label={dict.a11y.switchTo}
            className="rounded-full px-3 py-2 text-sm font-bold uppercase transition-colors hover:bg-tinta hover:text-white"
          >
            {other}
          </a>
        </nav>

        <CtaLink href={SITE.doordash} external variant="papel" className="pointer-events-auto max-md:hidden">
          {dict.nav.order}
        </CtaLink>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="nav-movil"
          className="pointer-events-auto flex size-12 items-center justify-center rounded-full bg-papel text-tinta md:hidden"
        >
          <span className="sr-only">{open ? dict.nav.menuClose : dict.nav.menuOpen}</span>
          <span aria-hidden="true" className="relative block h-3 w-5">
            <span
              className={`absolute inset-x-0 top-0 h-0.5 bg-tinta transition-transform duration-300 ${open ? "translate-y-[5px] rotate-45" : ""}`}
            />
            <span
              className={`absolute inset-x-0 bottom-0 h-0.5 bg-tinta transition-transform duration-300 ${open ? "-translate-y-[5px] -rotate-45" : ""}`}
            />
          </span>
        </button>
      </div>

      <nav
        id="nav-movil"
        aria-label={dict.footer.nav}
        hidden={!open}
        className="pointer-events-auto mx-(--gutter) rounded-3xl bg-papel p-3 text-tinta shadow-xl md:hidden"
      >
        <ul>
          {NAV.map((item) => (
            <li key={item.key}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-4 py-3 font-display text-2xl hover:bg-amarillo"
              >
                {dict.nav[item.key]}
              </a>
            </li>
          ))}
          <li>
            <a
              href={`/${other}`}
              hrefLang={other}
              className="block rounded-2xl px-4 py-3 text-base font-semibold hover:bg-amarillo"
            >
              {dict.a11y.switchTo}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
