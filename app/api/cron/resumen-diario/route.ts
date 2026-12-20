import { NextResponse } from "next/server";
import { armarRecordatorio, armarResumenDiario } from "@/lib/resumen";
import { hayCanales, notificar, urlApp } from "@/lib/notificar";
import { revisarStockEmergencia } from "@/lib/emergencia";
import { db, sinError } from "@/lib/db";
import { lineasFaltantesSemanales } from "@/lib/faltantes";
import { bloquePreguntas, leerPreguntasAviso, quitarPreguntasEnviadas } from "@/lib/preguntas";

export const dynamic = "force-dynamic";

// Lo llama GitHub Actions (.github/workflows/avisos.yml) con "Authorization: Bearer <CRON_SECRET>".
//   ?tipo=resumen                     → resumen del día (6:40)
//   ?tipo=recordatorio&hora=09:40     → recordatorio corto con preguntas de información faltante (9:40, 12:40, 15:40)
//   ?tipo=faltantes-semanal           → crea (o actualiza) la tarea «Cargar datos faltantes de la semana» (viernes 16:00)
export async function GET(req: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || req.headers.get("authorization") !== `Bearer ${secreto}`) return new NextResponse("No autorizado", { status: 401 });
  const tipoPedido = new URL(req.url).searchParams.get("tipo");
  if (tipoPedido === "faltantes-semanal") return NextResponse.json(await tareaFaltantesSemanal()); // no necesita canales de aviso
  if (!hayCanales()) return NextResponse.json({ enviado: false, motivo: "No hay canales de aviso configurados" });
  const url = new URL(req.url);
  const tipo = url.searchParams.get("tipo") ?? "resumen";
  if (tipo === "resumen") await revisarStockEmergencia("Claude"); // por si algo cambió el stock sin pasar por la app
  const hora = url.searchParams.get("hora") ?? "";
  let msg = tipo === "recordatorio" ? await armarRecordatorio(hora) : await armarResumenDiario();
  // preguntas puntuales que esperan el próximo aviso: van adentro de este mensaje (nunca en uno aparte)
  const preguntas = await leerPreguntasAviso();
  if (preguntas.length) {
    msg = msg ?? { titulo: `⏰ Recordatorio ${hora.replace(/^0/, "")}`, texto: "" };
    msg = { ...msg, texto: [msg.texto, ...bloquePreguntas(preguntas)].join("\n").trim() };
  }
  if (!msg) return NextResponse.json({ enviado: false, motivo: "Nada pendiente" });
  const errores = await notificar(msg.titulo, msg.texto, urlApp("/produccion"));
  if (errores.length === 0) await quitarPreguntasEnviadas(preguntas);
  return NextResponse.json({ enviado: errores.length === 0, errores, preguntas: preguntas.length });
}

const TITULO_FALTANTES = "Cargar datos faltantes de la semana";

/** Una sola tarea abierta: si el viernes anterior no se cargó todo, se actualiza el detalle y pasa a esta semana. */
async function tareaFaltantesSemanal() {
  const lineas = await lineasFaltantesSemanales();
  if (lineas.length === 0) return { tarea: null, motivo: "No falta cargar nada" };
  const detalle = `Entre el viernes después de las 16 h y el reinicio del sábado 4:00. Faltan ${lineas.length} piezas:\n${lineas.join("\n")}`;
  const abiertas = sinError(await db().from("tareas").select("id").eq("titulo", TITULO_FALTANTES).eq("hecha", false).order("creado_en", { ascending: false }));
  if (abiertas.length > 0) {
    sinError(await db().from("tareas").update({ detalle }).eq("id", abiertas[0].id));
    return { tarea: abiertas[0].id, accion: "actualizada", piezas: lineas.length };
  }
  const creada = sinError(await db().from("tareas").insert({ titulo: TITULO_FALTANTES, detalle, prioridad: "media", creado_por: "Sistema" }).select("id").single());
  await db().from("novedades").insert({ autor: "Sistema", origen: "sistema", seccion: "tareas", titulo: `Tarea creada: ${TITULO_FALTANTES}`, detalle: `${lineas.length} piezas con datos por cargar.` });
  return { tarea: creada.id, accion: "creada", piezas: lineas.length };
}
