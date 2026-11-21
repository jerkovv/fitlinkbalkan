-- Admin, Treneri: stvarna poslednja aktivnost umesto poslednjeg unosa lozinke.
-- last_sign_in_at se menja samo kad neko ukuca lozinku, a aplikacija posle toga ostaje
-- prijavljena mesecima. auth.sessions se osvezava dok se nalog koristi (oko jednom na sat),
-- sa telefona i sa racunara, pa radi odmah za sve i bez novog izdanja aplikacije.
CREATE OR REPLACE FUNCTION public.admin_list_trainers()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  return (
    select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc), '[]'::jsonb)
    from (
      select tr.id,
             p.full_name,
             u.email,
             p.phone,
             tr.city, tr.studio_name, tr.hourly_rate, tr.invite_code, tr.bio,
             tr.created_at, tr.years_experience, tr.instagram_handle,
             coalesce(tr.avatar_url, p.avatar_url) as avatar_url,
             tr.public_enabled,
             ts.status::text as sub_status,
             ts.plan::text   as sub_plan,
             ts.access_until  as sub_access_until,
             (ts.status::text = 'trialing' and ts.stripe_subscription_id is null and ts.trial_ends_at is not null) as proba_bez_kartice,
             (select count(*) from athletes a where a.trainer_id = tr.id) as athlete_count,
             exists (select 1 from admin_test_accounts ta where ta.user_id = tr.id) as is_test,
             u.email_confirmed_at,
             u.last_sign_in_at,
             greatest(u.last_sign_in_at, pr.poslednji, sat.poslednji) as poslednja_aktivnost,
             pr.pristupi,
             (
               select coalesce(jsonb_agg(jsonb_build_object(
                        'platforma', d.platform,
                        'paket', d.bundle,
                        'poslednji', d.poslednji,
                        'broj', d.broj) order by d.poslednji desc), '[]'::jsonb)
               from (
                 select dpt.platform, dpt.bundle, max(coalesce(dpt.updated_at, dpt.created_at)) as poslednji, count(*) as broj
                 from device_push_tokens dpt
                 where dpt.user_id = tr.id
                 group by dpt.platform, dpt.bundle
               ) d
             ) as uredjaji,
             sat.poslednji as sat_poslednji
      from trainers tr
      left join profiles p on p.id = tr.id
      left join auth.users u on u.id = tr.id
      left join trainer_subscriptions ts on ts.trainer_id = tr.id
      left join lateral (
        select max(w.last_used_at) as poslednji
        from watch_pairing_tokens w
        where w.user_id = tr.id and w.revoked_at is null
      ) sat on true
      left join lateral (
        select coalesce(jsonb_agg(jsonb_build_object(
                 'izvor', z.izvor,
                 'poslednji', z.poslednji,
                 'broj', z.broj) order by z.poslednji desc), '[]'::jsonb) as pristupi,
               max(z.poslednji) as poslednji
        from (
          select r.izvor, max(r.kad) as poslednji, count(*) as broj
          from (
            select case
                     when s.user_agent ilike 'fitlink/%' or s.user_agent ilike '%iphone%' or s.user_agent ilike '%ipad%' then 'ios'
                     when s.user_agent ilike 'okhttp/%' or s.user_agent ilike '%android%' then 'android'
                     when s.user_agent ilike '%macintosh%' or s.user_agent ilike '%windows%'
                          or s.user_agent ilike '%x11%' or s.user_agent ilike '%cros%' then 'racunar'
                     else 'ostalo'
                   end as izvor,
                   greatest(s.updated_at, s.refreshed_at at time zone 'UTC', s.created_at) as kad
            from auth.sessions s
            where s.user_id = tr.id
          ) r
          group by r.izvor
        ) z
      ) pr on true
    ) t
  );
end
$function$;
