import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ARRANQUE, TOMAS, type Toma } from "@/lib/tomas";

/**
 * La película de la portada: dos manos con la hamburguesa, a la luz de la brasa.
 * No sabe nada de React ni del scroll: recibe un avance de 0 a TOMAS.length - 1
 * y pone la cámara. Dibuja en dos pasos: la escena a una textura, y encima un
 * solo shader con el humo, el calor, el desenfoque de velocidad y el brillo.
 */
export type BrasaScene = {
  setProgress(p: number): void;
  setVisible(v: boolean): void;
  /** Sin el arranque desde el queso: para cuando ya se estaba viendo la imagen fija. */
  skipIntro(): void;
  dispose(): void;
};

const FOV = 32;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const KEYS = Object.keys(TOMAS[0]) as (keyof Toma)[];

function mix(a: Toma, b: Toma, t: number): Toma {
  const out = {} as Toma;
  for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t;
  // El acercamiento se interpola en proporción: si no, el final del viaje va de golpe.
  out.d = a.d * Math.pow(b.d / a.d, t);
  out.fit = a.fit * Math.pow(b.fit / a.fit, t);
  return out;
}

const EMBER_VERT = /* glsl */ `
  attribute vec4 seed;
  uniform float uTime, uScale;
  varying float vLife;
  void main() {
    float life = fract(seed.w + uTime * (0.05 + seed.x * 0.09));
    vec3 p = vec3((seed.x - 0.5) * 5.0, -1.7 + life * 3.8, (seed.z - 0.5) * 3.6);
    p.x += sin(uTime * (0.5 + seed.y) + seed.w * 40.0) * 0.22 * (0.3 + life);
    p.z += cos(uTime * 0.6 + seed.y * 30.0) * 0.18;
    vLife = smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.55, 1.0, life)) * (0.55 + 0.45 * sin(uTime * 9.0 * (0.4 + seed.y) + seed.z * 60.0));
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(uScale * (0.010 + 0.022 * seed.y * seed.y) / max(0.15, -mv.z), uScale * 0.045);
  }`;
const EMBER_FRAG = /* glsl */ `
  varying float vLife;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - r), 1.8) * vLife;
    gl_FragColor = vec4(mix(vec3(1.0, 0.16, 0.02), vec3(1.0, 0.72, 0.3), a) * a * 5.0, a);
  }`;

const POST_FRAG = /* glsl */ `
  uniform sampler2D tScene, tNoise;
  uniform float uTime, uSpeed, uFlash, uAspect, uFlag, uOn, uShade;
  uniform vec3 uFlashColor;
  varying vec2 vUv;
  float hash(vec2 p) { vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return textureLod(tNoise, (i + f + 0.5) / 256.0, 0.0).r;
  }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 19.0) * 0.17; }
  void main() {
    vec2 c = vUv - 0.5;
    // Aire caliente: tiembla más abajo, cerca de la brasa.
    float low = 1.0 - smoothstep(0.0, 0.75, vUv.y);
    vec2 heat = vec2(noise(vec2(vUv.x * 14.0, vUv.y * 9.0 - uTime * 1.7)), noise(vec2(vUv.x * 11.0 + 5.0, vUv.y * 9.0 - uTime * 1.4))) - 0.5;
    vec2 uv = vUv + heat * (0.0015 + 0.009 * low);

    // Zoom de velocidad: la imagen se estira desde el centro cuando la cámara corre.
    vec4 col = textureLod(tScene, uv, 0.0);
    if (uSpeed > 0.008) {
      float jitter = hash(gl_FragCoord.xy + fract(uTime));
      for (int i = 1; i < 6; i++) {
        vec2 s = uv - c * (float(i) - jitter) / 5.0 * uSpeed;
        // Los canales se separan hacia los bordes.
        vec4 t = textureLod(tScene, s, 0.0);
        t.r = textureLod(tScene, s - c * uSpeed * 0.10, 0.0).r;
        col += t;
      }
      col /= 6.0;
    }

    // Humo: sube y toma el color del fuego por abajo.
    vec2 q = vec2(c.x * uAspect, vUv.y);
    float n = fbm(q * 1.7 + vec2(fbm(q * 1.3 + uTime * 0.05) * 1.2, -uTime * 0.09));
    vec3 ember = mix(vec3(0.045, 0.012, 0.007), vec3(0.62, 0.10, 0.015), smoothstep(0.25, 0.85, n) * (0.25 + low));
    ember += vec3(0.55, 0.13, 0.02) * exp(-dot(c * vec2(uAspect, 1.5), c * vec2(uAspect, 1.5)) * 5.0) * 0.45;
    vec3 flag = mix(vec3(0.95, 0.62, 0.0), mix(vec3(0.02, 0.09, 0.5), vec3(0.6, 0.02, 0.03), smoothstep(0.18, 0.34, 1.0 - vUv.y - 0.5 + n * 0.12)), smoothstep(0.44, 0.60, 1.0 - vUv.y + (n - 0.5) * 0.25));
    vec3 bg = mix(ember, flag * (0.35 + n * 0.75), uFlag * 0.85) * uOn;

    vec3 outc = col.rgb + bg * (1.0 - clamp(col.a, 0.0, 1.0));
    // Brillo: los niveles borrosos de la propia textura, sin más pasadas.
    vec3 glow = textureLod(tScene, uv, 4.0).rgb * 0.5 + textureLod(tScene, uv, 5.5).rgb * 0.5;
    outc += max(glow - 0.42, 0.0) * 0.55;
    // Un velo de humo por delante, tenue.
    outc += vec3(0.5, 0.16, 0.05) * smoothstep(0.55, 0.95, fbm(q * 2.4 + vec2(3.0, -uTime * 0.16))) * low * 0.35 * uOn;

    // Sombra del lado del texto (abajo en vertical), para que se lea sobre el queso.
    float side = uAspect < 1.0 ? smoothstep(0.42, 0.12, vUv.y) : smoothstep(0.12, -0.32, c.x * sign(uShade));
    outc *= 1.0 - side * abs(uShade) * 0.82;
    outc *= 1.0 - smoothstep(0.35, 0.95, length(c * vec2(min(uAspect, 1.25), 1.0))) * 0.75;
    gl_FragColor = vec4(outc, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime * 7.0)) - 0.5) * 0.045;
    // Va después del color: tiene que casar exacto con el fondo de la carta.
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uFlashColor, uFlash);
  }`;

