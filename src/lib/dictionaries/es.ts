/**
 * Copy en español. Este archivo define la FORMA del diccionario: `en.ts` se
 * tipa contra él, así que añadir una clave aquí obliga a traducirla allá.
 *
 * La voz es la de su propio Instagram: paisa, directa, de usted, sin floritura
 * de restaurante. Va del lado de la calle: lo que diría un letrero pintado.
 *
 * Los textos con {llaves} se completan en el cliente (estado del truck): el
 * diccionario viaja del servidor a componentes cliente y no puede llevar
 * funciones.
 */
export const es = {
  meta: {
    title: "El Parce Grill · Hamburguesas colombianas en Utah y Temecula",
    description:
      "Food truck de hamburguesas colombianas: papa al hilo, chimichurri criollo y tocineta en pan brioche. Abierto de noche en Temecula. Pida por DoorDash o WhatsApp.",
    ogAlt: "La Colombiana, la hamburguesa insignia de El Parce Grill",
  },

  nav: {
    menu: "Carta",
    gallery: "Fotos",
    locations: "Dónde estamos",
    order: "Pedir",
    skipToContent: "Saltar al contenido",
    menuOpen: "Abrir menú",
    menuClose: "Cerrar menú",
  },

  status: {
    open: "Abierto en {city}, cierra a las {time}",
    today: "Hoy en {city} desde las {time}",
    tomorrow: "Mañana en {city} desde las {time}",
    later: "El {day} en {city} desde las {time}",
    // Lo que se ve antes de calcular la hora: no depende del reloj, así que el
    // HTML del servidor y el del cliente coinciden.
    fallback: "{city}, de noche",
    days: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
  },

  hero: {
    // Va en letra de brocha, encima del PARCE gigante del 3D.
    greeting: "¡Ey,",
    title: "Hamburguesas colombianas",
    cta: "Ver la carta",
    scroll: "Baje y métase",
  },

  // Los textos de la película. Uno por toma: ver TOMAS en lib/tomas.ts.
  // PENDIENTE: faltan los datos de verdad de la historia (quién, de qué ciudad,
  // desde cuándo). Estas frases vienen de su Instagram y no inventan nada.
  film: [
    { title: "Queso fundido", body: "Una receta que no se negocia y muchas horas de plancha." },
    { title: "Tocineta", body: "De la que se asoma por el borde y no pide permiso." },
    { title: "Carne desmechada", body: "Lenta. La más criolla de todas." },
    { title: "Esto se hereda", body: "Esa sazón no se aprende. Va en cada bocado." },
    { title: "De Colombia pa'cá", body: "Parqueamos en Utah con una parrilla. Ahora también en Temecula: mismo fuego, nueva esquina." },
  ],

  menu: {
    title: "La carta",
    priceNote: "Precios y disponibilidad del día en DoorDash.",
    noPhoto: "Pregunte en la ventanilla",
    whatsapp: "Pedir por WhatsApp",
    // Primera línea del mensaje; debajo va la lista de platos.
    message: "Hola, parce. Quiero pedir:",
    add: "Sumar",
    remove: "Quitar",
    prev: "Plato anterior",
    next: "Plato siguiente",
  },

  gallery: {
    title: "Para antojarse",
    follow: "Síganos en Instagram",
  },

  order: {
    title: "Pídala ya",
    lead: "A domicilio por DoorDash, o escríbanos y la tenemos lista cuando llegue.",
    doordash: "Pedir por DoorDash",
    whatsapp: "Escribir por WhatsApp",
    whatsappText: "Hola, parce. Quiero hacer un pedido.",
    call: "O llame:",
  },

  locations: {
    title: "Dónde estamos",
    hoursLabel: "Horario",
    directions: "Cómo llegar",
    soon: "Dirección y horario por confirmar",
  },

  bar: {
    order: "Pedir",
    directions: "Llegar",
  },

  footer: {
    tagline: "El sabor de Colombia que se siente en el alma",
    rights: "Todos los derechos reservados.",
    madeWith: "Hecho con fuego en Utah y Temecula.",
    nav: "Navegación",
    contact: "Contacto",
  },

  a11y: {
    langLabel: "Idioma",
    switchTo: "Ver en inglés",
    film: "Dos manos sostienen una hamburguesa con queso fundido, tocineta y carne desmechada, a la luz de las brasas.",
  },
};

/**
 * Sin `as const` a propósito: los literales se ensanchan a `string` y `string[]`,
 * de modo que `en.ts` puede tiparse contra esta forma y el compilador avisa si
 * falta una clave, en vez de exigir el mismo texto.
 */
export type Dictionary = typeof es;
