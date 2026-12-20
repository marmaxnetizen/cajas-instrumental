"use client";
import Link from "next/link";
import { useState } from "react";
import { buscarPreguntas } from "@/lib/inge";

/** «Preguntale al Inge»: buscador de preguntas frecuentes con respuesta corta y un botón a la pantalla justa. No usa IA. */
export default function PreguntaleAlInge() {
  const [q, setQ] = useState("");
  const lista = buscarPreguntas(q);
  return (
    <section className="card p-4 space-y-3" aria-labelledby="inge">
      <div>
        <h2 id="inge" className="titulo text-2xl">
          🛠 Preguntale al Inge
        </h2>
        <p className="text-sm text-tenue">El Inge te guía por la app. Buscá lo que querés hacer o elegí una pregunta.</p>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} className="campo w-full" placeholder="Ej.: simular, plano, pedido, enlace…" aria-label="Buscar entre las preguntas del Inge" autoComplete="off" />
      {lista.length === 0 && <p className="text-sm text-tenue">No tengo una respuesta para eso. Probá con otra palabra o preguntale al equipo en el chat de abajo.</p>}
      <ul className="space-y-2">
        {lista.map((p) => (
          <li key={p.pregunta}>
            <details className="rounded-lg border border-borde bg-superficie-2" open={lista.length === 1 && !!q.trim()}>
              <summary className="cursor-pointer p-3 min-h-11 font-medium">{p.pregunta}</summary>
              <div className="px-3 pb-3 space-y-2">
                <p className="text-sm">{p.respuesta}</p>
                <Link href={p.boton.ruta} className="btn btn-primario inline-flex">
                  {p.boton.texto} →
                </Link>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
