"use client";

import Image from "next/image";
import { useRef } from "react";
import GALLERY from "@/data/gallery.json";
import { CtaLink } from "@/components/ui/cta";
import { gsap, useGSAP } from "@/lib/gsap";
import { GALLERY_IDS, SITE } from "@/data/site";
import type { Dictionary } from "@/lib/i18n";

const BY_ID = new Map(GALLERY.map((g) => [g.id, g]));
const PHOTOS = GALLERY_IDS.map((id) => BY_ID.get(id)).filter((p): p is (typeof GALLERY)[number] => Boolean(p));
const HALF = Math.ceil(PHOTOS.length / 2);
const ROWS = [PHOTOS.slice(0, HALF), PHOTOS.slice(HALF)];

/** Dos tiras de fotos inclinadas que se cruzan con el scroll mientras la cámara se acerca. */
export function Gallery({ dict }: { dict: Dictionary }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(".wall", { scale: 0.86 }, { scale: 1.12, ease: "none", scrollTrigger: st });
        gsap.utils.toArray<HTMLElement>(".wall-row").forEach((row, i) => {
          gsap.fromTo(row, { xPercent: i ? -34 : 0 }, { xPercent: i ? 0 : -34, ease: "none", scrollTrigger: st });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="fotos" aria-labelledby="fotos-title" className="overflow-hidden bg-tinta py-20 text-white md:py-28">
      <div className="gutter relative z-10 flex flex-wrap items-end justify-between gap-6">
        <h2 id="fotos-title" className="text-(length:--step-display)">
          {dict.gallery.title}
        </h2>
        <CtaLink href={SITE.instagram} external variant="borde">
          {dict.gallery.follow}
        </CtaLink>
      </div>
      <div className="-rotate-4 py-14 md:py-20">
        <div className="wall space-y-3 md:space-y-5">
          {ROWS.map((row, i) => (
            <ul key={i} className="wall-row flex w-max gap-3 md:gap-5">
              {row.map((photo) => (
                <li key={photo.id}>
                  <Image
                    src={photo.src}
                    alt=""
                    width={photo.width}
                    height={photo.height}
                    sizes="(min-width: 768px) 45vw, 80vw"
                    className="h-[34svh] w-auto max-w-none md:h-[44svh]"
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
