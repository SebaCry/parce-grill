/**
 * assets/models/hamburguesa-tripo.glb -> public/models/hamburguesa.glb
 *
 * El original (Tripo, imagen a 3D) pesa 140 MB: dos manos que sostienen una
 * hamburguesa, en 15 piezas. Se usa ENTERO: las manos tapan los huecos que
 * dejaron los dedos, y por separado las piezas son cáscaras vacías.
 *
 * La comida conserva más malla y textura que las manos, porque la cámara se le
 * acerca hasta llenar la pantalla. Sale comprimido con meshopt y WebP.
 *
 *   node scripts/build-model.mjs [--ratio=0.02]
 */
import { mkdir, stat } from "node:fs/promises";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, weld, simplify, textureCompress, meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const SRC = "assets/models/hamburguesa-tripo.glb";
const OUT = "public/models/hamburguesa.glb";
const RATIO = Number(process.argv.find((a) => a.startsWith("--ratio="))?.slice(8) ?? 0.02);
/** El relleno: lo que se ve en primerísimo plano. */
const MACRO = "tripo_part_1";
/** Comida y la mano visible; el resto queda casi todo en sombra. */
const NITIDAS = ["tripo_part_0", "tripo_part_3", "tripo_part_4", "tripo_part_2", "tripo_part_5"];

/** Tamaño de cada textura según la pieza que la usa: va en el nombre para poder filtrarla. */
function marcarTexturas(doc) {
  for (const node of doc.getRoot().listNodes()) {
    const name = node.getName();
    const lado = name === MACRO ? 2048 : NITIDAS.includes(name) ? 1024 : 256;
    for (const prim of node.getMesh()?.listPrimitives() ?? []) {
      const m = prim.getMaterial();
      m?.getBaseColorTexture()?.setName(`${lado}`);
      m?.getNormalTexture()?.setName(`${Math.min(1024, lado)}`);
      m?.getMetallicRoughnessTexture()?.setName(`${Math.min(512, lado)}`);
    }
  }
}

await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(SRC);
await doc.transform(
  marcarTexturas,
  prune(),
  dedup(),
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: RATIO, error: 0.002 }),
  prune(),
  ...[2048, 1024, 512, 256].map((n) =>
    textureCompress({ encoder: sharp, targetFormat: "webp", pattern: new RegExp(`^${n}$`), resize: [n, n], quality: 80 }),
  ),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
);
await mkdir("public/models", { recursive: true });
await io.write(OUT, doc);
let tris = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
console.log(`${OUT}: ${((await stat(OUT)).size / 1048576).toFixed(2)} MB, ${tris} triángulos`);
