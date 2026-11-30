-- 0013: Propuestas de datos. Claude propone un dato que falta (material, proceso, armado…);
-- el dueño lo aprueba (se guarda en la ficha) o lo rechaza (pasa). Nada se guarda sin aprobación.

create table if not exists taller.propuestas (
  id uuid primary key default gen_random_uuid(),
  creado_en timestamptz not null default now(),
  autor text not null default 'Claude',
  tabla text not null check (tabla in ('instrumentales', 'componentes', 'aviso')),
  registro_id uuid,
  codigo text,
  campo text not null,
  valor text not null check (length(trim(valor)) > 0),
  fuente text,
  confianza text check (confianza in ('alta', 'media', 'baja')),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  valor_final text,
  resuelto_por text,
  resuelto_en timestamptz
);
create index if not exists propuestas_estado on taller.propuestas (estado, creado_en);

alter table taller.propuestas enable row level security;
revoke all on taller.propuestas from public, anon, authenticated;
grant all on taller.propuestas to service_role;

insert into taller.novedades (autor, origen, seccion, titulo, detalle) values
  ('Claude', 'claude', 'codigo', 'Menú nuevo, Cargar producción y Propuestas',
   'En el celular hay una barra abajo: Pedidos, Guía, Cargar y Más. «Cargar producción» junta en una pantalla las piezas, partes y medidas, '
   || 'y arma varias unidades de una vez. Buscadores en la Guía y en Pedidos entregados (para encontrar el remito con la firma). '
   || 'En «Propuestas» Claude sugiere los datos que faltan: ✓ se guarda en la ficha, ✕ pasa.');
