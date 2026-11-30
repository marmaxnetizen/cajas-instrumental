-- 0012: Guía de producción. Cada instrumental tiene su «armado paso a paso»
-- (cómo se unen sus partes hasta quedar 1 sola pieza). Texto con formato, un paso por línea numerada.

alter table taller.instrumentales add column if not exists armado text;

insert into taller.novedades (autor, origen, seccion, titulo, detalle) values
  ('Claude', 'claude', 'codigo', 'Guía de producción al entrar',
   'La pantalla de inicio ahora es la Guía: cada caja con su instrumental en fotos y, al tocar uno, sus partes con fotos, '
   || 'planos, material, máquina, herramientas, proceso y el armado paso a paso. El conteo de cajas pasó a su propia pestaña.');
