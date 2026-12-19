// Formatos de fecha, tamaño y archivos (hora de Argentina).
const TZ = "America/Argentina/Buenos_Aires";

export const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
export const fecha = (iso: string) =>
  new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString("es-AR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
export const hoyISO = () => new Date().toLocaleDateString("sv-SE", { timeZone: TZ });

export function tamanoLegible(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export const extension = (nombre: string) => (nombre.includes(".") ? nombre.split(".").pop()!.toLowerCase() : "");
export const IMAGENES = ["png", "jpg", "jpeg", "webp", "gif"];
/** Programas de mecanizado (código del Bloc de notas). */
export const PROGRAMAS_CNC = ["txt", "nc", "gcode", "ngc", "tap", "cnc"];
export const seVeEnLaWeb = (tipo: string) => tipo === "pdf" || IMAGENES.includes(tipo);

export function iconoArchivo(tipo: string): { icono: string; etiqueta: string } {
  if (tipo === "pdf") return { icono: "📄", etiqueta: "PDF · plano 2D" };
  if (tipo === "dwg" || tipo === "dxf") return { icono: "📐", etiqueta: "AutoCAD" };
  if (tipo === "stp" || tipo === "step") return { icono: "🧊", etiqueta: "3D (STEP)" };
  if (tipo === "stl") return { icono: "🧊", etiqueta: "3D (STL)" };
  if (IMAGENES.includes(tipo)) return { icono: "🖼", etiqueta: "Imagen" };
  if (PROGRAMAS_CNC.includes(tipo)) return { icono: "⚙", etiqueta: "Programa de mecanizado" };
  return { icono: "📎", etiqueta: tipo.toUpperCase() || "Archivo" };
}

export const TAMANO_MAX = 50 * 1024 * 1024;
export const EXTENSIONES_OK = ["pdf", "dwg", "dxf", "stp", "step", "stl", ...IMAGENES, ...PROGRAMAS_CNC];

/** Nombre seguro para la ruta en Storage. */
export const slug = (t: string) =>
  t.replace(/[Ø¥°]/g, "o").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");

/** Imagen que sirve como foto de la pieza (los JPG de planos, «Plano IA - …», no cuentan como foto). */
/** Lo marcado «(VIEJO)» va al final, para que lo primero que se vea sea el diseño vigente. */
export const viejosAlFinal = <T extends { nombre: string }>(lista: T[]): T[] =>
  [...lista].sort((a, b) => Number(/\(VIEJO\)/i.test(a.nombre)) - Number(/\(VIEJO\)/i.test(b.nombre)));
export const esFoto = (a: { tipo: string; nombre: string }) => IMAGENES.includes(a.tipo) && !/^plano/i.test(a.nombre.trim());
