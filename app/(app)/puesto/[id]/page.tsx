import Link from "next/link";
import { notFound } from "next/navigation";
import { db, sinError } from "@/lib/db";
import { archivosDe, cargarCatalogo, usosDe } from "@/lib/datos";
import { archivosQueFaltan, piezasTerminadas, TIPO_LABEL } from "@/lib/calculos";
import { IMAGENES, PROGRAMAS_CNC, iconoArchivo } from "@/lib/formato";
import type { Archivo, Proceso } from "@/lib/tipos";
import Visor3D from "@/components/Visor3DDinamico";
import CargarFaltante from "@/components/CargarFaltante";
import CargarLoHecho from "@/components/CargarLoHecho";
import TextoFormato from "@/components/TextoFormato";
import { Etiqueta } from "@/components/Estado";

export const dynamic = "force-dynamic";

const es2dVisible = (a: Archivo) => a.tipo === "pdf" || (IMAGENES.includes(a.tipo) && /^plano/i.test(a.nombre.trim()));

/** Puesto de trabajo de una pieza: stock, plano 2D, 3D, código G, pasos de producción y «Cargar lo hecho», todo en una pantalla. */
export default async function PuestoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const cat = await cargarCatalogo();
  const inst = cat.porId.get(id);
  if (!inst) notFound();

  const partes = inst.componentes.filter((c) => c.clase === (inst.tipo === "medidas" ? "medida" : "pieza"));
  const [archInst, archPartes, procesos] = await Promise.all([
    archivosDe("instrumental", [id]),
    archivosDe("componente", partes.map((c) => c.id)),
    db().from("procesos").select("*").eq("instrumental_id", id).order("orden").then((r) => sinError(r) as Proceso[]),
  ]);
  const propios = archInst.filter((a) => a.vigente);
  const deLasPartes = archPartes.filter((a) => a.vigente);
  const todos = [...propios, ...deLasPartes];
  const falta = archivosQueFaltan(todos, { seFabrica: inst.origen === "propia" });

  const plano = todos.find(es2dVisible);
  const stl = todos.find((a) => a.tipo === "stl");
  const otros3d = todos.filter((a) => ["stp", "step"].includes(a.tipo));
  const otros2d = todos.filter((a) => ["dwg", "dxf"].includes(a.tipo));
  const programas = todos.filter((a) => PROGRAMAS_CNC.includes(a.tipo));
  const volver = `/puesto/${id}`;
  const usos = usosDe(cat, id);
  const procsInst = procesos.filter((p) => !p.componente_id);
  
  return (
    <div className="space-y-5 max-w-3xl">
      {/* Encabezado */}
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-tenue">
          <Link href="/producir" className="hover:underline">
            Producir
          </Link>{" "}
          / {inst.codigo}
        </p>
        <h1 className="titulo text-4xl">{inst.nombre}</h1>
        <div className="flex flex-wrap gap-2 items-center">
          <Etiqueta>{inst.codigo}</Etiqueta>
          <Etiqueta>{TIPO_LABEL[inst.tipo]}</Etiqueta>
          {inst.origen === "tercerizado" && <Etiqueta tono="acento">Tercerizado{inst.proveedor ? ` · ${inst.proveedor}` : ""}</Etiqueta>}
          {usos.map((u) => (
            <span key={u.caja.id} className="text-sm text-tenue">
              {u.caja.nombre} ×{u.cantPorCaja}
            </span>
          ))}
        </div>
        <p className="flex flex-wrap gap-3 text-sm">
          <Link href={`/guia/${inst.id}`} className="underline text-acento">
            Guía completa
          </Link>
          <Link href={`/instrumental/${inst.id}`} className="underline text-acento">
            Ficha y edición
          </Link>
        </p>
      </div>

      {/* Stock y carga */}
      <section className="card p-4 space-y-3" aria-labelledby="stock">
        <h2 id="stock" className="titulo text-2xl">
          Stock
        </h2>
        {inst.tipo === "simple" && (
          <p className="text-lg">
            Terminadas: <strong className="font-mono text-2xl">{inst.stock_terminado}</strong>
          </p>
        )}
        {inst.tipo !== "simple" && (
          <p className="text-lg">
            {inst.tipo === "medidas" ? "Sets completos" : "Armados"}: <strong className="font-mono text-2xl">{piezasTerminadas(inst)}</strong>
            {inst.tipo === "complejo" && <span className="text-sm text-tenue"> · armados en stock: {inst.unidades_armadas}</span>}
          </p>
        )}
        {inst.tipo === "simple" && <CargarLoHecho objetivo="stock_terminado" id={inst.id} etiqueta={inst.nombre} />}
        {inst.tipo !== "simple" && (
          <>
            <h3 className="etiqueta">{inst.tipo === "medidas" ? "Cada medida" : "Cada parte"}: tocá «Cargar lo hecho» en la que hiciste</h3>
            {partes.length === 0 && <p className="text-sm text-tenue">Todavía no tiene {inst.tipo === "medidas" ? "medidas" : "partes"} cargadas.</p>}
            <ul className="divide-y divide-borde">
              {partes.map((c) => {
                const arch = deLasPartes.filter((a) => a.entidad_id === c.id);
                return (
                  <li key={c.id} className="py-3 space-y-2">
                    <p>
                      <span className="font-mono font-medium">{c.codigo_o_medida}</span>
                      {c.nombre ? ` · ${c.nombre}` : ""} — hay <strong className="font-mono">{c.stock}</strong>
                      {c.cant_por_unidad > 1 && <span className="text-xs text-tenue"> · {c.cant_por_unidad} por unidad</span>}
                    </p>
                    <CargarLoHecho objetivo="stock" id={c.id} etiqueta={`${inst.nombre} ${c.codigo_o_medida}`} chico />
                    <ArchivosLinks archivos={arch} volver={volver} />
                  </li>
                );
              })}
            </ul>
            {inst.tipo === "complejo" && (
              <Link href={`/cargar?abrir=${inst.id}`} className="btn inline-flex">
                ⚒ Armar con las partes hechas
              </Link>
            )}
          </>
        )}
      </section>

      {/* Plano 2D */}
      <section className="card p-4 space-y-3" aria-labelledby="plano">
        <h2 id="plano" className="titulo text-2xl">
          Plano 2D
        </h2>
        {falta.plano2d && <CargarFaltante que="plano2d" entidad="instrumental" entidadId={inst.id} />}
        {plano &&
          (plano.tipo === "pdf" ? (
            <iframe src={`/archivos/${plano.id}`} title={plano.nombre} className="w-full h-[70vh] rounded-lg border border-borde bg-white" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/archivos/${plano.id}`} alt={plano.nombre} className="w-full max-h-[70vh] object-contain rounded-lg border border-borde bg-white" />
          ))}
        {otros2d.length > 0 && <ArchivosLinks archivos={otros2d} volver={volver} />}
        {!falta.plano2d && !plano && <p className="text-sm text-tenue">El plano está en un archivo de AutoCAD: el navegador no lo muestra, descargalo.</p>}
      </section>

      {/* 3D */}
      <section className="card p-4 space-y-3" aria-labelledby="modelo3d">
        <h2 id="modelo3d" className="titulo text-2xl">
          3D
        </h2>
        {falta.modelo3d && <CargarFaltante que="modelo3d" entidad="instrumental" entidadId={inst.id} />}
        {stl && <Visor3D archivoId={stl.id} />}
        {!stl && otros3d.length > 0 && <p className="text-sm text-tenue">El 3D está en formato STEP: el navegador no lo muestra, descargalo.</p>}
        <ArchivosLinks archivos={[...(stl ? [stl] : []), ...otros3d]} volver={volver} />
      </section>

      {/* Código G */}
      <section className="card p-4 space-y-3" aria-labelledby="codigog">
        <h2 id="codigog" className="titulo text-2xl">
          Código G
        </h2>
        {falta.codigoG && <CargarFaltante que="codigoG" entidad="instrumental" entidadId={inst.id} />}
        {inst.origen === "tercerizado" && <p className="text-sm text-tenue">Esta pieza se compra hecha: no lleva código G.</p>}
        <ArchivosLinks archivos={programas} volver={volver} />
      </section>

      {/* Pasos de producción */}
      <section className="card p-4 space-y-3" aria-labelledby="pasos">
        <h2 id="pasos" className="titulo text-2xl">
          Pasos de producción
        </h2>
        <TextoFormato texto={inst.proceso} vacio="Todavía no tiene proceso cargado." />
        {procsInst.length > 0 && <Pasos procesos={procsInst} />}
        {partes.map((c) => {
          const p = procesos.filter((x) => x.componente_id === c.id);
          if (!p.length && !c.proceso?.trim()) return null;
          return (
            <div key={c.id}>
              <h3 className="etiqueta">
                {c.codigo_o_medida}
                {c.nombre ? ` · ${c.nombre}` : ""}
              </h3>
              {c.proceso?.trim() && <TextoFormato texto={c.proceso} />}
              {p.length > 0 && <Pasos procesos={p} />}
            </div>
          );
        })}
        {inst.armado?.trim() && (
          <div>
            <h3 className="etiqueta">Armado</h3>
            <TextoFormato texto={inst.armado} />
          </div>
        )}
      </section>
    </div>
  );
}

function Pasos({ procesos }: { procesos: Proceso[] }) {
  return (
    <ol className="list-decimal pl-5 space-y-1 text-sm">
      {procesos.map((p) => (
        <li key={p.id}>
          <strong>{p.nombre}</strong>
          {p.tercerizado ? " · tercerizado" : p.maquina ? ` · ${p.maquina}` : ""}
          {p.notas ? <span className="text-tenue"> — {p.notas}</span> : null}
        </li>
      ))}
    </ol>
  );
}

/** Archivos como botones: abrir/descargar y, si es código G, «▶ Simular». */
function ArchivosLinks({ archivos, volver }: { archivos: Archivo[]; volver: string }) {
  if (archivos.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {archivos.map((a) => {
        const { icono } = iconoArchivo(a.tipo);
        const abre = a.tipo === "pdf" || IMAGENES.includes(a.tipo);
        return (
          <li key={a.id} className="flex flex-wrap gap-2">
            <a href={`/archivos/${a.id}${abre ? "" : "?descargar"}`} target="_blank" rel="noopener" className="btn">
              <span aria-hidden="true">{icono}</span> {a.nombre.replace(/\.[^.]+$/, "")}.{a.tipo}
              {abre ? "" : " (descargar)"}
            </a>
            {PROGRAMAS_CNC.includes(a.tipo) && (
              <a
                href={`/simulador-cnc.html?archivo=${a.id}&nombre=${encodeURIComponent(a.nombre.replace(/\.[^.]+$/, ""))}&volver=${encodeURIComponent(volver)}`}
                className="btn btn-primario"
              >
                ▶ Simular
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
