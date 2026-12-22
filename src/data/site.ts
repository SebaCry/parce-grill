import type { Locale } from "@/lib/i18n";

/**
 * Datos del negocio. Todo lo que el cliente puede querer cambiar sin tocar un
 * componente vive aquí.
 *
 * PENDIENTE DE CONFIRMAR CON EL CLIENTE (marcado con `verified: false`):
 *  - la dirección exacta y el horario del truck en Utah
 *  - la URL directa de su tienda en DoorDash (hoy apunta a la búsqueda)
 *  - precios de la carta
 */

export const SITE = {
  name: "El Parce Grill",
  /** Cambiar al dominio real antes de publicar: alimenta canonical, OG y JSON-LD. */
  url: "https://elparcegrill.com",
  phone: "+18013179489",
  phoneDisplay: "801-317-9489",
  instagram: "https://www.instagram.com/elparcegrill/",
  instagramHandle: "@elparcegrill",
  whatsapp: "https://wa.me/18013179489",
  /** PENDIENTE: reemplazar por el enlace directo de la tienda. */
  doordash: "https://www.doordash.com/search/store/el%20parce%20grill",
};

export type Hours = { days: Record<Locale, string>; time: string };

/**
 * El mismo horario que `hours`, en un formato que se puede calcular: alimenta
 * el "abierto ahora" y el JSON-LD. Si cambia uno, cambia el otro.
 * Días: 0 = domingo. Horas en minutos desde la medianoche, hora local del truck.
 */
export type Shift = { days: number[]; open: number; close: number };

export type Location = {
  id: string;
  city: string;
  region: string;
  address: string | null;
  mapsQuery: string;
  hours: Hours[];
  /** Zona horaria IANA del truck: el visitante puede estar en otra. */
  timeZone: string;
  schedule: Shift[];
  verified: boolean;
};

export const LOCATIONS: Location[] = [
  {
    id: "utah",
    city: "Utah",
    region: "UT",
    address: null,
    mapsQuery: "El Parce Grill Utah",
    hours: [],
    timeZone: "America/Denver",
    schedule: [],
    verified: false,
  },
  {
    id: "temecula",
    city: "Temecula",
    region: "CA",
    address: "40115 Starling St, Temecula, CA 92591",
    mapsQuery: "40115 Starling St, Temecula, CA 92591",
    hours: [
      { days: { es: "Domingo a viernes", en: "Sunday to Friday" }, time: "6:00 PM – 11:00 PM" },
      { days: { es: "Sábado", en: "Saturday" }, time: "8:00 PM – 12:00 AM" },
    ],
    timeZone: "America/Los_Angeles",
    schedule: [
      { days: [0, 1, 2, 3, 4, 5], open: 18 * 60, close: 23 * 60 },
      { days: [6], open: 20 * 60, close: 24 * 60 },
    ],
    verified: true,
  },
];

export type MenuItem = {
  id: string;
  name: string;
  /** El nombre no se traduce; sí la descripción. */
  description: Record<Locale, string>;
  tag: Record<Locale, string> | null;
  /** Nombre corto, el que va gigante en la carta. */
  short: string;
  /** Fondo de la pantalla del plato. Lleva texto blanco: contraste de 4,5 o más. */
  color: string;
  /** Foto recortada, sin fondo. Null si no hay foto: no se inventa una. */
  cut: string | null;
};

export const MENU: MenuItem[] = [
  {
    id: "la-colombiana",
    name: "La Colombiana",
    description: {
      es: "Carne 100% res, cheddar fundido, tocineta ahumada, chimichurri criollo, cebolla morada, lechuga y papa al hilo.",
      en: "100% beef, melted cheddar, smoked bacon, criollo chimichurri, red onion, lettuce and shoestring potato.",
    },
    tag: { es: "La insignia", en: "The signature" },
    short: "Colombiana",
    color: "#7b1e58",
    cut: "/platos/colombiana.webp",
  },
  {
    id: "la-clasica",
    name: "La Clásica",
    description: {
      es: "Doble carne a la parrilla, cheddar, tomate, lechuga y cebolla morada en pan brioche.",
      en: "Double grilled patty, cheddar, tomato, lettuce and red onion on a brioche bun.",
    },
    tag: null,
    short: "Clásica",
    color: "#c9271c",
    cut: "/platos/clasica.webp",
  },
  {
    id: "la-desmechada",
    name: "La Desmechada",
    description: {
      es: "Carne desmechada lenta, tocineta, queso fundido y lechuga. La más criolla de todas.",
      en: "Slow pulled beef, bacon, melted cheese and lettuce. The most criollo of them all.",
    },
    tag: null,
    short: "Desmechada",
    color: "#b34700",
    cut: "/platos/desmechada.webp",
  },
  {
    id: "la-de-pollo",
    name: "La de Pollo",
    description: {
      es: "Pechuga a la parrilla, tocineta, cheddar, plátano maduro y salsa de la casa.",
      en: "Grilled chicken breast, bacon, cheddar, sweet plantain and house sauce.",
    },
    tag: null,
    short: "Pollo",
    color: "#1f6b3a",
    cut: "/platos/pollo.webp",
  },
  {
    id: "papas-de-la-casa",
    name: "Papas de la casa",
    description: {
      es: "Papas rústicas con cilantro y especias. El acompañante que nadie deja en el plato.",
      en: "Rustic fries with cilantro and spices. The side nobody leaves behind.",
    },
    tag: { es: "Para compartir", en: "To share" },
    short: "Papas",
    color: "#0f5c6e",
    cut: "/platos/papas.webp",
  },
  {
    id: "mazorcada",
    name: "Mazorcada del Parce",
    description: {
      es: "Mazorca desgranada con carnes, queso y salsas. Colombia entera en un solo pote.",
      en: "Corn off the cob loaded with meats, cheese and sauces. All of Colombia in one bowl.",
    },
    tag: { es: "Solo en el truck", en: "Truck only" },
    // PENDIENTE: no hay foto de la mazorcada. La que había (dsc06089) es una
    // hamburguesa con papas, y mostraba otro plato con su nombre.
    short: "Mazorcada",
    color: "#1f4e9e",
    cut: null,
  },
];

/**
 * Curaduría de la galería. Alterna vertical y horizontal para dar ritmo.
 */
export const GALLERY_IDS = [
  "dsc06036",
  "dsc05957",
  "dsc06093",
  "dsc06081",
  "dsc06027",
  "dsc06152",
  "dsc06079",
  "dsc06143",
];
