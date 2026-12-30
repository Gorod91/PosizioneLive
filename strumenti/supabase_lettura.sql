-- Lettura delle statistiche di guida da fuori (per le analisi di Claude), senza dare a nessuno l'accesso al progetto.
-- Da eseguire UNA volta nel SQL Editor di Supabase (progetto PosizioneLive).
--
-- Come funziona: la funzione esporta_statistiche restituisce le righe di tratti/incroci/viaggi
-- solo a chi manda, nell'header "x-lettore", una chiave il cui hash è in privato.lettori.
-- Non può scrivere né cancellare nulla. La chiave publishable dell'app da sola non basta.
--
-- Per creare la chiave: esegui il blocco in fondo ("NUOVA CHIAVE") e copia il valore che esce
-- nelle impostazioni dell'ambiente cloud di Claude (Network secrets, header x-lettore).
-- Per revocare tutto: delete from privato.lettori;

create schema if not exists privato;
revoke all on schema privato from public, anon, authenticated;
create table if not exists privato.lettori (
  hash text primary key,
  creato timestamptz not null default now()
);

create or replace function public.esporta_statistiche(tabella text, da_id bigint default 0, n int default 5000)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  h text := coalesce(current_setting('request.headers', true), '{}')::json->>'x-lettore';
  r jsonb;
begin
  if h is null or not exists (
    select 1 from privato.lettori where hash = encode(sha256(convert_to(h, 'UTF8')), 'hex')
  ) then
    raise exception 'non autorizzato' using errcode = '42501';
  end if;
  if tabella not in ('tratti', 'incroci', 'viaggi') then
    raise exception 'tabella sconosciuta: %', tabella;
  end if;
  execute format(
    'select coalesce(jsonb_agg(t order by t.id), ''[]''::jsonb)
       from (select * from public.%I where id > $1 order by id limit $2) t', tabella)
    into r using da_id, greatest(1, least(n, 10000));
  return r;
end
$$;

revoke all on function public.esporta_statistiche(text, bigint, int) from public;
grant execute on function public.esporta_statistiche(text, bigint, int) to anon;
notify pgrst, 'reload schema';

-- NUOVA CHIAVE: crea una chiave casuale, salva solo il suo hash e la mostra una volta sola.
with k as (select replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '') as v),
     ins as (insert into privato.lettori (hash) select encode(sha256(convert_to(v, 'UTF8')), 'hex') from k)
select v as chiave_x_lettore from k;
