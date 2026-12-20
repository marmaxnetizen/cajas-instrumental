// «El Inge»: preguntas frecuentes con respuesta corta y un botón a la pantalla justa. Sin IA: son textos fijos.
export interface PreguntaInge {
  pregunta: string;
  respuesta: string;
  /** Palabras extra para que el buscador la encuentre. */
  palabras?: string;
  boton: { texto: string; ruta: string };
}

export const PREGUNTAS_INGE: PreguntaInge[] = [
  {
    pregunta: "¿Cómo busco una pieza?",
    respuesta: "En el Inicio escribí el nombre, el código (DM-10) o la medida (Ø50) en el buscador y tocá la pieza: te abre su puesto de trabajo.",
    palabras: "buscar encontrar pieza código nombre medida",
    boton: { texto: "Ir al Inicio", ruta: "/" },
  },
  {
    pregunta: "¿Cómo veo un plano?",
    respuesta: "Buscá la pieza y entrá a su puesto: el plano 2D se ve arriba de todo. Si el plano es un archivo de AutoCAD (DWG), se descarga.",
    palabras: "plano 2d ver pdf dwg",
    boton: { texto: "Ver un plano", ruta: "/guia" },
  },
  {
    pregunta: "¿Cómo veo el 3D de una pieza?",
    respuesta: "En el puesto de la pieza, bajá hasta «3D». Se gira con el dedo o el mouse. Si el 3D está en formato STEP, el navegador no lo muestra: se descarga.",
    palabras: "3d stl step modelo girar",
    boton: { texto: "Buscar la pieza", ruta: "/" },
  },
  {
    pregunta: "¿Cómo simulo un código G?",
    respuesta: "En el puesto de la pieza, en «Código G», tocá «▶ Simular». Se abre el simulador con el recorrido de la herramienta.",
    palabras: "simular simulador cnc programa g gcode fanuc",
    boton: { texto: "Buscar la pieza", ruta: "/" },
  },
  {
    pregunta: "Falta el código G de una pieza, ¿cómo lo cargo?",
    respuesta: "En el puesto de la pieza aparece un recuadro rojo con «FALTA» y el botón «Cargar código G». Elegí el archivo (.txt, .nc, .gcode…) y listo.",
    palabras: "falta cargar subir programa codigo g",
    boton: { texto: "Buscar la pieza", ruta: "/" },
  },
  {
    pregunta: "¿Cómo cargo un plano 2D o un 3D que falta?",
    respuesta: "Es igual que con el código G: donde falta algo, el puesto de la pieza muestra un recuadro rojo «FALTA» con el botón para subir el archivo.",
    palabras: "falta plano 2d 3d subir cargar archivo",
    boton: { texto: "Buscar la pieza", ruta: "/" },
  },
  {
    pregunta: "¿Cómo cargo lo que fabriqué (stock)?",
    respuesta: "Entrá a Cargar stock, tocá la pieza y sumá con + / − (o tocá el número para cargar varias de una vez). También podés hacerlo desde el puesto con «Cargar lo hecho».",
    palabras: "cargar stock sumar producción hecho fabricado",
    boton: { texto: "Cargar stock", ruta: "/cargar" },
  },
  {
    pregunta: "¿Cómo veo cuánto stock hay?",
    respuesta: "En Ver stock están todas las piezas con lo que hay. Para saber cuántas cajas completas alcanza, mirá el Conteo de cajas.",
    palabras: "ver stock cuánto hay inventario conteo cajas",
    boton: { texto: "Ver stock", ruta: "/stock" },
  },
  {
    pregunta: "¿Qué tengo que fabricar ahora?",
    respuesta: "En Producir ves las órdenes de reposición y los pedidos en producción, con lo que falta de cada pieza. Tocá una fila para abrir su puesto.",
    palabras: "producir fabricar orden producción máquina empezar",
    boton: { texto: "Producir", ruta: "/producir" },
  },
  {
    pregunta: "¿Cómo hago una orden de producción?",
    respuesta: "Los pedidos llegan por el QR. En Pedidos, tocá «Recepcionar» y se crea la orden. Después se fabrica desde Producir.",
    palabras: "orden producción recepcionar pedido crear",
    boton: { texto: "Pedidos", ruta: "/produccion" },
  },
  {
    pregunta: "¿Cómo se hace un pedido?",
    respuesta: "Quien pide escanea el QR de pedidos, elige las piezas, firma y recibe un número (OP-…). El QR para imprimir está en Pedidos.",
    palabras: "pedido qr solicitar pedir",
    boton: { texto: "Ver el QR de pedidos", ruta: "/produccion/qr" },
  },
  {
    pregunta: "¿Cómo armo una caja?",
    respuesta: "En Ver stock, en el cuadro de cada caja, tocá «⚒ Armar caja». La app te muestra qué descuenta y si falta algo antes de confirmar.",
    palabras: "armar caja armado",
    boton: { texto: "Ver stock", ruta: "/stock" },
  },
  {
    pregunta: "¿Cómo armo una pieza con varias partes?",
    respuesta: "Primero cargá cada parte hecha. Después, en Cargar stock, abrí la pieza y tocá «Armar» con la cantidad.",
    palabras: "armar pieza partes complejo",
    boton: { texto: "Cargar stock", ruta: "/cargar" },
  },
  {
    pregunta: "¿Cómo entrego un pedido?",
    respuesta: "Abrí el pedido en Pedidos. Tocá «✓ Finalizar pedido» cuando esté todo, o «Entregar parcial» para llevar solo una parte. Se pide el nombre y la firma de quien recibe.",
    palabras: "entregar pedido firma recibir finalizar",
    boton: { texto: "Pedidos", ruta: "/produccion" },
  },
  {
    pregunta: "¿Cómo veo el historial de movimientos?",
    respuesta: "En Ver stock, tocá «Historial»: están todas las cargas, quién las hizo y cuándo. No se puede borrar ni editar.",
    palabras: "historial movimientos quién cargó auditoría",
    boton: { texto: "Ver el historial", ruta: "/stock/historial" },
  },
  {
    pregunta: "¿Dónde veo las tareas pendientes?",
    respuesta: "En Tareas. Los viernes después de las 16 h se arma sola «Cargar datos faltantes de la semana» con lo que falta cargar.",
    palabras: "tareas pendientes datos faltantes semana viernes",
    boton: { texto: "Tareas", ruta: "/tareas" },
  },
  {
    pregunta: "¿Qué falta cargar en la app?",
    respuesta: "En Pedidos tocá «❓ Info que falta»: ahí está lo que todavía no se cargó (fotos, planos, máquinas, procesos).",
    palabras: "faltantes información datos falta",
    boton: { texto: "Ver faltantes", ruta: "/produccion/faltantes" },
  },
  {
    pregunta: "¿Cómo le paso el enlace de acceso a alguien?",
    respuesta: "Entrá a Administración → Configuración, tarjeta «Enlace para compartir», y tocá «Crear enlace». Copialo y mandalo. Quien lo abre escribe su nombre y entra. Si se filtra, tocá «Cambiar enlace».",
    palabras: "compartir enlace link acceso invitar contraseña entrar",
    boton: { texto: "Ir a Configuración", ruta: "/admin/config" },
  },
  {
    pregunta: "¿Cómo cambio de persona o salgo?",
    respuesta: "Arriba a la derecha tocá tu nombre para cambiar de persona, o «Salir» para cerrar la sesión. Cada carga queda firmada con tu nombre.",
    palabras: "cambiar nombre persona salir sesión",
    boton: { texto: "Cambiar de persona", ruta: "/ingresar/nombre" },
  },
];

const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Preguntas que coinciden con lo escrito (todas las palabras tienen que aparecer). */
export function buscarPreguntas(texto: string): PreguntaInge[] {
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return PREGUNTAS_INGE;
  return PREGUNTAS_INGE.filter((p) => {
    const t = normalizar(`${p.pregunta} ${p.respuesta} ${p.palabras ?? ""}`);
    return palabras.every((w) => t.includes(w));
  });
}
