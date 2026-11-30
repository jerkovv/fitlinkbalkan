# Kako se dodaju slajdovi

Sve se gradi iz `sadrzaj/*.json`. HTML se ne piše ručno i ne menja posle gradnje.

```
python3 gradi.py                     prezentacija.html i pokrivenost.json
python3 provera.py --od 35 --do 54   proveri svoju celinu (mora da prođe)
node alati/kroz.mjs snimi prezentacija.html /tmp/snimci id1,id2   PNG/JPG slajdova, pa ih pogledaj
python3 pravi-pdf.py                 PDF, tek kad je sve gotovo (sam poredi svaku stranu sa ekranom)
```

Celine i brojevi: uvod 1-3, trener 4-34 (gotovo), vezbac 35-54, sat 55-62, uredjaji 63-68, web 69-84, obavestenja 85-91, pretplata 92-98. Svaka celina ima svoj JSON sa već upisanim uvodnim slajdom (`podela`). Dodaješ samo u njen niz `slajdovi`. Brojevi prate plan iz `../sve-opcije.md`.

## Slajd

```json
{
 "broj": 37, "id": "v-start", "raspored": "tri", "obrnuto": true,
 "oznaka": "Trening",
 "naslov": "Jedna poruka, *istaknut deo u zvezdicama*",
 "uvod": "Jedna rečenica.",
 "tacke": [{"naslov": "Kratko", "tekst": "Korist običnim rečima."}],
 "uz": {"naslov": "Još", "stavke": ["Sitna opcija", "Druga"]},
 "ekrani": [{"slika": "37-v-pregled.webp", "natpis": "Oznaka ispod ekrana"}],
 "pokriva": {"2.3": {"Pregled treninga": "tekst koji se vidi na slajdu"}},
 "beleske": "Šta govornik kaže."
}
```

- `ekrani[].vrsta`: `tel` (podrazumevano), `sat`, `web` (+ `adresa`), `mejl`, `isecak`, `kolona` (+ `stavke`, više manjih jedan ispod drugog). `w` je širina u px.
- `uz` može da bude i niz blokova. Tu idu sitne opcije, da ništa ne ostane napolju.
- Po želji: `brojka` `{vrednost, tekst}`, `numerisano: true`, `uloga` i `uloga_klasa` (`v` bela, `n` siva).

## Rasporedi

| Raspored | Za šta | Dodatna polja |
|---|---|---|
| `tri` | 3 telefona i tekst | `obrnuto`, `istaknut` (srednji veći) |
| `cetiri` | 4 telefona i tekst | |
| `dva` | 2 velika telefona | `obrnuto`, `tris` (treći je sat) |
| `red` | 4 telefona kroz dno slajda, naslov gore | |
| `kaskada` | 3 preklopljena telefona | `obrnuto` |
| `koraci` | tok 1, 2, 3 sa strelicama | `opis` na svakom ekranu |
| `poredjenje` | dve kartice jedna pored druge | `paneli` |
| `spisak` | telefon i mreža stavki sa slovom | `stavke`, `kolone` |
| `fokus` | 1 ili 2 telefona u sredini, tekst levo i desno | `levo`, `desno` |
| `satovi` | do 4 sata u redu | |
| `mejlovi` | do 4 visoka isečka mejla | |
| `racunar` | prozor pregledača i tekst | `obrnuto` |
| `racunar-sirok` | širok prozor kroz dno slajda | |
| `racunar-dva` | dva preklopljena prozora (`w` oko 1000) | |
| `scena` | slobodan kolaž, svaki ekran ima `poz` | |
| `zavrsna` | slajd 98: logo i poruka | `uredjaji` |

Dva ista rasporeda ne stavljaj jedan za drugim.

## Pokrivenost

Svaka opcija iz `../sve-opcije.md` ide u `pokriva` tačno jednog slajda: `{"odeljak": {"Tačan naziv": "dokaz"}}`. `provera.py` traži `dokaz` u tekstu slajda ili na njegovim slikama (OCR). `pokrivenost.json` se pravi sam, ne menja se ručno. Izostaviti se sme samo ono što je već u `sadrzaj/izostavljeno.json`.

## Slike

`gradi.py` sam uzima kopiju iz `obrada/` kad postoji fajl istog imena. Originali u `ekrani/` se ne diraju. Popravke se dodaju u `alati/obrada.py` (`RECEPTI` za zamenu teksta, `ISECCI` za isečke), pa `python3 alati/obrada.py`. Slika koja namerno nije na slajdu upisuje se u `izostavljeno.json` pod `slike`, sa razlogom.

Poznate zamke, koje `provera.py` hvata na slikama:

- **Polar**: 64-a-senzor, 64-a-trazi, 64-v-kartica-uredjaja, 68-a-rad-u-pozadini, 69-w-pocetna, 70-w-uzivo. Zameni sa `Traka za puls` (vidi `r_polar`).
- **Uskoro** (Fitbit, Polar Flow, WHOOP, Strava, Wear OS): 63-v-povezani-iphone, 63-a-povezani. Iseci deo iznad liste.
- **"1 vežba"** na danima od 5 vežbi i **"Termin u sreda"**: 36-v-ceo-program, 36-v-tvoj-plan, 43-v-treninzi.
- **Vreme**: 42-v-zavrsen (kasno uveče, sat na ekranu 9:41).
- **Uključi obaveštenja**: 88-v-notifikacije, 88-v-detalj. Iseci traku.
- **Rok za otkazivanje**: 33 pokazuje 12 h, a 87-t-rok-poruka 4 h. Ne stavljaj broj u tekst.
- **Pozivnica**: 89-m-pozivnica piše da kod važi 24 sata, a aplikacija 7 dana. Iseci taj red.
- **IPS QR**: 52-v-ips-qr može da se skenira. Prekrij kod ili ga prikaži kao primer koji se ne može očitati.
- **Fotografije u demou**: 50-a-fotografije i 50-a-fotka su ilustracije vežbi, ne fotografije tela.

## Tekst

Srpski, latinica, samo običan hyphen. Svaka rečenica mora da bude jasna nekome ko aplikaciju vidi prvi put. Bez reči RPE, šablon, zona bez objašnjenja, "uređaj koji šalje puls". IPS QR uvek uz "iz aplikacije banke". iPhone i Android su ravnopravni, Apple Watch samo uz iPhone. Brojke samo iz proverenih: 4.699 vežbi, 1.032 namirnice, proba 30 dana bez kartice. Ne imenuj Polar, Coospo, Wahoo, Magene, Amazfit, Galaxy, Xiaomi, Fitbit, WHOOP, Strava ni Wear OS. Bez slike zaključanog ekrana i brane pretplate.
