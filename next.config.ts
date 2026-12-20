import type { NextConfig } from "next";

// Encabezados de seguridad para todas las páginas:
// - nadie puede meter el taller dentro de un marco de otra página (engaño de clics); los archivos propios sí (SAMEORIGIN)
// - el navegador no "adivina" tipos de archivo y no manda la dirección completa a otros sitios
// - la web no pide micrófono ni ubicación; la cámara solo la puede usar el propio sitio
const encabezadosSeguridad = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: encabezadosSeguridad }];
  },
};

export default nextConfig;
