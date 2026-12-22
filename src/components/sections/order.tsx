import Image from "next/image";
import { CtaLink } from "@/components/ui/cta";
import { whatsappUrl } from "@/lib/links";
import { SITE } from "@/data/site";
import type { Dictionary } from "@/lib/i18n";

export function Order({ dict }: { dict: Dictionary }) {
  return (
    <section id="pedir" aria-labelledby="pedir-title" className="overflow-hidden bg-rojo py-16 text-white md:py-28">
      <div className="gutter grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 id="pedir-title" className="text-[clamp(3rem,9vw,8rem)]">
            {dict.order.title}
          </h2>
          <p className="mt-10 max-w-md text-(length:--step-lead)">{dict.order.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink href={SITE.doordash} external variant="tinta">
              {dict.order.doordash}
            </CtaLink>
            <CtaLink href={whatsappUrl(dict.order.whatsappText)} external variant="papel">
              {dict.order.whatsapp}
            </CtaLink>
          </div>
          <p className="mt-8 text-(length:--step-lead)">
            {dict.order.call}{" "}
            <a href={`tel:${SITE.phone}`} className="inline-block py-1 font-bold underline decoration-2 underline-offset-4 hover:text-amarillo">
              {SITE.phoneDisplay}
            </a>
          </p>
        </div>

        <div>
          <Image
            src="/packaging.webp"
            alt=""
            width={1024}
            height={1024}
            sizes="(min-width: 768px) 40vw, 90vw"
            className="h-auto w-full rounded-3xl"
          />
        </div>
      </div>
    </section>
  );
}
