"use server";
import { revalidatePath } from "next/cache";
import { db, sinError } from "@/lib/db";
import { quienSoy } from "@/lib/sesion-servidor";
import { campoValido, type Propuesta } from "@/lib/propuestas";
import type { ResultadoAccion } from "@/components/FormAccion";

async function pendiente(id: string): Promise<Propuesta> {
  const p = sinError(await db().from("propuestas").select("*").eq("id", id).maybeSingle()) as Propuesta | null;
  if (!p) throw new Error("La propuesta ya no existe.");
  if (p.estado !== "pendiente") throw new Error("Esta propuesta ya fue resuelta.");
  return p;
}

/** ✓ Aprobar: guarda el valor (el que dejaste en el cuadro, si lo corregiste) en la ficha. Los avisos solo se marcan como vistos. */
export async function aprobarPropuesta(id: string, fd: FormData): Promise<ResultadoAccion> {
  try {
    const yo = await quienSoy();
    const p = await pendiente(id);
    const valor = String(fd.get("valor") ?? p.valor).trim();
    if (!valor) throw new Error("El dato no puede quedar vacío.");
    if (p.tabla !== "aviso") {
      if (!p.registro_id || !campoValido(p.tabla, p.campo)) throw new Error("Esta propuesta no apunta a un campo válido.");
      sinError(await db().from(p.tabla).update({ [p.campo]: valor.slice(0, 8000) }).eq("id", p.registro_id));
    }
    sinError(
      await db()
        .from("propuestas")
        .update({ estado: "aprobada", valor_final: valor, resuelto_por: yo, resuelto_en: new Date().toISOString() })
        .eq("id", id),
    );
    revalidatePath("/", "layout");
    return { ok: true, mensaje: p.tabla === "aviso" ? "Aviso visto ✓" : "Guardado en la ficha ✓" };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** ✕ Rechazar: pasa, no se guarda nada en la ficha. */
export async function rechazarPropuesta(id: string): Promise<ResultadoAccion> {
  try {
    const yo = await quienSoy();
    await pendiente(id);
    sinError(await db().from("propuestas").update({ estado: "rechazada", resuelto_por: yo, resuelto_en: new Date().toISOString() }).eq("id", id));
    revalidatePath("/propuestas");
    return { ok: true, mensaje: "Pasó ✕" };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
