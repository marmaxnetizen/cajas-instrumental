/** Campos que una propuesta puede completar en cada tabla (la misma lista vale para la API y para aprobar). */
export const CAMPOS_PROPUESTA: Record<"instrumentales" | "componentes", readonly string[]> = {
  instrumentales: ["descripcion", "proceso", "armado", "material", "terminacion", "maquina", "herramientas", "etapa"],
  componentes: ["descripcion", "proceso", "maquina", "herramientas", "etapa"],
};

export const CAMPO_PROPUESTA_LABEL: Record<string, string> = {
  descripcion: "Descripción",
  proceso: "Proceso de fabricación",
  armado: "Armado paso a paso",
  material: "Material",
  terminacion: "Terminación",
  maquina: "Máquina",
  herramientas: "Herramientas",
  etapa: "Etapa",
};

export interface Propuesta {
  id: string;
  creado_en: string;
  autor: string;
  tabla: "instrumentales" | "componentes" | "aviso";
  registro_id: string | null;
  codigo: string | null;
  campo: string;
  valor: string;
  fuente: string | null;
  confianza: "alta" | "media" | "baja" | null;
  estado: "pendiente" | "aprobada" | "rechazada";
  valor_final: string | null;
  resuelto_por: string | null;
  resuelto_en: string | null;
}

export function campoValido(tabla: string, campo: string): boolean {
  return (tabla === "instrumentales" || tabla === "componentes") && CAMPOS_PROPUESTA[tabla].includes(campo);
}
