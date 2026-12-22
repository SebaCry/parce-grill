"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Registrar en el módulo, no dentro de cada componente: registerPlugin es
// idempotente pero llamarlo en cada montaje ensucia el arranque.
gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

/**
 * Lee la preferencia de movimiento reducido en el momento de construir una
 * timeline. No es reactivo a propósito: cambiar el ajuste del sistema a mitad
 * de una animación es un caso que no vale la complejidad de re-montar todo, y
 * un recargado lo resuelve.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
