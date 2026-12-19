"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export interface PiezaBuscable {
  id: string;
  codigo: string;
  nombre: string;
  alias: string | null;
  /** Nombres y medidas de sus partes, para que «tornillo» o «Ø50» también la encuentren. */
  partes: string;
}

const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Buscador de piezas: escribís y te lleva directo al puesto de trabajo de la pieza. */
export default function BuscadorPiezas({ piezas }: { piezas: PiezaBuscable[] }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const t = normalizar(q.trim());
  const resultados = t
    ? piezas.filter((p) => [p.codigo, p.nombre, p.alias ?? "", p.partes].some((v) => normalizar(v).includes(t))).slice(0, 8)
    : [];

  return (
    <div className="space-y-2">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (resultados[0]) router.push(`/puesto/${resultados[0].id}`);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="campo w-full text-lg"
          placeholder="Buscar una pieza: tapón, DM-10, Ø50…"
          aria-label="Buscar una pieza"
          autoComplete="off"
          enterKeyHint="search"
        />
      </form>
      {t && resultados.length === 0 && <p className="text-sm text-tenue">No encontré nada con «{q.trim()}». Probá con otra palabra o con el código.</p>}
      {resultados.length > 0 && (
        <ul className="card divide-y divide-borde">
          {resultados.map((p) => (
            <li key={p.id}>
              <Link href={`/puesto/${p.id}`} className="flex items-center gap-3 px-3 min-h-12 hover:bg-superficie-2">
                <span className="font-mono text-sm text-tenue shrink-0">{p.codigo}</span>
                <span className="font-medium leading-tight">{p.nombre}</span>
                <span aria-hidden="true" className="ml-auto text-tenue">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
