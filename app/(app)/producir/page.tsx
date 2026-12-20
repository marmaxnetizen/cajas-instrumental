import Link from "next/link";
import { cargarCatalogo } from "@/lib/datos";
import { cargarPedidos, nombreLinea } from "@/lib/pedidos";
import { listadoGeneral, terminadasLinea } from "@/lib/calculos";
import { ordenesReposicionAbiertas } from "@/lib/emergencia";
import { cajasParaPedidos, filasFabricar, pedidosAbiertos, type FilaFabricarVista } from "@/lib/fabricar";

export const dynamic = "force-dynamic";

/** Producir: lo que hay que fabricar ahora. Cada fila lleva al puesto de trabajo de la pieza. */
export default async function ProducirPage() {
  const [cat, reposiciones, ordenes, abiertos] = await Promise.all([
    cargarCatalogo(),
    ordenesReposicionAbiertas(),
    cargarPedidos(["en_produccion"], { col: "recepcionado_en" }),
    pedidosAbiertos(),
  ]);

  const deOrdenes = Object.entries(listadoGeneral(ordenes))
    .map(([clave, cantidad]) => {
      const [id, comp = null] = clave.split("|");
      const inst = cat.porId.get(id);
      return inst ? { clave, inst, nombre: nombreLinea(cat, id, comp), faltan: Math.max(0, cantidad - terminadasLinea(inst, comp)), cantidad } : null;
    })
    .filter((x): x is NonNullable<typeof x> => !!x && x.faltan > 0)
    .sort((a, b) => a.inst.orden - b.inst.orden || a.inst.codigo.localeCompare(b.inst.codigo, "es", { numeric: true }));

  const queFabricar = filasFabricar(cat, cajasParaPedidos(cat, abiertos));

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-tenue">
          <Link href="/" className="hover:underline">
            Inicio
          </Link>{" "}
          / Producir
        </p>
        <h1 className="titulo text-4xl">Producir</h1>
        <p className="text-sm text-tenue mt-1">Tocá una pieza para abrir su puesto de trabajo: plano, código G, pasos y botón para cargar lo hecho.</p>
      </div>

      <section className="space-y-2">
        <h2 className="titulo text-2xl">Órdenes de reposición abiertas</h2>
        {reposiciones.length === 0 ? (
          <p className="card p-4 text-sm text-tenue">No hay órdenes de reposición abiertas.</p>
        ) : (
          <ul className="space-y-3">
            {reposiciones.map((o) => {
              const caja = cat.cajas.find((c) => c.id === o.caja_id);
              const filas = filasFabricar(cat, { [o.caja_id]: o.cantidad });
              return (
                <li key={o.id} className="card p-3 space-y-2">
                  <p className="font-semibold">
                    <span className="font-mono">{o.numero}</span> · {o.cantidad} × {caja?.nombre ?? "caja"}
                  </p>
                  {filas.length === 0 ? <p className="text-sm text-disponible font-semibold">✓ Con el stock actual alcanza.</p> : <FilasPiezas filas={filas} />}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="titulo text-2xl">Pedidos en producción</h2>
        {deOrdenes.length === 0 ? (
          <p className="card p-4 text-sm text-tenue">Nada para fabricar de los pedidos en producción.</p>
        ) : (
          <ul className="card divide-y divide-borde">
            {deOrdenes.map((x) => (
              <li key={x.clave}>
                <Link href={`/puesto/${x.inst.id}`} className="flex items-center gap-3 px-3 min-h-14 hover:bg-superficie-2">
                  <span className="min-w-0">
                    <span className="block font-medium leading-tight">{x.nombre}</span>
                    <span className="block font-mono text-xs text-tenue">{x.inst.codigo}</span>
                  </span>
                  <span className="ml-auto text-right shrink-0">
                    <span className="block font-mono text-xl font-medium text-falta">✕ {x.faltan}</span>
                    <span className="block text-[11px] text-tenue">faltan (pedidas {x.cantidad})</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="titulo text-2xl">Qué fabricar</h2>
          <Link href="/stock/fabricar?modo=pedidos" className="text-sm underline text-acento">
            Ver la lista completa
          </Link>
        </div>
        <p className="text-xs text-tenue">Para cubrir todos los pedidos abiertos, sumando lo que comparten las cajas y descontando el stock.</p>
        {queFabricar.length === 0 ? (
          <p className="card p-4 text-sm text-disponible font-semibold">✓ No hace falta fabricar nada: alcanza con el stock actual.</p>
        ) : (
          <FilasPiezas filas={queFabricar} />
        )}
      </section>
    </div>
  );
}

function FilasPiezas({ filas }: { filas: FilaFabricarVista[] }) {
  return (
    <ul className="card divide-y divide-borde">
      {filas.map((f, n) => (
        <li key={`${f.instId}-${f.componente ?? ""}-${n}`}>
          <Link href={`/puesto/${f.instId}`} className="flex items-center gap-3 px-3 min-h-14 hover:bg-superficie-2">
            <span className="min-w-0">
              <span className="block font-medium leading-tight">
                {f.instrumental}
                {f.componente ? ` · ${f.componente}` : ""}
              </span>
              <span className="block text-xs text-tenue">
                <span className="font-mono">{f.codigo}</span> · {f.origen}
                {f.nota ? ` · ${f.nota}` : ""}
              </span>
            </span>
            <span className="ml-auto font-mono text-xl font-medium shrink-0">{f.cantidad}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
