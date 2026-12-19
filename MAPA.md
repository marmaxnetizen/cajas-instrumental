# MAPA de cajas-instrumental

## Qué es
App web que reemplaza el Excel de producción y stock de cajas de instrumental quirúrgico. Catálogo único de instrumental con stock compartido entre cajas, armado de cajas, carga por QR desde el taller, pedidos, procesos, planos y control de calidad. Operarios en el celular, administración en la computadora.

## Cómo se abre
- Necesita Node y `.env.local` (copia de `.env.example`; sus valores son secretos).
- `npm install`, después `npm run dev` → http://localhost:3000. En Windows, si PowerShell bloquea npm, usar `npm.cmd`.
- Otros: `npm run build`, `npm run start`, `npm run typecheck`, `npm test`, `npm run test:sql`.
- Publicación: Vercel. Cada push a `main` se publica solo. La vista previa de cada PR usa la MISMA base que producción.
- Base: Supabase. Las migraciones NO se aplican solas: se pegan a mano en el SQL Editor (o con `scripts/sql-supabase.mjs`).

## Carpetas y archivos
- `app/entrar/[token]/`: enlace para compartir (sin contraseña): abre la sesión y manda a elegir el nombre; si ya no sirve, avisa. `app/ingresar/`: elección de nombre y contraseña de respaldo del administrador. `app/salir/`: cerrar sesión.
- `app/(app)/`: pantallas internas con sesión: inicio «¿A qué entrás?» (`/`, buscador y 5 botones), `producir` (qué fabricar ahora), `puesto/[id]` (todo de una pieza en una pantalla), `guia` (planos y proceso), cargar, conteo, cajas, instrumental, stock, producción (pedidos), admin (pedidos, calidad, config con el enlace para compartir), tareas, novedades, chat (con «Preguntale al Inge»), equipo, propuestas, más.
- `acciones-stock.ts` y los `acciones.ts` de cada carpeta: las acciones que cambian datos.
- `app/taller/[codigo]/`: vista del QR de cada caja para el taller.
- `app/pedir/`: pedido público por QR (sin contraseña, con la clave del QR) y seguimiento con link secreto.
- `app/archivos/[id]/`: abre planos con un link que vence a los 10 minutos.
- `app/api/cron/resumen-diario/`: resumen diario y tarea semanal de datos faltantes, los viernes 16 h (protegido por secreto). `app/api/claude/`: carga de datos por Claude (protegida por token).
- `middleware.ts`: pide sesión en todas las rutas salvo las públicas.
- `lib/calculos.ts`: lógica central (stock, estados, cajas que alcanzan, qué fabricar, vista previa de armado). El archivo más delicado.
- `lib/datos.ts`, `pedidos.ts`, `historial.ts`, `fabricar.ts`, `calidad.ts`, `propuestas.ts`, `faltantes.ts`, `emergencia.ts`: lecturas y cálculos de cada área (faltantes y emergencia = stock mínimo).
- `lib/db.ts`: único camino a la base (clave de servidor).
- `lib/sesion.ts`, `lib/sesion-servidor.ts`: cookie firmada de sesión.
- `lib/notificar.ts`, `lib/resumen.ts`: avisos por WhatsApp, Telegram o ntfy y resumen diario.
- `lib/inge.ts`: preguntas frecuentes del Inge (sin IA). `lib/acceso.ts`: token y hash del enlace para compartir.
- `lib/qr.ts`, `csv.ts`, `formato.ts`, `tipos.ts`, `menu.ts`, `preguntas.ts`, `fotos-catalogo.ts`, `acciones.ts`: utilidades.
- `components/`: piezas de pantalla reutilizables (botones, estados, tablas, firma, editor, logo). `Visor3D` (STL con three, sin servidor), `BuscadorPiezas`, `CargarFaltante` (cartel FALTA + subida), `CargarLoHecho`.
- `supabase/migrations/`: 15 migraciones en orden (0001 a 0015). `supabase/seed.sql`: datos de ejemplo.
- `scripts/`: `probar-taller.mjs` y `probar-sql.mjs` (pruebas de base), `sql-supabase.mjs` (aplica migraciones), `hash-password.mjs` (genera la clave), `claude-api.mjs`.
- `tests/calculos.test.ts`: pruebas de los cálculos.
- `.github/workflows/`: `ci.yml` (pruebas en cada PR y push a main), `avisos.yml` (horarios de avisos), `claude.yml`.
- `CLAUDE.md` (reglas del proyecto), `README.md` (instalación), `DECISIONES.md` (por qué se hizo cada cosa).

## Flujos principales
- **Inicio:** buscar una pieza o elegir (Producir, Ver un plano, Cargar stock, Ver stock, Pedidos) → puesto de la pieza: plano, 3D, código G con simulador, pasos y «Cargar lo hecho»; lo que falta sale en rojo con su botón de carga.
- **Entrada:** quien abre el enlace para compartir escribe su nombre y entra; el administrador crea o cambia el enlace en Configuración.
- **Conteo:** abrir una caja → piezas, faltantes y cajas que alcanzan.
- **Taller:** escanear el QR → sumar o restar stock, armar o desarmar, marcar procesos. Todo pasa por funciones de la base que dejan registro.
- **Pedidos:** QR público `/pedir` → caja y cantidades → firma → número OP-…; producción entrega total o parcial.
- **Stock:** qué fabricar según `calculos.ts`, faltantes y stock de emergencia; el historial es solo de lectura.
- **Avisos:** resumen diario y recordatorios por WhatsApp, Telegram o ntfy.

## Pruebas
`npm run typecheck`, `npm test` (cálculos) y `npm run test:sql` (base de prueba en memoria). El CI corre las tres; CLAUDE.md pide correrlas antes de cada PR.

## Dónde NO tocar
- El stock nunca se cambia directo: solo por las funciones de base del taller. El historial solo suma registros.
- No editar migraciones ya aplicadas: se crea la siguiente. Pegarlas en Supabase antes de publicar código que las necesite.
- Cálculos de stock solo en `lib/calculos.ts`, con su prueba. La regla de armado está en la base y en `calculos.ts`: si cambia una, cambiar la otra.
- Nunca subir `.env*` ni pegar claves en código, PRs o issues.
- Tablas nuevas en el esquema `taller`: activar RLS y quitar permisos públicos (CLAUDE.md, regla 5).
- No subir directo a `main`: una rama por tarea y PR. Probar en una vista previa toca datos reales.

