-- =====================================================================
-- Rol de superusuario para administrar la lista de correos autorizados.
--
-- Hasta ahora todos los registros de usuarios_autorizados tenían los mismos
-- permisos y solo se daban de alta desde el SQL Editor de Supabase. Con esta
-- migración se agrega la columna `rol` ('operador' | 'superusuario') y se
-- asigna 'superusuario' únicamente a los dos correos designados para poder
-- dar de alta y desactivar accesos desde el panel administrativo.
-- =====================================================================

alter table public.usuarios_autorizados
  add column if not exists rol text not null default 'operador'
  check (rol in ('operador', 'superusuario'));

update public.usuarios_autorizados
set rol = 'operador'
where rol <> 'operador'
  and email not in ('220292@mail.unacar.mx', 'sduran@delfin.unacar.mx');

insert into public.usuarios_autorizados (email, nombre, rol, activo)
values
  ('220292@mail.unacar.mx', 'Superusuario 220292', 'superusuario', true),
  ('sduran@delfin.unacar.mx', 'Mtra. Saide Dariola Duran Martin', 'superusuario', true)
on conflict (email) do update
  set rol = 'superusuario',
      activo = true;
