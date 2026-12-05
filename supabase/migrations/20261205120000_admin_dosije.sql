-- Admin dosije: sve sto je trener napravio i sve sto je klijent radio, samo za citanje.
-- Zove ih samo admin.fitlink.rs; svaka funkcija prvo proverava is_admin().
--   admin_trener_dosije(trener)   programi, ishrana, vezbe i namirnice koje je napravio, termini,
--                                 clanarine, pozivi, mejlovi, uredjaji
--   admin_vezbac_dosije(vezbac)   treninzi (sazetak), programi sa serijama, ishrana, unos hrane,
--                                 mere, rekordi, nedeljni izvestaji, termini, clanarine
--   admin_trening_detalji(trening) svaka serija treninga po vezbi
-- Sadrzaj poruka izmedju trenera i klijenta se ne vraca, samo broj.

create or replace function public.admin_trener_dosije(p_trainer_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  if not public.is_admin() then
    return jsonb_build_object('success', false, 'error', 'not_admin');
  end if;
  if not exists (select 1 from public.trainers t where t.id = p_trainer_id) then
    return jsonb_build_object('success', false, 'error', 'not_found');
  end if;

  select jsonb_build_object(
    'success', true,

    'brojke', jsonb_build_object(
      'klijenata', (select count(*) from public.athletes a where a.trainer_id = p_trainer_id),
      'poziva', (select count(*) from public.invites i where i.trainer_id = p_trainer_id),
      'poziva_prihvaceno', (select count(*) from public.invites i where i.trainer_id = p_trainer_id and i.status::text = 'accepted'),
      'sablona_programa', (select count(*) from public.program_templates pt where pt.trainer_id = p_trainer_id),
      'dodeljenih_programa', (select count(*) from public.assigned_programs ap where ap.trainer_id = p_trainer_id),
      'sablona_ishrane', (select count(*) from public.nutrition_plan_templates nt where nt.trainer_id = p_trainer_id),
      'dodeljenih_ishrana', (select count(*) from public.assigned_nutrition_plans an where an.trainer_id = p_trainer_id),
      'vezbi_napravio', (select count(*) from public.exercises e where e.created_by = p_trainer_id),
      'namirnica_napravio', (select count(*) from public.food_items f where f.created_by = p_trainer_id),
      'treninga_klijenata', (select count(*) from public.workout_session_logs w join public.athletes a on a.id = w.athlete_id
                              where a.trainer_id = p_trainer_id and w.completed_at is not null),
      'treninga_30d', (select count(*) from public.workout_session_logs w join public.athletes a on a.id = w.athlete_id
                        where a.trainer_id = p_trainer_id and w.completed_at >= now() - interval '30 days'),
      'treninga_uneo_trener', (select count(*) from public.workout_session_logs w join public.athletes a on a.id = w.athlete_id
                                where a.trainer_id = p_trainer_id and w.entered_by_trainer is not null),
      'termina_ukupno', (select count(*) from public.session_bookings b where b.trainer_id = p_trainer_id),
      'termina_dolazaka', (select count(*) from public.session_bookings b where b.trainer_id = p_trainer_id and b.status::text = 'attended'),
      'termina_nadolazecih', (select count(*) from public.session_bookings b where b.trainer_id = p_trainer_id
                               and b.status::text = 'booked' and b.date >= (now() at time zone 'Europe/Belgrade')::date),
      'clanarina_aktivnih', (select count(*) from public.memberships m where m.trainer_id = p_trainer_id and m.status::text = 'active'),
      'zarada_placeno_rsd', (select coalesce(sum(mp.price_rsd), 0) from public.membership_purchases mp
                              where mp.trainer_id = p_trainer_id and mp.status::text = 'confirmed' and mp.paid_at is not null),
      'zarada_30d_rsd', (select coalesce(sum(mp.price_rsd), 0) from public.membership_purchases mp
                          where mp.trainer_id = p_trainer_id and mp.status::text = 'confirmed' and mp.paid_at >= now() - interval '30 days'),
      'poruka', (select count(*) from public.messages ms where ms.trainer_id = p_trainer_id),
      'poruka_od_trenera', (select count(*) from public.messages ms where ms.trainer_id = p_trainer_id and ms.sender_id = p_trainer_id),
      'nedeljnih_izvestaja', (select count(*) from public.nedeljni_izvestaji ni where ni.trainer_id = p_trainer_id)
    ),

    'pretplata', (
      select to_jsonb(s) - 'stripe_customer_id' - 'stripe_subscription_id'
      from public.trainer_subscriptions s where s.trainer_id = p_trainer_id
      order by s.created_at desc limit 1
    ),

    'uredjaji', coalesce((
      select jsonb_agg(jsonb_build_object('platforma', d.platform, 'bundle', d.bundle, 'od', d.created_at, 'osvezen', d.updated_at)
             order by d.updated_at desc)
      from public.device_push_tokens d where d.user_id = p_trainer_id
    ), '[]'::jsonb),

    'programi', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', pt.id, 'naziv', pt.name, 'opis', pt.description, 'cilj', pt.goal, 'nivo', pt.level, 'napravljen', pt.created_at,
        'dodeljen_puta', (select count(*) from public.assigned_programs ap where ap.source_template_id = pt.id),
        'dani', coalesce((
          select jsonb_agg(jsonb_build_object(
            'dan', d.day_number, 'naziv', d.name, 'napomena', d.notes,
            'vezbe', coalesce((
              select jsonb_agg(jsonb_build_object(
                'naziv', e.name, 'misic', e.primary_muscle, 'oprema', e.equipment,
                'serija', te.sets, 'ponavljanja', te.reps, 'kg', te.weight_kg, 'odmor', te.rest_seconds,
                'minuta', te.duration_minutes, 'superset', te.superset_group, 'kg_po_ruci', te.kg_po_ruci, 'napomena', te.notes,
                'serije', coalesce((
                  select jsonb_agg(jsonb_build_object('br', ts.set_number, 'ponavljanja', ts.reps, 'kg', ts.weight_kg,
                                                      'odmor', ts.rest_seconds, 'tip', ts.set_type) order by ts.set_number)
                  from public.program_template_exercise_sets ts where ts.template_exercise_id = te.id
                ), '[]'::jsonb)
              ) order by te.position)
              from public.program_template_exercises te left join public.exercises e on e.id = te.exercise_id
              where te.day_id = d.id
            ), '[]'::jsonb)
          ) order by d.day_number)
          from public.program_template_days d where d.template_id = pt.id
        ), '[]'::jsonb)
      ) order by pt.created_at desc)
      from public.program_templates pt where pt.trainer_id = p_trainer_id
    ), '[]'::jsonb),

    'dodeljeni_programi', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', ap.id, 'naziv', ap.name, 'vezbac_id', ap.athlete_id, 'vezbac', p.full_name,
        'aktivan', ap.is_active, 'dodeljen', ap.assigned_at, 'poslat', ap.published_at,
        'dana', (select count(*) from public.assigned_program_days d where d.assigned_program_id = ap.id and d.deleted_at is null),
        'vezbi', (select count(*) from public.assigned_program_exercises e join public.assigned_program_days d on d.id = e.day_id
                  where d.assigned_program_id = ap.id and e.deleted_at is null and d.deleted_at is null and e.session_log_id is null),
        'treninga', (select count(*) from public.workout_session_logs w where w.assigned_program_id = ap.id and w.completed_at is not null)
      ) order by ap.assigned_at desc)
      from public.assigned_programs ap left join public.profiles p on p.id = ap.athlete_id
      where ap.trainer_id = p_trainer_id
    ), '[]'::jsonb),

    'ishrana', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', nt.id, 'naziv', nt.name, 'cilj', nt.goal, 'kcal', nt.target_kcal, 'proteini', nt.target_protein,
        'ugljeni', nt.target_carbs, 'masti', nt.target_fat, 'napomena', nt.notes, 'napravljen', nt.created_at,
        'dodeljen_puta', (select count(*) from public.assigned_nutrition_plans an where an.source_template_id = nt.id),
        'dani', coalesce((
          select jsonb_agg(jsonb_build_object(
            'dan', d.day_number, 'naziv', d.name,
            'obroci', coalesce((
              select jsonb_agg(jsonb_build_object(
                'naziv', m.name, 'vreme', m.time_hint,
                'stavke', coalesce((
                  select jsonb_agg(jsonb_build_object(
                    'namirnica', f.name, 'grama', it.grams,
                    'kcal', round(coalesce(f.kcal_per_100g, 0) * it.grams / 100.0),
                    'proteini', round(coalesce(f.protein_per_100g, 0) * it.grams / 100.0, 1),
                    'ugljeni', round(coalesce(f.carbs_per_100g, 0) * it.grams / 100.0, 1),
                    'masti', round(coalesce(f.fat_per_100g, 0) * it.grams / 100.0, 1),
                    'jedinica', f.unit, 'grama_po_komadu', f.grams_per_unit
                  ) order by it.item_order)
                  from public.nutrition_plan_meal_items it left join public.food_items f on f.id = it.food_id
                  where it.meal_id = m.id
                ), '[]'::jsonb)
              ) order by m.meal_order)
              from public.nutrition_plan_meals m where m.day_id = d.id
            ), '[]'::jsonb)
          ) order by d.day_number)
          from public.nutrition_plan_days d where d.template_id = nt.id
        ), '[]'::jsonb)
      ) order by nt.created_at desc)
      from public.nutrition_plan_templates nt where nt.trainer_id = p_trainer_id
    ), '[]'::jsonb),

    'dodeljena_ishrana', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', an.id, 'naziv', an.name, 'vezbac_id', an.athlete_id, 'vezbac', p.full_name, 'kcal', an.target_kcal,
        'aktivan', an.is_active, 'dodeljen', an.assigned_at, 'poslat', an.published_at
      ) order by an.assigned_at desc)
      from public.assigned_nutrition_plans an left join public.profiles p on p.id = an.athlete_id
      where an.trainer_id = p_trainer_id
    ), '[]'::jsonb),

    'vezbe_napravio', coalesce((
      select jsonb_agg(jsonb_build_object('id', e.id, 'naziv', e.name, 'misic', e.primary_muscle, 'oprema', e.equipment,
                                          'kategorija', e.category, 'javna', e.is_global, 'slika', e.thumbnail_url,
                                          'video', e.video_url, 'napravljena', e.created_at) order by e.created_at desc)
      from public.exercises e where e.created_by = p_trainer_id
    ), '[]'::jsonb),

    'namirnice_napravio', coalesce((
      select jsonb_agg(jsonb_build_object('id', f.id, 'naziv', f.name, 'kategorija', f.category, 'kcal', f.kcal_per_100g,
                                          'proteini', f.protein_per_100g, 'ugljeni', f.carbs_per_100g, 'masti', f.fat_per_100g,
                                          'javna', f.is_global, 'napravljena', f.created_at) order by f.created_at desc)
      from public.food_items f where f.created_by = p_trainer_id
    ), '[]'::jsonb),

    'termini', jsonb_build_object(
      'vrste', coalesce((
        select jsonb_agg(jsonb_build_object('naziv', st.name, 'boja', st.color, 'mesta', st.capacity, 'minuta', st.duration_min,
                                            'arhivirana', st.is_archived) order by st.is_archived, st.name)
        from public.session_types st where st.trainer_id = p_trainer_id
      ), '[]'::jsonb),
      'raspored', coalesce((
        select jsonb_agg(jsonb_build_object('dan', sl.weekday, 'pocetak', sl.start_time, 'vrsta', st.name, 'aktivan', sl.is_active)
               order by sl.weekday, sl.start_time)
        from public.session_slot_templates sl left join public.session_types st on st.id = sl.session_type_id
        where sl.trainer_id = p_trainer_id
      ), '[]'::jsonb),
      'po_mesecima', coalesce((
        select jsonb_agg(x order by x->>'mesec' desc) from (
          select jsonb_build_object('mesec', to_char(date_trunc('month', b.date), 'YYYY-MM'),
                                    'zakazano', count(*), 'doslo', count(*) filter (where b.status::text = 'attended'),
                                    'otkazano', count(*) filter (where b.status::text = 'cancelled'),
                                    'kasno_otkazano', count(*) filter (where b.late_cancel)) x
          from public.session_bookings b where b.trainer_id = p_trainer_id
          group by date_trunc('month', b.date)
        ) q
      ), '[]'::jsonb)
    ),

    'clanarine', jsonb_build_object(
      'paketi', coalesce((
        select jsonb_agg(jsonb_build_object('naziv', mp.name, 'treninga', mp.sessions_count, 'dana', mp.duration_days,
                                            'cena', mp.price_rsd, 'aktivan', mp.is_active, 'vrsta', mp.vrsta) order by mp.is_active desc, mp.price_rsd)
        from public.membership_packages mp where mp.trainer_id = p_trainer_id
      ), '[]'::jsonb),
      'kupovine', coalesce((
        select jsonb_agg(x order by (x->>'zatrazeno') desc) from (
          select jsonb_build_object('vezbac_id', mp.athlete_id, 'vezbac', p.full_name, 'paket', mp.package_name, 'cena', mp.price_rsd,
                                    'nacin', mp.payment_method, 'status', mp.status::text, 'zatrazeno', mp.requested_at,
                                    'odluceno', mp.decided_at, 'placeno', mp.paid_at) x
          from public.membership_purchases mp left join public.profiles p on p.id = mp.athlete_id
          where mp.trainer_id = p_trainer_id
          order by mp.requested_at desc limit 200
        ) q
      ), '[]'::jsonb)
    ),

    'pozivi', coalesce((
      select jsonb_agg(jsonb_build_object('ime', i.full_name, 'mejl', i.email, 'status', i.status::text,
                                          'poslat', coalesce(i.sent_at, i.created_at), 'iskoristio', p.full_name) order by i.created_at desc)
      from public.invites i left join public.profiles p on p.id = i.used_by
      where i.trainer_id = p_trainer_id
    ), '[]'::jsonb),

    'mejlovi', coalesce((
      select jsonb_agg(x order by (x->>'poslato') desc) from (
        select jsonb_build_object('vrsta', 'proba', 'korak', e.korak, 'poslato', e.sent_at, 'otvoren', e.opened_at,
                                  'kliknut', e.clicked_at, 'greska', e.greska) x
        from public.trainer_trial_emails e where e.trainer_id = p_trainer_id
        union all
        select jsonb_build_object('vrsta', 'povratak', 'korak', e.korak, 'poslato', e.sent_at, 'otvoren', e.opened_at,
                                  'kliknut', e.clicked_at, 'greska', e.greska)
        from public.trainer_recovery_emails e where e.trainer_id = p_trainer_id
        union all
        select jsonb_build_object('vrsta', 'aplikacija', 'korak', coalesce(l.subject, l.event), 'poslato', l.sent_at,
                                  'otvoren', l.opened_at, 'kliknut', l.clicked_at, 'greska', l.greska)
        from public.app_email_log l where l.user_id = p_trainer_id
      ) q
    ), '[]'::jsonb)
  ) into v;

  return v;
