"use client";
import dynamic from "next/dynamic";

/** El visor 3D se carga recién cuando hace falta y nunca en el servidor (usa WebGL). */
const Visor3D = dynamic(() => import("./Visor3D"), {
  ssr: false,
  loading: () => <div className="w-full h-72 sm:h-96 rounded-lg border border-borde bg-superficie-2 grid place-items-center text-sm text-tenue">Cargando el 3D…</div>,
});

export default Visor3D;
