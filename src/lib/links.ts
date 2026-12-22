import { SITE } from "@/data/site";

/** Secciones de la página, para la cabecera y el pie. */
export const NAV = [
  { key: "menu", href: "#carta" },
  { key: "gallery", href: "#fotos" },
  { key: "locations", href: "#donde-estamos" },
] as const;

export const mapsUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/** WhatsApp con el mensaje ya escrito: un toque menos para pedir. */
export const whatsappUrl = (text: string) => `${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
