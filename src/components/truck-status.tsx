"use client";

import { useEffect, useState } from "react";
import type { Location } from "@/data/site";
import type { Dictionary } from "@/lib/i18n";
import { clock, nowIn, statusAt } from "@/lib/horario";

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/**
 * "Abierto en Temecula, cierra a las 11 PM". Se calcula en el navegador, en la
 * hora del truck: el HTML estático sale con un texto que no depende del reloj y
 * se corrige al montar, así servidor y cliente no discuten en la hidratación.
 */
export function TruckStatus({
  dict,
  location,
  className = "",
}: {
  dict: Dictionary;
  location: Location;
  className?: string;
}) {
  const city = location.city;
  const [state, setState] = useState<{ open: boolean; text: string } | null>(null);

  useEffect(() => {
    const t = dict.status;
    const update = () => {
      const { day, minute } = nowIn(location.timeZone);
      const s = statusAt(location.schedule, day, minute);
      if (!s) return setState(null);
      if (s.kind === "open") return setState({ open: true, text: fill(t.open, { city, time: clock(s.close) }) });
      const key = s.days === 0 ? t.today : s.days === 1 ? t.tomorrow : t.later;
      const day2 = t.days[(day + s.days) % 7];
      setState({ open: false, text: fill(key, { city, time: clock(s.open), day: day2 }) });
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [dict, location, city]);

  return (
    <p className={`inline-flex items-center gap-2.5 ${className}`} aria-live="polite">
      <span
        aria-hidden="true"
        className={`size-2.5 shrink-0 rounded-full ${state?.open ? "animate-pulse-dot bg-[#3ddc84]" : "bg-current opacity-60"}`}
      />
      <span>{state?.text ?? fill(dict.status.fallback, { city })}</span>
    </p>
  );
}
