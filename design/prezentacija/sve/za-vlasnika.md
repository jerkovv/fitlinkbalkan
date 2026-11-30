# Za vlasnika: jutarnja lista

Prezentacija ima svih 98 slajdova: `FitLink-prezentacija-sve.pdf`. Ništa nije objavljeno ni komitovano.

## 1. Popravi pre slanja (greške u aplikaciji)

Ove rečenice stižu pravim korisnicima. Na slajdovima su sklonjene, ali u aplikaciji i dalje stoje.

1. **Mejlovi povratka traže karticu.** Pišu "Za probu se unosi kartica" i da je aplikacija zaključana, a proba je 30 dana bez kartice (`supabase/functions/trainer-recovery-email/mejlovi.ts`, redovi 148 i 284).
2. **Pozivnica.** Mejl kaže da kod važi 24 sata (`supabase/templates/invite-user.html` i `sablon.cjs`), a `send-invite` daje 7 dana.
3. **Stranica Brisanje naloga.** Kaže da se pretplata otkazuje u prodavnici, a plaća se na sajtu.
4. **Sajt, odeljak Cena.** Piše da vežbači ulaze "kodom svog trenera", a trener taj kod ne vidi nigde.

## 2. Sitne greške na ekranima

Na slajdovima su ispravljene u kopijama slika, u aplikaciji nisu.

- Web Termini: "1 mesta" i naslov "Nedeljni šablon".
- Dani programa: "1 vežba" na danu od 5 vežbi, "Termin u sreda". Isti dan je na satu 6 vežbi.
- Upiši trening: "Ana odradio" (treba da prati pol).
- Sat piše "Group HIIT", telefon "Grupni HIIT".
- Meni kaže "Iz šablona", a mejl dobrodošlice "kao šablon".
- Demo: telefon +381 64 123 4567, prava banka (Banca Intesa) i nalog @marko.pt. Na slajdovima su zamenjeni, bolje ih je zameniti i u demou.

Ostalo je vidljivo na slikama:

- Uređivač programa i biblioteka ističu engleske nazive vežbi (14, 15, 18, 70, 75, 76).
- Rok za otkazivanje je u demou 12 h na jednom ekranu, a 4 h na drugom (33, 83, 87). Slajd ne navodi broj.
- Skraćenice "RPE" i "1RM" na ekranu treninga. Slajdovi ih opisuju rečima.

## 3. Tvoja odluka

1. **Kad pretplata nije aktivna (96).** Nema slike sa katancem. Stoji jedna rečenica: "Kad pretplata nije aktivna, svi podaci ostaju sačuvani za nastavak." Ako ne želiš ni to, obriši je, opcije su već u `sadrzaj/izostavljeno.json`.
2. **Telefon zaključan (13, 61, 62).** Opisano je rečima, a slike su iz aplikacije. Da li da ostane dok ne snimimo pravi uređaj?
3. **Sat i nalog (60).** Oznaka "Za sve oko naloga, sat upućuje na telefon" zamenjuje ekran isteklog naloga. Da li da ostane?
4. **Mejlovi na slajdovima 90 i 91** su skraćeni: sklonjeni su delovi o zaključavanju, kartici, cenama i kodu trenera.

## 4. Šta nema pravu sliku (navedeno je rečima)

- **Treba pravi uređaj:** kartica na zaključanom ekranu, Dynamic Island, Android stalno obaveštenje (13, 61, 62).
- **Treba nalog sa fotografijama, uz dozvolu:** fotografije napretka i Pre i posle (9, 32, 50).
- **Demo ne može da prikaže:** kasno otkazali (23), uputstvo vežbe i prijava slike (38), bez interneta (39, 58), podsetnik posle pauze (43), potrošen paket (51), postavljanje lozinke (35), poruka bez programa (36), narukvica HSK (64).
- **Web, bez snimka:** nova vežba sa linkom (75), lista programa (76), lista planova i nedeljni raspored ishrane (77), obaveštenja, Javi se i podrška (81), slika sa računara (82), podsetnici za trenera (83).
- **Obaveštenja koja demo nema (85, 88):** poruka, lista čekanja, potvrđena uplata, istek članarine i pretplate, otkazan termin, oslobođeno mesto, trening još traje.
- **Mejlovi bez snimka (89 do 91):** potvrda naloga, kod za lozinku, obaveštenje od trenera, istek pretplate, odjava.
- **Nalog (94, 97):** proba i pretplata istekle (ekran ima katanac), još nemaš pretplatu, Nastavi kao, Dovrši profil trenera.

Originali u `ekrani/` nisu dirani. Sve izmene slika su u `obrada/`, a recepti u `alati/obrada*.py`.
