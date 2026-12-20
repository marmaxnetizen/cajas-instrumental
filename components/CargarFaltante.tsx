"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import type { EntidadArchivo } from "@/lib/tipos";
import { confirmarSubida, prepararSubida } from "@/app/(app)/archivos/acciones";
import { useAviso } from "./Aviso";

export const TIPOS_FALTANTE = {
  plano2d: { titulo: "plano 2D", boton: "Cargar plano 2D", accept: ".pdf,.dxf,.dwg" },
  modelo3d: { titulo: "modelo 3D", boton: "Cargar 3D", accept: ".stl,.stp,.step" },
  codigoG: { titulo: "código G", boton: "Cargar código G", accept: ".txt,.nc,.gcode,.ngc,.tap,.cnc" },
} as const;

/** Recuadro rojo «FALTA» con el botón para subir el archivo que falta (sube directo a Storage, igual que en Archivos). */
export default function CargarFaltante({ que, entidad, entidadId }: { que: keyof typeof TIPOS_FALTANTE; entidad: EntidadArchivo; entidadId: string }) {
  const t = TIPOS_FALTANTE[que];
  const [subiendo, setSubiendo] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const avisar = useAviso();
  const router = useRouter();

  async function subir(files: FileList | null) {
    if (!files?.length) return;
    setSubiendo(true);
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
    let ok = 0;
    for (const f of Array.from(files)) {
      const p = await prepararSubida(entidad, entidadId, f.name, f.size);
      if (!p.ok) {
        avisar({ tipo: "error", texto: p.error });
        continue;
      }
      const up = await sb.storage.from("planos").uploadToSignedUrl(p.ruta, p.token, f, { contentType: f.type || "application/octet-stream" });
      if (up.error) {
        avisar({ tipo: "error", texto: `${f.name}: ${up.error.message}` });
        continue;
      }
      const c = await confirmarSubida(entidad, entidadId, f.name, f.size, p.ruta);
      if (c.ok) ok++;
      else avisar({ tipo: "error", texto: c.error });
    }
    setSubiendo(false);
    if (input.current) input.current.value = "";
    if (ok) avisar({ tipo: "ok", texto: "Archivo subido" });
    router.refresh();
  }

  return (
    <div className="rounded-[10px] border-2 border-[#E24B4A] p-3 flex flex-wrap items-center gap-3">
      <span className="rounded px-2 py-0.5 text-xs font-medium bg-[#E24B4A] text-white">FALTA</span>
      <span className="font-medium">No hay {t.titulo}.</span>
      <label className="btn min-h-11 px-4 cursor-pointer ml-auto">
        {subiendo ? "Subiendo…" : t.boton}
        <input ref={input} type="file" className="sr-only" accept={t.accept} onChange={(e) => subir(e.currentTarget.files)} disabled={subiendo} />
      </label>
    </div>
  );
}
