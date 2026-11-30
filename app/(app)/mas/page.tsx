import Link from "next/link";
import { SECCIONES } from "@/lib/menu";

/** «Más» (celular): todas las secciones de la app en botones grandes. */
export default function MasPage() {
  return (
    <div className="space-y-4">
      <h1 className="titulo text-4xl">Todas las secciones</h1>
      <ul className="grid gap-2 sm:grid-cols-2">
        {SECCIONES.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="card p-4 flex items-center gap-3 min-h-16 hover:border-acento">
              <span aria-hidden="true" className="text-3xl">
                {s.icono}
              </span>
              <span>
                <span className="block font-semibold text-lg leading-tight">{s.label}</span>
                <span className="block text-sm text-tenue">{s.ayuda}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
