import type { Dictionary } from "./es";

/**
 * Copy en inglés. No es una traducción literal: el público anglo de Utah y
 * California responde a otra cadencia, y varias frases vienen de sus propios
 * captions en inglés.
 */
export const en: Dictionary = {
  meta: {
    title: "El Parce Grill · Colombian burgers in Utah and Temecula",
    description:
      "Colombian burger food truck: shoestring potato, criollo chimichurri and bacon on a brioche bun. Open nights in Temecula. Order on DoorDash or WhatsApp.",
    ogAlt: "La Colombiana, El Parce Grill's signature burger",
  },

  nav: {
    menu: "Menu",
    gallery: "Photos",
    locations: "Find us",
    order: "Order",
    skipToContent: "Skip to content",
    menuOpen: "Open menu",
    menuClose: "Close menu",
  },

  status: {
    open: "Open in {city}, closes at {time}",
    today: "Today in {city} from {time}",
    tomorrow: "Tomorrow in {city} from {time}",
    later: "{day} in {city} from {time}",
    fallback: "{city}, nights",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },

  hero: {
    greeting: "Ey,",
    title: "Colombian burgers",
    cta: "See the menu",
    scroll: "Scroll to dive in",
  },

  film: [
    { title: "Melted cheese", body: "A recipe we don't negotiate and a lot of hours on the grill." },
    { title: "Bacon", body: "The kind that hangs over the edge and doesn't ask permission." },
    { title: "Pulled beef", body: "Slow. The most criollo of them all." },
    { title: "It's inherited", body: "You can't learn this seasoning. It's in every bite." },
    { title: "From Colombia to here", body: "We parked in Utah with one grill. Now in Temecula too: same fire, new corner." },
  ],

  menu: {
    title: "The menu",
    priceNote: "Today's prices and availability on DoorDash.",
    noPhoto: "Ask at the window",
    whatsapp: "Order on WhatsApp",
    message: "Hi! I'd like to order:",
    add: "Add",
    remove: "Remove",
    prev: "Previous item",
    next: "Next item",
  },

  gallery: {
    title: "Go ahead, crave it",
    follow: "Follow us on Instagram",
  },

  order: {
    title: "Order up",
    lead: "Delivery through DoorDash, or message us and we'll have it ready when you pull up.",
    doordash: "Order on DoorDash",
    whatsapp: "Message on WhatsApp",
    whatsappText: "Hi! I'd like to place an order.",
    call: "Or call:",
  },

  locations: {
    title: "Find us",
    hoursLabel: "Hours",
    directions: "Get directions",
    soon: "Address and hours coming soon",
  },

  bar: {
    order: "Order",
    directions: "Directions",
  },

  footer: {
    tagline: "The taste of Colombia you feel in your soul",
    rights: "All rights reserved.",
    madeWith: "Made with fire in Utah and Temecula.",
    nav: "Navigation",
    contact: "Contact",
  },

  a11y: {
    langLabel: "Language",
    switchTo: "Ver en español",
    film: "Two hands holding a burger with melted cheese, bacon and pulled beef, lit by glowing embers.",
  },
};
