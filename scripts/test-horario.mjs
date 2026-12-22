// Prueba de src/lib/horario.ts. Node 24 quita los tipos al importar .ts.
//   node scripts/test-horario.mjs
import assert from "node:assert/strict";
import { statusAt, nowIn, clock } from "../src/lib/horario.ts";

// El horario de Temecula: domingo a viernes 6-11 PM, sábado 8 PM-12 AM.
const T = [
  { days: [0, 1, 2, 3, 4, 5], open: 1080, close: 1380 },
  { days: [6], open: 1200, close: 1440 },
];
const h = (hh, mm = 0) => hh * 60 + mm;

assert.deepEqual(statusAt(T, 1, h(19)), { kind: "open", close: 1380 });
assert.deepEqual(statusAt(T, 1, h(17, 59)), { kind: "later", days: 0, open: 1080 });
assert.deepEqual(statusAt(T, 1, h(23)), { kind: "later", days: 1, open: 1080 }, "cierra a las 11 en punto");
assert.deepEqual(statusAt(T, 5, h(23, 30)), { kind: "later", days: 1, open: 1200 }, "viernes noche -> sábado a las 8");
assert.deepEqual(statusAt(T, 6, h(23, 59)), { kind: "open", close: 1440 }, "sábado hasta medianoche");
assert.deepEqual(statusAt(T, 6, h(19)), { kind: "later", days: 0, open: 1200 });
assert.equal(statusAt([], 1, h(19)), null);

// 2026-12-22 03:30 UTC es lunes 21 a las 7:30 PM en Temecula.
assert.deepEqual(nowIn("America/Los_Angeles", new Date("2026-12-22T03:30:00Z")), { day: 1, minute: h(19, 30) });
// Medianoche no debe dar 24:00.
assert.equal(nowIn("America/Los_Angeles", new Date("2026-12-22T08:00:00Z")).minute, 0);

assert.equal(clock(1080), "6 PM");
assert.equal(clock(1110), "6:30 PM");
assert.equal(clock(1440), "12 AM");
assert.equal(clock(720), "12 PM");
console.log("horario: ok");
