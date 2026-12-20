/** Secciones de la app: menú de arriba (compu) y pantalla «Más» (celular). */
export const SECCIONES = [
  { href: "/", label: "Inicio", icono: "🏠", ayuda: "¿A qué entrás? Buscá una pieza o elegí qué hacer" },
  { href: "/producir", label: "Producir", icono: "🛠", ayuda: "Lo que hay que fabricar ahora" },
  { href: "/guia", label: "Guía", icono: "📐", ayuda: "Cajas, instrumental, partes, planos y armado" },
  { href: "/produccion", label: "Pedidos", icono: "📋", ayuda: "Órdenes, armar y entregar pedidos" },
  { href: "/cargar", label: "Cargar producción", icono: "➕", ayuda: "Sumar piezas hechas y armar instrumental" },
  { href: "/conteo", label: "Conteo de cajas", icono: "🧰", ayuda: "Cuántas cajas completas alcanza" },
  { href: "/instrumental", label: "Instrumental", icono: "🔧", ayuda: "Ficha completa y edición" },
  { href: "/stock", label: "Stock", icono: "📦", ayuda: "Stock, qué fabricar e historial" },
  { href: "/propuestas", label: "Propuestas", icono: "✅", ayuda: "Datos para completar: aprobá o rechazá" },
  { href: "/admin", label: "Administración", icono: "⚙️", ayuda: "Calidad, configuración y pedidos" },
  { href: "/tareas", label: "Tareas", icono: "☑️", ayuda: "Pendientes del equipo" },
  { href: "/novedades", label: "Novedades", icono: "📰", ayuda: "Cambios de la app y del catálogo" },
  { href: "/chat", label: "Chat", icono: "💬", ayuda: "Mensajes del equipo" },
];

/** Barra de abajo en el celular: lo que más se usa en el taller. */
export const BARRA = [
  { href: "/", label: "Inicio", icono: "🏠" },
  { href: "/producir", label: "Producir", icono: "🛠" },
  { href: "/cargar", label: "Cargar", icono: "➕" },
  { href: "/mas", label: "Más", icono: "☰" },
];

/** Qué botón queda marcado según la página. */
export function seccionActiva(href: string, path: string): boolean {
  if (href === "/") return path === "/";
  if (href === "/producir") return path.startsWith("/producir") || path.startsWith("/puesto");
  if (href === "/conteo") return path.startsWith("/conteo") || path.startsWith("/cajas");
  if (href === "/mas") return path === "/mas";
  return path.startsWith(href);
}
