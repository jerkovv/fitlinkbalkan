-- Obavezno azuriranje: najniza dozvoljena verzija po platformi.
-- Aplikacija pita app_najniza_verzija pri pokretanju i kad se vrati iz pozadine;
-- ako je njena verzija niza, pokazuje ekran za azuriranje preko cele aplikacije.
-- Pocetna vrednost 0.0.0 znaci da niko nije zakljucan dok se rucno ne podigne.

create table if not exists public.app_verzije (
  platforma     text primary key check (platforma in ('ios', 'android')),
  najniza       text not null default '0.0.0' check (najniza ~ '^[0-9]+(\.[0-9]+){0,2}$'),
  prodavnica    text not null,
  izmenjeno     timestamptz not null default now()
);

alter table public.app_verzije enable row level security;
-- Bez politika: direktno citanje i pisanje je zatvoreno, cita se samo kroz funkciju.
revoke all on public.app_verzije from anon, authenticated;

insert into public.app_verzije (platforma, najniza, prodavnica) values
  ('ios', '0.0.0', 'https://apps.apple.com/rs/app/fitlink-trener-i-ve%C5%BEba%C4%8Di/id6766111046'),
  ('android', '0.0.0', 'https://play.google.com/store/apps/details?id=rs.fitlink.app')
on conflict (platforma) do nothing;

create or replace function public.app_najniza_verzija(p_platforma text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('najniza', v.najniza, 'prodavnica', v.prodavnica)
  from public.app_verzije v
  where v.platforma = lower(p_platforma);
$$;

revoke execute on function public.app_najniza_verzija(text) from public;
grant execute on function public.app_najniza_verzija(text) to anon, authenticated;
