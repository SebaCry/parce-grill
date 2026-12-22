import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Lo más pesado del sitio. Sin esto se vuelve a validar en cada visita.
        // El nombre no cambia al regenerarlo: por eso un día y no un año.
        source: "/models/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  async redirects() {
    return [
      // La raíz no renderiza: sólo existen /es y /en, y así el canonical de
      // cada idioma es inequívoco para los buscadores.
      { source: "/", destination: "/es", permanent: false },
    ];
  },
};

export default nextConfig;
