-- UGC forma na fitlink.rs/ugc-kreatori: korisnik koji je prijavljen na FitLink
-- u istom pregledacu salje zahtev kao authenticated, a upis je bio dozvoljen
-- samo za anon ("permission denied for table ugc_prijave"). Prijavljen korisnik
-- sada moze samo da posalje novu prijavu, isto kao posetilac; citanje i izmena
-- ostaju samo za admina.

grant insert (ime_prezime, telefon, email, grad_drzava, instagram, tiktok, portfolio_link,
  linkovi_klipova, upload_link, fitness_pozadina, cena_1_klip, cena_paket_3, cena_paket_5,
  sta_ulazi_u_cenu, rok_isporuke_dana, oprema, dostupnost, napomena, saglasnost, status)
  on public.ugc_prijave to authenticated;

create policy "Prijavljen moze da posalje UGC prijavu" on public.ugc_prijave
  for insert to authenticated with check (status = 'novo');
