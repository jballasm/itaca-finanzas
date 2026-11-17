-- ---------------------------------------------------------------------------
-- 003 · Keep-alive que sí cuenta como actividad
--
-- Problema: ping() hacía solo `select now()`. No lee ni escribe ninguna tabla,
-- así que Supabase no lo contaba como actividad de la base de datos y pausó el
-- proyecto aunque la GitHub Action respondía bien cada 3 días.
--
-- Solución: ping() ahora ESCRIBE en una tabla real (keep_alive) y la lee de
-- vuelta. Misma firma que antes (sin argumentos, devuelve timestamptz), así que
-- la app y el catálogo no cambian.
--
-- Pegar en Supabase → SQL Editor después de restaurar el proyecto.
-- ---------------------------------------------------------------------------

create table if not exists public.keep_alive (
  id        smallint primary key default 1 check (id = 1),
  ultimo    timestamptz not null default now(),
  veces     bigint      not null default 0
);

-- RLS activo y SIN políticas: nadie la lee ni la escribe directo por la API.
-- Solo ping() (security definer) la toca.
alter table public.keep_alive enable row level security;
revoke all on table public.keep_alive from anon, authenticated;

insert into public.keep_alive (id) values (1) on conflict (id) do nothing;

create or replace function public.ping()
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  update public.keep_alive
     set ultimo = now(), veces = veces + 1
   where id = 1
  returning ultimo;
$$;

revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

-- Verificación: debe devolver la hora actual y en keep_alive debe subir "veces".
select public.ping();
select * from public.keep_alive;
