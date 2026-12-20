"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import CopiarTexto from "@/components/CopiarTexto";
import { useAviso } from "@/components/Aviso";
import { crearEnlaceAcceso } from "./acciones";

/** Tarjeta «Enlace para compartir»: crea o cambia el enlace y lo muestra una sola vez. */
export default function EnlaceAcceso({ activo, desde }: { activo: boolean; desde: string | null }) {
  const [enlace, setEnlace] = useState<string | null>(null);
  const [trabajando, setTrabajando] = useState(false);
  const avisar = useAviso();
  const router = useRouter();

  async function crear() {
    if (activo && !window.confirm("¿Cambiar el enlace? El enlace anterior y las sesiones abiertas con él dejan de servir.")) return;
    setTrabajando(true);
    const r = await crearEnlaceAcceso();
    setTrabajando(false);
    if (r.ok) {
      setEnlace(r.enlace);
      router.refresh();
    } else avisar({ tipo: "error", texto: r.error });
  }

  return (
    <section className="card p-4 space-y-3">
      <h2 className="titulo text-2xl">Enlace para compartir</h2>
      <p className="text-sm text-tenue">
        Como compartir un Google Drive: quien abre el enlace escribe su nombre y entra, sin contraseña.
        {activo && desde ? ` Enlace activo desde ${desde}.` : activo ? " Hay un enlace activo." : " Todavía no hay ningún enlace."}
      </p>
      <p role="note" className="card border-proceso bg-proceso-bg text-proceso p-3 text-sm font-medium">
        ◐ Quien tenga este enlace entra y puede cargar stock. Si se filtra, tocá Cambiar enlace.
      </p>
      <button type="button" className="btn btn-primario" onClick={crear} disabled={trabajando}>
        {trabajando ? "Creando…" : activo ? "Cambiar enlace" : "Crear enlace"}
      </button>
      {enlace && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Copialo ahora: no se vuelve a mostrar.</p>
          <input readOnly value={enlace} className="campo font-mono text-xs" aria-label="Enlace para compartir" onFocus={(e) => e.currentTarget.select()} />
          <CopiarTexto texto={enlace} etiqueta="Copiar enlace" />
        </div>
      )}
    </section>
  );
}
