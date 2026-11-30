-- Nadimci traka (2026-11-30): teretana deli iste narukvice (npr. CL831-0890334), pa trener
-- jednom upise nadimak ("Plava 3"), a njegovi vezbaci u aplikaciji vide nadimak umesto koda.
-- Kljuc je ime koje traka javlja preko Bluetooth-a (isto na iPhone-u i Androidu).

create table if not exists public.trener_nadimci_traka (
  trainer_id uuid not null references auth.users(id) on delete cascade,
  naziv text not null check (length(naziv) between 1 and 64),
  nadimak text not null check (length(nadimak) between 1 and 40),
  updated_at timestamptz not null default now(),
  primary key (trainer_id, naziv)
);
alter table public.trener_nadimci_traka enable row level security;
revoke all on table public.trener_nadimci_traka from anon, authenticated;

-- Trener: upis ili brisanje (prazan nadimak brise).
create or replace function public.trener_nadimak_trake_set(p_naziv text, p_nadimak text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_naziv text := nullif(btrim(p_naziv), '');
  v_nadimak text := nullif(btrim(p_nadimak), '');
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if not exists (select 1 from public.trainers where id = auth.uid()) then raise exception 'Samo trener'; end if;
  if v_naziv is null or length(v_naziv) > 64 then raise exception 'Neispravan naziv trake'; end if;
  if v_nadimak is null then
    delete from public.trener_nadimci_traka where trainer_id = auth.uid() and naziv = v_naziv;
    return;
  end if;
  if length(v_nadimak) > 40 then raise exception 'Nadimak je predugacak'; end if;
  insert into public.trener_nadimci_traka (trainer_id, naziv, nadimak, updated_at)
  values (auth.uid(), v_naziv, v_nadimak, now())
  on conflict (trainer_id, naziv) do update set nadimak = excluded.nadimak, updated_at = now();
end;
$$;
revoke execute on function public.trener_nadimak_trake_set(text, text) from public, anon;
grant execute on function public.trener_nadimak_trake_set(text, text) to authenticated;

-- Svi nadimci koji vaze za prijavljenog: trener vidi svoje, vezbac nadimke svog trenera.
-- Vraca {"CL831-0890334": "Plava 3", ...}, prazan objekat kad ih nema.
create or replace function public.nadimci_traka_get()
returns jsonb
language sql
security definer
set search_path to 'public'
stable
as $$
  select coalesce(jsonb_object_agg(n.naziv, n.nadimak), '{}'::jsonb)
  from public.trener_nadimci_traka n
  where n.trainer_id = auth.uid()
     or n.trainer_id = (select a.trainer_id from public.athletes a where a.id = auth.uid());
$$;
revoke execute on function public.nadimci_traka_get() from public, anon;
grant execute on function public.nadimci_traka_get() to authenticated;
