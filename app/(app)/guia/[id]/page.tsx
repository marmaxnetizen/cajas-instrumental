import Link from "next/link";
import { notFound } from "next/navigation";
import { db, sinError } from "@/lib/db";
import { archivosDe, cargarCatalogo, usosDe } from "@/lib/datos";
import { archivosQueFaltan, TIPO_LABEL } from "@/lib/calculos";
import { esFoto, iconoArchivo, IMAGENES, PROGRAMAS_CNC } from "@/lib/formato";
import type { Archivo, Nota, Proceso } from "@/lib/tipos";
import FotoInstrumental from "@/components/FotoInstrumental";
import TextoFormato from "@/components/TextoFormato";
import EditorTexto from "@/components/EditorTexto";
import { Etiqueta } from "@/components/Estado";
import CargarFaltante from "@/components/CargarFaltante";

/** Guía de producción de un instrumental: qué es, sus partes (con foto, plano, máquina y proceso) y cómo se arma. */
export default async function GuiaInstrumental({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const cat = await cargarCatalogo();
  const inst = cat.porId.get(id);
  if (!inst) notFound();

  const usos = usosDe(cat, id);
  const comps = inst.componentes.filter((c) => c.clase === (inst.tipo === "medidas" ? "medida" : "pieza"));
  const [archivos, archivosComp, notas, procesos] = await Promise.all([
    archivosDe("instrumental", [id]),
    archivosDe(
      "componente",
      comps.map((c) => c.id),
    ),
    db().from("notas").select("*").eq("instrumental_id", id).order("creado_en").then((r) => sinError(r) as Nota[]),
    db().from("procesos").select("*").eq("instrumental_id", id).order("orden").then((r) => sinError(r) as Proceso[]),
  ]);
  const vigentes = archivos.filter((a) => a.vigente);
  const foto = vigentes.find((a) => esFoto(a))?.id;
  const falta = archivosQueFaltan([...vigentes, ...archivosComp.filter((a) => a.vigente)], { seFabrica: inst.origen === "propia" });
  const palabra = inst.tipo === "medidas" ? "Medidas" : "Partes";

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-tenue">
          <Link href="/guia" className="hover:underline">
            Guía
          </Link>
          {usos.map((u) => (
            <span key={u.caja.id}>
              {" / "}
              <Link href={`/guia#${u.caja.codigo}`} className="hover:underline">
                {u.caja.codigo}
              </Link>
            </span>
          ))}
          {" / "}
          {inst.codigo}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <FotoInstrumental codigo={inst.codigo} nombre={inst.nombre} archivoId={foto} tam="w-full h-56 sm:w-56 sm:h-56" />
          <div className="min-w-0 space-y-2">
            <h1 className="titulo text-4xl">{inst.nombre}</h1>
            {inst.alias && <p className="text-tenue">{inst.alias}</p>}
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
            <Link href={`/instrumental/${inst.id}`} className="btn inline-flex">
              Ficha completa (stock y edición)
            </Link>
          </div>
        </div>
      </div>

      {/* Qué es */}
      <section className="card p-4 space-y-3">
        <h2 className="titulo text-2xl">Qué es</h2>
        <TextoFormato texto={inst.descripcion} vacio="Todavía no tiene descripción. Cargala en la ficha completa." />
        <Datos
          filas={[
            ["Material", inst.material],
            ["Terminación", inst.terminacion],
            ["Etapa", inst.etapa],
            ["Máquina", inst.maquina],
            ["Herramientas", inst.herramientas],
          ]}
        />
      </section>

      {/* Planos y archivos del instrumental */}
      <section className="card p-4 space-y-3">
        <h2 className="titulo text-2xl">Planos y archivos</h2>
        {falta.plano2d && <CargarFaltante que="plano2d" entidad="instrumental" entidadId={inst.id} />}
        {falta.modelo3d && <CargarFaltante que="modelo3d" entidad="instrumental" entidadId={inst.id} />}
        {falta.codigoG && <CargarFaltante que="codigoG" entidad="instrumental" entidadId={inst.id} />}
        <Link href={`/puesto/${inst.id}`} className="btn btn-primario inline-flex">
          🛠 Abrir el puesto de trabajo
        </Link>
        <ListaArchivos archivos={vigentes} volver={`/guia/${inst.id}`} vacio="No hay planos cargados para el instrumental completo." />
      </section>

      {/* Partes o medidas */}
      {inst.tipo !== "simple" && (
        <section className="card p-4 space-y-4">
          <h2 className="titulo text-2xl">
            {palabra} ({comps.length})
          </h2>
          {comps.length === 0 ? (
            <p className="text-sm text-tenue">Todavía no tiene {palabra.toLowerCase()} cargadas.</p>
          ) : (
            <ol className="grid gap-4 lg:grid-cols-2">
              {comps.map((c, n) => {
                const arch = archivosComp.filter((a) => a.entidad_id === c.id && a.vigente);
                const fotoComp = arch.find((a) => esFoto(a))?.id;
                const procs = procesos.filter((p) => p.componente_id === c.id);
                const notasComp = notas.filter((x) => x.componente_id === c.id);
                return (
                  <li key={c.id} id={`parte-${c.id}`} className="rounded-lg border border-borde p-3 space-y-3 bg-superficie-2">
                    <div className="flex items-center gap-3">
                      <FotoInstrumental codigo={c.codigo_o_medida} nombre={c.nombre ?? c.codigo_o_medida} archivoId={fotoComp} tam="w-24 h-24" />
                      <div className="min-w-0">
                        <p className="text-xs text-tenue">
                          {inst.tipo === "medidas" ? "Medida" : "Parte"} {n + 1} de {comps.length}
                        </p>
                        <p className="titulo text-xl">
                          <span className="font-mono">{c.codigo_o_medida}</span>
                          {c.nombre ? ` · ${c.nombre}` : ""}
                        </p>
                        <p className="text-sm text-tenue">
                          {c.cant_por_unidad} por {inst.tipo === "medidas" ? "juego" : "instrumental"}
                        </p>
                      </div>
                    </div>
                    <Datos
                      filas={[
                        ["Etapa", c.etapa],
                        ["Máquina", c.maquina],
                        ["Herramientas", c.herramientas],
                      ]}
                    />
                    {c.proceso?.trim() && (
                      <div>
                        <h3 className="etiqueta">Descripción y proceso</h3>
                        <TextoFormato texto={c.proceso} />
                      </div>
                    )}
                    {procs.length > 0 && <Procesos procesos={procs} />}
                    {notasComp.length > 0 && <Notas notas={notasComp} />}
                    <ListaArchivos archivos={arch.filter((a) => a.id !== fotoComp)} volver={`/guia/${inst.id}#parte-${c.id}`} vacio="Sin plano cargado." />
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}

      {/* Proceso de fabricación del instrumental */}
      <section className="card p-4 space-y-3">
        <h2 className="titulo text-2xl">Proceso de fabricación</h2>
        <TextoFormato texto={inst.proceso} vacio="Todavía no tiene proceso cargado." />
        {procesos.some((p) => !p.componente_id) && <Procesos procesos={procesos.filter((p) => !p.componente_id)} />}
      </section>

      {/* Armado */}
      <section className="card p-4 space-y-3">
        <h2 className="titulo text-2xl">Armado paso a paso</h2>
        <p className="text-sm text-tenue">Cómo se unen las partes hasta quedar 1 sola pieza. Escribí un paso por línea: «1. …», «2. …».</p>
        <EditorTexto tabla="instrumentales" id={inst.id} campo="armado" valor={inst.armado} titulo="Pasos de armado" />
      </section>

      {/* Notas del instrumental */}
      {notas.some((x) => !x.componente_id) && (
        <section className="card p-4 space-y-3">
          <h2 className="titulo text-2xl">Notas (roscas, medidas, proveedores)</h2>
          <Notas notas={notas.filter((x) => !x.componente_id)} />
        </section>
      )}
    </div>
  );
}

function Datos({ filas }: { filas: [string, string | null][] }) {
  const conDato = filas.filter(([, v]) => v?.trim());
  if (conDato.length === 0) return null;
  return (
    <dl className="grid gap-x-4 gap-y-1 grid-cols-[auto_1fr] text-sm">
      {conDato.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-semibold">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ListaArchivos({ archivos, vacio, volver }: { archivos: Archivo[]; vacio: string; volver: string }) {
  if (archivos.length === 0) return <p className="text-sm text-tenue">{vacio}</p>;
  const imagenes = archivos.filter((a) => IMAGENES.includes(a.tipo));
  const otros = archivos.filter((a) => !IMAGENES.includes(a.tipo));
  return (
    <div className="space-y-2">
      {otros.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {otros.map((a) => {
            const { icono } = iconoArchivo(a.tipo);
            return (
              <li key={a.id}>
                <a href={`/archivos/${a.id}`} target="_blank" rel="noopener" className="btn">
                  <span aria-hidden="true">{icono}</span> {a.nombre.replace(/\.[^.]+$/, "")}
                </a>
                {PROGRAMAS_CNC.includes(a.tipo) && (
                  <a
                    href={`/simulador-cnc.html?archivo=${a.id}&nombre=${encodeURIComponent(a.nombre.replace(/\.[^.]+$/, ""))}&volver=${encodeURIComponent(volver)}`}
                    className="btn btn-primario ml-2"
                  >
                    ▶ Simular
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {imagenes.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {imagenes.map((a) => (
            <li key={a.id}>
              <a href={`/archivos/${a.id}`} target="_blank" rel="noopener" title={a.nombre}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/archivos/${a.id}`} alt={a.nombre} loading="lazy" className="w-28 h-28 object-cover rounded-lg border border-borde" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Procesos({ procesos }: { procesos: Proceso[] }) {
  return (
    <div>
      <h3 className="etiqueta">Pasos de fabricación</h3>
      <ol className="list-decimal pl-5 space-y-1 text-sm">
        {procesos.map((p) => (
          <li key={p.id}>
            <strong>{p.nombre}</strong>
            {p.tercerizado ? " · tercerizado" : p.maquina ? ` · ${p.maquina}` : ""}
            {p.notas ? <span className="text-tenue"> — {p.notas}</span> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Notas({ notas }: { notas: Nota[] }) {
  return (
    <ul className="space-y-1">
      {notas.map((n) => (
        <li key={n.id} className="flex gap-2 items-start text-sm">
          <Etiqueta>{n.tipo}</Etiqueta>
          <span>{n.texto}</span>
        </li>
      ))}
    </ul>
  );
}
