-- 0014 · Dar de baja una medida, pieza, instrumental o caja que tiene movimientos.
-- El historial guarda copias de los nombres «para que se lea aunque se borre algo» y sus referencias son
-- «on delete set null», pero el candado del historial también frenaba ese set null y el borrado fallaba.
-- Ahora el candado deja pasar SOLO ese cambio: una referencia (caja, instrumental o pieza) que pasa a null y
-- todo lo demás igual. Cualquier otra edición o borrado del historial sigue prohibido.

create or replace function taller._solo_insercion() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE'
     and (new.caja_id is not distinct from old.caja_id or new.caja_id is null)
     and (new.instrumental_id is not distinct from old.instrumental_id or new.instrumental_id is null)
     and (new.componente_id is not distinct from old.componente_id or new.componente_id is null)
     and (to_jsonb(new) - array['caja_id', 'instrumental_id', 'componente_id'])
       = (to_jsonb(old) - array['caja_id', 'instrumental_id', 'componente_id']) then
    return new;
  end if;
  raise exception 'El historial no se puede modificar ni borrar';
end;
$$;

insert into taller.novedades (autor, origen, seccion, titulo, detalle) values
  ('Claude', 'claude', 'codigo', 'Se pueden dar de baja medidas con historial',
   'Antes, una medida o pieza que ya tenía movimientos no se podía borrar aunque estuviera en 0. '
   || 'Ahora se borra y el historial queda igual, con el nombre de lo que se dio de baja.');
