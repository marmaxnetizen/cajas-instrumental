// Enlace para compartir: si el token es el vigente, abre la sesión y manda a elegir el nombre. Si no, a /entrar (aviso).
import { NextResponse } from "next/server";
import { leerConfig } from "@/lib/datos";
import { tokenCoincide, type ConfigAcceso } from "@/lib/acceso";
import { COOKIE_SESION, firmarSesion, opcionesCookie } from "@/lib/sesion";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const acceso = await leerConfig<ConfigAcceso | null>("acceso", null);
  if (!acceso || !/^[A-Za-z0-9_-]{20,100}$/.test(token) || !tokenCoincide(token, acceso.hash)) {
    return NextResponse.redirect(new URL("/entrar", req.url), { status: 303 });
  }
  const res = NextResponse.redirect(new URL("/ingresar/nombre", req.url), { status: 303 });
  res.cookies.set(COOKIE_SESION, await firmarSesion({ nombre: null, acceso: acceso.version }), opcionesCookie);
  return res;
}
