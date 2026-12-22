# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Landing bilingüe (`/es`, `/en`) del food truck El Parce Grill. Next.js 16 (App Router), Tailwind v4, GSAP + Lenis. Three.js en la portada. Dirección visual "Brasa": película en 3D que avanza con el scroll y un color por plato. Deploy en Vercel, sin variables de entorno. El `README.md` explica la película, el pipeline de fotos y el rendimiento: léelo antes de tocar cualquiera de los tres.

## Comandos

```bash
npm install                 # node_modules no siempre está instalado
npm run dev                 # :3000, / redirige a /es (next.config.ts)
npm run lint                # eslint, config de next
npx tsc --noEmit            # tipos; no hay script para esto
npm run assets              # fotos, logo y empaque -> public/ + src/data/gallery.json
npm run poster              # imagen fija de la portada; necesita el sitio en :3001
npm run model               # GLB de Tripo -> public/models (el original está en .gitignore)
node scripts/test-horario.mjs   # única prueba: el "abierto ahora" de src/lib/horario.ts
```

El resto de la verificación es visual y de rendimiento, con scripts de Playwright (`scripts/`):

- `shoot.mjs` va contra el dev server (`:3000`). Deja capturas en `tmp/shots`.
- `audit.mjs` y `scrollperf.mjs` van por defecto contra `:3001`, es decir, contra el build de producción: `npx next build && npx next start -p 3001`. Para usarlos con el dev server, pasa `--url=http://localhost:3000/es`.
- Todos aceptan `--vp=390x844` (móvil). `shoot.mjs` también acepta `--motion=reduce`, y `scrollperf.mjs` acepta `--cpu=4`. Mide también en escritorio (`--vp=1440x900 --cpu=1`): los primeros planos son lo más caro para la GPU.
- Si Playwright no encuentra su navegador, `CHROME_PATH` apunta a otro.

`tmp/` está en `.gitignore`: ahí van las hojas de revisión, las capturas y los logs.

## Arquitectura

- **Rutas:** sólo existe `src/app/[lang]/` (`generateStaticParams` sobre `LOCALES`). El layout genera la metadata por idioma y un JSON-LD `Restaurant` por cada sede de `LOCATIONS` con `verified: true`.
- **Copy:** todo el texto vive en `src/lib/dictionaries/`. `es.ts` define la forma del diccionario y `en.ts` se tipa contra ella, así que una clave nueva en `es` obliga a traducirla en `en`. El inglés es una adaptación, no una traducción literal. Los componentes reciben `dict` y `lang` por props desde `page.tsx`.
- **Datos del negocio:** menú, sedes, contacto y enlaces están en `src/data/site.ts`. Lo que falta confirmar con el cliente lleva `verified: false` o un comentario `PENDIENTE`. No inventes direcciones, horarios ni precios.
- **Horarios:** cada sede tiene `hours` (texto que se muestra) y `schedule` (lo mismo, calculable). Si cambia uno, cambia el otro. `schedule` alimenta `TruckStatus` y el JSON-LD.
- **Generados:** `gallery.json` y `public/gallery/*` salen de `npm run assets`; `public/models/*` de `npm run model`. No se editan a mano.
- **Portada** (`components/sections/hero.tsx`): sección alta con un escenario `sticky`. ScrollTrigger convierte el scroll en un avance de 0 a `TOMAS.length - 1` y se lo pasa a `lib/brasa-scene.ts` (three.js, sin React, cargado con `import()`). Las tomas están en `lib/tomas.ts` y sus textos en `dict.film`, uno a uno. La última toma acaba en `MENU[0].color` y la carta sube encima con margen negativo.
- **Carta** (`components/sections/menu.tsx`): carrusel nativo con `scroll-snap`. `short`, `color` y `cut` de cada plato están en `MENU`; el color lleva texto blanco encima.
- **GSAP:** los plugins se registran una sola vez en `src/lib/gsap.ts`. Importa `gsap`, `ScrollTrigger` y `useGSAP` desde ahí, no desde `gsap` directamente. `smooth-scroll.tsx` acopla Lenis al ticker de GSAP y no lo monta ni en táctil ni con movimiento reducido.

## Reglas que ya costaron tiempo

- GSAP reescribe todo el `transform`. Un elemento que anima `x`/`y` no se centra con `-translate-1/2` de Tailwind, sino con `xPercent`/`yPercent` en GSAP.
- Nada de `filter`, `drop-shadow`, `backdrop-filter` ni `mix-blend-mode` en elementos que se animan o que cubren toda la pantalla: tumbaban el scroll en móvil a 30 fps.
- `gsap.matchMedia().add({ ... })` con un objeto de condiciones no llama a la función si ninguna se cumple.
- Lo que depende de la hora (el "abierto ahora") se calcula en `useEffect`: el HTML es estático y tiene que coincidir con el primer render del cliente.
- Con `prefers-reduced-motion` no se construye ninguna timeline: queda la primera toma quieta y los textos en lista. Cualquier animación nueva necesita su variante sin movimiento.
- La cámara y el carrusel se mueven escribiendo en la escena o en `style`, no con estado de React.
- El modelo de Tripo se usa entero, con las manos. No separar las piezas (son cáscaras huecas y a Sebas le pareció horrible) ni llevar la cámara por detrás.
- En sharp, `resize` se aplica antes que `composite`, sin importar el orden en que los encadenes.
- Una clase `hidden` en un `CtaLink` pierde contra su `inline-flex`; usa `max-md:hidden` y similares.
