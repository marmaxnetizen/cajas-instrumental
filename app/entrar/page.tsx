import Link from "next/link";

/** Se llega acá cuando el enlace para compartir ya no sirve (se cambió o nunca existió). */
export default function EnlaceVencidoPage() {
  return (
    <main className="min-h-dvh grid place-items-center p-4">
      <div className="w-full max-w-sm card p-6 space-y-4">
        <h1 className="titulo text-3xl">Este enlace ya no sirve</h1>
        <p className="text-tenue">Pedile el nuevo al encargado.</p>
        <Link href="/ingresar" className="text-sm underline text-acento">
          Entrar con contraseña de administrador
        </Link>
      </div>
    </main>
  );
}
