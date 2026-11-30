# FitLink Meta reklame 2026-11: 20 koncepata

Publika: personalni i fitnes treneri u Srbiji. Cilj: klik i početak probe (30 dana besplatno). Ceo tekst i zamisao su u `koncepti.json`, ovde je pregled.

## Pregled

| id | grupa | tip | šablon (ad-creative) | svest publike | naslov | princip |
|---|---|---|---|---|---|---|
| 01-naplata-poruka-koju-ne-saljes | A | poruka | Problem / Solution | ne zna za problem | Ovu poruku više ne šalješ ti | Liking / Similarity Bias |
| 02-naplata-ko-nije-platio | A | kartica | Problem / Solution | zna za problem | Ko nije platio članarinu? | Zeigarnik Effect |
| 03-naplata-kraj-meseca | A | telefon | Headline Statement | zna za problem | Kraj meseca, a zaradu sabiraš iz sveske | Hyperbolic Discounting / Present Bias |
| 04-termini-popunio-se-sam | B | poruka | Lifestyle Hero | zna za problem | Termin se popunio dok si držao trening | Availability Heuristic |
| 05-termini-lista-cekanja | B | kartica | Problem / Solution | zna za problem | Prazno mesto popuni lista čekanja | Loss Aversion |
| 06-termini-kasno-otkazivanje | B | tipografija | Headline Statement | ne zna za problem | “Ne mogu večeras, javljam se sutra” | Commitment & Consistency |
| 07-puls-ko-gura | C | telefon | Headline Statement | zna za problem | Vidiš ko gura, a ko se štedi | Jobs to Be Done |
| 08-puls-zakljucan-ekran | C | telefon | Feature Spotlight | traži alat | Zaključan ekran pokazuje puls cele grupe | EAST Framework |
| 09-haos-viber-grupa | D | pre-posle | Challenging Your Beliefs | ne zna za problem | “Meni Viber grupa radi posao” | Confirmation Bias |
| 10-haos-trener-danju-sekretar-uvece | D | pre-posle | With / Without | ne zna za problem | Trener danju, sekretar uveče | Opportunity Cost |
| 11-programi-4699-vezbi | E | broj | Stat Callout | traži alat | 4.699 vežbi sa animacijom | Anchoring Effect |
| 12-programi-sablon-jednim-dodirom | E | kartica | Feature Spotlight | zna za problem | Napiši program jednom, dodeli jednim dodirom | Activation Energy |
| 13-ishrana-do-grama | F | kartica | Callout | zna za problem | Do grama složen plan ishrane | Status-Quo Bias |
| 14-ponuda-30-dana | G | broj | Stat Callout | traži alat | Probaj 30 dana sa svojim klijentima | Endowment Effect |
| 15-ponuda-jedna-cena | G | spisak | Competitor Callout | traži alat | Novi klijent ne podiže tvoju cenu | Mental Accounting |
| 16-nestali-14-dana | H | broj | Stat Callout | ne zna za problem | 14 dana ga nema na treningu | BJ Fogg Behavior Model |
| 17-utisak-pdf-ili-aplikacija | I | telefon | Us vs. Them | zna za problem | PDF u poruci ili program u aplikaciji? | Contrast Effect |
| 18-sat-i-traka-puls | J | sat | FAQ Card | traži alat | Puls stiže i sa trake | Regret Aversion |
| 19-racunar-ceo-program-palcem | K | tipografija | Headline Statement | traži alat | Ceo program kucaš palcem? | Framing Effect |
| 20-domace-na-srpskom | L | spisak | Callout | traži alat | Aplikacija za trenere, cela na srpskom | Unity Principle |

Raspored: grupe A 3, B 3, C 2, D 2, E 2, G 2, ostale po 1. Tipovi: kartica 4, telefon 4, broj 3, poruka 2, tipografija 2, pre-posle 2, spisak 2, sat 1. Svest: ne zna za problem 5, zna za problem 8, traži alat 7.

Oblik naslova po oglasu: pokazna tvrdnja uz poruku (01), pitanje (02, 17, 19), scena u vremenu (03), scena iz sale (04, 16), tvrdnja o mehanizmu (05, 08, 18), klijentova poruka (06), rečnik sale (07), trenerovo uverenje pod navodnicima (09), kontrast (10), brojka (11), naredba (12, 14), ponuda (15), naziv kategorije (20), ishod do grama (13).

## Polja kojih nema u zadatoj šemi

- `sablon`: naziv šablona statične reklame iz skila ad-creative (traženo u dopuni zadatka).
- `svest`: pretpostavljen nivo svesti publike (ne zna za problem, zna za problem, traži alat). To je radna pretpostavka za testiranje, ne izmeren podatak.
- `vizual_napomena`: šta tačno stoji u poruci, obaveštenju ili kartici i kako da se postavi. Polje `vizual` sadrži samo imena iz inventara (dva imena spojena znakom + kada oglas traži dva elementa, "bez ekrana" kada je oglas samo tekst ili brojka).
- `slika.stavke`: tri stavke za tip `spisak` (oglasi 15 i 20).

## Skilovi

### Učitani i korišćeni

