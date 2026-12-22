/**
 * El guion de cámara de la portada: una toma por momento del scroll. Va aparte
 * de la escena para que la página lo lea sin cargar three.js.
 *
 * La hamburguesa mide 2 unidades de mano a mano y está en el origen, de frente
 * a +z. La cámara orbita un punto (x, y, z) a `d` de distancia.
 */
export type Toma = {
  /** Giro alrededor (0 = de frente) y altura, en radianes. */
  az: number;
  el: number;
  /** Alabeo: la cámara se ladea. */
  roll: number;
  d: number;
  x: number;
  y: number;
  z: number;
  /** Ancho mínimo que tiene que caber: en vertical la cámara se aleja hasta lograrlo. */
  fit: number;
  /** Corrimiento en pantalla, en fracciones, para dejarle sitio al texto. */
  sx: number;
  sy: number;
  /** 0-1: el letrero gigante de atrás, las luces de la bandera y el fogonazo final. */
  word: number;
  flag: number;
  flash: number;
};

const base: Toma = { az: 0, el: 0.05, roll: 0, d: 4.2, x: 0, y: 0, z: 0, fit: 2.25, sx: 0, sy: 0, word: 0, flag: 0, flash: 0 };

/** Primerísimo plano desde el que arranca la página, antes de alejarse. */
export const ARRANQUE: Toma = { ...base, d: 0.55, x: -0.02, y: -0.06, z: 0.62, fit: 0.3, roll: -0.12 };

/** Entre la primera (portada) y la última (se mete en el queso) van las de `dict.film`. */
export const TOMAS: Toma[] = [
  { ...base, word: 1, d: 4.5, sy: 0.05 },
  { ...base, el: 0.02, d: 1.0, x: -0.05, y: -0.06, z: 0.55, fit: 0.62, sx: 0.14 },
  { ...base, az: -0.75, el: 0.12, roll: 0.1, d: 1.15, x: -0.55, y: 0, z: 0.4, fit: 0.72, sx: -0.17 },
  { ...base, az: 0.55, el: 0.02, roll: -0.08, d: 1.05, x: 0.34, y: -0.05, z: 0.48, fit: 0.66, sx: 0.17 },
  { ...base, az: 0.72, el: 0.2, d: 3.6, x: 0.2, y: 0, z: 0, fit: 1.9, sx: -0.21 },
  { ...base, az: 0, el: 1.32, roll: 0.5, d: 3.9, fit: 2.1, sx: 0.21, flag: 1 },
  { ...base, el: 0.05, d: 0.2, x: -0.04, y: -0.06, z: 0.6, fit: 0.1, flash: 1 },
];
