import Link from "next/link";
import { cargarCatalogo } from "@/lib/datos";
import BuscadorPiezas from "@/components/BuscadorPiezas";

export const dynamic = "force-dynamic";

const BASE = "rounded-[10px] min-h-16 px-4 py-3 flex items-center justify-between gap-3 text-lg font-medium";

/** Inicio «¿A qué entrás?»: buscador de piezas arriba y cinco botones grandes. */
export default async function InicioPage() {
  const cat = await cargarCatalogo();
  const piezas = cat.instrumentales.map((i) => ({
    id: i.id,
    codigo: i.codigo,
    nombre: i.nombre,
    alias: i.alias,
    partes: i.componentes.map((c) => `${c.codigo_o_medida} ${c.nombre ?? ""}`).join(" "),
  }));

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-tenue">Inicio</p>
        <h1 className="titulo text-4xl">¿A qué entrás?</h1>
      </div>

      <BuscadorPiezas piezas={piezas} />

      <div className="grid grid-cols-2 gap-3">
        <Link href="/producir" className={`${BASE} col-span-2 bg-[#1D9E75] text-white`}>
          Producir <span aria-hidden="true">→</span>
        </Link>
        <Link href="/guia" className={`${BASE} bg-[#E6F1FB] text-[#0C447C]`}>
          Ver un plano <span aria-hidden="true">📐</span>
        </Link>
        <Link href="/cargar" className={`${BASE} bg-[#EEEDFE] text-[#3C3489]`}>
          Cargar stock <span aria-hidden="true">➕</span>
        </Link>
        <Link href="/stock" className={`${BASE} bg-[#EEEDFE] text-[#3C3489]`}>
          Ver stock <span aria-hidden="true">📦</span>
        </Link>
        <Link href="/produccion" className={`${BASE} bg-[#FAECE7] text-[#712B13]`}>
          Pedidos <span aria-hidden="true">📋</span>
        </Link>
      </div>
    </div>
  );
}