/** El letrero de atrás, pintado en un lienzo con la misma letra de la página. */
async function wordTexture(word: string, family: string) {
  await document.fonts.load(`200px ${family}`, word).catch(() => {});
  const cv = document.createElement("canvas");
  const ctx = cv.getContext("2d")!;
  ctx.font = `300px ${family}`;
  const w = Math.ceil(ctx.measureText(word).width) + 40;
  cv.width = Math.min(2048, w);
  cv.height = Math.round((330 * cv.width) / w);
  ctx.scale(cv.width / w, cv.width / w);
  ctx.font = `300px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.fillText(word, w / 2, 170);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, ratio: cv.width / cv.height };
}

export async function createBrasaScene(
  canvas: HTMLCanvasElement,
  opts: { motion: boolean; word: string; wordFont: string; flashColor: string },
): Promise<BrasaScene> {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  // Sin aceleración por hardware iría a tirones: mejor el fondo en CSS.
  if (/swiftshader|llvmpipe|basic render/i.test(gpu)) {
    renderer.dispose();
    throw new Error("sin aceleración gráfica");
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.02, 30);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;

  const key = new THREE.PointLight(0xfff0d8, 0, 0, 2);
  const low = new THREE.PointLight(0xff5a14, 0, 0, 2);
  const back = new THREE.PointLight(0xff3208, 0, 0, 2);
  key.position.set(1.2, 2.2, 2.6);
  low.position.set(-2.2, -1.1, 0.8);
  back.position.set(2.2, 0.3, -1.8);
  scene.add(key, low, back);
  const warm = [new THREE.Color(0xfff0d8), new THREE.Color(0xff5a14), new THREE.Color(0xff3208)];
  const bandera = [new THREE.Color(0xffd23a), new THREE.Color(0x1f4dff), new THREE.Color(0xff1626)];

  const [gltf, { tex: wordTex, ratio }] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/models/hamburguesa.glb"),
    wordTexture(opts.word, opts.wordFont),
  ]);

  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  model.position.sub(box.getCenter(new THREE.Vector3()));
  const burger = new THREE.Group();
  burger.add(model);
  burger.scale.setScalar(2 / box.getSize(new THREE.Vector3()).x);
  scene.add(burger);
  // Las manos vienen cortadas en la muñeca: ahí se deshacen en la oscuridad.
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const mat = o.material as THREE.MeshStandardMaterial;
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vFade;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvFade = 1.0 - smoothstep(0.74, 1.08, length((modelMatrix * vec4(transformed, 1.0)).xz));");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vFade;")
        .replace("#include <opaque_fragment>", "#include <opaque_fragment>\ngl_FragColor *= vFade;");
    };
    if (mat.map) mat.map.anisotropy = 8;
  });

  const wordMat = new THREE.MeshBasicMaterial({ map: wordTex, transparent: true, depthWrite: false, color: new THREE.Color(1.0, 0.5, 0.06).multiplyScalar(1.15) });
  const word = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / ratio), wordMat);
  scene.add(word);

  const count = coarse ? 130 : 260;
  const seeds = new Float32Array(count * 4).map(() => Math.random());
  const embersGeo = new THREE.BufferGeometry();
  embersGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  embersGeo.setAttribute("seed", new THREE.BufferAttribute(seeds, 4));
  const embersMat = new THREE.ShaderMaterial({
    vertexShader: EMBER_VERT,
    fragmentShader: EMBER_FRAG,
    uniforms: { uTime: { value: 0 }, uScale: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });
  const embers = new THREE.Points(embersGeo, embersMat);
  embers.frustumCulled = false;
  scene.add(embers);

  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: coarse ? 4 : 2,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  // El azar del humo va en una textura: calcularlo por píxel era lo más caro del cuadro.
  const noise = new THREE.DataTexture(new Uint8Array(256 * 256).map(() => Math.random() * 256), 256, 256, THREE.RedFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.minFilter = noise.magFilter = THREE.LinearFilter;
  noise.needsUpdate = true;
  const flash = new THREE.Color(opts.flashColor);
  flash.convertLinearToSRGB();
  const post = new THREE.ShaderMaterial({
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: POST_FRAG,
    depthTest: false,
    uniforms: {
      tScene: { value: target.texture },
      tNoise: { value: noise },
      uTime: { value: 0 },
      uSpeed: { value: 0 },
      uFlash: { value: 0 },
      uFlag: { value: 0 },
      uOn: { value: 0 },
      uShade: { value: 0 },
      uAspect: { value: 1 },
      uFlashColor: { value: flash },
    },
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post);
  quad.frustumCulled = false;
  const postScene = new THREE.Scene().add(quad);
  const postCam = new THREE.Camera();

  /** Tope de píxeles por fotograma, y cuánto de eso aguanta la tarjeta (lo ajusta tick). */
  // Las integradas arrancan abajo: si no, el primer acercamiento se atasca casi un segundo.
  const BUDGET = /intel/i.test(gpu) ? 0.65e6 : 1.5e6;
  let quality = 1;
  let w = 1;
  let h = 1;
  function resize() {
    w = canvas.clientWidth || 1;
    h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5, Math.sqrt(BUDGET / (w * h))) * quality);
    renderer.setSize(w, h, false);
    const px = renderer.getDrawingBufferSize(new THREE.Vector2());
    target.setSize(px.x, px.y);
    embersMat.uniforms.uScale.value = px.y;
    post.uniforms.uAspect.value = w / h;
    camera.aspect = w / h;
    // El letrero llena el ancho en la toma de portada, visto a su distancia.
    const d = Math.max(TOMAS[0].d, TOMAS[0].fit / (2 * TAN * camera.aspect)) + 1.15;
    const wide = Math.min(2 * TAN * d * camera.aspect * 0.88, 5.4);
    word.scale.setScalar(wide);
    word.position.set(0, camera.aspect < 1 ? 0.85 : 0.72, -1.15);
  }

  let progress = 0;
  let shown = 0;
  let intro = opts.motion ? 0 : 1;
  let speed = 0;
  let time = opts.motion ? 0 : 20;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.tx = e.clientX / window.innerWidth - 0.5;
    mouse.ty = e.clientY / window.innerHeight - 0.5;
  };

  function draw(dt: number) {
    time += dt;
    // El avance persigue al scroll: los saltos de la rueda se vuelven movimiento de cámara.
    const before = shown;
    shown = opts.motion ? shown + (progress - shown) * (1 - Math.exp(-dt * 7)) : progress;
    if (intro < 1) intro = Math.min(1, intro + dt / 2.8);
    // Quien baja de una vez no espera el arranque: el scroll lo termina.
    intro = Math.max(intro, Math.min(1, shown * 1.6));

    const i = Math.min(Math.floor(shown), TOMAS.length - 2);
    // Cada toma se sostiene un momento antes de salir hacia la siguiente.
    const t = smooth(clamp01((shown - i - 0.16) / 0.68));
    let s = mix(TOMAS[i], TOMAS[i + 1], t);
    const open = smooth(clamp01(intro));
    if (open < 1) s = mix(ARRANQUE, s, open);

    const rush = dt > 0 ? (Math.abs(shown - before) / dt) * 0.09 * (4 * t * (1 - t)) : 0;
    const introRush = open > 0 && open < 1 ? 0.2 * 4 * open * (1 - open) : 0;
    speed += (Math.min(0.34, rush + introRush + s.flash * 0.3) - speed) * (1 - Math.exp(-dt * 10));

    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 4));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 4));
    const near = Math.min(1, s.d / 3);
    const az = s.az + mouse.x * 0.35 * near + (opts.motion ? Math.sin(time * 0.45) * 0.07 * near : 0);
    const el = Math.min(1.5, s.el + mouse.y * 0.2 * near + (opts.motion ? Math.sin(time * 0.6) * 0.02 : 0));
    const d = Math.max(s.d, s.fit / (2 * TAN * camera.aspect));
    camera.position.set(s.x + d * Math.cos(el) * Math.sin(az), s.y + d * Math.sin(el), s.z + d * Math.cos(el) * Math.cos(az));
    camera.up.set(0, 1, 0);
    camera.lookAt(s.x, s.y, s.z);
    camera.rotateZ(s.roll);
    // En vertical el texto va debajo: la imagen sube en vez de correrse de lado.
    const tall = camera.aspect < 1;
    camera.setViewOffset(w, h, tall ? 0 : -s.sx * w, (tall ? Math.abs(s.sx) * 0.75 + s.sy : -s.sy) * h, w, h);

    burger.position.y = opts.motion ? Math.sin(time * 0.9) * 0.018 * near : 0;
    const flicker = opts.motion ? 0.86 + 0.1 * Math.sin(time * 11) * Math.sin(time * 4.3) + 0.06 * Math.sin(time * 23) : 1;
    // Se prende la brasa: primero la luz de abajo, después la de frente.
    key.intensity = 15 * smooth(clamp01(intro * 2 - 0.25));
    low.intensity = 26 * flicker * clamp01(intro * 4) * (1 - s.flag * 0.2);
    back.intensity = 26 * flicker * clamp01(intro * 3);
    scene.environmentIntensity = 0.34 * clamp01(intro * 2.5);
    [key, low, back].forEach((l, k) => l.color.lerpColors(warm[k], bandera[k], s.flag));
    wordMat.opacity = s.word * clamp01(intro * 3 - 1.6);
    // Acompaña a la cámara casi del todo: queda centrado, con un poco de paralaje.
    word.position.x = -Math.tan(Math.max(-0.6, Math.min(0.6, az))) * 0.85;
    word.visible = wordMat.opacity > 0.01;

    embersMat.uniforms.uTime.value = time;
    const u = post.uniforms;
    u.uTime.value = time;
    u.uSpeed.value = opts.motion ? speed : 0;
    u.uFlag.value = s.flag;
    u.uShade.value = Math.max(-1, Math.min(1, s.sx / 0.14)) * (1 - s.flag * 0.45);
    u.uOn.value = clamp01(intro * 3);
    u.uFlash.value = s.flash > 0 ? smooth(clamp01((s.flash - 0.5) / 0.4)) : 0;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  }

  let raf = 0;
  let last = 0;
  let times: number[] = [];
  function tick(now: number) {
    const ms = now - last;
    last = now;
    draw(Math.min(ms, 50) / 1000);
    // Si la tarjeta no da, baja la resolución antes que los fotogramas. Mide en
    // ventanas cortas (el arranque ya es un primer plano, lo más caro de todo) y
    // sin contar el peor fotograma: el tirón suelto de la carga no es la tarjeta.
    times.push(ms);
    if (times.length === 13) {
      const typical = (times.reduce((a, b) => a + b) - Math.max(...times)) / 12;
      if (typical > 20 && quality > 0.45) {
        quality = Math.max(0.45, quality * Math.max(0.7, Math.min(0.92, Math.sqrt(16 / typical))));
        resize();
      }
      times = [];
    }
    raf = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(() => {
    resize();
    if (!raf) draw(0);
  });
  resize();
  await renderer.compileAsync(scene, camera);
  draw(0);
  ro.observe(canvas);
  if (opts.motion) window.addEventListener("pointermove", onMove, { passive: true });

  return {
    setProgress(p) {
      progress = p;
      if (!opts.motion) draw(0);
    },
    setVisible(v) {
      if (!opts.motion) return;
      if (v && !raf) {
        last = performance.now();
        times = [];
        shown = progress;
        raf = requestAnimationFrame(tick);
      } else if (!v && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    skipIntro() {
      intro = 1;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      const drop = (o: THREE.Object3D) => {
        if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
        o.geometry.dispose();
        for (const v of Object.values(o.material)) if (v instanceof THREE.Texture) v.dispose();
        (o.material as THREE.Material).dispose();
      };
      scene.traverse(drop);
      drop(quad);
      noise.dispose();
      target.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
