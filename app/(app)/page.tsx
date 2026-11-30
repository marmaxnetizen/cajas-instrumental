import Link from "next/link";
import { archivosDe, cargarCatalogo, composicionDe } from "@/lib/datos";
import { TIPO_LABEL } from "@/lib/calculos";
import { IMAGENES } from "@/lib/formato";
import FotoInstrumental from "@/components/FotoInstrumental";
import { Etiqueta } from "@/components/Estado";

/** Inicio: guía de producción. Cada caja con su instrumental en fotos; al tocar uno se abre su guía (partes, planos, proceso y armado). */
export default async function GuiaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const busca = ((await searchParams).q ?? "").trim();
  const t = normalizar(busca);
  const cat = await cargarCatalogo();
  // Busca por nombre, código, alias o nombre/medida de sus partes (p. ej. «tornillo», «Ø50», «DM-06»).
  const coincide = (inst: (typeof cat.instrumentales)[number]) =>
    !t ||
    [inst.nombre, inst.codigo, inst.alias, ...inst.componentes.flatMap((c) => [c.nombre, c.codigo_o_medida])]
      .filter(Boolean)
      .some((v) => normalizar(String(v)).includes(t));
  const fotos = await archivosDe(
    "instrumental",
    cat.instrumentales.map((i) => i.id),
  );
  const fotoDe = (id: string) => fotos.find((a) => a.entidad_id === id && a.vigente && IMAGENES.includes(a.tipo))?.id;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-tenue">Guía de producción</p>
        <h1 className="titulo text-4xl">Cajas e instrumental</h1>
        <p className="text-sm text-tenue mt-1 max-w-3xl">
          Tocá un instrumental para ver sus partes, planos, material, proceso de fabricación y cómo se arma.
        </p>
      </div>

      <form role="search" className="flex gap-2">
        <input name="q" defaultValue={busca} className="campo flex-1 min-w-0 text-lg" placeholder="Buscar pieza o parte: tornillo, Ø50, DM-06…" aria-label="Buscar instrumental o parte" />
        <button className="btn btn-primario">Buscar</button>
        {busca && (
          <Link href="/" className="btn">
            Limpiar
          </Link>
        )}
      </form>

      <nav aria-label="Cajas" className="flex flex-wrap gap-2">
        {cat.cajas.map((caja) => (
          <a key={caja.id} href={`#${caja.codigo}`} className="btn btn-primario">
            {caja.nombre}
          </a>
        ))}
      </nav>

      {cat.cajas.map((caja) => {
        const comp = composicionDe(cat, caja.id).filter(({ inst }) => coincide(inst));
        if (t && comp.length === 0) return null;
        return (
          <section key={caja.id} id={caja.codigo} className="card p-4 space-y-4 scroll-mt-20">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-tenue">{caja.codigo}</p>
                <h2 className="titulo text-3xl">{caja.nombre}</h2>
              </div>
              <span className="text-sm text-tenue">{comp.length} instrumentales</span>
            </div>
            {comp.length === 0 ? (
              <p className="text-sm text-tenue">Esta caja todavía no tiene instrumental cargado.</p>
            ) : (
              <ul className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {comp.map(({ inst, cantPorCaja }) => {
                  const partes = inst.componentes.filter((c) => c.clase === (inst.tipo === "medidas" ? "medida" : "pieza")).length;
                  return (
                    <li key={inst.id}>
                      <Link
                        href={`/guia/${inst.id}`}
                        className="card p-2 h-full flex flex-col gap-2 hover:border-acento focus-visible:border-acento"
                      >
                        <FotoInstrumental codigo={inst.codigo} nombre={inst.nombre} archivoId={fotoDe(inst.id)} tam="w-full h-32 sm:h-40" />
                        <span className="font-semibold leading-tight">{inst.nombre}</span>
                        <span className="mt-auto flex flex-wrap gap-1 items-center">
                          <Etiqueta>{inst.codigo}</Etiqueta>
                          <span className="text-xs text-tenue">×{cantPorCaja}</span>
                          {inst.tipo !== "simple" && (
                            <span className="text-xs text-tenue">
                              · {partes} {inst.tipo === "medidas" ? "medidas" : partes === 1 ? "parte" : "partes"}
                            </span>
                          )}
                          {inst.tipo === "simple" && <span className="text-xs text-tenue">· {TIPO_LABEL.simple}</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
      {t && cat.cajas.every((caja) => !composicionDe(cat, caja.id).some(({ inst }) => coincide(inst))) && (
        <p className="card p-6 text-tenue">No encontré nada con «{busca}». Probá con otra palabra o con el código (DM-06, TRI-02…).</p>
      )}
    </div>
  );
}

function normalizar(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
