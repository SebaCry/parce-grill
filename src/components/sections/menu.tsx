"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { CtaLink } from "@/components/ui/cta";
import { prefersReducedMotion } from "@/lib/gsap";
import { whatsappUrl } from "@/lib/links";
import { MENU, SITE } from "@/data/site";
import type { Dictionary, Locale } from "@/lib/i18n";

/**
 * La carta, una a la vez: cada plato llena la pantalla con su color. Es un
 * carrusel nativo (scroll-snap), así que el dedo, el trackpad y el teclado
 * funcionan sin código. El pedido se arma aquí y sale escrito a WhatsApp.
 * Va sin precios: cambian por plaza y por día, y viven al día en DoorDash.
 */
export function Menu({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const track = useRef<HTMLUListElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [cart, setCart] = useState<Record<string, number>>({});

  const item = MENU[current];
  const qty = cart[item.id] ?? 0;
  const lines = MENU.filter((m) => cart[m.id]).map((m) => `${cart[m.id]} × ${m.name}`);
  const total = Object.values(cart).reduce((a, b) => a + b, 0);
  // Sin nada sumado, el botón pide el plato que se está viendo.
  const message = `${dict.menu.message}\n${(lines.length ? lines : [`1 × ${item.name}`]).join("\n")}`;

  const add = (n: number) => setCart((c) => ({ ...c, [item.id]: Math.min(20, Math.max(0, (c[item.id] ?? 0) + n)) }));

  const go = (i: number) => {
    const el = track.current!;
    const to = Math.min(MENU.length - 1, Math.max(0, i));
    el.scrollTo({ left: to * el.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const onScroll = () => {
    const el = track.current!;
    // Cada plato sabe qué tan lejos está del centro: con eso gira y se aleja (CSS).
    const at = el.scrollLeft / el.clientWidth;
    Array.from(el.children).forEach((li, i) => (li as HTMLElement).style.setProperty("--o", String(Math.max(-1, Math.min(1, i - at)))));
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i === current || !MENU[i]) return;
    setCurrent(i);
    // La pestaña activa se mantiene a la vista en móvil, sin mover la página.
    const row = chips.current!;
    const chip = row.children[i] as HTMLElement;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  };

  const step = "grid size-11 place-items-center text-2xl font-bold disabled:opacity-40";
  const arrow =
    "absolute top-1/2 z-10 hidden size-14 -translate-y-1/2 place-items-center rounded-full bg-black/25 transition-colors hover:bg-black/45 disabled:invisible md:grid";

  return (
    <section
      // Sube un poco sobre el final de la película, que ya quedó de este color.
      id="carta"
      aria-labelledby="carta-title"
      style={{ backgroundColor: item.color }}
      className="relative flex min-h-svh flex-col overflow-hidden motion-safe:-mt-[32svh] text-white transition-[background-color] duration-500 max-md:pb-(--order-bar)"
    >
      <div aria-hidden="true" className="absolute top-1/2 left-1/2 size-[170vmax] -translate-1/2">
        <div className="size-full animate-rayos bg-[repeating-conic-gradient(rgb(255_255_255/0.07)_0_7.5deg,transparent_0_15deg)] [mask-image:radial-gradient(closest-side,#000_20%,transparent_60%)]" />
      </div>
      <div className="gutter relative flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pt-20">
        <h2 id="carta-title" className="text-(length:--step-title)">
          {dict.menu.title}
        </h2>
        <div ref={chips} className="relative -mx-(--gutter) flex gap-2 overflow-x-auto px-(--gutter) py-1 [scrollbar-width:none] max-md:w-screen md:mx-0 md:px-1">
          {MENU.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => go(i)}
              aria-current={i === current}
              className="min-h-11 shrink-0 rounded-full bg-black/20 px-4 text-sm font-bold transition-colors hover:bg-black/40 aria-[current=true]:bg-white aria-[current=true]:text-tinta"
            >
              {m.short}
              {cart[m.id] ? ` · ${cart[m.id]}` : ""}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex flex-1">
        <button type="button" onClick={() => go(current - 1)} disabled={current === 0} aria-label={dict.menu.prev} className={`${arrow} left-(--gutter)`}>
          <Chevron flip />
        </button>
        <button type="button" onClick={() => go(current + 1)} disabled={current === MENU.length - 1} aria-label={dict.menu.next} className={`${arrow} right-(--gutter)`}>
          <Chevron />
        </button>
        <ul
          ref={track}
          onScroll={onScroll}
          tabIndex={0}
          aria-label={dict.menu.title}
          className="flex w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]"
        >
          {MENU.map((m) => (
            <li key={m.id} className="relative flex w-full shrink-0 snap-center snap-always flex-col items-center pt-4 [--lejos:max(var(--o),-1*var(--o))]" style={{ "--o": 0 } as React.CSSProperties}>
              <h3 className="relative motion-safe:[transform:translateX(calc(var(--o)*(1-var(--lejos))*-80%))] text-[clamp(2.2rem,min(12vw,20svh),10.5rem)] leading-[1.05] tracking-[-0.03em]">{m.short}</h3>
              <div className="relative -mt-[2%] min-h-44 w-[min(86%,46rem)] md:-mt-[3.2%] flex-1 motion-safe:[transform:translateX(calc(var(--o)*(1-var(--lejos))*-80%))_scale(calc(1-var(--lejos)*0.55))_rotate(calc(var(--o)*50deg))]">
                {m.cut ? (
                  <Image
                    src={m.cut}
                    alt={m.name}
                    fill
                    sizes="(min-width: 768px) 740px, 86vw"
                    draggable={false}
                    className="object-contain"
                  />
                ) : (
                  // Sin foto de verdad no se pone la de otro plato.
                  <p className="grid size-full place-items-center text-center font-display text-(length:--step-display) leading-none">
                    {dict.menu.noPhoto}
                  </p>
                )}
              </div>
              <p className="gutter relative mt-4 max-w-2xl text-center text-balance md:max-w-5xl text-(length:--step-lead) leading-snug">
                {m.description[lang]}
                {m.tag && <strong className="block pt-1">{m.tag[lang]}</strong>}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="gutter relative flex flex-wrap items-center justify-center gap-2 py-5 sm:gap-3">
        <div className="flex items-center rounded-full bg-black/20">
          <button type="button" onClick={() => add(-1)} disabled={qty === 0} aria-label={`${dict.menu.remove} ${item.name}`} className={step}>
            −
          </button>
          <output aria-live="polite" className="min-w-6 text-center font-bold tabular-nums">
            {qty}
          </output>
          <button type="button" onClick={() => add(1)} aria-label={`${dict.menu.add} ${item.name}`} className={step}>
            +
          </button>
        </div>
        <CtaLink href={whatsappUrl(message)} external variant="papel">
          {dict.menu.whatsapp}
          {total > 0 && ` (${total})`}
        </CtaLink>
        <CtaLink href={SITE.doordash} external variant="borde" className="max-md:hidden">
          {dict.order.doordash}
        </CtaLink>
        <p className="w-full text-center text-sm">{lines.length ? lines.join(", ") : dict.menu.priceNote}</p>
      </div>
    </section>
  );
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-7 fill-none stroke-current stroke-[2.5] ${flip ? "-scale-x-100" : ""}`}>
      <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
