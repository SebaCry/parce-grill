/**
 * Capturas de revisión de la landing.
 *
 * La película de la portada sólo se puede juzgar en fotogramas concretos
 * del recorrido, así que el script posiciona el scroll en fracciones exactas de
 * la portada fija y espera a que la escena asiente antes de disparar.
 *
 *   node scripts/shoot.mjs [--url=...] [--vp=1440x900] [--only=burger]
 *
 * Si Playwright no encuentra su navegador, CHROME_PATH apunta a otro Chromium.
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { GPU } from "./lib/gpu.mjs";

const arg = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? fallback;

const URL_BASE = arg("url", "http://localhost:3000/es");
const [vw, vh] = arg("vp", "1440x900").split("x").map(Number);
const ONLY = arg("only", null);
const OUT = `tmp/shots/${vw}x${vh}${arg("motion", null) === "reduce" ? "-reduce" : ""}`;

/** Instantes del recorrido que vale la pena mirar. */
const BURGER_FRAMES = [0, 0.2, 0.4, 0.6, 0.8, 1];

await mkdir(OUT, { recursive: true });

// `--motion=reduce` fotografía la variante accesible: sin timeline, sin Lenis,
// y con la primera toma quieta.
const REDUCE = arg("motion", null) === "reduce";

const browser = await chromium.launch({
  args: GPU,
  executablePath: process.env.CHROME_PATH,
});
const page = await browser.newPage({
  viewport: { width: vw, height: vh },
  deviceScaleFactor: 1,
  reducedMotion: REDUCE ? "reduce" : "no-preference",
});

page.on("console", (m) => {
  if (m.type() === "error") console.log(`  [console] ${m.text()}`);
});
page.on("pageerror", (e) => console.log(`  [pageerror] ${e.message}`));

console.log(`→ ${URL_BASE} @ ${vw}x${vh}`);
await page.goto(URL_BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(900);

/**
 * Dos inercias encadenadas: Lenis interpola el scroll y ScrollTrigger corre con
 * `scrub: 1`, que tarda alrededor de un segundo en alcanzar la posición. Sin
 * esperar de sobra se fotografía un fotograma intermedio y se acaba corrigiendo
 * una geometría que en realidad estaba bien.
 */
async function settleAt(y) {
  await page.evaluate((target) => window.scrollTo({ top: target, behavior: "instant" }), y);
  await page
    .waitForFunction((target) => Math.abs(window.scrollY - target) < 2, y, { timeout: 4000 })
    .catch(() => {});
  await page.waitForTimeout(1800);
}

if ((!ONLY || ONLY === "burger") && !REDUCE) {
  const box = await page.evaluate(() => {
    const el = document.querySelector("#inicio");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: el.scrollHeight };
  });
  if (!box) throw new Error("No se encontró #inicio");

  // El recorrido útil termina una ventana antes del final de la sección: a
  // partir de ahí el sticky ya se despegó.
  const travel = box.height - vh;
  for (const p of BURGER_FRAMES) {
    await settleAt(box.top + travel * p);
    const name = `burger-${String(Math.round(p * 100)).padStart(3, "0")}.png`;
    await page.screenshot({ path: `${OUT}/${name}` });
    console.log(`  ✓ ${name}`);
  }
}

if (!ONLY || ONLY === "page") {
  for (const [name, selector] of [
    ["hero", "#inicio"],
    ["carta", "#carta"],
    ["historia", "#historia"],
    ["fotos", "#fotos"],
    ["donde", "#donde-estamos"],
    ["pedir", "#pedir"],
    ["pie", "footer"],
  ]) {
    const top = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    }, selector);
    if (top === null) {
      console.log(`  · falta ${selector}`);
      continue;
    }
    await settleAt(top);
    await page.screenshot({ path: `${OUT}/${name}.png` });
    console.log(`  ✓ ${name}.png`);
  }
}

await browser.close();
console.log(`Listo → ${OUT}`);