end;
$$;

create or replace function public.admin_vezbac_dosije(p_athlete_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v jsonb;
  v_trainer uuid;
begin
  if not public.is_admin() then
    return jsonb_build_object('success', false, 'error', 'not_admin');
  end if;
  select a.trainer_id into v_trainer from public.athletes a where a.id = p_athlete_id;
  if not found then
    return jsonb_build_object('success', false, 'error', 'not_found');
  end if;

  select jsonb_build_object(
    'success', true,

    'osnovno', (
      select jsonb_build_object(
        'ime', p.full_name, 'slika', p.avatar_url, 'telefon', p.phone, 'rodjen', p.date_of_birth,
        'mejl', u.email, 'registrovan', u.created_at, 'poslednja_prijava', u.last_sign_in_at,
        'poslednji_ulazak', (select pu.kad from public.poslednji_ulazak pu where pu.user_id = p_athlete_id),
        'trener_id', a.trainer_id, 'trener', tp.full_name,
        'cilj', a.goal, 'visina', a.height_cm, 'tezina', a.weight_kg, 'godiste', a.birth_year, 'pol', a.gender,
        'nacin_rada', a.nacin_rada, 'napomena', a.notes, 'od', a.joined_at, 'izvor', a.signup_source,
        'max_puls', (select h.max_hr from public.user_hr_config h where h.user_id = p_athlete_id),
        'puls_mirovanja', (select h.resting_hr from public.user_hr_config h where h.user_id = p_athlete_id)
      )
      from public.athletes a
      left join public.profiles p on p.id = a.id
      left join auth.users u on u.id = a.id
      left join public.profiles tp on tp.id = a.trainer_id
      where a.id = p_athlete_id
    ),

    'brojke', (
      select jsonb_build_object(
        'treninga', count(*) filter (where w.completed_at is not null),
        'treninga_30d', count(*) filter (where w.completed_at >= now() - interval '30 days'),
        'treninga_7d', count(*) filter (where w.completed_at >= now() - interval '7 days'),
        'nezavrsenih', count(*) filter (where w.completed_at is null and not w.is_active),
        'uneo_trener', count(*) filter (where w.entered_by_trainer is not null),
        'minuta_ukupno', coalesce(round(sum(w.duration_seconds) filter (where w.completed_at is not null) / 60.0), 0),
        'volumen_ukupno', coalesce(round(sum(w.total_volume_kg) filter (where w.completed_at is not null)), 0),
        'kcal_ukupno', coalesce(round(sum(w.active_calories) filter (where w.completed_at is not null)), 0),
        'prvi_trening', min(w.completed_at),
        'poslednji_trening', max(w.completed_at),
        'serija', (select count(*) from public.set_logs sl join public.workout_session_logs w2 on w2.id = sl.session_log_id
                   where w2.athlete_id = p_athlete_id and sl.done),
        'rekorda', (select count(*) from public.personal_records pr where pr.athlete_id = p_athlete_id),
        'poruka', (select count(*) from public.messages ms where ms.athlete_id = p_athlete_id),
        'unosa_hrane', (select count(*) from public.nutrition_logs nl where nl.athlete_id = p_athlete_id)
      )
      from public.workout_session_logs w where w.athlete_id = p_athlete_id
    ),

    'uredjaji', coalesce((
      select jsonb_agg(jsonb_build_object('platforma', d.platform, 'bundle', d.bundle, 'od', d.created_at, 'osvezen', d.updated_at)
             order by d.updated_at desc)
      from public.device_push_tokens d where d.user_id = p_athlete_id
    ), '[]'::jsonb),

    'treninzi', coalesce((
      select jsonb_agg(x order by (x->>'pocetak') desc) from (
        select jsonb_build_object(
          'id', w.id, 'pocetak', w.started_at, 'kraj', w.completed_at, 'sekundi', w.duration_seconds,
          'aktivan', w.is_active, 'dan', w.day_number, 'naziv_dana', d.name, 'program', ap.name, 'naslov', w.entry_title,
          'puls_prosek', w.live_hr_avg, 'puls_max', w.live_hr_max, 'kcal', w.active_calories, 'volumen', w.total_volume_kg,
          'uneo_trener', w.entered_by_trainer is not null, 'napomena', w.notes,
          'serija', (select count(*) from public.set_logs sl where sl.session_log_id = w.id and sl.done),
          'vezbi', (select count(distinct sl.exercise_id) from public.set_logs sl where sl.session_log_id = w.id and sl.done)
        ) x
        from public.workout_session_logs w
        left join public.assigned_program_days d on d.id = w.day_id
        left join public.assigned_programs ap on ap.id = w.assigned_program_id
        where w.athlete_id = p_athlete_id
        order by w.started_at desc
        limit 1000
      ) q
    ), '[]'::jsonb),

    'programi', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', ap.id, 'naziv', ap.name, 'opis', ap.description, 'cilj', ap.goal, 'nivo', ap.level,
        'aktivan', ap.is_active, 'dodeljen', ap.assigned_at, 'poslat', ap.published_at, 'trenutni_dan', ap.current_day,
        'dani', coalesce((
          select jsonb_agg(jsonb_build_object(
            'dan', d.day_number, 'naziv', d.name, 'napomena', d.notes,
            'vezbe', coalesce((
              select jsonb_agg(jsonb_build_object(
                'naziv', e.name, 'misic', e.primary_muscle,
                'serija', pe.sets, 'ponavljanja', pe.reps, 'kg', pe.weight_kg, 'odmor', pe.rest_seconds,
                'minuta', pe.duration_minutes, 'superset', pe.superset_group, 'kg_po_ruci', pe.kg_po_ruci, 'napomena', pe.notes,
                'serije', coalesce((
                  select jsonb_agg(jsonb_build_object('br', ps.set_number, 'ponavljanja', ps.reps, 'kg', ps.weight_kg,
                                                      'odmor', ps.rest_seconds, 'tip', ps.set_type) order by ps.set_number)
                  from public.assigned_program_exercise_sets ps where ps.assigned_exercise_id = pe.id
                ), '[]'::jsonb)
              ) order by pe.position)
              from public.assigned_program_exercises pe left join public.exercises e on e.id = pe.exercise_id
              where pe.day_id = d.id and pe.deleted_at is null and pe.session_log_id is null
            ), '[]'::jsonb)
          ) order by d.day_number)
          from public.assigned_program_days d where d.assigned_program_id = ap.id and d.deleted_at is null
        ), '[]'::jsonb)
      ) order by ap.is_active desc, ap.assigned_at desc)
      from public.assigned_programs ap where ap.athlete_id = p_athlete_id
    ), '[]'::jsonb),

    'ishrana', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', an.id, 'naziv', an.name, 'cilj', an.goal, 'kcal', an.target_kcal, 'proteini', an.target_protein,
        'ugljeni', an.target_carbs, 'masti', an.target_fat, 'napomena', an.notes,
        'aktivan', an.is_active, 'dodeljen', an.assigned_at, 'poslat', an.published_at,
        'dani', coalesce((
          select jsonb_agg(jsonb_build_object(
            'dan', d.day_number, 'naziv', d.name,
            'obroci', coalesce((
              select jsonb_agg(jsonb_build_object(
                'naziv', m.name, 'vreme', m.time_hint,
                'stavke', coalesce((
                  select jsonb_agg(jsonb_build_object(
                    'namirnica', f.name, 'grama', it.grams,
                    'kcal', round(coalesce(f.kcal_per_100g, 0) * it.grams / 100.0),
                    'proteini', round(coalesce(f.protein_per_100g, 0) * it.grams / 100.0, 1),
                    'ugljeni', round(coalesce(f.carbs_per_100g, 0) * it.grams / 100.0, 1),
                    'masti', round(coalesce(f.fat_per_100g, 0) * it.grams / 100.0, 1)
                  ) order by it.item_order)
                  from public.assigned_nutrition_meal_items it left join public.food_items f on f.id = it.food_id
                  where it.meal_id = m.id
                ), '[]'::jsonb)
              ) order by m.meal_order)
              from public.assigned_nutrition_meals m where m.day_id = d.id
            ), '[]'::jsonb)
          ) order by d.day_number)
          from public.assigned_nutrition_days d where d.assigned_plan_id = an.id
        ), '[]'::jsonb)
      ) order by an.is_active desc, an.assigned_at desc)
      from public.assigned_nutrition_plans an where an.athlete_id = p_athlete_id
    ), '[]'::jsonb),

    'unos_hrane', coalesce((
      select jsonb_agg(x order by x->>'dan' desc) from (
        select jsonb_build_object(
          'dan', nl.log_date,
          'kcal', round(sum(nl.kcal)), 'proteini', round(sum(nl.protein)), 'ugljeni', round(sum(nl.carbs)), 'masti', round(sum(nl.fat)),
          'stavke', jsonb_agg(jsonb_build_object('obrok', nl.meal_name, 'namirnica', coalesce(f.name, nl.custom_food_name),
                                                 'grama', nl.grams, 'kcal', round(nl.kcal)) order by nl.created_at)
        ) x
        from public.nutrition_logs nl left join public.food_items f on f.id = nl.food_id
        where nl.athlete_id = p_athlete_id
        group by nl.log_date
        order by nl.log_date desc
        limit 120
      ) q
    ), '[]'::jsonb),

    'mere', coalesce((
      select jsonb_agg(jsonb_build_object('dan', b.recorded_on, 'tezina', b.weight_kg, 'masti', b.body_fat_pct, 'bmi', b.bmi,
                                          'grudi', b.chest_cm, 'struk', b.waist_cm, 'gluteus', b.glutes_cm,
                                          'ruka_l', b.arm_left_cm, 'ruka_d', b.arm_right_cm, 'butina_l', b.thigh_left_cm,
                                          'butina_d', b.thigh_right_cm, 'uneo_trener', (b.entered_by is not null and b.entered_by <> b.athlete_id), 'napomena', b.notes)
             order by b.recorded_on desc, b.created_at desc)
      from public.body_metrics b where b.athlete_id = p_athlete_id
    ), '[]'::jsonb),

    'rekordi', coalesce((
      select jsonb_agg(jsonb_build_object('vezba', e.name, 'misic', e.primary_muscle,
                                          'kg', pr.best_weight_kg, 'ponavljanja', pr.best_weight_reps, 'kad', pr.best_weight_at,
                                          'e1rm', pr.best_e1rm_kg, 'volumen', pr.best_volume_kg)
             order by pr.best_e1rm_kg desc nulls last)
      from public.personal_records pr left join public.exercises e on e.id = pr.exercise_id
      where pr.athlete_id = p_athlete_id
    ), '[]'::jsonb),

    'izvestaji', coalesce((
      select jsonb_agg(to_jsonb(ni) - 'athlete_id' - 'trainer_id' - 'slike' - 'body_metric_id' order by ni.nedelja desc)
      from public.nedeljni_izvestaji ni where ni.athlete_id = p_athlete_id
    ), '[]'::jsonb),

    'termini', coalesce((
      select jsonb_agg(x order by (x->>'dan') desc, (x->>'pocetak') desc) from (
        select jsonb_build_object('dan', b.date, 'pocetak', b.start_time, 'vrsta', b.type_name, 'minuta', b.duration_min,
                                  'status', b.status::text, 'kasno_otkazan', b.late_cancel, 'naplacen', b.charged) x
        from public.session_bookings b where b.athlete_id = p_athlete_id
        order by b.date desc, b.start_time desc limit 300
      ) q
    ), '[]'::jsonb),

    'clanarine', coalesce((
      select jsonb_agg(jsonb_build_object('paket', m.plan_name, 'cena', m.price, 'status', m.status::text,
                                          'od', m.starts_on, 'do', m.ends_on, 'treninga', m.sessions_total, 'iskorisceno', m.sessions_used,
                                          'pauzirana', m.paused_at, 'dana_pauze', m.paused_days) order by m.created_at desc)
      from public.memberships m where m.athlete_id = p_athlete_id
    ), '[]'::jsonb),

    'kupovine', coalesce((
      select jsonb_agg(jsonb_build_object('paket', mp.package_name, 'cena', mp.price_rsd, 'nacin', mp.payment_method,
                                          'status', mp.status::text, 'zatrazeno', mp.requested_at, 'placeno', mp.paid_at)
             order by mp.requested_at desc)
      from public.membership_purchases mp where mp.athlete_id = p_athlete_id
    ), '[]'::jsonb)
  ) into v;

  return v;
