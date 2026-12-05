-- Mejlovi koji vode novog trenera do aplikacije, bez ijednog mejla vise nego do sada.
--
-- Novi koraci ZAMENJUJU mejl serije upoznaj koji bi tog dana stigao (broj mejlova ostaje isti):
--   instaliraj_1    potvrdio, a nije usao u aplikaciju: umesto prvog upoznaj mejla
--   instaliraj_2    i dalje nije usao: umesto sledeceg (samo do 14. dana probe)
--   prvi_klijent_1  usao u aplikaciju, a nije pozvao nijednog klijenta: umesto sledeceg, jednom
-- Jedini dodatni mejl je potvrdi_mejl_1: ko 2 h posle registracije nije potvrdio mejl, dobija
-- jos jednom isti Supabase mejl za potvrdu (jednom).
--
-- poziv_u_app je jednokratni poziv (salje se rucno, jednom) treneru koji nije potvrdio mejl ili
-- nije usao u aplikaciju; nepotvrdjeni u njemu dobijaju link koji potvrdjuje nalog.
--
-- Pravila: najvise jedan mejl dnevno i nikad dva dana zaredom (osim mejlova kraja probe, koji
-- smeju dan posle prethodnog, da ne bi propali).
--
-- "Usao u aplikaciju" = ima push token (aplikacija ga registruje pri prijavi) ili profilnu sliku.
-- Podsetnik za potvrdu salje Supabase Auth (isti sablon kao pri registraciji), a ne nasa funkcija,
-- jer samo Auth pravi ispravan link za potvrdu. Proba i dalje krece tek na potvrdu mejla.
-- Mejlovi serije upoznaj i kraja probe idu prvi; novi mejl ceka sledeci slobodan dan.

alter table public.trainer_trial_emails drop constraint trainer_trial_emails_korak_check;
alter table public.trainer_trial_emails add constraint trainer_trial_emails_korak_check check (korak = any (array[
  'dobrodoslica', 'proba7', 'proba3', 'proba_danas', 'proba_istekla', 'pretplata_aktivna',
  'upoznaj_uzivo', 'upoznaj_termini', 'upoznaj_clanarine', 'upoznaj_programi',
  'upoznaj_ishrana', 'upoznaj_napredak', 'upoznaj_vezbaci', 'upoznaj_sat',
  'potvrdi_mejl_1', 'instaliraj_1', 'instaliraj_2', 'prvi_klijent_1', 'poziv_u_app'
]));

-- Da li je trener vec dobio neki mejl iz ovog dnevnika danas (p_dana = 0) ili u poslednjih
-- p_dana dana pre toga (po Beogradu).
create or replace function public._mejl_probe_danas(p_trainer uuid, p_dana int default 0)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.trainer_trial_emails e
    where e.trainer_id = p_trainer
      and (e.sent_at at time zone 'Europe/Belgrade')::date >= (now() at time zone 'Europe/Belgrade')::date - p_dana
  );
$$;

-- Ponovo salje Supabase mejl za potvrdu naloga i belezi ga u dnevnik (jednom po koraku).
create or replace function public._posalji_podsetnik_potvrde(p_user uuid, p_email text, p_korak text)
returns boolean
language plpgsql
security definer
set search_path = public, net, vault
as $$
declare
  v_key text;
  v_id uuid;
  v_zahtev bigint;
begin
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'service_role_key' limit 1;
  if v_key is null or p_email is null then
    return false;
  end if;
  insert into public.trainer_trial_emails (trainer_id, korak)
  values (p_user, p_korak)
  on conflict (trainer_id, korak) do nothing
  returning id into v_id;
  if v_id is null then
    return false;
  end if;
  v_zahtev := net.http_post(
    url := 'https://iyvvskywmqtudafapxdk.supabase.co/auth/v1/resend',
    body := jsonb_build_object('type', 'signup', 'email', p_email),
    params := jsonb_build_object('redirect_to', 'https://fitlink.rs/nalog-potvrdjen'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'apikey', v_key, 'Authorization', 'Bearer ' || v_key),
    timeout_milliseconds := 10000
  );
  -- Odgovor Auth-a se cita iz net._http_response po ovom broju.
  update public.trainer_trial_emails set resend_id = 'net:' || v_zahtev where id = v_id;
  return true;
end;
$$;

create or replace function public._posalji_mejlove_probe()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sat int := extract(hour from (now() at time zone 'Europe/Belgrade'))::int;
  v_danas date := (now() at time zone 'Europe/Belgrade')::date;
  v_korak text;
  v_dana int;
  v_dan_probe int;
  v_broj int := 0;
  v_serija text[] := array['upoznaj_uzivo', 'upoznaj_termini', 'upoznaj_clanarine', 'upoznaj_programi',
                           'upoznaj_ishrana', 'upoznaj_napredak', 'upoznaj_vezbaci', 'upoznaj_sat'];
  v_dani int[] := array[2, 4, 6, 9, 12, 15, 18, 20];
  v_ulazak date;
  i int;
  r record;
