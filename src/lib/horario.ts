import type { Shift } from "@/data/site";

/**
 * "Abierto ahora" de un truck. Va aparte de los componentes porque es lógica
 * con bordes (medianoche, fin de semana, zona horaria) y tiene su propia prueba:
 * `node scripts/test-horario.mjs`.
 */
export type Status =
  | { kind: "open"; close: number }
  | { kind: "later"; days: number; open: number };

/** Estado para un día (0 = domingo) y minuto del día, ya en la hora del truck. */
export function statusAt(schedule: Shift[], day: number, minute: number): Status | null {
  for (const s of schedule) {
    if (s.days.includes(day) && minute >= s.open && minute < s.close) {
      return { kind: "open", close: s.close };
    }
  }
  for (let days = 0; days < 7; days++) {
    const d = (day + days) % 7;
    const next = schedule
      .filter((s) => s.days.includes(d) && (days > 0 || s.open > minute))
      .sort((a, b) => a.open - b.open)[0];
    if (next) return { kind: "later", days, open: next.open };
  }
  return null;
}

const WEEKDAY: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Día y minuto actuales en la zona del truck, no en la del visitante. */
export function nowIn(timeZone: string, date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return { day: WEEKDAY[parts.weekday], minute: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** 1080 -> "6 PM", 1110 -> "6:30 PM", 1440 -> "12 AM". */
export function clock(minute: number) {
  const h24 = Math.floor(minute / 60) % 24;
  const m = minute % 60;
  const h = h24 % 12 || 12;
  return `${h}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h24 < 12 ? "AM" : "PM"}`;
}
