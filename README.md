# El Parce Grill — landing

Landing bilingüe para **El Parce Grill**, food truck de hamburguesas colombianas
en Utah y Temecula (CA). La dirección visual es **Brasa**: abre
con una película en 3D que avanza con el scroll (dos manos, una hamburguesa y el
fuego), la cámara se mete en el queso y sale en la carta, un plato por pantalla y
cada uno con su color.

```bash
npm install
npm run dev      # http://localhost:3000 -> redirige a /es
```

## Stack

| | |
|---|---|
| Next.js 16 · App Router · TypeScript | dos rutas estáticas, `/es` y `/en` |
| Tailwind CSS v4 | tokens de marca en `src/app/globals.css` |
| three.js | la película de la portada; se carga aparte, después del texto |
| GSAP 3.15 (ScrollTrigger) | el avance de la película, las tiras de fotos y la cabecera que se esconde |
| Lenis | scroll suave con rueda de ratón, acoplado al tick de GSAP |
| sharp | pipeline de fotos, sólo en desarrollo |
| Playwright | capturas de revisión y auditoría, sólo en desarrollo |

## Estructura

```
assets/              material bruto: fotos originales, logo, empaque, modelo 3D
scripts/
  build-assets.mjs   fotos, logo y empaque -> public/ y src/data/gallery.json
  build-poster.mjs   la portada quieta, para mala señal o equipos sin 3D
  build-model.mjs    assets/models/ -> public/models/hamburguesa.glb (140 MB a 1,6 MB)
  test-horario.mjs   prueba del "abierto ahora"
  shoot.mjs          capturas de la película y de cada sección
  audit.mjs          Web Vitals + repaso de accesibilidad sobre el build de producción
  scrollperf.mjs     fluidez del scroll en móvil con la CPU estrangulada
src/
  app/[lang]/        layout con metadata y JSON-LD por sede + página
  components/
    sections/        una sección por archivo; hero.tsx es la película y menu.tsx la carta
    truck-status.tsx "Abierto en Temecula, cierra a las 11 PM"
    order-bar.tsx    barra fija de pedido en móvil
  lib/
    tomas.ts         guion de cámara: una toma por momento del scroll
    brasa-scene.ts   la escena de three.js: luces, chispas, humo y cámara
    horario.ts       cálculo del abierto/cerrado en la hora del truck
    dictionaries/    todo el copy, es.ts define la forma y en.ts se tipa contra ella
  data/site.ts       menú, sedes, horarios, contacto y enlaces
```

## La película

- **Guion.** `lib/tomas.ts` tiene una toma por momento: giro, altura, distancia,
  punto de mira y corrimiento para dejarle sitio al texto. Las tomas del medio van
  una a una con `dict.film`; si agregas una, agrega su texto en los dos idiomas.
- **Efectos.** La escena se dibuja a una textura y un solo shader le pone encima el
  humo, el aire caliente, el zoom de velocidad y el brillo. La última toma termina
  en el color del primer plato, y por eso la carta entra sin corte.
- **El modelo va entero.** Las manos tapan los huecos que dejaron los dedos; las
  piezas sueltas son cáscaras vacías y se ven rotas. Las muñecas están cortadas:
  el shader las deshace en la oscuridad. No lleves la cámara atrás (`az` más allá
  de 1), que ahí el modelo no tiene buena textura.

- **Imagen fija.** Si el 3D tarda más de 3 s, o el equipo no puede con él, entra
  `public/models/portada*.webp`. Rehazlas con `npm run poster` (con el sitio
  corriendo en :3001) si cambias la primera toma o el modelo.

`npm run model` rehace el GLB. El original no está en el repo por su peso.

## La carta

Carrusel nativo con `scroll-snap`. Cada plato tiene en `data/site.ts` su nombre
corto, su color y su foto recortada (`public/platos/`, recortes hechos con
BiRefNet fuera del repo). Las cantidades se suman entre platos y salen escritas en
el mensaje de WhatsApp; si no se ha sumado nada, pide el plato que se está viendo.

## Las fotos

`npm run assets` convierte `assets/gallery/` en los WebP de `public/gallery/` y
escribe `src/data/gallery.json`; también saca la foto de redes
(`hero-burger.webp`), la del empaque y el logo.

> **Cuidado con el orden del pipeline de sharp.** `resize` se aplica ANTES que
> `composite`, no después, sin importar el orden en que se encadenen.

## Revisar

Con `npm run dev` levantado:

```bash
node scripts/shoot.mjs                       # 6 fotogramas de la película + cada sección
node scripts/shoot.mjs --vp=390x844          # móvil
node scripts/shoot.mjs --motion=reduce       # variante de movimiento reducido
node scripts/audit.mjs --url=http://localhost:3001/es   # contra `next build && next start -p 3001`
```

Si Playwright no encuentra su navegador, `CHROME_PATH` apunta a otro.

## Rendimiento

- three.js y el modelo se cargan después del primer pintado: el LCP es texto.
- Resolución adaptable: arranca con un tope de 1,5 millones de píxeles (0,65 en gráficas Intel) y baja sola
  si la tarjeta no llega a 60 fps. Sólo dibuja mientras la portada está a la vista.
- El humo lee el azar de una textura; calcularlo por píxel tumbaba las gráficas
  integradas en los primeros planos.
- **Nada de `filter`, `drop-shadow`, `backdrop-filter` ni `mix-blend-mode`** en
  lo que se anima o cubre la pantalla. Tumbó una versión anterior a 30 fps en móvil.

## Accesibilidad

Con `prefers-reduced-motion: reduce` no se construye ninguna timeline: queda la
primera toma quieta, los textos van en lista debajo y Lenis no se monta. Sin WebGL o sin tarjeta gráfica
queda la imagen fija de la portada y la página funciona igual. El carrusel
se maneja con teclado, pestañas y flechas.

## Pendiente de confirmar con el cliente

Marcado en `src/data/site.ts` y en los diccionarios con `verified: false` y
comentarios `PENDIENTE`:

1. **Dirección y horario del truck en Utah.** Hoy sale "por confirmar", con
   borde punteado: es preferible a inventar una dirección.
2. **Enlace directo a su tienda en DoorDash.** Ahora apunta a la búsqueda.
3. **Precios.** La carta va sin ellos; si los quieren, el sitio es `MENU`.
4. **Dominio real** en `SITE.url`: alimenta canonical, Open Graph y JSON-LD.
5. **La historia.** Quién, de qué ciudad, desde cuándo. Hoy son las frases
   de la película,
   sacadas de su Instagram, sin datos.
6. **Foto de la mazorcada.** No hay; sale "Pregunte en la ventanilla".
7. **Los nombres de la carta** (`La Clásica`, `La Desmechada`, `La de Pollo`)
   están deducidos de sus fotos.
8. **Logo vectorial (SVG/AI).** El actual es el PNG de su avatar de Instagram.

## Deploy

Vercel. Las dos rutas son estáticas y `/` redirige a `/es` desde
`next.config.ts`. No hay variables de entorno.
