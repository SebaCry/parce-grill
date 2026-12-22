import type { ComponentProps } from "react";

type Variant = "queso" | "tinta" | "papel" | "borde";

const BASE =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-bold transition-[background-color,color,transform] duration-200 active:scale-[0.97]";

/** `queso` es el botón de pedir; el resto se escoge por contraste con el fondo. */
const VARIANTS: Record<Variant, string> = {
  queso: "bg-amarillo text-tinta hover:bg-white",
  tinta: "bg-tinta text-white hover:bg-rojo",
  papel: "bg-papel text-tinta hover:bg-tinta hover:text-white",
  borde: "border-2 border-current hover:bg-white hover:text-tinta hover:border-white",
};

type Props = {
  href: string;
  /** DoorDash, WhatsApp, Maps e Instagram abren en otra pestaña. */
  external?: boolean;
  variant?: Variant;
} & Omit<ComponentProps<"a">, "href">;

export function CtaLink({ href, external = false, variant = "queso", className = "", ...rest }: Props) {
  return (
    <a
      href={href}
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      {...rest}
    />
  );
}
