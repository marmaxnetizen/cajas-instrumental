"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BARRA, seccionActiva } from "@/lib/menu";

/** Menú de arriba (solo en pantallas anchas). */
export default function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Principal" className="hidden md:block flex-1 min-w-0 overflow-x-auto">
      <ul className="flex gap-1 whitespace-nowrap">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={seccionActiva(l.href, path) ? "page" : undefined}
              className={`inline-flex items-center h-10 px-3 rounded text-sm font-semibold ${
                seccionActiva(l.href, path) ? "bg-acento text-acento-texto" : "text-tenue hover:bg-superficie-2 hover:text-texto"
              }`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Barra de abajo en el celular: 4 botones grandes. */
export function BarraInferior() {
  const path = usePathname();
  return (
    <nav aria-label="Accesos rápidos" className="no-imprimir md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-borde bg-superficie pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-4">
        {BARRA.map((l) => {
          const activo = seccionActiva(l.href, path);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={activo ? "page" : undefined}
                className={`flex flex-col items-center justify-center h-16 text-xs font-semibold ${activo ? "text-acento" : "text-tenue"}`}
              >
                <span aria-hidden="true" className="text-2xl leading-none">
                  {l.icono}
                </span>
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
