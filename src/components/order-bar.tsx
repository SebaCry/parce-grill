import { SITE, LOCATIONS } from "@/data/site";
import type { Dictionary } from "@/lib/i18n";
import { mapsUrl } from "@/lib/links";

const temecula = LOCATIONS.find((l) => l.id === "temecula")!;

/**
 * Barra fija de pedido en móvil. No se esconde con el scroll: en el teléfono es
 * la razón de la visita. En escritorio el botón de pedir va en la cabecera.
 */
export function OrderBar({ dict }: { dict: Dictionary }) {
  const item = "flex min-h-12 flex-1 items-center justify-center rounded-full text-sm font-bold";
  return (
    <nav
      aria-label={dict.nav.order}
      className="fixed inset-x-0 bottom-0 z-50 flex h-(--order-bar) items-center gap-2 bg-tinta px-3 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <a href={SITE.doordash} target="_blank" rel="noopener noreferrer" className={`${item} bg-amarillo text-tinta`}>
        {dict.bar.order}
      </a>
      {/* El pedido por WhatsApp se arma en la carta: un enlace suelto aquí
          perdería lo que ya se haya sumado. */}
      <a href="#carta" className={`${item} bg-papel text-tinta`}>
        {dict.nav.menu}
      </a>
      <a
        href={mapsUrl(temecula.mapsQuery)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${item} border-2 border-white text-white`}
      >
        {dict.bar.directions}
      </a>
    </nav>
  );
}
