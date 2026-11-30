# FitLink reklame za Meta (1080x1350): kako se pravi jedan oglas

Publika su TRENERI. Oglas mora da zaustavi skrol, da se pročita za 2 sekunde na telefonu i da izgleda kao rad ozbiljne firme.

## Fajlovi
- `koncepti.json`: tekst i zamisao za svih 20 oglasa (naslov, podnaslov, tip slike, vizual). Tekst na slici uzmi odatle, ne izmišljaj nov.
- `osnova/reklama.css`, `osnova/reklama.js`: platno, sjaj, logo, dugme, telefon, sat, kartica (`window.R`).
- `osnova/primer-kartica.html`, `osnova/primer-telefon.html`: dva radna primera. Kopiraj zaglavlje (`<link>` i `<script>` redove) tačno odatle.
- `../../motion/ava-fitlink/zajednicko/kartice.js` (`window.FK`): prave kartice iz aplikacije u kodu. Pročitaj fajl da vidiš šta koja funkcija prima.
- `../../motion/ava-fitlink/zajednicko/haos.js` (`window.HAOS`): sveska, poruke, tabela, kalendar, ceduljica, propušteni pozivi.
- `../../motion/zajednicko/ekrani/okvir-*.webp`: pravi ekrani aplikacije u telefonu (providna pozadina, 760x1543).
- `osnova/slike/sat-*.webp`: pravi ekrani sata.
- `snimi.py`: `python3 snimi.py 07` snimi oglase čije ime sadrži "07" u `izlaz/*.png`.

Svaki oglas je jedan fajl `oglasi/NN-ime.html` (NN i ime iz `id` u koncepti.json). Sve se postavlja apsolutno u px platna 1080x1350.

## R (osnova)
- `R.platno({sjaj: [[x, y, precnik, 'slabo'?], ...]})` pravi koren i vraća ga. Sjaj je ljubičast izvor svetla; centar sme van platna.
- `R.zaglavlje('Aplikacija za trenere')` logo levo, tiha oznaka desno. Logo je zvaničan SVG. Natpis FITLINK se NIKAD ne kuca fontom.
- `R.dno('30 dana besplatno', 'fitlink.rs')` dugme i adresa u dnu.
- `R.telefon('t-uplate', 600)` pravi ekran u telefonu. Imena: t-pocetna, t-vezbaci, t-uzivo-spisak, t-uzivo-detalj, t-uplate, t-finansije, t-kalendar, t-programi, t-urednik, t-ishrana, t-biblioteka, t-studio, t-profil, zakljucan-ekran, a-pocetna, a-trening, a-ishrana, a-rezervisi, a-napredak, a-dan, a-odmor, a-slobodan.
- `R.sat('sat-t-p-uzivo', 260)` ekran sata u telu sata. Imena: sat-t-p-uzivo, sat-t-p-danas, sat-t-p-vezbac, sat-v-set, sat-v-pauza, sat-prsten, sat-poruka, sat-lestvica.
- `R.kartica(FK.zbir('id'), {x, y, z})` kartica iz aplikacije; `z` je uvećanje (1 pt aplikacije = z px platna). Brojke u karticama su žive: posle ubacivanja pozovi odgovarajuću `FK.<ime>Anim(id, 1)` u `R.gotovo(() => {...})`, inače ostaju na nuli.
- Klase: `.nad` nadnaslov, `.nas` naslov (deo u `<em>` dobija gradijent, `.sivo` siv tekst), `.pod` podnaslov, `.stavka` red spiska sa `<i>${R.stiklir}</i>`, `.broj` ogromna brojka u gradijentu, `.aps` apsolutno postavljen blok.
- Na kraju uvek `R.gotovo(posle)`.

