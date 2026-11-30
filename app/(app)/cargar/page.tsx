import Link from "next/link";
import { archivosDe, cargarCatalogo, usosDe } from "@/lib/datos";
import { completosConComponentes, piezasTerminadas, TIPO_LABEL } from "@/lib/calculos";
import { IMAGENES } from "@/lib/formato";
import ControlStock from "@/components/ControlStock";
import FormAccion from "@/components/FormAccion";
import FotoInstrumental from "@/components/FotoInstrumental";
import { Etiqueta } from "@/components/Estado";
import { armarVarias } from "../instrumental/acciones";

export const dynamic = "force-dynamic";

/**
 * Cargar producción: todo en una pantalla. Buscás la pieza, cargás lo que salió del taller
 * (pieza simple, cada parte o cada medida) y armás varias unidades de una vez.
 */
export default async function CargarProduccionPage({ searchParams }: { searchParams: Promise<{ q?: string; abrir?: string }> }) {
  const { q, abrir } = await searchParams;
  const busca = (q ?? "").trim();
  const t = normalizar(busca);
  const cat = await cargarCatalogo();
  const lista = cat.instrumentales.filter(
    (i) =>
      !t ||
      [i.nombre, i.codigo, i.alias, ...i.componentes.flatMap((c) => [c.nombre, c.codigo_o_medida])]
        .filter(Boolean)
        .some((v) => normalizar(String(v)).includes(t)),
  );
  const fotos = await archivosDe(
    "instrumental",
    lista.map((i) => i.id),
  );
  const fotoDe = (id: string) => fotos.find((a) => a.entidad_id === id && a.vigente && IMAGENES.includes(a.tipo))?.id;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="titulo text-3xl sm:text-4xl">➕ Cargar producción</h1>
        <p className="text-sm text-tenue max-w-3xl">
          Tocá la pieza que hiciste. Con <strong>+ / −</strong> sumás de a 1; <strong>tocá el número</strong> para cargar varias de una vez (por ejemplo 20).
          En las piezas de varias partes, cargá las partes y después tocá <strong>Armar</strong> con la cantidad.
        </p>
      </div>

      <form role="search" className="flex gap-2">
        <input name="q" defaultValue={busca} className="campo flex-1 min-w-0 text-lg" placeholder="Buscar: impactor, tornillo, Ø50, DM-06…" aria-label="Buscar pieza" />
        <button className="btn btn-primario">Buscar</button>
        {busca && (
          <Link href="/cargar" className="btn">
            Limpiar
          </Link>
        )}
      </form>

      {lista.length === 0 && <p className="card p-6 text-tenue">No encontré nada con «{busca}».</p>}

      <ul className="space-y-2">
        {lista.map((inst) => {
          const partes = inst.componentes.filter((c) => c.clase === (inst.tipo === "medidas" ? "medida" : "pieza"));
          const juegos = completosConComponentes(inst);
          const cajas = usosDe(cat, inst.id).map((u) => u.caja.codigo);
          return (
            <li key={inst.id}>
              <details className="card" open={abrir === inst.id || lista.length === 1}>
                <summary className="cursor-pointer p-3 flex items-center gap-3">
                  <FotoInstrumental codigo={inst.codigo} nombre={inst.nombre} archivoId={fotoDe(inst.id)} tam="w-14 h-14" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-tight">{inst.nombre}</span>
                    <span className="flex flex-wrap gap-1 items-center text-xs text-tenue">
                      <Etiqueta>{inst.codigo}</Etiqueta> {TIPO_LABEL[inst.tipo]} · {cajas.join(" · ")}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-mono text-xl font-semibold">{piezasTerminadas(inst)}</span>
                    <span className="block text-[11px] text-tenue">{inst.tipo === "medidas" ? "sets" : inst.tipo === "complejo" ? "armados" : "hechas"}</span>
                  </span>
                </summary>

                <div className="border-t border-borde p-3 space-y-3">
                  {inst.tipo === "simple" && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">Piezas terminadas</span>
                      <ControlStock objetivo="stock_terminado" id={inst.id} valor={inst.stock_terminado} etiqueta={`Terminadas de ${inst.nombre}`} grande />
                    </div>
                  )}

                  {inst.tipo !== "simple" && (
                    <>
                      <h3 className="etiqueta">{inst.tipo === "medidas" ? "Medidas (cada una por separado)" : "Partes sueltas hechas"}</h3>
                      <ul className="divide-y divide-borde">
                        {partes.map((c) => (
                          <li key={c.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                            <span>
                              <span className="font-mono font-semibold">{c.codigo_o_medida}</span>
                              {c.nombre ? ` · ${c.nombre}` : ""}
                              {inst.tipo === "complejo" && c.cant_por_unidad > 1 && <span className="text-xs text-tenue"> · {c.cant_por_unidad} por unidad</span>}
                            </span>
                            <ControlStock objetivo="stock" id={c.id} valor={c.stock} etiqueta={`${inst.nombre} ${c.codigo_o_medida}`} grande />
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {inst.tipo === "complejo" && (
                    <div className="rounded-lg border border-borde bg-superficie-2 p-3 space-y-2">
                      <p className="text-sm">
                        <strong>Armar:</strong> con las partes de arriba alcanza para <strong className="font-mono">{juegos}</strong>. Ya armados:{" "}
                        <strong className="font-mono">{inst.unidades_armadas}</strong>.
                      </p>
                      {juegos > 0 ? (
                        <FormAccion
                          accion={armarVarias.bind(null, inst.id)}
                          className="flex flex-wrap items-end gap-2"
                          textoBoton="⚒ Armar"
                          ok="Armado"
                          confirmar={`¿Armar ${inst.nombre}? Se descuenta un juego de partes por cada unidad.`}
                        >
                          <label>
                            <span className="etiqueta">Cuántas</span>
                            <input name="n" type="number" min={1} max={juegos} defaultValue={juegos} inputMode="numeric" className="campo w-24 font-mono text-lg" required />
                          </label>
                        </FormAccion>
                      ) : (
                        <p className="text-sm text-tenue">Todavía no hay un juego completo de partes para armar.</p>
                      )}
                    </div>
                  )}

                  <Link href={`/guia/${inst.id}`} className="text-sm underline text-acento">
                    📐 Ver planos y proceso
                  </Link>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function normalizar(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