- **copywriting** (učitan, uz referencu `references/ai-tells.md`). Dao: dijagnozu (situacija A, piše se od nule iz product-marketing.md), test od tri pitanja za svaki naslov (može li da se zamisli, može li da se proveri, da li bi konkurent mogao da napiše isto), pravilo da se tvrdi samo ono što izvor podržava, jedan jak red po oglasu a ostalo ravno i tačno, i spisak zabranjenih oblika (kontrast "nije X nego Y", nabrajanje odsustava, pitanje pa odgovor, pametna završna rečenica).
- **marketing-psychology** (učitan). Dao: po jedan imenovan princip po oglasu, svih 20 različitih. Primena je opisana u polju `princip`.
- **copy-editing** (učitan). Dao: završni prolaz kroz sedam sweep-ova (Clarity, Voice, So What, Prove It, Specificity, Heightened Emotion, Zero Risk) i proveru AI oblika. Šta je prolaz promenio: naslov 07 iz pitanja u tvrdnju i naslov 02 da ne ponavlja "meseca" iz 03, naslov 19 iz naredbe u pitanje da ne liči na 12, naslov 14 da ne počinje isto kao 16, izbačene tvrdnje kojih nema u izvoru (kopija šablona po klijentu, imena pojedinačnih namirnica, obećanje da se klijent vraća), dodat odgovor na "šta posle 30 dana" u oglasu 14.
- **ad-creative** (učitan po dopuni zadatka, pročitane reference `static-ad-templates.md`, `hook-system.md`, `meta-creative-formats.md`, `awareness-headlines.md`). Dao:
  - Meta ograničenja: prva rečenica do 125 znakova, naslov do 40, opis do 30. Sve provereno skriptom.
  - Udicu u prve tri reči naslova i pravilo da naslov ne opisuje sliku nego je dopunjuje.
  - Raspon svesti publike i obradu po nivou: Feeling i Conversation za one koji ne znaju za problem (01, 06, 09, 10, 16), Pain + outcome i Time-anchored friction za one koji znaju (02, 03, 05, 12), State change, Documented statistic i odgovor na prigovor za one koji traže alat (08, 11, 14, 15, 18, 20).
  - Nazive šablona u polju `sablon`.
  - Upozorenje da oglasi koji glume sistemski ekran ili obaveštenje ne prolaze kod Mete i slabo ciljaju. Zato su poruka i obaveštenje u oglasima 01, 04 i 16 kartice u brendiranom kadru, i prikazuju samo ono što aplikacija stvarno šalje.
  - Upozorenje da su listikl i čist tekst slabi formati. Zato su oba oglasa tipa `spisak` složena kao Callout i Competitor Callout (tri stvarne činjenice, ne "tri razloga"), a tipografija je ostala samo na dva oglasa sa najjačom rečenicom.
- **antislop:antislop-copywriting** (učitan, režim DURING, bez pitanja korisniku). Dao: zabranu izmišljenih detalja i kad zvuče ljudskije, pravilo da rečenica ima vršioca i da stvar ne dobija ljudski glagol (grupa "ne zna", aplikacija "ne poznaje" su prepravljeni), navodnike samo oko stvarne poruke, i završnu proveru crtica.

### Učitani, ali nisu doprineli tekstu

- **antislop:antislop-human**: skil je o pristupačnosti interfejsa (kontrast, tastatura, fokus), ne o tekstu. Za tekst reklama nije dao ništa. Korisno je samo dizajneru: tekst preko svetlog dela slike mora da se proveri na najgorem mestu.
- **anthropic-skills:meta-ads-audit**: skil pregleda postojeći nalog (zamor kreative, preklapanje publika, piksel). Nema ništa za pisanje teksta. Jedino što važi za ovu seriju: kreativa se menja kada učestalost pređe 3 do 4.
- **marketing:draft-content**: opšti šablon za objave. Predlaže heštegove i emodžije, što se kosi sa pravilima ovog posla. Nije korišćen.

### Nisu korišćeni

- **ads**: vođenje kampanje, po dopuni zadatka nije potreban za tekst.

## Šta nije moglo

- **Pismo osnivača.** Po skilu ad-creative to je najjači statični format za hladnu publiku, ali pada ako je priča izmišljena. Priče osnivača nema u product-marketing.md. [NEED: prava priča zašto je FitLink napravljen, sa dozvolom da se potpiše]
- **Izjave i brojke korisnika.** Nema odobrenih, pa nijedan oglas ne koristi recenziju, ocenu ni broj trenera. [NEED: izjava trenera sa dozvolom]
- **Snimak fitlink.rs/dashboard.** Nije u inventaru, pa je oglas 19 samo tekst.
- **Tekst pravih obaveštenja.** Tekst u obaveštenjima (04, 16) i u oblačiću (01) je predlog. Pre objave ga uskladiti sa stvarnim tekstom iz aplikacije.
- **Imena namirnica.** "Domaće namirnice" stoji kao tvrdnja iz zadatka, ali pojedinačne namirnice nisu imenovane jer spisak nisam proverio u bazi.
- **Dugme "Preuzmi".** Nije upotrebljeno jer oglasi vode na fitlink.rs. Ima smisla samo u varijanti koja vodi pravo u prodavnicu aplikacija.

## Šta testirati prvo

Pretpostavke koje rezultat može da obori (po skilu ad-creative):

1. Oglasi za publiku koja ne zna za problem (01, 06, 09, 10, 16) imaju veći CTR od oglasa za publiku koja traži alat (08, 11, 14, 15, 18, 19, 20) u širokoj publici trenera, ali nižu stopu početka probe po kliku.
2. Naplata (01, 02, 03) donosi nižu cenu po započetoj probi od pulsa uživo (07, 08, 18).
3. Oglasi sa pravim ekranom ili karticom imaju veći CTR od dva tekstualna oglasa (06, 19). Ako 06 ili 19 pobede, vredi napraviti još naslova u tom obliku.