## Dizajn: šta mora
1. **Jedna stvar dominira.** Ili naslov, ili telefon, ili kartica, ili brojka. Ostalo je tiše i manje.
2. **Naslov se čita na telefonu.** Najmanje 76 px, obično 88 do 120. Najviše 4 reda. Podnaslov najmanje 30 px. Ništa sitnije od 20 px osim teksta unutar ekrana aplikacije.
3. **Margina 72 px** sa svih strana za tekst, logo i dugme. Telefon i kartice smeju da izađu iz kadra (da "krvare") dole ili desno.
4. **Ništa ne prelazi preko teksta.** Telefon, sat i kartice ne smeju da pokriju naslov, podnaslov, dugme ni adresu. Kartice smeju jedna preko druge samo ako se i dalje čita šta je na svakoj.
5. **Aplikacija je prava.** Ceo telefon sa celim ekranom je pravi screenshot (`R.telefon`). Krupan plan dela aplikacije NIJE isečak screenshota nego kartica iz `FK`. Ne crtaj izmišljen UI. Ako ti treba kartica koje nema u FK, napravi je u istom stilu (boje i mere iz kartice.js) i neka prikazuje nešto što aplikacija stvarno ima.
6. **Boje su Ponoć:** pozadina #0B0A10, površine #15121C i #1F1B28, tekst #F6F3FB / #B9B2C9 / #8A83A0, akcenat #C4A2FF i brend gradijent #8B3DEB -> #5B4BEF -> #E24CA6. Zeleno #3DDC97 samo za "plaćeno/ok", žuto #FFB547 za "čeka", crveno #FF6B61 za "nije". Bez drugih boja.
7. **Font je Poppins** (`font-family: Pop`). Brojke iz aplikacije su italik 700.
8. **Krupan tekst nema tačku ni zarez na kraju.** Upitnik sme. Navodnici su gornji “ ”. Bez em i en crtica, bez uzvičnika, bez emodžija.
9. **Dugme i adresa** (`R.dno`) su na svakom oglasu, na istom mestu, osim ako raspored baš traži drugačije (tada dugme ostaje iste veličine i boje).

## Dizajn: šta ne sme (izgleda kao AI)
- Sjaj preko svega, sjaj iza svake kartice, tri gradijenta odjednom. Jedan do dva izvora svetla po oglasu, van ivice kadra.
- Kartice u mreži 2x2 ili 3 jednake kutije sa ikonom. Ikonice munje, zvezdice, iskrice, rakete.
- Pilule "NOVO", "AI", tačkice koje pulsiraju, strelice na dugmetu.
- Tekst centriran na sredini bez razloga, sve iste veličine, sve u jednoj koloni iste širine na svakom oglasu.
- Izmišljene brojke, zvezdice ocena, logoi "koriste nas", izjave korisnika. Imena u karticama su iz kartice.js (Ana Marković, Luka Petrović...).
- Stock fotografije, 3D likovi, ilustracije ljudi.
- Telefon nagnut u 3D sa lošom perspektivom. Dozvoljen je blag nagib (rotate do 6 stepeni) ili prav telefon.

## Raznovrsnost
Dvadeset oglasa ide u istu kampanju: moraju da se prepoznaju kao isti brend (logo, font, boje, dugme), ali ne smeju da liče jedan na drugi kao šablon. Menjaj: gde je naslov (gore, sredina, dole), veličinu naslova, da li dominira tekst ili slika, položaj i broj izvora sjaja, da li telefon izlazi iz kadra dole ili desno, poravnanje.

## Postupak za svaki oglas
1. Pročitaj koncept. Napiši HTML.
2. `python3 snimi.py NN` pa OTVORI `izlaz/NN-ime.png` (Read) i gledaj ga kao čovek koji skroluje.
3. Proveri: da li se naslov čita odmah, da li išta prelazi preko teksta, da li je tekst odsečen ili izlazi iz kadra, da li su kvačice (č ć š ž đ) i repovi slova (g j p) celi, da li su brojke u karticama popunjene (nisu 0), da li ima praznog prostora bez razloga.
4. Popravi i snimi ponovo. Najmanje dva kruga po oglasu. Predaj tek kad bi ga i sam pustio kao reklamu.