end;
$$;

create or replace function public.admin_trening_detalji(p_session_log_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  if not public.is_admin() then
    return jsonb_build_object('success', false, 'error', 'not_admin');
  end if;
  if not exists (select 1 from public.workout_session_logs w where w.id = p_session_log_id) then
    return jsonb_build_object('success', false, 'error', 'not_found');
  end if;

  select jsonb_build_object(
    'success', true,
    'puls_tacaka', (select case jsonb_typeof(w.hr_series) when 'array' then jsonb_array_length(w.hr_series) else 0 end
                    from public.workout_session_logs w where w.id = p_session_log_id),
    -- Puls tokom treninga kao [sekunda od pocetka, bpm], najvise oko 180 stubica (najvisi puls u svakom delu).
    -- Oba oblika hr_series cita _normalize_hr_series.
    'puls', coalesce((
      with t as (
        select (e->>0)::int as sek, (e->>1)::int as bpm
        from public.workout_session_logs w,
             jsonb_array_elements(public._normalize_hr_series(w.hr_series, w.started_at)) e
        where w.id = p_session_log_id
      ), k as (select greatest(1, ceil(max(sek) / 180.0))::int as korak from t)
      select jsonb_agg(jsonb_build_array(x.sek, x.bpm) order by x.sek)
      from (select (t.sek / k.korak) * k.korak as sek, max(t.bpm) as bpm from t, k group by 1) x
    ), '[]'::jsonb),
    'poruka_uzivo', (select count(*) from public.workout_live_messages lm where lm.session_log_id = p_session_log_id),
    'vezbe', coalesce((
      select jsonb_agg(x order by (x->>'prva')::timestamptz nulls last) from (
        select jsonb_build_object(
          'naziv', coalesce(e.name, 'Nepoznata vežba'), 'misic', e.primary_muscle,
          'prva', min(coalesce(sl.started_at, sl.created_at)),
          'plan', (select jsonb_build_object('serija', pe2.sets, 'ponavljanja', pe2.reps, 'kg', pe2.weight_kg)
                   from public.assigned_program_exercises pe2 where pe2.id = sl.exercise_id),
          'serije', jsonb_agg(jsonb_build_object(
            'br', sl.set_number, 'ponavljanja', sl.reps, 'kg', sl.weight_kg, 'minuta', sl.duration_minutes,
            'rpe', sl.rpe, 'uradjena', sl.done, 'puls_prosek', sl.live_hr_avg, 'puls_max', sl.live_hr_max,
            'odmor', sl.actual_rest_seconds, 'kg_po_ruci', sl.kg_po_ruci,
            'uneo_trener', sl.logged_by_trainer or sl.created_by_trainer, 'napomena', sl.notes
          ) order by sl.set_number)
        ) x
        -- set_logs.exercise_id pokazuje na vezbu iz programa (assigned_program_exercises), a ona na vezbu.
        from public.set_logs sl
        left join public.assigned_program_exercises pe on pe.id = sl.exercise_id
        left join public.exercises e on e.id = pe.exercise_id
        where sl.session_log_id = p_session_log_id
        group by sl.exercise_id, e.name, e.primary_muscle
      ) q
    ), '[]'::jsonb)
  ) into v;
  return v;
end;
$$;

revoke execute on function public.admin_trener_dosije(uuid) from public, anon;
revoke execute on function public.admin_vezbac_dosije(uuid) from public, anon;
revoke execute on function public.admin_trening_detalji(uuid) from public, anon;
grant execute on function public.admin_trener_dosije(uuid) to authenticated;
grant execute on function public.admin_vezbac_dosije(uuid) to authenticated;
grant execute on function public.admin_trening_detalji(uuid) to authenticated;
