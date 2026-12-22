import { CtaLink } from "@/components/ui/cta";
import { TruckStatus } from "@/components/truck-status";
import { mapsUrl } from "@/lib/links";
import { LOCATIONS } from "@/data/site";
import type { Dictionary, Locale } from "@/lib/i18n";

/**
 * Una placa por sede. La de Utah no tiene dirección confirmada: va con borde
 * punteado y "por confirmar", nunca con una dirección inventada.
 */
export function Locations({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  return (
    <section id="donde-estamos" aria-labelledby="donde-title" className="bg-amarillo py-16 md:py-28">
      <div className="gutter">
        <h2 id="donde-title" className="text-(length:--step-display)">
          {dict.locations.title}
        </h2>

        <ul className="mt-10 grid gap-5 md:grid-cols-2 md:gap-7">
          {LOCATIONS.toSorted((a, b) => Number(b.verified) - Number(a.verified)).map((loc) => (
            <li
              key={loc.id}
              className={`flex flex-col rounded-3xl p-6 md:p-8 ${loc.verified ? "bg-tinta text-white" : "border-2 border-dashed border-tinta"}`}
            >
              <h3 className="text-(length:--step-title)">
                {loc.city}, {loc.region}
              </h3>

              {loc.schedule.length > 0 && (
                <TruckStatus dict={dict} location={loc} className="mt-3 text-sm font-semibold" />
              )}

              {loc.address ? (
                <>
                  <p className="mt-5 text-(length:--step-lead)">{loc.address}</p>
                  <dl className="mt-6">
                    <dt className="text-sm font-semibold">{dict.locations.hoursLabel}</dt>
                    {loc.hours.map((h) => (
                      <dd key={h.time} className="mt-1.5 flex flex-wrap justify-between gap-x-6 border-b border-white/20 pb-1.5">
                        <span>{h.days[lang]}</span>
                        <span className="font-semibold tabular-nums">{h.time}</span>
                      </dd>
                    ))}
                  </dl>
                  <CtaLink href={mapsUrl(loc.mapsQuery)} external className="mt-7 self-start">
                    {dict.locations.directions}
                  </CtaLink>
                </>
              ) : (
                <p className="mt-5">{dict.locations.soon}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
