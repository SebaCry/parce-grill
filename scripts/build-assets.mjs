/**
 * Convierte el material crudo de `assets/` en los assets servibles de `public/`:
 * las fotos de la carta y la galería, la foto de las redes (hero-burger.webp),
 * la del empaque y el logo.
 *
 * El modelo 3D de la portada va aparte, con scripts/build-model.mjs.
 */
import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = (...p) => path.join(ROOT, "assets", ...p);
const OUT = (...p) => path.join(ROOT, "public", ...p);

/** Las fotos originales son de 6192x4128; a la web va una versión sensata. */
async function buildPhotos() {
  await mkdir(OUT("gallery"), { recursive: true });
  const { readdir } = await import("node:fs/promises");
  const files = (await readdir(SRC("gallery"))).filter((f) => /\.jpe?g$/i.test(f)).sort();

  const gallery = [];
  for (const f of files) {
    const id = f.replace(/-Mejorado-NR\.jpe?g$/i, "").toLowerCase();
    const meta = await sharp(SRC("gallery", f)).metadata();
    const out = OUT("gallery", `${id}.webp`);
    await sharp(SRC("gallery", f))
      .rotate()
      .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(out);
    const o = await sharp(out).metadata();
    gallery.push({
      id,
      src: `/gallery/${id}.webp`,
      width: o.width,
      height: o.height,
      orientation: o.width >= o.height ? "landscape" : "portrait",
    });
    console.log(`  ✓ gallery/${id}.webp  ${o.width}x${o.height}  (orig ${meta.width}x${meta.height})`);
  }

  await writeFile(
    path.join(ROOT, "src", "data", "gallery.json"),
    JSON.stringify(gallery, null, 2) + "\n",
  );
  return gallery;
}

async function buildSingles() {
  await sharp(SRC("gallery", "DSC05913-Mejorado-NR.jpg"))
    .rotate()
    .resize({ width: 2400, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(OUT("hero-burger.webp"));
  console.log("  ✓ hero-burger.webp");

  await sharp(SRC("ingredients", "image.png"))
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(OUT("packaging.webp"));
  console.log("  ✓ packaging.webp");

  // 512px: la etiqueta de la tapa de la caja lo pinta a ~264 CSS px y el pie a
  // 112, así que da de sobra a 2x. A 900px pesaba 100KB y entraba en la carga
  // inicial por la vía del <image href> del SVG, que no pasa por next/image.
  // Paleta de 128 colores: el logo son cuatro tintas planas (negro, hueso,
  // amarillo, rojo) más el degradado del canto. Sin cuantizar, el ruido JPEG
  // del original impide que PNG comprima y el archivo se queda en ~96KB.
  await sharp(SRC("logo", "image.png"))
    .resize({ width: 512, withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: true, colours: 128 })
    .toFile(OUT("logo.png"));
  console.log("  ✓ logo.png");
}

async function main() {
  // `--only=singles` o `--only=gallery` para no reprocesar todo.
  const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
  const run = (name) => !only || only === name;

  await mkdir(path.join(ROOT, "src", "data"), { recursive: true });

  if (run("singles")) {
    console.log("Singles:");
    await buildSingles();
  }
  if (run("gallery")) {
    await rm(OUT("gallery"), { recursive: true, force: true });
    console.log("Galería:");
    await buildPhotos();
  }
  console.log("Listo.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
