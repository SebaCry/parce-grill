/**
 * La portada quieta -> public/models/portada.webp y portada-vertical.webp
 *
 * Es lo que se ve mientras llega el modelo con mala señal, o si el equipo no
 * puede con el 3D. Rehacer si cambia la primera toma o el modelo. Necesita el
 * sitio corriendo.
 *
 *   node scripts/build-poster.mjs [--url=http://localhost:3001/es]
 */
import { chromium } from "playwright";
import sharp from "sharp";
import { GPU } from "./lib/gpu.mjs";

const url = process.argv.find((a) => a.startsWith("--url="))?.slice(6) ?? "http://localhost:3001/es";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: GPU });
for (const [name, width, height] of [["portada", 1600, 900], ["portada-vertical", 780, 1688]]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector("canvas")?.className.includes("opacity-0") === false);
  await page.addStyleTag({ content: "header, .film-open, nav, [data-order-bar] { visibility: hidden !important }" });
  await page.waitForTimeout(600);
  const { size } = await sharp(await page.locator("canvas").screenshot()).webp({ quality: 68 }).toFile(`public/models/${name}.webp`);
  console.log(name, Math.round(size / 1024), "KB");
  await page.close();
}
await browser.close();
