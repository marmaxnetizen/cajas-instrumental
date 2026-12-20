import { leerApariencia } from "@/lib/datos";
import FormIngreso from "./FormIngreso";

export const dynamic = "force-dynamic";

export default async function IngresarPage({ searchParams }: { searchParams: Promise<{ volver?: string; sin_acceso?: string; enlace_vencido?: string }> }) {
  const { volver, sin_acceso, enlace_vencido } = await searchParams;
  const ap = await leerApariencia().catch(() => null);
  return (
    <main className="min-h-dvh grid place-items-center p-4">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs uppercase tracking-widest text-tenue mb-1">Control de producción</p>
        <h1 className="titulo text-4xl mb-6">{ap?.empresa ?? "Cajas de Instrumental"}</h1>
        {sin_acceso && (
          <p role="alert" className="card border-falta bg-falta-bg text-falta p-3 mb-4 text-sm font-semibold">
            ✕ Tu acceso al taller no está habilitado. Pedile una invitación a quien lo administra.
          </p>
        )}
        {enlace_vencido && (
          <p role="alert" className="card border-falta bg-falta-bg text-falta p-3 mb-4 text-sm font-semibold">
            ✕ Este enlace ya no sirve. Pedile el nuevo al encargado.
          </p>
        )}
        <div className="card p-6 space-y-2">
          <p className="text-lg font-medium">Para entrar, abrí el enlace que te pasó el encargado.</p>
          <p className="text-sm text-tenue">Si no lo tenés, pedíselo. Tu nombre queda registrado en cada carga.</p>
        </div>
        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-tenue underline min-h-11 flex items-center">Entrar con contraseña de administrador</summary>
          <div className="mt-2">
            <FormIngreso volver={volver ?? "/"} />
          </div>
        </details>
      </div>
    </main>
  );
}
