"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ajustarStock, type ObjetivoStock } from "@/app/(app)/acciones-stock";
import { useAviso } from "./Aviso";

/** Botón verde «Cargar lo hecho»: suma la cantidad al stock con la misma acción (RPC) que usan los + / − de Cargar producción. */
export default function CargarLoHecho({ objetivo, id, etiqueta, chico }: { objetivo: ObjetivoStock; id: string; etiqueta: string; chico?: boolean }) {
  const [cant, setCant] = useState("1");
  const [enviando, setEnviando] = useState(false);
  const avisar = useAviso();
  const router = useRouter();

  async function cargar() {
    const n = Math.trunc(Number(cant));
    if (!Number.isFinite(n) || n <= 0) {
      avisar({ tipo: "error", texto: "Poné cuántas hiciste (un número mayor a 0)." });
      return;
    }
    setEnviando(true);
    const r = await ajustarStock(objetivo, id, n);
    setEnviando(false);
    if (r.ok) {
      avisar({ tipo: "ok", texto: `Cargado: +${n} (${etiqueta}). Ahora hay ${r.valor}.` });
      setCant("1");
      router.refresh();
    } else avisar({ tipo: "error", texto: `No se guardó: ${r.error}` });
  }

  return (
    <div className="flex items-stretch gap-2">
      <label className="sr-only" htmlFor={`cant-${id}`}>
        Cantidad hecha de {etiqueta}
      </label>
      <input
        id={`cant-${id}`}
        type="number"
        min={1}
        inputMode="numeric"
        value={cant}
        onChange={(e) => setCant(e.target.value)}
        className={`campo font-mono text-center ${chico ? "w-20" : "w-24 text-xl"}`}
      />
      <button
        type="button"
        onClick={cargar}
        disabled={enviando}
        className={`rounded-[10px] bg-[#1D9E75] text-white font-medium px-4 disabled:opacity-60 ${chico ? "min-h-11" : "min-h-14 flex-1 text-lg"}`}
      >
        {enviando ? "Guardando…" : "Cargar lo hecho"}
      </button>
    </div>
  );
}
