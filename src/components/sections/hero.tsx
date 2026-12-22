"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { CtaLink } from "@/components/ui/cta";
import { TruckStatus } from "@/components/truck-status";
import { LOCATIONS, MENU } from "@/data/site";
import { TOMAS } from "@/lib/tomas";
import type { Dictionary } from "@/lib/i18n";
import type { BrasaScene } from "@/lib/brasa-scene";

const temecula = LOCATIONS.find((l) => l.id === "temecula")!;

/** Lado del texto en cada toma, al revés del `sx` de la cámara. En vertical va abajo. */
const SIDE = TOMAS.slice(1, -1).map((t) => (t.sx > 0 ? "landscape:items-start landscape:text-left" : "landscape:items-end landscape:text-right"));

/**
 * La portada es una película en 3D que avanza con el scroll: la cámara sale del
 * queso, se aleja hasta mostrar las manos, y al final se mete en la hamburguesa
 * y sale en la carta. El guion de cámara está en lib/tomas.ts, el de los textos
 * en `dict.film`, y van uno a uno.
 */
export function Hero({ dict }: { dict: Dictionary }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BrasaScene | null>(null);
  const progress = useRef(0);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    let disposed = false;
    let io: IntersectionObserver | undefined;
    // Con mala señal el modelo tarda: a los 3 s entra una imagen fija de la misma
    // toma. Es también lo que queda si el equipo no puede con el 3D.
    let waited = false;
    const wait = setTimeout(() => {
      waited = true;
      setStill(true);
    }, 3000);
    import("@/lib/brasa-scene")
      .then(({ createBrasaScene }) =>
        createBrasaScene(canvas.current!, {
          motion: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          word: "PARCE",
          wordFont: getComputedStyle(root.current!).getPropertyValue("--font-dela"),
          flashColor: MENU[0].color,
        }),
      )
      .then((s) => {
        clearTimeout(wait);
        if (disposed) return s.dispose();
        if (waited) s.skipIntro();
        scene.current = s;
        s.setProgress(progress.current);
        setReady(true);
        io = new IntersectionObserver(([e]) => s.setVisible(e.isIntersecting));
        io.observe(root.current!);
      })
      .catch((err) => {
        console.warn("3D no disponible:", err);
        if (!disposed) setStill(true);
      });
    return () => {
      disposed = true;
      clearTimeout(wait);
      io?.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const last = TOMAS.length - 1;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              progress.current = self.progress * last;
              scene.current?.setProgress(progress.current);
            },
          },
        });
        // Los textos viajan como la cámara: llegan de lejos y pasan de largo.
        tl.to(".film-open", { autoAlpha: 0, scale: 1.25, duration: 0.3, ease: "power1.in" }, 0.1);
        gsap.utils.toArray<HTMLElement>(".film-beat").forEach((el, i) => {
          const at = i + 1;
          tl.fromTo(el, { autoAlpha: 0, scale: 0.72 }, { autoAlpha: 1, scale: 1, duration: 0.26, ease: "power2.out" }, at - 0.34);
          tl.to(el, { autoAlpha: 0, scale: 1.5, duration: 0.26, ease: "power2.in" }, at + 0.12);
        });
        tl.set({}, {}, last);
      });
    },
    { scope: root },
  );

  return (
    <section
      id="inicio"
      ref={root}
      aria-labelledby="hero-title"
      className="relative bg-tinta text-white motion-safe:h-[720svh]"
    >
      <div className="relative motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-svh bg-[radial-gradient(ellipse_at_50%_55%,#7a1c06,#1a0805_60%)]">
          {still && (
            <picture>
              <source media="(orientation: portrait)" srcSet="/models/portada-vertical.webp" />
              <img src="/models/portada.webp" alt="" className="absolute inset-0 size-full object-cover" />
            </picture>
          )}
          <canvas
            ref={canvas}
            role="img"
            aria-label={dict.a11y.film}
            className={`relative size-full transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}
          />
        </div>

        <div className="film-open gutter relative flex h-svh flex-col justify-between pt-20 pb-[calc(var(--order-bar)+1.25rem)] md:pt-24 md:pb-12">
          <p className="pointer-events-none -rotate-6 self-center portrait:absolute portrait:bottom-[calc(50%+56vw)] md:portrait:bottom-[calc(50%+50vw)] font-script text-[clamp(2.6rem,6vw,5.5rem)] leading-none text-white landscape:mr-[46%]">
            {dict.hero.greeting}
          </p>
          <div className="mt-auto flex flex-col items-center gap-4 text-center md:flex-row md:items-end md:justify-between md:text-left">
            <div>
              <TruckStatus dict={dict} location={temecula} className="text-sm font-semibold" />
              <h1 id="hero-title" className="mt-2 text-(length:--step-hero)">
                {dict.hero.title}
              </h1>
            </div>
            <div className="flex flex-col items-center gap-3 md:items-end">
              <CtaLink href="#carta" className="max-md:hidden">
                {dict.hero.cta}
              </CtaLink>
              <p className="text-sm font-semibold motion-reduce:hidden">{dict.hero.scroll}</p>
            </div>
          </div>
        </div>

        <ol className="motion-reduce:space-y-12 motion-reduce:py-16">
          {dict.film.map((beat, i) => (
            <li
              key={beat.title}
              className={`film-beat gutter pointer-events-none flex flex-col items-center gap-5 text-center md:gap-7 motion-safe:invisible motion-safe:absolute motion-safe:inset-0 motion-safe:justify-end motion-safe:pb-[calc(var(--order-bar)+2rem)] landscape:motion-safe:justify-center landscape:motion-safe:pb-0 ${SIDE[i]}`}
            >
              <h2 className="max-w-[8em] text-(length:--step-display) [text-shadow:0_2px_24px_rgb(18_8_6/0.75)]">{beat.title}</h2>
              <p className="max-w-[24rem] text-(length:--step-lead) leading-snug font-medium [text-shadow:0_1px_12px_rgb(18_8_6/0.95)]">
                {beat.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
