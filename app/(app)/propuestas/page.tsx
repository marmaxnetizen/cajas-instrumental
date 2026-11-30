import Link from "next/link";
import { db } from "@/lib/db";
import { cargarCatalogo } from "@/lib/datos";
import { fechaHora } from "@/lib/formato";
import { CAMPO_PROPUESTA_LABEL, type Propuesta } from "@/lib/propuestas";
import FormAccion from "@/components/FormAccion";
import BotonAccion from "@/components/BotonAccion";
import { Etiqueta } from "@/components/Estado";
import { aprobarPropuesta, rechazarPropuesta } from "./acciones";

export const dynamic = "force-dynamic";

const CONFIANZA: Record<string, string> = { alta: "text-disponible", media: "text-proceso", baja: "text-falta" };

/** Propuestas de datos: Claude sugiere lo que falta; ✓ se guarda en la ficha, ✕ pasa. */
export default async function PropuestasPage() {
  const [pend, resueltas, cat] = await Promise.all([
    db().from("propuestas").select("*").eq("estado", "pendiente").order("creado_en").limit(200),
    db().from("propuestas").select("*").neq("estado", "pendiente").order("resuelto_en", { ascending: false }).limit(30),
    cargarCatalogo(),
  ]);
  if (pend.error) {
    return (
      <div className="card p-6 space-y-2">
        <h1 className="titulo text-3xl">Propuestas</h1>
        <p className="text-tenue">Falta preparar la base: hay que pegar la migración 0013 en el SQL Editor de Supabase.</p>
      </div>
    );
  }
  const pendientes = (pend.data ?? []) as Propuesta[];
  const hechas = (resueltas.data ?? []) as Propuesta[];

  const actual = (p: Propuesta): { nombre: string; valor: string | null; href: string | null } => {
    if (p.tabla === "instrumentales") {
      const i = p.registro_id ? cat.porId.get(p.registro_id) : undefined;
      return { nombre: i ? `${i.codigo} · ${i.nombre}` : (p.codigo ?? "—"), valor: i ? ((i as unknown as Record<string, string | null>)[p.campo] ?? null) : null, href: i ? `/guia/${i.id}` : null };
    }
    if (p.tabla === "componentes") {
      for (const i of cat.instrumentales) {
        const c = i.componentes.find((x) => x.id === p.registro_id);
        if (c)
          return {
            nombre: `${i.codigo} · ${i.nombre} — ${c.codigo_o_medida}${c.nombre ? ` ${c.nombre}` : ""}`,
            valor: (c as unknown as Record<string, string | null>)[p.campo] ?? null,
            href: `/guia/${i.id}#parte-${c.id}`,
          };
      }
    }
    return { nombre: p.codigo ?? "Aviso", valor: null, href: null };
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-tenue">Completar la app</p>
        <h1 className="titulo text-4xl">Propuestas ({pendientes.length})</h1>
        <p className="text-sm text-tenue max-w-3xl">
          Claude propone los datos que faltan. Si está bien, tocá <strong>✓ Queda</strong> y se guarda en la ficha (podés corregir el texto antes).
          Si no, <strong>✕ Pasa</strong> y no se guarda nada.
        </p>
      </div>

      {pendientes.length === 0 ? (
        <p className="card p-6 text-tenue">No hay propuestas pendientes. 🎉</p>
      ) : (
        <ul className="space-y-3">
          {pendientes.map((p) => {
            const a = actual(p);
            return (
              <li key={p.id} className="card p-4 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Etiqueta tono={p.tabla === "aviso" ? "acento" : undefined}>{p.tabla === "aviso" ? "⚠ Aviso" : (CAMPO_PROPUESTA_LABEL[p.campo] ?? p.campo)}</Etiqueta>
                  {a.href ? (
                    <Link href={a.href} className="font-semibold underline">
                      {a.nombre}
                    </Link>
                  ) : (
                    <span className="font-semibold">{a.nombre}</span>
                  )}
                  {p.confianza && <span className={`text-xs font-semibold ${CONFIANZA[p.confianza]}`}>● confianza {p.confianza}</span>}
                </div>
                {a.valor?.trim() && (
                  <p className="text-sm">
                    <span className="etiqueta">Hoy dice</span> <span className="text-tenue whitespace-pre-line">{a.valor}</span>
                  </p>
                )}
                <FormAccion accion={aprobarPropuesta.bind(null, p.id)} className="space-y-2" textoBoton={p.tabla === "aviso" ? "✓ Visto" : "✓ Queda"} ok="Listo" limpiar={false}>
                  <textarea
                    name="valor"
                    defaultValue={p.valor}
                    rows={Math.min(10, Math.max(2, p.valor.split("\n").length + 1))}
                    className="campo w-full"
                    aria-label="Dato propuesto"
                    readOnly={p.tabla === "aviso"}
                  />
                </FormAccion>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-tenue">Fuente: {p.fuente ?? "—"}</span>
                  <BotonAccion accion={rechazarPropuesta.bind(null, p.id)} className="btn">
                    ✕ Pasa
                  </BotonAccion>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {hechas.length > 0 && (
        <details className="card p-4">
          <summary className="cursor-pointer font-semibold">Últimas resueltas ({hechas.length})</summary>
          <ul className="mt-2 space-y-1 text-sm">
            {hechas.map((p) => (
              <li key={p.id}>
                <span className={p.estado === "aprobada" ? "text-disponible" : "text-falta"}>{p.estado === "aprobada" ? "✓" : "✕"}</span> {actual(p).nombre} ·{" "}
                {CAMPO_PROPUESTA_LABEL[p.campo] ?? p.campo} · {p.resuelto_por} · {p.resuelto_en ? fechaHora(p.resuelto_en) : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
