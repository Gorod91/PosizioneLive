-- Statistiche anonime del Navigatore su Supabase (piano gratuito).
-- Da incollare una volta in Supabase › SQL Editor › New query › Run.
-- L'app può solo AGGIUNGERE righe (chiave publishable = ruolo anon): non può leggerle, cambiarle o cancellarle.
-- Le medie si guardano qui nel SQL Editor o nel Table Editor (viste tratti_medie, incroci_medie, eta_navigazione).
-- Nessuna coordinata, nessun orario esatto: id delle strade/incroci OpenStreetMap, giorno della settimana (0 = domenica), ora e mese.

create table if not exists public.tratti (
  id bigint generated always as identity primary key,
  strada bigint not null,          -- id della way OSM
  verso smallint not null,         -- 1 nel verso della way, -1 al contrario
  tipo text,                       -- highway=…
  gs smallint not null, ora smallint not null, mese text not null,
  m real not null, s real not null, kmh real not null,   -- metri percorsi, secondi impiegati, velocità reale
  prev_osm real,                   -- velocità prevista dall'app (limite/tipo di strada)
  tomtom real,                     -- velocità TomTom in quel momento, se c'era la chiave
  stimato_s real                   -- secondi stimati dal percorso (solo in navigazione)
);
create table if not exists public.incroci (
  id bigint generated always as identity primary key,
  nodo bigint not null, da bigint not null, a bigint not null,   -- nodo OSM, way di arrivo, way di uscita
  svolta text, semaforo boolean,
  gs smallint not null, ora smallint not null, mese text not null,
  s real not null,                 -- secondi da 100 m prima a 30 m dopo l'incrocio
  fermo_s real not null            -- di cui fermo
);
create table if not exists public.viaggi (
  id bigint generated always as identity primary key,
  tipo text not null,              -- 'viaggio' o 'navigazione'
  gs smallint, ora smallint, mese text,
  dati jsonb not null
);

alter table public.tratti enable row level security;
alter table public.incroci enable row level security;
alter table public.viaggi enable row level security;
revoke all on public.tratti, public.incroci, public.viaggi from anon, authenticated;
grant insert on public.tratti, public.incroci, public.viaggi to anon;
drop policy if exists "app aggiunge" on public.tratti;
drop policy if exists "app aggiunge" on public.incroci;
drop policy if exists "app aggiunge" on public.viaggi;
create policy "app aggiunge" on public.tratti for insert to anon with check (true);
create policy "app aggiunge" on public.incroci for insert to anon with check (true);
create policy "app aggiunge" on public.viaggi for insert to anon with check (true);

-- Medie (security_invoker: chi usa la chiave dell'app non può leggerle)
create or replace view public.tratti_medie with (security_invoker = true) as
select strada, verso, tipo, gs, ora, count(*) as campioni, round(sum(m)) as metri,
       round((sum(m) / nullif(sum(s), 0) * 3.6)::numeric, 1) as kmh_reale,
       round(avg(prev_osm)::numeric, 1) as kmh_prevista,
       round(avg(tomtom)::numeric, 1) as kmh_tomtom,
       round((sum(s) filter (where stimato_s is not null) / nullif(sum(stimato_s), 0))::numeric, 2) as reale_su_stimato
from public.tratti group by strada, verso, tipo, gs, ora;

create or replace view public.incroci_medie with (security_invoker = true) as
select nodo, da, a, svolta, semaforo, gs, ora, count(*) as passaggi,
       round(avg(s)::numeric, 1) as s_medi, round(avg(fermo_s)::numeric, 1) as fermo_medio,
       round(percentile_cont(0.9) within group (order by s)::numeric, 1) as s_90
from public.incroci group by nodo, da, a, svolta, semaforo, gs, ora;

create or replace view public.eta_navigazione with (security_invoker = true) as
select mese, gs, ora, (dati->>'km_previsti')::real as km, (dati->>'stimato_min')::real as stimato_min,
       (dati->>'reale_min')::real as reale_min, (dati->>'errore_pct')::int as errore_pct,
       (dati->>'arrivato')::boolean as arrivato, (dati->>'ricalcoli')::int as ricalcoli
from public.viaggi where tipo = 'navigazione';

revoke all on public.tratti_medie, public.incroci_medie, public.eta_navigazione from anon, authenticated;
