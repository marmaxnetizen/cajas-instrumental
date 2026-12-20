-- 0015 · Inicio «¿A qué entrás?», puesto de trabajo, carteles FALTA, tarea semanal de datos faltantes,
-- «El Inge» (preguntas frecuentes) y acceso por enlace para compartir.
-- No cambia la estructura: el enlace se guarda en taller.config (clave 'acceso', solo el hash del token) y la
-- tarea semanal usa taller.tareas. Solo deja el aviso en Novedades.

insert into taller.novedades (autor, origen, seccion, titulo, detalle) values
  ('Claude', 'claude', 'codigo', 'Nuevo inicio, puesto de trabajo y enlace para compartir',
   'El inicio ahora pregunta «¿A qué entrás?» con un buscador de piezas y cinco botones; la Guía pasó a «Ver un plano». '
   || 'Cada pieza tiene su puesto de trabajo (stock, plano 2D, 3D, código G con simulador, pasos y «Cargar lo hecho»); '
   || 'donde falta un archivo aparece el cartel FALTA con el botón para cargarlo. '
   || 'Los viernes a las 16 h se arma la tarea «Cargar datos faltantes de la semana». '
   || 'En Chat está «Preguntale al Inge». Y se puede entrar con un enlace para compartir (se crea en Administración → Configuración), sin contraseña.');