begin
  if v_sat < 9 or v_sat >= 21 then
    return 0;
  end if;

  for r in
    select ts.trainer_id, ts.access_until
    from public.trainer_subscriptions ts
    where ts.status = 'trialing'
      and ts.stripe_subscription_id is null
      and ts.trial_ends_at is not null
      and ts.access_until > now() - interval '4 days'
      and ts.access_until < now() + interval '31 days'
      and exists (select 1 from public.user_roles ur where ur.user_id = ts.trainer_id and ur.role = 'trainer')
      and not exists (select 1 from public.admin_test_accounts t where t.user_id = ts.trainer_id)
      and not exists (select 1 from public.email_odjave o where o.user_id = ts.trainer_id)
  loop
    continue when public._mejl_probe_danas(r.trainer_id);
    v_dana := (r.access_until at time zone 'Europe/Belgrade')::date - v_danas;
    v_dan_probe := 30 - v_dana;
    v_korak := case
      when v_dana between 4 and 7 then 'proba7'
      when v_dana between 1 and 3 then 'proba3'
      when v_dana = 0 and r.access_until > now() then 'proba_danas'
      when v_dana between -3 and -1 then 'proba_istekla'
    end;

    if v_korak is null and v_dana > 7 then
      for i in reverse array_length(v_dani, 1)..1 loop
        if v_dan_probe between v_dani[i] and v_dani[i] + 1 then
          v_korak := v_serija[i];
          if exists (
            select 1 from public.trainer_trial_emails e
            where e.trainer_id = r.trainer_id and e.korak = any (v_serija[i + 1:])
          ) then
            v_korak := null;
          end if;
          exit;
        end if;
      end loop;
    end if;

    continue when v_korak is null;
    continue when v_korak = 'proba7' and exists (
      select 1 from public.trainer_trial_emails e
      where e.trainer_id = r.trainer_id and e.korak in ('proba3', 'proba_danas', 'proba_istekla'));
    -- Nikad dva dana zaredom, osim za mejlove kraja probe.
    continue when v_korak not in ('proba3', 'proba_danas', 'proba_istekla')
      and public._mejl_probe_danas(r.trainer_id, 1);

    -- Mesto mejla iz serije upoznaj dobija mejl koji ga vodi dalje, ako mu treba.
    if v_korak like 'upoznaj_%' then
      if not exists (select 1 from public.device_push_tokens d where d.user_id = r.trainer_id)
        and not exists (select 1 from public.profiles p where p.id = r.trainer_id and p.avatar_url is not null) then
        if v_dan_probe <= 14 then
          -- Jednokratni poziv_u_app vazi kao prvi mejl "preuzmi aplikaciju".
          if not exists (select 1 from public.trainer_trial_emails e where e.trainer_id = r.trainer_id and e.korak in ('instaliraj_1', 'poziv_u_app')) then
            v_korak := 'instaliraj_1';
          elsif not exists (select 1 from public.trainer_trial_emails e where e.trainer_id = r.trainer_id and e.korak = 'instaliraj_2') then
            v_korak := 'instaliraj_2';
          end if;
        end if;
      elsif not exists (select 1 from public.invites iv where iv.trainer_id = r.trainer_id)
        and not exists (select 1 from public.athletes a where a.trainer_id = r.trainer_id)
        and not exists (select 1 from public.trainer_trial_emails e where e.trainer_id = r.trainer_id and e.korak = 'prvi_klijent_1') then
        -- Ne istog dana kad je prvi put usao: neka se prvo snadje.
        select (min(d.created_at) at time zone 'Europe/Belgrade')::date into v_ulazak
        from public.device_push_tokens d where d.user_id = r.trainer_id;
        if v_ulazak is null or v_ulazak < v_danas then
          v_korak := 'prvi_klijent_1';
        end if;
      end if;
    end if;

    if public._posalji_mejl_probe(r.trainer_id, v_korak) then
      v_broj := v_broj + 1;
    end if;
  end loop;

  -- Nije potvrdio mejl 2 h posle registracije: jos jednom isti mejl za potvrdu (samo jednom).
  for r in
    select u.id, u.email
    from auth.users u
    where u.email_confirmed_at is null
      and u.email is not null
      and u.created_at < now() - interval '2 hours'
      and u.created_at > now() - interval '3 days'
      -- Samo registracije od uvodjenja; starije nepotvrdjene je pokrio jednokratni poziv_u_app.
      and u.created_at >= timestamptz '2026-12-04 14:55:00+00'
      and exists (select 1 from public.user_roles ur where ur.user_id = u.id and ur.role = 'trainer')
      and not exists (select 1 from public.admin_test_accounts t where t.user_id = u.id)
      and not exists (select 1 from public.email_odjave o where o.user_id = u.id)
      and not exists (select 1 from public.trainer_trial_emails e where e.trainer_id = u.id and e.korak in ('potvrdi_mejl_1', 'poziv_u_app'))
      and not public._mejl_probe_danas(u.id, 1)
  loop
    if public._posalji_podsetnik_potvrde(r.id, r.email, 'potvrdi_mejl_1') then
      v_broj := v_broj + 1;
    end if;
  end loop;

  return v_broj;
end;
$$;

revoke execute on function public._mejl_probe_danas(uuid, int) from public, anon, authenticated;
revoke execute on function public._posalji_podsetnik_potvrde(uuid, text, text) from public, anon, authenticated;
revoke execute on function public._posalji_mejlove_probe() from public, anon, authenticated;
