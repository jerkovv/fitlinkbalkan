# FitLink: sve opcije za prezentaciju partnerima

Popis je napravljen čitanjem koda: iOS 1.2.4 (38), Android 1.2.3 (14), web grana `web/opcije-kao-telefon`, sajt `fitlink-landing`. Baza, serveri i aplikacije nisu pokretani.

## Brojke

| Grupa | Opcija | Tema | demo: da | demo: ne | Slajdova |
|---|---:|---:|---:|---:|---:|
| Trener | 232 | 12 | 226 | 6 | 31 |
| Vežbač | 126 | 11 | 115 | 11 | 20 |
| Sat | 36 | 3 | 31 | 5 | 8 |
| Uređaji | 21 | 1 | 13 | 8 | 6 |
| Web na računaru | 40 | 7 | 0 | 40 | 16 |
| Obaveštenja i mejlovi | 74 | 7 | 39 | 35 | 7 |
| Pretplata i nalog | 37 | 5 | 12 | 25 | 7 |
| Uvod | | | | | 3 |
| **Ukupno** | **566** | **46** | **436** | **130** | **98** |

Posebno, van prezentacije: 14 stavki (na kraju dokumenta).

## Kako se prave snimci

| Oznaka | Značenje |
|---|---|
| `[T]` | iPhone simulator, trener: `xcrun simctl launch booted rs.fitlink.app -demo -trener -bezuvoda -bezzvuka` |
| `[V]` | iPhone simulator, vežbač Ana: isto, bez `-trener` |
| `[T -x]`, `[V -x]` | isto, uz dodatni argument `-x` |
| `[S ime]` | Apple Watch simulator: `xcrun simctl launch <sat> rs.fitlink.app.watchkitapp -demo -ekran ime` |
| `[W /put]` | računar: `https://fitlink.rs/dashboard/put`, probni trenerski nalog |

Demo radi samo u Debug verziji. Dodatni argumenti na iPhone-u:

- Trening: `-odmor`, `-ruci` (bučice), `-traka` (senzor sa baterijom), `-preTreninga` (pre starta), `-trener-dodao` (slobodan trening sa vežbama od trenera), `-viseDana` (duži program).
- Stanja: `-usporili` (klijenti koji su prestali da dolaze), `-istekla` (članarina), `-zakljucano` (brana članarine ili pretplate), `-profil` (nedovršen profil), `-odjavljen` (ekrani pre prijave).
- `-ekran` na iPhone-u prima samo: `zavrsen` (vežbač), `trening`, `podeli-termini`, `podeli-mesec`, `podeli-preposle`, `podeli-klijent` (trener). Do svih ostalih ekrana se stiže dodirima, putanja je navedena uz opciju.
- `-demo -izvezi` čuva sve Instagram kartice kao PNG u Documents/izvoz aplikacije.

Šta demo ne može: kartica treninga na zaključanom ekranu (namerno isključena), traženje Bluetooth uređaja, fotografije napretka, push obaveštenja, lista čekanja kod trenera, zaboravljen trening na telefonu, kardio vežba u programu i web. U demou uživo treniraju dva klijenta, Luka i Ana.

Android demo: `adb shell am start -n rs.fitlink.app/.MainActivity --ez demo true [--ez trener true] [--es ekran <ime>]`, imena su u `navigacija/DemoRegistar.kt`.

## Stvarne razlike Android u odnosu na iPhone

- Nema aplikacije za sat: Apple Watch se ne uparuje sa Androidom, a za Wear OS aplikacija ne postoji.
- Umesto Live Activity kartice koristi stalno obaveštenje, i za vežbača i za trenera. Dynamic Island je samo na iPhone-u.
- Umesto Apple Health koristi Health Connect, a ekran Povezani uređaji nema red Apple Watch.
- Ima dodatni ekran Rad u pozadini, sa uputstvom po proizvođaču telefona.
- Poređenjem natpisa iz oba koda nisu nađene druge razlike u ekranima i opcijama.

## Pre objave proveriti

1. **Trenerov lični kod.** Sajt kaže da klijent ulazi sa trenerovim kodom, a trener taj kod ne vidi ni na jednom svom ekranu. Vidi poslednji deo dokumenta.
2. **Broj vežbi (4.699) i namirnica (više od 1.000).** Stoje samo na sajtu. Baza nije čitana, pa ih ovaj popis ne navodi.
3. **Ko je sve podržan od satova.** Na slajdu navoditi samo Apple Watch, Huawei i Garmin po spisku iz uputstva, Bluetooth traku za grudi i narukvicu HSK.

## Predlog slajdova: 98

Na slajdu je najviše 4 telefona ili sata, ili 1 veliki ekran računara. Oznaka na kraju pokazuje koji odeljak popisa slajd pokriva, a sitne opcije iz tog odeljka idu kao kratke oznake pored ekrana.

### Uvod (3)

1. **Naslovni: FitLink** | logo | Otvaranje
2. **Šta je FitLink** | 3 ekrana: trenerova Početna [T], Početna vežbača [V], sat [S set] | Trener vodi, vežbač trenira, sve je povezano
3. **Gde radi** | 1 veliki: web Početna, uz oznake iPhone, Android, Apple Watch | Telefon, sat i računar sa istim podacima

### Trener (31)

4. **Početna trenera** | 4: Početna, Ko trenira, Danas, Uredi početnu | 1.1
5. **Svi klijenti na jednom spisku** | 3: Vežbači, filteri i redovnost `-usporili`, Javi se vežbačima | 1.2 spisak, filteri, Javi se
6. **Pozivanje klijenta** | 3: Pozovi novog vežbača, primer mejla, Poslate pozivnice | 1.2 pozivnice
7. **Profil klijenta: ko je on** | 4: vrh profila, Kontakt, Beleška, Statistika | 1.3 podaci i statistika
8. **Profil klijenta: plan i članarina** | 4: Program, Dodeli program, Plan ishrane, Članarina i bonus | 1.3 dodela i članarina
9. **Profil klijenta: napredak** | 4: Merenja, Zdravlje, Fotografije, Upiši trening | 1.3 napredak
10. **Uživo: ko trenira sada** | 3: Trenira uživo, Detalj, Puls 10 min | 1.4 praćenje
11. **Uživo: trener beleži serije** | 4: ispravka serije, tip serije, 2× Kg, pauza | 1.4 serije
12. **Uživo: menja plan za danas** | 4: Dodaj vežbe, Gde ide nova, Promeni redosled, Spoji u superset | 1.4 plan
13. **Uživo: poruke i kontrola** | 3: Brze poruke, Zaustavi trening, kartica na zaključanom ekranu | 1.4 poruke
14. **Programi treninga** | 3: Programi, Novi program, Dani programa | 1.5 osnova
15. **Uređivač programa** | 3: serije i kilaža, pauze i 2× po ruci, superset | 1.5 uređivač
16. **11 tipova serija** | 1: izbor tipa serije, uz kratko objašnjenje svakog | 1.5 tipovi serija
17. **Dodela programa** | 2: Dodeli vežbaču, Pošalji vežbaču | 1.5 dodela
18. **Biblioteka vežbi** | 3: Biblioteka, filteri, Detalj vežbe | 1.6
19. **Plan ishrane** | 4: Planovi, Novi plan, Dani, Obroci | 1.7 plan
20. **Namirnice** | 3: Dodaj namirnicu, filteri i kategorije, Na komad | 1.7 namirnice
21. **Ishrana po danima i dodela** | 2: Nedeljni raspored, Dodeli plan | 1.7 dodela
22. **Kalendar** | 2: Kalendar dana, Detalj termina | 1.8 kalendar
23. **Upis i otkazivanje** | 4: Upiši klijenta, Upiši gosta, Lista čekanja, Kasno otkazali | 1.8 upis
24. **Radna nedelja** | 3: Vrste sesija, Nedeljni raspored, Novi termin | 1.8 raspored
25. **Finansije: koliko je stiglo** | 2: Pregled, Poslednje uplate | 1.9 pregled
26. **Finansije: analitika** | 2: Trend i period, Po paketima i Najbolji klijenti | 1.9 analitika
27. **Uplate** | 3: Zahtevi, Potvrdi, Odbij | 1.9 uplate
28. **Članarine** | 3: spisak sa filterima, Poredak, Izmeni članarinu | 1.9 članarine
29. **Paketi** | 2: Paketi članarina, Novi paket | 1.9 paketi
30. **Poruke i obaveštenje svima** | 3: Razgovori, Čet, Pošalji obaveštenje svima | 1.10
31. **Objave: gotove slike** | 4 kartice: Slobodni termini, Moj mesec, Rekord, Završen trening | 1.11 kartice
32. **Objave: po tvom izgledu** | 4: Mesec klijenta, Pre i posle, Izgled, Potpis | 1.11 uređivanje
33. **Profil trenera** | 3: Profil, Uredi profil, Rezervacije i Uplata na račun | 1.12
34. **Javna stranica** | 1 veliki: fitlink.rs/t/ime-trenera | 1.12 javna stranica

### Vežbač (20)

35. **Prvi koraci** | 4: Uvod, Kod poziva, Dovrši profil, Vodič | 2.1
36. **Početna vežbača** | 3: Početna, Tvoj plan, Ceo program | 2.2
37. **Trening: pregled i start** | 3: Pregled treninga, Poveži uređaj, Ekran treninga | 2.3 start
38. **Trening: unos serije** | 4: Uputstvo, Brojčanik, 2× KG `-ruci`, RPE i Prošli put | 2.3 unos
39. **Trening: odmor** | 3: Odmor `-odmor`, Ceo trening, Ispravi serije | 2.3 odmor
40. **Superset i poruka trenera** | 3: Superset, Vežba na vreme, poruka trenera | 2.3 ostalo
41. **Slobodan trening** | 2: Slobodan trening, vežbe od trenera `-trener-dodao` | 2.4
42. **Završen trening** | 3: Pregled, Novi lični rekord, Komentar treneru `-ekran zavrsen` | 2.5
43. **Tvoji treninzi** | 2: Treninzi, Svi dani | 2.6 treninzi
44. **Istorija** | 3: Istorija, Sa sata, Detalj sa zonama | 2.6 istorija
45. **Rezervacija termina** | 3: Rezerviši, Otkazivanje, Lista čekanja | 2.7
46. **Ishrana za danas** | 3: Plan ishrane, Upisano danas, Plan obroka | 2.8 plan
47. **Dnevnik ishrane** | 2: Traži namirnicu, Grami ili Na komad | 2.8 dnevnik
48. **Napredak** | 3: Tvoj napredak, Aktivnost, Lični rekordi | 2.9 napredak
49. **Merenja tela** | 3: Novo merenje, Tabela poređenja, Svi unosi | 2.9 merenja
50. **Fotografije napretka** | 3: Fotografije, Privatno, Pre i sad (pravi nalog) | 2.9 fotografije
51. **Članarina** | 3: Članska kartica, Istekla `-istekla`, Paketi | 2.10 članarina
52. **Plaćanje IPS QR kodom** | 3: Keš ili račun, IPS QR uplatnica, Tvoji zahtevi | 2.10 plaćanje
53. **Poruke, profil, podrška** | 4: Poruke, Tvoj profil, Uredi podatke, Podrška | 2.11
54. **Zdravstveni podaci** | 2: Zdravstveni podaci, Trening sa sata | 2.11 zdravlje

### Sat (8)

55. **Sat vežbača: početak** | 4 sata: pocetni, nalog, izbor, pokretanje | 3.1
56. **Sat vežbača: serija** | 4 sata: set, brojcanik, superset, kardio | 3.1
57. **Sat vežbača: četiri prikaza napora** | 4 sata: lestvica, traka, prsten, tabla | 3.1 zone
58. **Sat vežbača: pauza, poruka, kraj** | 4 sata: pauza, poruka, slobodan, kraj | 3.1
59. **Sat trenera: ko trenira** | 4 sata: t-uzivo, t-p-vezbac, t-p-poruka, t-p-puls | 3.2
60. **Sat trenera: dan u sali** | 4 sata: t-p-danas, t-p-termin, t-p-zahtev, t-p-zaborav | 3.2
61. **Zaključan ekran: vežbač** | 3: serija, odmor, Dynamic Island (pravi uređaj) | 3.3
62. **Zaključan ekran: trener** | 2: iPhone kartica, Android obaveštenje | 3.3

### Uređaji (6)

63. **Šta sve šalje puls** | 2: Povezani uređaji na iPhone-u i Androidu | 4.1
64. **Bluetooth traka i narukvica** | 2: Senzor pulsa, kartica uređaja `-traka` | 4.1 senzor
65. **Huawei sat** | 1: uputstvo Huawei sat | 4.1 Huawei
66. **Garmin sat** | 2: uputstvo, Gde je na tvom modelu | 4.1 Garmin
67. **Apple Health i Health Connect** | 2: Zdravlje na iPhone-u, Health Connect na Androidu | 4.1 zdravlje
68. **Kad uređaj neće da se poveže** | 3: Dijagnostika, izveštaj, Rad u pozadini | 4.1 pomoć

### Web na računaru (16)

69. **Početna na računaru** | 1 veliki: /trener | 5.1, 5.2
70. **Uživo na računaru** | 1 veliki: /trener/uzivo | 5.2
71. **Vežbači na računaru** | 1 veliki: /trener/vezbaci | 5.2
72. **Profil klijenta na računaru** | 1 veliki: /trener/vezbaci/ID | 5.2
73. **Kalendar na računaru** | 1 veliki: /trener/kalendar | 5.3
74. **Radna nedelja na računaru** | 1 veliki: /trener/termini | 5.3
75. **Biblioteka na računaru** | 1 veliki: /trener/biblioteka | 5.4
76. **Uređivač programa na računaru** | 1 veliki: /trener/programi/ID | 5.4
77. **Uređivač ishrane na računaru** | 1 veliki: /trener/ishrana/ID | 5.4
78. **Finansije na računaru** | 1 veliki: /trener/finansije | 5.5
79. **Uplate na računaru** | 1 veliki: /trener/uplate | 5.5
80. **Paketi na računaru** | 1 veliki: /trener/paketi | 5.5
81. **Poruke na računaru** | 1 veliki: /trener/chat | 5.6
82. **Objave na računaru** | 1 veliki: /trener/objave | 5.6
83. **Podsetnici na računaru** | 1 veliki: /trener/podsetnici-klijenti | 5.6
84. **Profil na računaru** | 1 veliki: /trener/profil | 5.7

### Obaveštenja i mejlovi (7)

85. **Šta stiže treneru** | 3: Notifikacije, detalj, Šta ti stiže | 6.1, 6.2
86. **Podsetnici za trenera** | 3: Pred termin, Kako da stiže, Pregled dana | 6.3
87. **Podsetnici za klijente** | 3: Kada stiže, Rok za otkazivanje, Poruka klijentima | 6.4
88. **Šta stiže vežbaču** | 2: Notifikacije vežbača, detalj | 6.5
89. **Mejlovi vežbaču** | 3: Pozivnica, Članarina aktivna, Članarina ističe | 6.6
90. **Mejlovi treneru: proba** | 4 pregleda: dobrodošlica, 7 dana, 3 dana, danas | 6.7
91. **Mejlovi treneru: pretplata i povratak** | 4 pregleda: istekla, aktivna, povratak 1, povratak 2 | 6.7

### Pretplata i nalog (7)

92. **Jedna cena** | 1 veliki: fitlink.rs, odeljak Cena | 7.2
93. **Pokretanje pretplate** | 1 veliki: fitlink.rs/pretplata, Izaberi plan | 7.3
94. **Stanja pretplate** | 1 veliki: fitlink.rs/pretplata, sa stanjima kao oznakama | 7.4
95. **Kartice i fakture** | 1 veliki: fitlink.rs/pretplata, aktivan nalog | 7.3
96. **Kad pretplata nije aktivna** | 2: Nemaš aktivnu pretplatu `-zakljucano`, ekran vežbača | 7.5
97. **Nalog i privatnost** | 4: Registracija, Prijava, Zaboravljena lozinka, Obriši nalog | 7.1
98. **Završni slajd** | logo i kontakt | Zatvaranje


---

# 1. TRENER

## 1.1 Početna trenera

- **Početna** | Prvi ekran trenera: na jednom mestu vidi ko trenira, šta ima danas i šta čeka njegovu odluku. | iPhone, Android, web | Snimak: [T] jezičak Početna | demo: da
- **Aktivnih i ≤ 14 dana** | Dve brojke na vrhu: koliko klijenata ima važeću članarinu i kolikima ona ističe u naredne dve nedelje. | iPhone, Android, web | Snimak: [T] Početna, vrh | demo: da
- **Uplate na čekanju** | Kartica koja se pojavi samo kad neki klijent čeka da trener potvrdi uplatu. | iPhone, Android, web | Snimak: [T] Početna, kartica Uplate | demo: da
- **Ko trenira uživo** | Kratak spisak klijenata koji upravo vežbaju, sa pulsom i serijom. | iPhone, Android, web | Snimak: [T] Početna, Aktivni vežbači | demo: da
- **Danas** | Današnji termini po satnici, sa imenima klijenata. | iPhone, Android, web | Snimak: [T] Početna, Danas | demo: da
- **Tvoj studio: Programi** | Pločica sa najnovijim programom treninga i brojem programa. | iPhone, Android, web | Snimak: [T] Početna, Tvoj studio | demo: da
- **Tvoj studio: Ishrana i paketi** | Pločice sa planovima ishrane i cenovnikom članarina. | iPhone, Android, web | Snimak: [T] Početna, Tvoj studio | demo: da
- **Tvoj studio: Termini** | Pločica sa brojem termina nedeljno i brojem mesta. | iPhone, Android, web | Snimak: [T] Početna, Tvoj studio | demo: da
- **Tvoj studio: Objave** | Prečica do gotovih slika za Instagram. | iPhone, Android, web | Snimak: [T] Početna, Tvoj studio | demo: da
- **Tvoj studio: Biblioteka vežbi** | Prečica do svih vežbi sa snimkom. | iPhone, Android, web | Snimak: [T] Početna, Tvoj studio | demo: da
- **Uredi početnu** | Trener sam bira koje delove vidi i kojim redom, prevlačenjem. | iPhone, Android, web | Snimak: [T] Početna > Uredi početnu | demo: da
- **Sakrij sa početne** | Jednim dodirom sklanja deo koji mu ne treba, a može ga vratiti. | iPhone, Android, web | Snimak: [T] Uredi početnu, ikona oka | demo: da
- **Vrati kako je bilo** | Vraća početni raspored ekrana. | iPhone, Android, web | Snimak: [T] Uredi početnu, dno | demo: da
- **Novo: složi početnu po svom** | Kratak savet koji treneru pokaže da može da uredi ekran. | iPhone, Android, web | Snimak: [T] Početna, savet na prvom ulasku | demo: da

## 1.2 Vežbači: spisak i pozivanje

- **Vežbači** | Spisak svih klijenata sa statusom članarine i poslednjim treningom. | iPhone, Android, web | Snimak: [T] jezičak Vežbači | demo: da
- **Pretraži ime** | Brzo nalaženje klijenta po imenu. | iPhone, Android, web | Snimak: [T] Vežbači, polje za pretragu | demo: da
- **Filter: Svi** | Prikazuje sve klijente. | iPhone, Android, web | Snimak: [T] Vežbači, oznake | demo: da
- **Filter: Aktivni** | Samo klijenti sa važećom članarinom. | iPhone, Android, web | Snimak: [T] Vežbači, oznake | demo: da
- **Filter: Uskoro** | Klijenti kojima članarina uskoro ističe. | iPhone, Android, web | Snimak: [T] Vežbači, oznake | demo: da
- **Filter: Istekli** | Klijenti kojima je članarina prošla. | iPhone, Android, web | Snimak: [T] Vežbači, oznake | demo: da
- **Redovnost: do 14 dana** | Klijenti koji su trenirali u poslednje dve nedelje. | iPhone, Android, web | Snimak: [T -usporili] Vežbači, traka redovnosti | demo: da
- **Redovnost: 15-45 dana** | Klijenti koji su usporili i kojima treba javiti. | iPhone, Android, web | Snimak: [T -usporili] Vežbači, traka redovnosti | demo: da
- **Redovnost: 45+ dana** | Klijenti koji su skoro nestali. | iPhone, Android, web | Snimak: [T -usporili] Vežbači, traka redovnosti | demo: da
- **Javi se vežbačima** | Poseban spisak onih koji su prestali da dolaze, da trener lako obnovi kontakt. | iPhone, Android, web | Snimak: [T -usporili] Vežbači > Javi se vežbačima | demo: da
- **Javi se: Usporili i Nestali** | Dve grupe: 15 do 45 dana bez treninga i više od 45 dana. | iPhone, Android, web | Snimak: [T -usporili] Javi se vežbačima | demo: da
- **Javi se: Izaberi sve i Poništi** | Trener označi kome šalje, jednog ili sve odjednom. | iPhone, Android, web | Snimak: [T -usporili] Javi se vežbačima | demo: da
- **Javi se: poruka sa imenom** | Svako dobija poruku u svom četu, naslovljenu svojim imenom. | iPhone, Android, web | Snimak: [T -usporili] Javi se, polje poruke | demo: da
- **Pozovi novog vežbača** | Trener upiše ime i mejl, a klijent dobija pozivnicu sa kodom. | iPhone, Android, web | Snimak: [T] Vežbači > dugme za poziv | demo: da
- **Primer mejla** | Pre slanja trener vidi kako će pozivnica izgledati kod klijenta. | iPhone, Android | Snimak: [T] Pozovi novog vežbača | demo: da
- **Poslate pozivnice** | Spisak poslatih poziva sa stanjem: čeka ili istekla. | iPhone, Android, web | Snimak: [T] Vežbači, Poslate pozivnice | demo: da
- **Pošalji ponovo** | Ponovo šalje pozivnicu klijentu koji je nije prihvatio. | iPhone, Android, web | Snimak: [T] Poslate pozivnice, meni reda | demo: da
- **Obriši pozivnicu** | Poništava pozivnicu, pa njen kod više ne radi. | iPhone, Android, web | Snimak: [T] Poslate pozivnice, meni reda | demo: da

## 1.3 Profil vežbača

- **Profil vežbača** | Sve o jednom klijentu na jednom ekranu: cilj, telo, plan, članarina i napredak. | iPhone, Android, web | Snimak: [T] Vežbači > Ana Marković | demo: da
- **Trenira sada** | Na profilu se vidi da klijent upravo vežba, sa trajanjem i pulsom. | iPhone, Android, web | Snimak: [T] Profil Ane, vrh | demo: da
- **Kontakt** | Mejl i telefon klijenta, sa dugmetom za poziv i datumom kad se pridružio. | iPhone, Android, web | Snimak: [T] Profil vežbača, Kontakt | demo: da
- **Uredi podatke vežbača** | Trener menja ime, telefon, godište, visinu, težinu, pol, cilj i sliku klijenta. | iPhone, Android, web | Snimak: [T] Profil vežbača > Uredi podatke | demo: da
- **Beleška** | Mesto za povrede, ograničenja i dogovore, da trener to zna pre prve serije. | iPhone, Android, web | Snimak: [T] Uredi podatke, Beleška | demo: da
- **Statistika** | Ukupno treninga, ovog meseca, poslednji trening, lični rekordi i ukupno podignuta težina. | iPhone, Android, web | Snimak: [T] Profil > Istorija i statistika | demo: da
- **Najjači 1RM** | Procena najveće težine koju klijent može da podigne jednom. | iPhone, Android, web | Snimak: [T] Profil > Statistika | demo: da
- **Dana ishrane /30** | Koliko je dana od poslednjih 30 klijent upisivao šta je jeo. | iPhone, Android, web | Snimak: [T] Profil vežbača | demo: da
- **Poslednji treninzi** | Najnoviji završeni treninzi klijenta, sa ulazom u detalj. | iPhone, Android, web | Snimak: [T] Profil vežbača | demo: da
- **Svi treninzi (Istorija)** | Cela istorija treninga klijenta, po datumu. | iPhone, Android, web | Snimak: [T] Profil > Istorija | demo: da
- **Detalj treninga** | Svaka vežba i serija koje je klijent uradio, sa pulsom i zonama napora. | iPhone, Android, web | Snimak: [T] `-ekran trening` | demo: da
- **Dodeli program: Iz šablona** | Trener klijentu dodeli gotov program koji je ranije sastavio. | iPhone, Android, web | Snimak: [T] Profil > Program > Dodeli | demo: da
- **Dodeli program: Napravi od nule** | Pravi prazan program samo za tog klijenta. | iPhone, Android, web | Snimak: [T] Profil > Program > Dodeli | demo: da
- **Nastavi započet plan** | Nedovršen plan ostaje sačuvan, a klijent ga ne vidi dok ga trener ne pošalje. | iPhone, Android, web | Snimak: [T] Profil, Imaš započet plan | demo: da
- **Odbaci započet plan** | Briše nedovršen plan. | iPhone, Android, web | Snimak: [T] Profil, meni plana | demo: da
- **Dodeli plan ishrane** | Klijentu daje gotov plan ishrane ili novi, napravljen samo za njega. | iPhone, Android, web | Snimak: [T] Profil > Plan ishrane | demo: da
- **Ukloni plan ishrane** | Klijent više ne vidi plan ishrane. | iPhone, Android, web | Snimak: [T] Profil, meni plana ishrane | demo: da
- **Članarina na profilu** | Paket, potrošeni treninzi, datum isteka i stanje plaćanja jednog klijenta. | iPhone, Android, web | Snimak: [T] Profil, Članarina | demo: da
- **Bonus treninzi** | Dodaje besplatne treninge na članarinu, bez promene datuma. | iPhone, Android, web | Snimak: [T] Profil, Članarina > Bonus treninzi | demo: da
- **Merenja vežbača** | Težina, obimi i procenat masti klijenta, sa tabelom promena. | iPhone, Android, web | Snimak: [T] Profil > Merenja | demo: da
- **Zdravlje vežbača** | Puls, koraci, san i kalorije sa klijentovog sata ili telefona. | iPhone, Android, web | Snimak: [T] Profil > Zdravlje | demo: da
- **Fotografije napretka** | Slike pre i posle koje je klijent sam podelio sa trenerom. | iPhone, Android, web | Snimak: pravi nalog sa fotografijama, demo ih nema | demo: ne
- **Upiši trening** | Trener ručno upisuje trening koji je klijent odradio bez telefona. | iPhone, Android, web | Snimak: [T] Profil > Istorija > Upiši trening | demo: da
- **Podeli mesec** | Gotova slika sa mesečnim rezultatima klijenta za Instagram. | iPhone, Android, web | Snimak: [T] `-ekran podeli-klijent` | demo: da
- **Ukloni vežbača** | Raskida vezu sa klijentom, a njegov nalog ostaje. | iPhone, Android, web | Snimak: [T] Profil, meni gore | demo: da

## 1.4 Uživo: praćenje treninga

- **Trenira uživo** | Spisak svih klijenata koji upravo vežbaju, u realnom vremenu. | iPhone, Android, web | Snimak: [T] srednji jezičak Uživo | demo: da
- **Brojači: vežba, odmor, upaljen dugo** | Na prvi pogled vidi koliko ih radi, koliko se odmara i čiji je trening ostao upaljen duže od dva sata. | iPhone, Android, web | Snimak: [T] Uživo, vrh | demo: da
- **Puls i kalorije u spisku** | Za svakog klijenta trenutni puls i potrošene kalorije, u poravnatim kolonama. | iPhone, Android, web | Snimak: [T] Uživo | demo: da
- **Trening možda nije ugašen** | Upozorenje da je klijent zaboravio da završi trening, sa dugmetom Zaustavi. | iPhone, Android, web | Snimak: pravi nalog, ili [S t-p-zaborav] na satu. Na telefonu demo nema trening duži od 2 sata | demo: ne
- **Detalj uživo** | Ekran jednog klijenta: trenutna vežba, serija, puls i ceo plan za danas. | iPhone, Android, web | Snimak: [T] Uživo > Ana | demo: da
- **Stanje: TRENIRA SAD, NA ODMORU, ZAVRŠIO** | Velika oznaka pokazuje šta klijent radi u ovom trenutku. | iPhone, Android, web | Snimak: [T] Detalj uživo, vrh | demo: da
- **Puls i zona** | Trenutni puls i stepen napora od 1 do 5, u boji. | iPhone, Android, web | Snimak: [T] Detalj uživo | demo: da
- **Izvor pulsa i baterija** | Vidi se sa kog uređaja stiže puls i koliko mu je baterije ostalo. | iPhone, Android, web | Snimak: [T] Detalj uživo, Puls | demo: da
- **Puls, poslednjih 10 min** | Grafik pulsa sa najnižom i najvišom vrednošću. | iPhone, Android, web | Snimak: [T] Detalj uživo | demo: da
- **Tajmer odmora** | Trener vidi koliko je odmora klijentu još ostalo. | iPhone, Android, web | Snimak: [T] Detalj uživo, klijent na odmoru | demo: da
- **Prošli put i rekord** | Uz svaku vežbu stoji šta je klijent digao prošli put i njegov najbolji rezultat. | iPhone, Android, web | Snimak: [T] Detalj uživo, red vežbe | demo: da
- **Ispravka serije** | Trener upisuje ili ispravlja kilažu i ponavljanja dok klijent vežba. | iPhone, Android, web | Snimak: [T] Detalj uživo, dodir na broj | demo: da
- **Cilj serije** | Trener menja ciljne brojke za seriju koja tek dolazi. | iPhone, Android, web | Snimak: [T] Detalj uživo | demo: da
- **Dodaj seriju i Ukloni seriju** | Menja broj serija u današnjem treningu. | iPhone, Android, web | Snimak: [T] Detalj uživo, Izmeni | demo: da
- **Tip serije uživo** | Označava seriju kao zagrevanje, do otkaza, drop set i druge vrste. | iPhone, Android, web | Snimak: [T] Detalj uživo, dodir na oznaku serije | demo: da
- **2× Kg uživo** | Za bučice upisuje težinu po ruci, a ukupno se računa duplo. | iPhone, Android, web | Snimak: [T] Detalj uživo, vežba sa bučicama | demo: da
- **Pauza uživo** | Menja dužinu odmora, a promena važi od sledeće serije. | iPhone, Android, web | Snimak: [T] Detalj uživo, Izmeni | demo: da
- **Zamena vežbe** | Menja vežbu drugom usred treninga, na primer kad je sprava zauzeta. | iPhone, Android, web | Snimak: [T] Detalj uživo, meni vežbe | demo: da
- **Dodaj vežbe** | Ubacuje nove vežbe u današnji trening. | iPhone, Android, web | Snimak: [T] Detalj uživo > Dodaj vežbe | demo: da
- **Gde ide nova vežba?** | Trener bira da li nova vežba ide odmah, sledeća ili na kraj. | iPhone, Android, web | Snimak: [T] Dodaj vežbe, posle izbora | demo: da
- **Promeni redosled** | Prevlačenjem menja redosled vežbi, a klijent to odmah vidi. | iPhone, Android, web | Snimak: [T] Detalj uživo > Promeni redosled | demo: da
- **Spoji u superset** | Spaja dve do pet vežbi koje se rade jedna za drugom, bez odmora. | iPhone, Android, web | Snimak: [T] Detalj uživo > Spoji u superset | demo: da
- **Razdvoji superset** | Vraća spojene vežbe u obične. | iPhone, Android, web | Snimak: [T] Detalj uživo, superset | demo: da
- **Obriši vežbe** | Sklanja vežbe iz današnjeg treninga. | iPhone, Android, web | Snimak: [T] Detalj uživo > Obriši vežbe | demo: da
- **Označi celu vežbu kao urađenu** | Jednim dodirom potvrđuje sve serije jedne vežbe. | iPhone, Android, web | Snimak: [T] Detalj uživo, meni vežbe | demo: da
- **Izmena važi samo za danas** | Sve što trener promeni uživo ne dira originalni program. | iPhone, Android, web | Snimak: [T] Detalj uživo, napomena | demo: da
- **Slobodan trening uživo** | I kad klijent vežba bez plana, trener može da mu doda vežbe. | iPhone, Android, web | Snimak: [V -trener-dodao] za klijenta, [T] Detalj uživo za trenera | demo: da
- **Brze poruke** | Gotove poruke na dodir: Bravo samo tako, Smanji tempo, Spusti težinu, Diši dublje. | iPhone, Android, web | Snimak: [T] Detalj uživo, Poruka na ekran treninga | demo: da
- **Poruka na ekran treninga** | Trener napiše svoju poruku, do 200 znakova, i ona se pojavi klijentu usred treninga. | iPhone, Android, web | Snimak: [T] Detalj uživo, Poruka | demo: da
- **Poslate poruke** | Spisak poruka koje je trener poslao tokom ovog treninga. | iPhone, Android, web | Snimak: [T] Detalj uživo, Poruka | demo: da
- **Zaustavi trening** | Trener završava zaboravljen trening, a sačuvano ostaje ono što je urađeno. | iPhone, Android, web | Snimak: [T] Detalj uživo, meni | demo: da
- **Ko trenira na zaključanom ekranu** | Trener vidi klijente, puls i odmor bez otključavanja telefona. Na Androidu je to stalno obaveštenje. | iPhone, Android | Snimak: [T] Profil trenera, prekidač, pa ekran zaključavanja | demo: da

## 1.5 Programi treninga

- **Programi** | Biblioteka trenerovih programa koje pravi jednom i dodeljuje više klijenata. | iPhone, Android, web | Snimak: [T] Početna > Programi | demo: da
- **Najnoviji program i udeo mišića** | Istaknut poslednji program, sa prikazom koje mišiće najviše radi. | iPhone, Android, web | Snimak: [T] Programi, vrh | demo: da
- **Novi program** | Naziv, cilj, nivo i kratak opis programa. | iPhone, Android, web | Snimak: [T] Programi > Novi program | demo: da
- **Cilj programa** | Hipertrofija (rast mišića), snaga, mršavljenje, kondicija, opšte ili svoj upis. | iPhone, Android, web | Snimak: [T] Novi program, Cilj | demo: da
- **Nivo programa** | Početni, srednji ili napredni. | iPhone, Android, web | Snimak: [T] Novi program, Nivo | demo: da
- **Dani programa** | Program se slaže po danima, na primer Grudi i triceps, a dani se smenjuju. | iPhone, Android, web | Snimak: [T] Program > uređivač | demo: da
- **Novi dan, Preimenuj dan, Obriši dan** | Trener dodaje, menja i briše dane. | iPhone, Android, web | Snimak: [T] Uređivač, meni dana | demo: da
- **Dodaj vežbe u dan** | Vežbe se biraju iz biblioteke, više odjednom. | iPhone, Android, web | Snimak: [T] Uređivač > Dodaj vežbe | demo: da
- **Serije, ponavljanja, kilaža** | Za svaku seriju posebno cilj u ponavljanjima i kilogramima. | iPhone, Android, web | Snimak: [T] Uređivač, tabela vežbe | demo: da
- **Pauza po seriji** | Koliko sekundi klijent odmara posle serije. | iPhone, Android, web | Snimak: [T] Uređivač, Pauze | demo: da
- **2× po ruci** | Oznaka da je kilaža za jednu bučicu. | iPhone, Android, web | Snimak: [T] Uređivač, vežba sa bučicama | demo: da
- **Kardio vežba** | Vežba koja se meri u minutima umesto u serijama. | iPhone, Android, web | Snimak: pravi nalog, demo program nema kardio vežbu | demo: ne
- **Superset u programu** | Spajanje vežbi koje se rade jedna za drugom. | iPhone, Android, web | Snimak: [T] Uređivač > Spoji više vežbi | demo: da
- **Redosled vežbi** | Promena redosleda unutar dana. | iPhone, Android, web | Snimak: [T] Uređivač | demo: da
- **Tip serije: Zagrevanje (W)** | Laka serija pred radne serije. | iPhone, Android, web | Snimak: [T] Uređivač, dodir na broj serije | demo: da
- **Tip serije: Do otkaza (F)** | Serija do poslednjeg mogućeg ponavljanja. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Drop set (D)** | Odmah posle serije spušta se težina i nastavlja. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Leva strana (L)** | Serija samo za levu stranu tela. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Desna strana (R)** | Serija samo za desnu stranu tela. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Negativna ponavljanja (N)** | Akcenat na sporom spuštanju težine. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Delimična ponavljanja (P)** | Pokret samo kroz deo putanje. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Myo-reps (M)** | Jedna teška serija, pa kratke serije sa minimalnim odmorom. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Feeder (FE)** | Lagana serija koja dovodi krv u mišić. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Top set (T)** | Najteža serija tog treninga. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Tip serije: Back-off set (B)** | Lakša serija posle najteže. | iPhone, Android, web | Snimak: isti izbor tipa serije | demo: da
- **Dodeli vežbaču** | Gotov program jednim dodirom ide izabranom klijentu, a on dobija obaveštenje. | iPhone, Android, web | Snimak: [T] Uređivač > Dodeli vežbaču | demo: da
- **Pošalji vežbaču** | Program napravljen za jednog klijenta on vidi tek kad ga trener pošalje. | iPhone, Android, web | Snimak: [T] Program vežbača, donje dugme | demo: da
- **Obriši program** | Program nestaje iz liste, a klijenti koji ga već imaju zadržavaju svoju kopiju. | iPhone, Android, web | Snimak: [T] Program, meni | demo: da

## 1.6 Biblioteka vežbi

- **Biblioteka vežbi** | Baza vežbi sa ilustracijom i snimkom pokreta. | iPhone, Android, web | Snimak: [T] Početna > Biblioteka vežbi | demo: da
- **Pretraži vežbe** | Nalaženje vežbe po imenu. | iPhone, Android, web | Snimak: [T] Biblioteka, polje | demo: da
- **Filter po mišiću** | Grudi, leđa, ramena, biceps, triceps, podlaktice, core, kvadriceps, zadnja loža, glutei, listovi, vrat, celo telo, kardio. | iPhone, Android, web | Snimak: [T] Biblioteka, filteri | demo: da
- **Filter po opremi** | Šipka, bučice, kettlebell, mašina, kabl, sopstvena težina, guma, medicinka, kardio oprema, ostalo. | iPhone, Android, web | Snimak: [T] Biblioteka, filteri | demo: da
- **Filter: Sve, Globalne, Moje** | Sve vežbe, one koje dolaze uz FitLink ili samo trenerove. | iPhone, Android, web | Snimak: [T] Biblioteka, filteri | demo: da
- **Omiljene vežbe** | Trener čuva vežbe koje najčešće koristi. | iPhone, Android, web | Snimak: [T] Detalj vežbe > Dodaj u omiljene | demo: da
- **Detalj vežbe** | Slika, mišići, opis i uputstvo kako se vežba radi. | iPhone, Android, web | Snimak: [T] Biblioteka > vežba | demo: da
- **Pogledaj na YouTube-u ili Vimeu** | Otvara snimak vežbe kad postoji. | iPhone, Android, web | Snimak: [T] Detalj vežbe sa snimkom | demo: da
- **Nova vežba** | Trener dodaje svoju vežbu sa nazivom, mišićem, opisom i linkom snimka. | iPhone, Android, web | Snimak: [T] Biblioteka > Nova vežba | demo: da

## 1.7 Planovi ishrane

- **Planovi ishrane** | Biblioteka planova koje trener pravi jednom i dodeljuje više klijenata. | iPhone, Android, web | Snimak: [T] Početna > Ishrana | demo: da
- **Novi plan ishrane** | Naziv, cilj, dnevne kalorije, proteini, ugljeni hidrati i masti. | iPhone, Android, web | Snimak: [T] Planovi > Novi plan | demo: da
- **Cilj plana** | Mršavljenje, održavanje ili masa. | iPhone, Android, web | Snimak: [T] Novi plan, Cilj | demo: da
- **Beleške za vežbača** | Napomene uz plan, na primer dva litra vode dnevno. | iPhone, Android, web | Snimak: [T] Novi plan | demo: da
- **Dani plana** | Različit jelovnik za dan sa treningom i dan odmora. | iPhone, Android, web | Snimak: [T] Plan ishrane, dani D1, D2 | demo: da
- **Obroci** | Doručak, ručak i ostali obroci, sa vremenom. | iPhone, Android, web | Snimak: [T] Plan > Novi obrok | demo: da
- **Dodaj namirnicu** | Trener traži namirnicu i dodaje je u obrok, a kalorije se računaju same. | iPhone, Android, web | Snimak: [T] Plan > Dodaj namirnicu | demo: da
- **Filteri namirnica: Vegan, Bez glutena, Posno** | Spisak se sužava prema načinu ishrane klijenta. | iPhone, Android, web | Snimak: [T] Dodaj namirnicu, oznake | demo: da
- **Kategorije namirnica** | Meso, riba, jaja i mleko, povrće, voće, ugljeni hidrati, mahunarke, orašasti plodovi, masnoće, začini, pića, suplementi, gotova jela, slatkiši. | iPhone, Android, web | Snimak: [T] Dodaj namirnicu | demo: da
- **Količina: Grami, Mililitri, Na komad** | Namirnica se meri kako je prirodno, na primer dva jajeta umesto 120 grama. | iPhone, Android, web | Snimak: [T] Dodaj namirnicu, izabrana namirnica | demo: da
- **Izmena količine** | Menja se količina, a kalorije se odmah preračunaju. | iPhone, Android, web | Snimak: [T] Plan, dodir na namirnicu | demo: da
- **Nova namirnica** | Trener dodaje svoju namirnicu sa vrednostima na 100 grama. | iPhone, Android, web | Snimak: [T] Dodaj namirnicu > Nema je na listi? | demo: da
- **Nedeljni raspored** | Za svaki dan u nedelji bira se koji jelovnik važi. | iPhone, Android, web | Snimak: [T] Plan, Nedeljni raspored | demo: da
- **Dodeli plan** | Plan ishrane jednim dodirom ide klijentu. | iPhone, Android, web | Snimak: [T] Plan > Dodeli vežbaču | demo: da
- **Pošalji vežbaču (ishrana)** | Plan napravljen za jednog klijenta on vidi tek kad ga trener pošalje. | iPhone, Android, web | Snimak: [T] Plan vežbača, donje dugme | demo: da

## 1.8 Kalendar i termini

- **Kalendar** | Pregled dana sa svim terminima, popunjenošću i slobodnim mestima. | iPhone, Android, web | Snimak: [T] jezičak Kalendar | demo: da
- **Brojači dana** | Koliko je rezervacija, termina, slobodnih mesta i ljudi na čekanju. | iPhone, Android, web | Snimak: [T] Kalendar, vrh | demo: da
- **Linija Sada** | Vremenska oznaka pokazuje gde je trener trenutno u danu. | iPhone, Android, web | Snimak: [T] Kalendar, današnji dan | demo: da
- **Detalj termina** | Ko dolazi, koliko je mesta slobodno i ko je na čekanju. | iPhone, Android, web | Snimak: [T] Kalendar > termin | demo: da
- **Upiši u termin: klijent** | Trener sam upisuje klijenta koji je javio da dolazi. | iPhone, Android, web | Snimak: [T] Termin > Upiši u termin | demo: da
- **Skini trening sa članarine** | Trener bira da li se taj dolazak računa u paket. | iPhone, Android, web | Snimak: [T] Upiši u termin | demo: da
- **Upiši gosta** | U termin se upisuje osoba koja nema nalog, na primer na probni trening. | iPhone, Android, web | Snimak: [T] Upiši u termin > Gost | demo: da
- **Ukloni iz termina** | Trener skida klijenta ili gosta iz termina. | iPhone, Android, web | Snimak: [T] Termin, red klijenta | demo: da
- **Lista čekanja** | Kad je termin pun, klijenti čekaju, a prvi na listi sam dobija oslobođeno mesto. | iPhone, Android, web | Snimak: pravi nalog, u demou niko ne čeka | demo: ne
- **Kasno otkazali** | Spisak onih koji su otkazali posle roka, pa im se trening računa. | iPhone, Android, web | Snimak: [T] Termin, Kasno otkazali | demo: da
- **Otkaži termin za ovaj dan** | Trener otkazuje jedan termin, a raspored ostaje. | iPhone, Android, web | Snimak: [T] Termin, dno | demo: da
- **Vrati termin za ovaj dan** | Poništava otkazivanje termina. | iPhone, Android, web | Snimak: [T] Otkazan termin | demo: da
- **Podeli slobodne termine** | Gotova slika sa slobodnim terminima za narednih sedam dana. | iPhone, Android, web | Snimak: [T] `-ekran podeli-termini` | demo: da
- **Podešavanja rasporeda (Termini)** | Mesto gde trener jednom sastavi svoju radnu nedelju. | iPhone, Android, web | Snimak: [T] Početna > Termini | demo: da
- **Vrste sesija** | Personalni, mala grupa ili grupni trening, svaki sa svojim trajanjem i brojem mesta. | iPhone, Android, web | Snimak: [T] Termini, Vrste sesija | demo: da
- **Nova vrsta: naziv, Max ljudi, trajanje** | Trener definiše novu vrstu treninga. | iPhone, Android, web | Snimak: [T] Termini > Nova vrsta | demo: da
- **Boja vrste** | Šest boja da se vrste razlikuju u kalendaru. | iPhone, Android, web | Snimak: [T] Nova vrsta, Boja | demo: da
- **Nedeljni raspored termina** | Mreža dana i sati u kojima trener radi. | iPhone, Android, web | Snimak: [T] Termini, Nedeljni raspored | demo: da
- **Novi termin** | Jednim unosom dodaje isti termin za više dana u nedelji. | iPhone, Android, web | Snimak: [T] Termini > Dodaj termin | demo: da

## 1.9 Finansije i naplata

- **Finansije** | Pregled novca: šta je stiglo, šta čeka i ko nije platio. | iPhone, Android, web | Snimak: [T] jezičak Finansije | demo: da
- **Ovaj mesec** | Prihod ovog meseca, poređen sa istim delom prošlog. | iPhone, Android, web | Snimak: [T] Finansije, vrh | demo: da
- **Uplatilo** | Koliko je klijenata platilo od ukupnog broja. | iPhone, Android, web | Snimak: [T] Finansije | demo: da
- **Prosek po aktivnom klijentu** | Koliko u proseku donosi jedan aktivan klijent. | iPhone, Android, web | Snimak: [T] Finansije | demo: da
- **Na čekanju** | Broj i iznos uplata koje trener još nije potvrdio. | iPhone, Android, web | Snimak: [T] Finansije | demo: da
- **Period 3, 6, 12 meseci** | Trener bira za koliki period gleda analitiku. | iPhone, Android, web | Snimak: [T] Finansije, izbor perioda | demo: da
- **Trend** | Grafik prihoda po mesecima. | iPhone, Android, web | Snimak: [T] Finansije, Analitika | demo: da
- **Nije plaćeno** | Spisak klijenata koji treniraju, a novac još nije stigao. | iPhone, Android, web | Snimak: [T] Finansije | demo: da
- **Poslednje uplate** | Najnovije potvrđene uplate. | iPhone, Android, web | Snimak: [T] Finansije | demo: da
- **Detalj uplate** | Paket, iznos, način plaćanja, datum i beleška, uz promenu u plaćeno ili neplaćeno. | iPhone, Android, web | Snimak: [T] Finansije > uplata | demo: da
- **Aktivne članarine mesečno** | Koliko mesečno vrede sve aktivne članarine. | iPhone, Android, web | Snimak: [T] Finansije, Analitika | demo: da
- **Ističu u 14 dana** | Ko uskoro treba da produži, sa dugmetom Poruka. | iPhone, Android, web | Snimak: [T] Finansije, Analitika | demo: da
- **Po paketima** | Koji paketi donose najviše novca. | iPhone, Android, web | Snimak: [T] Finansije, Analitika | demo: da
- **Najbolji klijenti** | Klijenti koji su najviše uplatili u izabranom periodu. | iPhone, Android, web | Snimak: [T] Finansije, Analitika | demo: da
- **Zahtevi i uplate** | Lista klijenata koji su izabrali paket i čekaju potvrdu, odvojeno keš i račun. | iPhone, Android, web | Snimak: [T] Finansije > Uplate, Zahtevi | demo: da
- **Potvrdi: Plaćeno** | Trener potvrdi uplatu i članarina odmah kreće. | iPhone, Android, web | Snimak: [T] Zahtevi > Potvrdi | demo: da
- **Potvrdi: Nije plaćeno, platiće kasnije** | Klijent može da trenira, a trener vidi da novac još duguje. | iPhone, Android, web | Snimak: [T] Zahtevi > Potvrdi | demo: da
- **Odbij zahtev** | Trener odbija zahtev za članarinu. | iPhone, Android, web | Snimak: [T] Zahtevi > Odbij | demo: da
- **Članarine vežbača** | Pregled svih članarina na jednom spisku. | iPhone, Android, web | Snimak: [T] Finansije > Članarine | demo: da
- **Filteri članarina** | Sve, aktivne, ističe uskoro, istekle, bez članarine i nije plaćeno. | iPhone, Android, web | Snimak: [T] Članarine, oznake | demo: da
- **Poredak: Po isteku, Po imenu, Po aktivnosti** | Spisak se slaže kako treneru treba. | iPhone, Android, web | Snimak: [T] Članarine, Poredak | demo: da
- **Dodaj članarinu** | Trener ručno daje članarinu klijentu. | iPhone, Android, web | Snimak: [T] Članarine > Dodaj novu članarinu | demo: da
- **Izmeni članarinu** | Menja plan, cenu, broj treninga, datume i status. | iPhone, Android, web | Snimak: [T] Članarina > Izmeni | demo: da
- **Status članarine** | Aktivna, pauzirana, istekla ili otkazana. | iPhone, Android, web | Snimak: [T] Izmeni članarinu, Status | demo: da
- **Iz paketa** | Popunjava članarinu jednim dodirom iz postojećeg paketa. | iPhone, Android, web | Snimak: [T] Izmeni članarinu | demo: da
- **Brzo produženje (+dana)** | Dugmići pomeraju datum isteka za nekoliko dana. | iPhone, Android, web | Snimak: [T] Izmeni članarinu, Ističe | demo: da
- **Plaćeno i Nije plaćeno na članarini** | Oznaka određuje da li iznos ulazi u zaradu. | iPhone, Android, web | Snimak: [T] Izmeni članarinu, Plaćanje | demo: da
- **Paketi članarina** | Cenovnik koji klijenti vide i iz kog biraju. | iPhone, Android, web | Snimak: [T] Finansije > Paketi | demo: da
- **Novi paket** | Naziv, broj treninga, trajanje i cena, do 20 aktivnih paketa. | iPhone, Android, web | Snimak: [T] Paketi > Novi paket | demo: da
- **Cena po treningu i Najbolja cena** | Aplikacija sama računa cenu po treningu i ističe najpovoljniji paket. | iPhone, Android, web | Snimak: [T] Paketi | demo: da
- **Uključi ili isključi paket** | Paket se sklanja iz ponude bez brisanja. | iPhone, Android, web | Snimak: [T] Paketi, red paketa | demo: da
- **Obriši paket** | Paket nestaje za klijente, a postojeće članarine ostaju. | iPhone, Android, web | Snimak: [T] Izmeni paket, dno | demo: da

## 1.10 Poruke i obaveštenje svima

- **Razgovori** | Spisak četova sa klijentima i brojem nepročitanih poruka. | iPhone, Android, web | Snimak: [T] Početna, ikona poruka | demo: da
- **Čet sa vežbačem** | Direktne poruke u aplikaciji, klijent dobija obaveštenje na telefon. | iPhone, Android, web | Snimak: [T] Razgovori > Ana | demo: da
- **Brzi odgovori** | Naravno, Vidimo se, Bravo samo tako, Kako se osećaš, na jedan dodir. | iPhone, Android, web | Snimak: [T] Čet, iznad polja | demo: da
- **Pročitano** | Trener vidi da je klijent pročitao poruku. | iPhone, Android, web | Snimak: [T] Čet | demo: da
- **Vidi profil** | Iz četa direktno na profil klijenta. | iPhone, Android, web | Snimak: [T] Čet, zaglavlje | demo: da
- **Termin i članarina u četu** | U zaglavlju četa stoji klijentov sledeći termin i stanje paketa. | iPhone, Android, web | Snimak: [T] Čet, zaglavlje | demo: da
- **Pošalji obaveštenje svima** | Jedna poruka svim klijentima, stiže u aplikaciju i na mejl. | iPhone, Android, web | Snimak: [T] Notifikacije > Pošalji obaveštenje svima | demo: da
- **Samo sa aktivnom članarinom** | Obaveštenje može da ide samo onima koji trenutno plaćaju. | iPhone, Android, web | Snimak: [T] Novo obaveštenje | demo: da

## 1.11 Objave: slike za Instagram

- **Objave** | Od podataka iz aplikacije prave se gotove slike za Instagram. | iPhone, Android, web | Snimak: [T] Početna > Objave | demo: da
- **Kartica: Slobodni termini** | Slika sa slobodnim terminima za narednih sedam dana. | iPhone, Android, web | Snimak: [T] `-ekran podeli-termini` | demo: da
- **Kartica: Moj mesec u brojkama** | Treninzi, klijenti i rekordi trenera za prošli mesec. | iPhone, Android, web | Snimak: [T] `-ekran podeli-mesec` | demo: da
- **Kartica: Rekord** | Slika novog ličnog rekorda klijenta. | iPhone, Android, web | Snimak: [T] Notifikacije > rekord > Podeli rekord | demo: da
- **Kartica: Završen trening** | Slika treninga sa težinom, trajanjem, pulsom i vežbama. | iPhone, Android, web | Snimak: [T] `-ekran trening` > Podeli | demo: da
- **Kartica: Mesec klijenta** | Niz od više slika o klijentovom mesecu, za listanje na Instagramu. | iPhone, Android, web | Snimak: [T] `-ekran podeli-klijent` | demo: da
- **Kartica: Pre i posle** | Dve fotografije klijenta sa promenom težine i mera. | iPhone, Android, web | Snimak: [T] `-ekran podeli-preposle` | demo: da
- **Format: Story, Objava, Kvadrat** | Slika se pravi u meri za priču, objavu ili kvadrat. | iPhone, Android, web | Snimak: [T] `-ekran podeli-mesec`, Izgled | demo: da
- **Stil: Ponoć, Svetla, Ugalj, Foto** | Četiri izgleda kartice, a Foto koristi sliku iz galerije. | iPhone, Android, web | Snimak: [T] editor, Izgled | demo: da
- **Boja** | Šest boja akcenta. | iPhone, Android, web | Snimak: [T] editor, Izgled | demo: da
- **Raspored: Levo, Sredina** | Poravnanje teksta na kartici. | iPhone, Android, web | Snimak: [T] editor, Izgled | demo: da
- **Ime klijenta: Ime, Slovo, Sakrij** | Za privatnost se prikazuje ime, samo prvo slovo ili ništa. | iPhone, Android, web | Snimak: [T] editor, Sadržaj | demo: da
- **Sadržaj: datum, linija napretka, kriva pulsa, spisak vežbi, rekordi meseca** | Trener bira šta se vidi na slici. | iPhone, Android, web | Snimak: [T] editor, Sadržaj | demo: da
- **Tvoja poruka i Poziv na kraju** | Svoj tekst na kartici, na primer Piši mi za termin. | iPhone, Android, web | Snimak: [T] editor, Sadržaj | demo: da
- **Potpis: ime, Instagram, naziv studija** | Kartica nosi trenerov potpis. | iPhone, Android, web | Snimak: [T] editor, Potpis | demo: da
- **Označi trenera** | Kad klijent deli sliku, pratioci vide ko ga trenira, a može da se isključi. | iPhone, Android | Snimak: [V] Završen trening > Podeli, Potpis | demo: da
- **Zapamti kao moj stil** | Sledeće kartice izlaze u istom izgledu. | iPhone, Android, web | Snimak: [T] editor, Potpis | demo: da
- **Sačuvaj sliku i Podeli** | Slika se čuva u galeriju ili odmah šalje na Instagram i druge aplikacije. | iPhone, Android, web | Snimak: [T] editor, donja dugmad | demo: da

## 1.12 Profil trenera i javna stranica

- **Profil trenera** | Trenerov nalog sa brojem klijenata, programa i planova, i ulazom u sva podešavanja. | iPhone, Android, web | Snimak: [T] Početna > slika profila | demo: da
- **Mesec u brojkama** | Rezultat trenera za prošli mesec, spreman za deljenje. | iPhone, Android, web | Snimak: [T] Profil trenera | demo: da
- **Uredi profil: Osnovno** | Ime, telefon, slika, kratak opis i tekst o sebi. | iPhone, Android, web | Snimak: [T] Profil > Uredi profil | demo: da
- **Uredi profil: Studio** | Naziv studija, grad, godine iskustva i Instagram. | iPhone, Android, web | Snimak: [T] Uredi profil | demo: da
- **Specijalnosti** | Mršavljenje, hipertrofija, snaga, funkcionalni trening, kondicija, mobilnost, rehabilitacija, sportska priprema, trudnice, seniori, personalni, grupni, ili svoje. | iPhone, Android, web | Snimak: [T] Uredi profil, Specijalnosti | demo: da
- **Javna stranica** | Trenerova lična stranica sa bio-om i paketima, koju može da podeli na Instagramu. | iPhone, Android, web | Snimak: `fitlink.rs/t/ime-trenera` | demo: ne
- **Link, Kopiraj link, Podeli** | Trener bira svoju adresu i deli je. | iPhone, Android, web | Snimak: [T] Uredi profil, Javna stranica | demo: da
- **Stranica je vidljiva** | Prekidač koji sakriva ili prikazuje javnu stranicu. | iPhone, Android, web | Snimak: [T] Uredi profil, Javna stranica | demo: da
- **Postani moj vežbač** | Dugme na javnoj stranici kojim posetilac otvara nalog kod tog trenera. | web | Snimak: `fitlink.rs/t/ime-trenera` | demo: ne
- **Besplatno otkazivanje** | Trener bira rok: bez ograničenja ili 2, 4, 6, 12, 24 ili 48 sati pre termina. | iPhone, Android, web | Snimak: [T] Uredi profil, Rezervacije | demo: da
- **Vežbači vide ko dolazi** | Na grupnim terminima klijenti mogu da vide ko je još prijavljen. | iPhone, Android, web | Snimak: [T] Uredi profil, Rezervacije | demo: da
- **Uplata na račun** | Primalac, račun, banka, model, poziv na broj i svrha, što klijent vidi pri plaćanju. | iPhone, Android, web | Snimak: [T] Uredi profil, Uplata na račun | demo: da
- **Podrška** | Čet sa FitLink timom iz aplikacije. | iPhone, Android, web | Snimak: [T] Profil > Podrška | demo: da
- **Uslovi i privatnost** | Pravni dokumenti i verzija aplikacije. | iPhone, Android | Snimak: [T] Profil > Uslovi i privatnost | demo: da

# 2. VEŽBAČ

Vežbač koristi FitLink na telefonu i satu. Na računaru vežbač dobija poziv da otvori aplikaciju.

## 2.1 Prvi koraci

- **Uvodni ekran: Ja sam Trener, Ja sam Vežbač** | Na prvom otvaranju korisnik bira ko je. | iPhone, Android | Snimak: `-demo -odjavljen -bezuvoda` | demo: da
- **Unesi kod poziva** | Klijent upisuje mejl i šestocifreni kod koji je dobio od trenera. | iPhone, Android | Snimak: `-demo -odjavljen` > Ja sam Vežbač | demo: da
- **Imam trenerov kod** | Ulazak preko trenerovog ličnog koda, bez pozivnice na mejl. | iPhone, Android | Snimak: Unesi kod poziva > Imam trenerov kod | demo: da
- **Poveži se sa trenerom** | Klijent vidi trenera i potvrdi da je to on. | iPhone, Android | Snimak: Imam trenerov kod, posle upisa koda | demo: ne
- **Postavi lozinku i jačina lozinke** | Pri registraciji aplikacija pokazuje koliko je lozinka jaka. | iPhone, Android | Snimak: Unesi kod poziva, drugi korak | demo: ne
- **Dovrši profil** | Klijent upisuje sliku, godište, visinu, težinu, pol i cilj, da trener zna s kim radi. | iPhone, Android | Snimak: [V -profil] | demo: da
- **Vodič kroz aplikaciju** | Četiri kratka ekrana koja novom korisniku objasne šta gde da nađe. | iPhone, Android | Snimak: [V] Profil > Pregled aplikacije | demo: da

## 2.2 Početna

- **Početna vežbača** | Na jednom ekranu sve za danas: trening, ishrana, termin i članarina. | iPhone, Android | Snimak: [V -preTreninga] | demo: da
- **Spreman za trening i KRENI** | Istaknut sledeći trening iz programa, pokreće se jednim dodirom. | iPhone, Android | Snimak: [V -preTreninga] Početna | demo: da
- **U toku i NASTAVI** | Ako trening već traje, Početna vodi nazad u njega. | iPhone, Android | Snimak: [V] Početna | demo: da
- **Trening u terminu** | Na kartici piše kad je današnji zakazani termin i kod kog trenera. | iPhone, Android | Snimak: [V -preTreninga] Početna | demo: da
- **Nedelja u nizu** | Koliko nedelja zaredom klijent redovno trenira. | iPhone, Android | Snimak: [V] Početna, vrh | demo: da
- **Ceo program** | Rasklapa sve dane programa i pokazuje šta je urađeno. | iPhone, Android | Snimak: [V -viseDana] Početna > Ceo program | demo: da
- **Tvoj plan: Plan ishrane** | Pločica sa dnevnim kalorijama i makronutrijentima. | iPhone, Android | Snimak: [V] Početna, Tvoj plan | demo: da
- **Tvoj plan: Termini** | Pločica sa sledećim rezervisanim terminom. | iPhone, Android | Snimak: [V] Početna, Tvoj plan | demo: da
- **Tvoj plan: Članarina** | Pločica sa brojem preostalih treninga i dana. | iPhone, Android | Snimak: [V] Početna, Tvoj plan | demo: da
- **Tvoj plan: Napredak** | Pločica sa promenom težine. | iPhone, Android | Snimak: [V] Početna, Tvoj plan | demo: da
- **Tvoj plan: Treninzi** | Pločica sa brojem treninga ovog meseca i ukupno. | iPhone, Android | Snimak: [V] Početna, Tvoj plan | demo: da
- **Tvoj plan: Slobodan trening** | Prečica za vežbanje bez plana, uz puls i kalorije. | iPhone, Android | Snimak: [V] Početna, Tvoj plan | demo: da
- **Nedavno** | Poslednji završeni treninzi. | iPhone, Android | Snimak: [V] Početna, dno | demo: da
- **Najjači rekord** | Najbolji rezultat klijenta, istaknut na početnoj. | iPhone, Android | Snimak: [V] Početna | demo: da
- **Poruka treneru** | Kad još nema programa, klijent jednim dodirom piše treneru. | iPhone, Android | Snimak: Početna bez programa | demo: ne

## 2.3 Trening

- **Pregled treninga** | Pre početka klijent vidi vežbe, serije i supersete za taj dan. | iPhone, Android | Snimak: [V -preTreninga] Početna > dan programa | demo: da
- **Počni trening** | Pokreće trening, sa merenjem vremena i pulsa. | iPhone, Android | Snimak: Pregled treninga, donje dugme | demo: da
- **Poveži uređaj pre treninga** | Ako klijent nema povezan sat ili traku, aplikacija ponudi da ih poveže. | iPhone, Android | Snimak: [V -preTreninga] Pregled treninga > Počni trening | demo: da
- **Ekran treninga** | Slika vežbe, serija, puls i brojke koje treba uraditi. | iPhone, Android | Snimak: [V] NASTAVI | demo: da
- **Puls, zona i kalorije na treningu** | Uživo se vide otkucaji, stepen napora i potrošene kalorije. | iPhone, Android | Snimak: [V] Ekran treninga | demo: da
- **Kartica uređaja** | Ime trake ili sata i stanje baterije. | iPhone, Android | Snimak: [V -traka] Ekran treninga | demo: da
- **Uputstvo** | Animacija i opis kako se vežba radi. | iPhone, Android | Snimak: [V] Ekran treninga > Uputstvo | demo: da
- **Pogledaj snimak** | Otvara video vežbe kad postoji. | iPhone, Android | Snimak: [V] Uputstvo | demo: da
- **Prijavi lošu sliku** | Klijent javi ako se slika ili video vežbe ne prikazuje dobro. | iPhone, Android | Snimak: [V] Uputstvo > Pomozi nam | demo: da
- **Prošli put** | Podsetnik koliko je klijent digao na prošlom treningu. | iPhone, Android | Snimak: [V] Ekran treninga | demo: da
- **Brojčanik za kg i ponavljanja** | Brojke se unose velikim tasterima na ekranu, bez sistemske tastature. | iPhone, Android | Snimak: [V] Ekran treninga, dodir na broj | demo: da
- **2× KG po ruci** | Kod bučica se upisuje težina jedne ruke, a ukupno se računa duplo. | iPhone, Android | Snimak: [V -ruci] Ekran treninga | demo: da
- **RPE · težina 1-10** | Klijent oceni od 1 do 10 koliko mu je serija bila teška. | iPhone, Android | Snimak: [V] Ekran treninga, ispod brojki | demo: da
- **Završi set** | Upisuje seriju i sam pokreće odmor. | iPhone, Android | Snimak: [V] Ekran treninga, donje dugme | demo: da
- **Oznake tipa serije** | Klijent vidi obojeno slovo kad je serija posebna, na primer zagrevanje ili drop set. | iPhone, Android | Snimak: [V] Ceo trening | demo: da
- **Superset** | Vežbe koje se rade jedna za drugom, aplikacija vodi kroz njih. | iPhone, Android | Snimak: [V] trening, dan sa supersetom | demo: da
- **Vežba na vreme** | Kardio i slične vežbe se mere u minutima. | iPhone, Android | Snimak: pravi nalog sa kardio vežbom, ili [S kardio] na satu | demo: ne
- **Poruka trenera na treningu** | Poruka koju trener pošalje pojavi se preko ekrana treninga. | iPhone, Android, sat | Snimak: [S poruka] za sat | demo: da
- **Odmor** | Odbrojavanje sa prikazom sledeće serije i pulsa koji se smiruje. | iPhone, Android | Snimak: [V -odmor] | demo: da
- **Produži odmor +30 i +60** | Dodaje još odmora jednim dodirom. | iPhone, Android | Snimak: [V -odmor] | demo: da
- **Preskoči odmor** | Odmah prelazi na sledeću seriju. | iPhone, Android | Snimak: [V -odmor] | demo: da
- **Ceo trening** | Sve vežbe i koliko je od svake urađeno. | iPhone, Android | Snimak: [V] trening, meni > Ceo trening | demo: da
- **Ispravi serije** | Klijent menja pogrešno upisanu kilažu ili ponavljanja. | iPhone, Android | Snimak: [V] Ceo trening > Ispravi serije | demo: da
- **Završi trening** | Zaključuje trening i čuva sve što je urađeno. | iPhone, Android | Snimak: [V] trening, meni | demo: da
- **Prekini bez upisa** | Odustaje od treninga, a upisane serije se brišu. | iPhone, Android | Snimak: [V] trening, meni | demo: da
- **Nema interneta** | Aplikacija jasno kaže da trening čeka vezu da bi se sačuvao. | iPhone, Android | Snimak: pravi uređaj bez mreže | demo: ne
- **Jedan trening u isto vreme** | Dok jedan trening traje, aplikacija traži da se završi pre novog. | iPhone, Android, sat | Snimak: [V] pokušaj novog treninga dok traje | demo: ne

## 2.4 Slobodan trening

- **Slobodan trening** | Vežbanje bez plana, uz štopericu, puls, zone i kalorije. | iPhone, Android, sat | Snimak: [V] Početna > Slobodan trening | demo: da
- **Vreme po zonama** | Koliko je klijent proveo na svakom stepenu napora. | iPhone, Android | Snimak: [V] Slobodan trening | demo: da
- **Vežbe od trenera** | Trener može da doda vežbe u slobodan trening dok on traje. | iPhone, Android | Snimak: [V -trener-dodao] Slobodan trening | demo: da
- **Nastavi slobodno** | Kad zadate vežbe prođu, klijent može da nastavi po svom. | iPhone, Android | Snimak: [V -trener-dodao] kraj zadatih vežbi | demo: da

## 2.5 Završen trening

- **Trening završen** | Pregled treninga: trajanje, podignuta težina, prosečan i najviši puls, kalorije. | iPhone, Android | Snimak: [V] `-ekran zavrsen` | demo: da
- **Novi lični rekord** | Aplikacija sama prepozna rekord i pokaže koliko je bolji od prošlog. | iPhone, Android | Snimak: [V] `-ekran zavrsen` | demo: da
- **Puls tokom treninga** | Grafik pulsa za ceo trening. | iPhone, Android | Snimak: [V] `-ekran zavrsen` | demo: da
- **Po vežbi** | Za svaku vežbu urađene serije i najveća težina. | iPhone, Android | Snimak: [V] `-ekran zavrsen` | demo: da
- **Komentar treneru** | Klijent napiše kako se osećao, na primer da ga je žuljalo koleno. | iPhone, Android | Snimak: [V] `-ekran zavrsen` > Pošalji treneru komentar | demo: da
- **Ispravi serije posle kraja** | Pola sata posle treninga može da se ispravi pogrešan unos. | iPhone, Android | Snimak: [V] `-ekran zavrsen` > Ispravi serije | demo: da
- **Podeli trening i Podeli rekord** | Rezultat postaje gotova slika za Instagram. | iPhone, Android | Snimak: [V] `-ekran zavrsen` > Podeli | demo: da

## 2.6 Treninzi i istorija

- **Tvoji treninzi** | Svi dani programa, sledeći trening i niz dana. | iPhone, Android | Snimak: [V] jezičak Treninzi | demo: da
- **Sledeći trening** | Velika kartica sa vežbama koje dolaze. | iPhone, Android | Snimak: [V] Treninzi | demo: da
- **Dani u rotaciji: DANAS, JUČE, SLEDEĆI, URAĐENO, POSLE** | Oznake pokazuju gde je klijent u programu. | iPhone, Android | Snimak: [V] Treninzi, Svi dani | demo: da
- **Nisi trenirao N dana** | Blag podsetnik kad klijent dugo nije vežbao. | iPhone, Android | Snimak: Treninzi posle pauze | demo: ne
- **Istorija** | Svi završeni treninzi, sa ukupnim brojkama. | iPhone, Android | Snimak: [V] Početna > Svi treninzi | demo: da
- **Treninzi po nedeljama** | Grafik za poslednjih 12 nedelja. | iPhone, Android | Snimak: [V] Istorija | demo: da
- **Iz aplikacije i Sa sata** | Dva spiska: treninzi iz FitLink-a i oni snimljeni samo na satu. | iPhone, Android | Snimak: [V] Istorija, jezičci | demo: da
- **Učitaj starije treninge** | Dugme za dalju istoriju. | iPhone, Android | Snimak: [V] Istorija, dno | demo: da
- **Detalj treninga vežbača** | Svaka serija, ocena težine, puls i zone napora za jedan trening. | iPhone, Android | Snimak: [V] Istorija > trening | demo: da
- **Zone pulsa** | Koliko vremena je provedeno u svakoj od pet zona napora. | iPhone, Android | Snimak: [V] Detalj treninga | demo: da

## 2.7 Termini

- **Rezerviši trening** | Klijent vidi trenerov raspored i bira slobodan termin. | iPhone, Android | Snimak: [V] jezičak Rezerviši | demo: da
- **Izbor dana** | Traka sa danima za listanje. | iPhone, Android | Snimak: [V] Rezerviši, vrh | demo: da
- **Stanja termina** | Slobodno, puno, rezervisano, prošao ili čekaš na listi. | iPhone, Android | Snimak: [V] Rezerviši | demo: da
- **Otkaži rezervaciju** | Otkazivanje na vreme vraća trening u paket. | iPhone, Android | Snimak: [V] Rezerviši > Otkaži | demo: da
- **Kasno otkazivanje** | Posle trenerovog roka aplikacija upozori da se trening računa. | iPhone, Android | Snimak: [V] rezervacija blizu početka | demo: da
- **Lista čekanja** | Kad je pun, klijent staje u red i dobija mesto kad se oslobodi. | iPhone, Android | Snimak: [V] Rezerviši, pun termin | demo: da
- **Skini me sa liste** | Izlazak iz reda za čekanje. | iPhone, Android | Snimak: [V] pun termin | demo: da
- **Ko dolazi** | Na grupnim terminima spisak prijavljenih, ako je trener to dozvolio. | iPhone, Android | Snimak: [V] Rezerviši > broj polaznika | demo: da

## 2.8 Ishrana

- **Plan ishrane** | Klijent vidi plan od trenera i cilj za današnji dan. | iPhone, Android | Snimak: [V] Početna > Plan ishrane | demo: da
- **Napomena trenera** | Trenerova uputstva uz plan. | iPhone, Android | Snimak: [V] Ishrana | demo: da
- **Upisano danas** | Koliko je kalorija, proteina, ugljenih hidrata i masti pojedeno, a koliko je ostalo. | iPhone, Android | Snimak: [V] Ishrana, vrh | demo: da
- **Plan obroka za danas** | Obroci po satnici, sa namirnicama i gramima. | iPhone, Android | Snimak: [V] Ishrana | demo: da
- **Dnevnik ishrane** | Klijent upisuje šta je pojeo, sa planom ili bez njega. | iPhone, Android | Snimak: [V] Ishrana > Dodaj namirnicu | demo: da
- **Traži namirnicu** | Pretraga spiska namirnica. | iPhone, Android | Snimak: [V] Dnevnik ishrane | demo: da
- **Grami ili Na komad** | Količina se unosi kako je lakše. | iPhone, Android | Snimak: [V] Dnevnik, izabrana namirnica | demo: da
- **Uz koji obrok** | Upis se vezuje za doručak, ručak ili drugi obrok. | iPhone, Android | Snimak: [V] Dnevnik, izabrana namirnica | demo: da
- **Ishrana je zaključana** | Bez važeće članarine ishrana čeka obnovu, uz dugme Piši treneru. | iPhone, Android | Snimak: [V -zakljucano] Ishrana | demo: da

## 2.9 Napredak

- **Tvoj napredak** | Treninzi, niz dana, težina i rekordi na jednom ekranu. | iPhone, Android | Snimak: [V] jezičak Napredak | demo: da
- **Statistike: Treninzi i Telo** | Dva jezička za rezultate u sali i promene tela. | iPhone, Android | Snimak: [V] Napredak, vrh | demo: da
- **Dana u nizu** | Trenutni i najduži niz treninga. | iPhone, Android | Snimak: [V] Napredak | demo: da
- **Aktivnost: poslednjih 8 nedelja** | Grafik treninga po nedeljama, sa prosekom. | iPhone, Android | Snimak: [V] Napredak | demo: da
- **Lični rekordi** | Spisak najboljih rezultata po vežbi, sa procenom maksimuma. | iPhone, Android | Snimak: [V] Napredak | demo: da
- **Mesec u brojkama** | Klijentov prošli mesec kao niz slika za Instagram. | iPhone, Android | Snimak: [V] Napredak > Podeli mesec | demo: da
- **Merenja** | Težina i obimi kroz vreme, u tabeli. | iPhone, Android | Snimak: [V] Napredak, Telo | demo: da
- **Novo merenje** | Težina, grudi, ruke, struk, gluteus, butine i procenat masti. | iPhone, Android | Snimak: [V] Telo > Novo merenje | demo: da
- **BMI** | Odnos težine i visine računa se sam. | iPhone, Android | Snimak: [V] Novo merenje | demo: da
- **Tabela poređenja** | Pokazuje šta je palo, a šta poraslo, zeleno kad ide ka cilju. | iPhone, Android | Snimak: [V] Telo, tabela | demo: da
- **Svi unosi i Uporedi** | Bilo koja dva merenja mogu da se porede. | iPhone, Android | Snimak: [V] Telo > Svi unosi | demo: da
- **Izmena i brisanje merenja** | Pogrešan unos se ispravlja ili briše. | iPhone, Android | Snimak: [V] Svi unosi > unos | demo: da
- **Fotografije napretka** | Slike tela kroz vreme, slikane kamerom ili iz galerije. | iPhone, Android | Snimak: pravi nalog sa fotografijama, demo ih nema | demo: ne
- **Privatno ili Podeljeno** | Fotografija je privatna dok je klijent sam ne podeli sa trenerom. | iPhone, Android | Snimak: pravi nalog sa fotografijama | demo: ne
- **Pre i sad** | Dve fotografije jedna pored druge. | iPhone, Android | Snimak: pravi nalog sa bar dve fotografije | demo: ne
- **Podeli pre i posle** | Poređenje postaje slika za Instagram. | iPhone, Android | Snimak: [T] `-ekran podeli-preposle` pokazuje istu karticu | demo: da

## 2.10 Članarina

- **Tvoja članarina** | Digitalna članska kartica sa preostalim treninzima i datumom važenja. | iPhone, Android | Snimak: [V] jezičak Članarina | demo: da
- **Članarina je istekla** | Ekran odmah nudi pakete za produženje. | iPhone, Android | Snimak: [V -istekla] Članarina | demo: da
- **Iskoristio si sve treninge** | Poruka kad je paket potrošen pre datuma isteka. | iPhone, Android | Snimak: pravi nalog sa potrošenim paketom | demo: ne
- **Paketi** | Trenerov cenovnik sa cenom po treningu. | iPhone, Android | Snimak: [V] Članarina, Paketi | demo: da
- **Izaberi paket: Keš lično** | Klijent plaća treneru, a članarina kreće kad je on potvrdi. | iPhone, Android | Snimak: [V] Paket > Izaberi | demo: da
- **Izaberi paket: Na račun** | Klijent uplaćuje na trenerov račun. | iPhone, Android | Snimak: [V] Paket > Izaberi > Na račun | demo: da
- **Uplatnica sa IPS QR kodom** | Klijent skenira kod u aplikaciji svoje banke i svi podaci se sami popune. | iPhone, Android | Snimak: [V] Na račun, Podaci za uplatu | demo: da
- **Kopiraj podatke za uplatu** | Račun, iznos, model i poziv na broj kopiraju se dodirom. | iPhone, Android | Snimak: [V] Podaci za uplatu | demo: da
- **Tvoji zahtevi** | Stanje poslatog zahteva: čeka potvrdu ili odbijen. | iPhone, Android | Snimak: [V] Članarina, posle slanja zahteva | demo: da
- **Otkaži zahtev** | Klijent povlači zahtev dok ga trener nije potvrdio. | iPhone, Android | Snimak: [V] Tvoji zahtevi | demo: da
- **Zaključan pristup** | Bez važeće članarine treninzi i ishrana čekaju, a poruke treneru i dalje rade. | iPhone, Android | Snimak: [V -zakljucano] | demo: da

## 2.11 Poruke, profil i podrška

- **Poruke sa trenerom** | Direktan čet u aplikaciji, trener dobija obaveštenje. | iPhone, Android | Snimak: [V] Profil > Poruka | demo: da
- **Brzi odgovori vežbača** | Stižem, Kasnim 10 min, Imam pitanje, Hvala. | iPhone, Android | Snimak: [V] Poruke, iznad polja | demo: da
- **Pozovi trenera** | Telefonski poziv iz četa. | iPhone, Android | Snimak: [V] Poruke, zaglavlje | demo: da
- **Tvoj profil** | Cilj, broj treninga, niz dana i trener. | iPhone, Android | Snimak: [V] Početna > slika profila | demo: da
- **Uredi podatke** | Ime, telefon, slika, cilj, visina, težina, godište, pol. | iPhone, Android | Snimak: [V] Profil > Uredi podatke | demo: da
- **Cilj vežbača** | Mršavljenje, masa, izdržljivost, mobilnost ili opšte stanje. | iPhone, Android | Snimak: [V] Uredi podatke | demo: da
- **Beleške za trenera** | Klijent sam upisuje povrede, alergije i ograničenja. | iPhone, Android | Snimak: [V] Uredi podatke | demo: da
- **Zdravstveni podaci** | Koraci, kalorije, puls i treninzi sa sata za poslednjih 30 dana. | iPhone, Android | Snimak: [V] Profil > Zdravstveni podaci | demo: da
- **Povuci sa sata** | Ručno osvežavanje podataka sa sata i telefona. | iPhone, Android | Snimak: [V] Zdravstveni podaci | demo: da
- **Trening sa sata: detalj** | Trčanje, hodanje, bicikl, HIIT, joga, plivanje ili snaga, sa pulsom i zonama. | iPhone, Android | Snimak: [V] Zdravstveni podaci > trening | demo: da
- **Podrška** | Čet sa FitLink timom, odgovor stiže i kao obaveštenje. | iPhone, Android | Snimak: [V] Profil > Podrška | demo: da
- **Pregled aplikacije** | Ponovo otvara vodič kroz ekrane. | iPhone, Android | Snimak: [V] Profil, Pomoć | demo: da

# 3. SAT (Apple Watch)

Aplikacija za sat postoji samo za Apple Watch. Za Android satove (Wear OS) aplikacije nema.

## 3.1 Sat: vežbač

- **Početni ekran na satu** | Sledeći trening i stanje veze sa telefonom. | sat | Snimak: [S pocetni] | demo: da
- **Uloguj se na iPhone-u** | Sat sam preuzme nalog sa telefona. | sat | Snimak: [S nalog] | demo: da
- **Izbor treninga** | Klijent bira dan programa ili slobodan trening. | sat | Snimak: [S izbor] | demo: da
- **Pokrećem** | Kratak ekran dok trening kreće. | sat | Snimak: [S pokretanje] | demo: da
- **Serija na satu** | Vežba, serija, težina i ponavljanja, na ruci. | sat | Snimak: [S set] | demo: da
- **Brojčanik na satu** | Kilaža i ponavljanja se unose velikim tasterima na satu. | sat | Snimak: [S brojcanik] | demo: da
- **2× kg na satu** | Težina po ruci za vežbe sa bučicama. | sat | Snimak: [S set-ruci] i [S brojcanik-ruci] | demo: da
- **Superset na satu** | Sat vodi kroz spojene vežbe. | sat | Snimak: [S superset] | demo: da
- **Kardio na satu** | Vežba na vreme, a minuti se podešavaju krunom sata. | sat | Snimak: [S kardio] | demo: da
- **Nacrt serije sa telefona** | Brojke ukucane na telefonu odmah se pojave na satu. | sat, iPhone | Snimak: [S set-nacrt] | demo: da
- **Pauza na satu** | Odbrojavanje odmora, sledeća serija i puls. | sat | Snimak: [S pauza] | demo: da
- **Dodaj 30 s i Dalje** | Produženje ili preskakanje odmora sa ruke. | sat | Snimak: [S pauza] | demo: da
- **Zone: lestvica** | Prikaz pet stepena napora kao lestvica. | sat | Snimak: [S lestvica] | demo: da
- **Zone: traka** | Isti podaci kao vodoravna traka. | sat | Snimak: [S traka] | demo: da
- **Zone: prsten** | Isti podaci kao krug oko pulsa. | sat | Snimak: [S prsten] | demo: da
- **Zone: tabla** | Puls, prosek, kalorije i vreme kao tabla sa brojkama. | sat | Snimak: [S tabla] | demo: da
- **Slobodan trening na satu** | Štoperica, puls i kalorije, bez plana. | sat | Snimak: [S slobodan] | demo: da
- **Poruka od trenera na satu** | Trenerova poruka stiže klijentu na ruku, usred serije. | sat | Snimak: [S poruka] | demo: da
- **Rad bez veze** | Serije čekaju u redu i šalju se čim se veza vrati. | sat | Snimak: [S bezveze] | demo: da
- **Bravo! Trening završen** | Završni ekran na satu. | sat | Snimak: [S kraj] | demo: da
- **Jedan trening, dva uređaja** | Sat i telefon vode isti trening, pa klijent može da pređe sa jednog na drugi. | sat, iPhone | Snimak: [V] telefon + [S set] jedan pored drugog | demo: da
- **Čuvanje u Apple Health** | Trening sa sata se upisuje u zdravstvene podatke na telefonu. | sat, iPhone | Snimak: aplikacija Zdravlje na pravom telefonu | demo: ne

## 3.2 Sat: trener

- **Uživo na satu** | Spisak ko trenira, sa pulsom i kalorijama. | sat | Snimak: [S t-uzivo] | demo: da
- **Vežbač na satu** | Serija, puls i zona jednog klijenta, sa dugmetom Poruka. | sat | Snimak: [S t-p-vezbac] | demo: da
- **Brza poruka sa sata** | Bravo samo tako, Smanji tempo, Odmori 30s, stiže na sat vežbača. | sat | Snimak: [S t-p-poruka] | demo: da
- **Upozorenje: Zona 5** | Sat trenera zavibrira kad je klijent na najvišem naporu. | sat | Snimak: [S t-p-puls] | demo: da
- **Trening još traje** | Upozorenje na zaboravljen trening, sa dugmetom Zaustavi. | sat | Snimak: [S t-p-zaborav] i [S t-p-dugo] | demo: da
- **Danas na satu** | Današnji termini i zahtevi za članarinu. | sat | Snimak: [S t-p-danas] | demo: da
- **Termin na satu** | Ko dolazi na izabrani termin, pojedinačni ili grupni. | sat | Snimak: [S t-p-termin] i [S t-p-grupa] | demo: da
- **Zahtev za članarinu na satu** | Trener potvrđuje ili odbija uplatu sa ruke. | sat | Snimak: [S t-p-zahtev] | demo: da
- **Pretplata je istekla** | Sat upućuje trenera da otvori aplikaciju na telefonu. | sat | Snimak: [S t-pretplata] | demo: da

## 3.3 Zaključan ekran telefona

- **Kartica treninga na zaključanom ekranu** | Vežba, serija, puls i kalorije vide se bez otključavanja. Na Androidu je to stalno obaveštenje. | iPhone, Android | Snimak: pravi uređaj, demo je namerno ne pali | demo: ne
- **Odmor na zaključanom ekranu** | Odbrojavanje i sledeća serija. | iPhone, Android | Snimak: pravi uređaj | demo: ne
- **Kardio i slobodan trening na zaključanom ekranu** | Vreme, puls i kalorije. | iPhone, Android | Snimak: pravi uređaj | demo: ne
- **Dynamic Island** | Isti podaci u ostrvu na vrhu novijih iPhone-a. | iPhone | Snimak: pravi uređaj | demo: ne
- **Kartica trenera na zaključanom ekranu** | Do tri klijenta sa pulsom i odmorom, ostali kao i još N. Na Androidu je to stalno obaveštenje. | iPhone, Android | Snimak: [T] Profil trenera, prekidač Ko trenira na zaključanom ekranu, pa LOCK | demo: da

# 4. UREĐAJI

Trening radi i bez ikakvog uređaja. Puls je dodatak, a trener ga vidi uživo.

## 4.1 Povezivanje

- **Povezani uređaji** | Jedan ekran za sve što može da šalje puls. | iPhone, Android | Snimak: [V] Profil > Povezani uređaji | demo: da
- **Apple Watch** | Puna aplikacija na satu, a trening se pali i na satu kad krene na telefonu. | iPhone, sat | Snimak: [V] Povezani uređaji | demo: da
- **Senzor pulsa** | Bluetooth traka za grudi, narukvica ili sat koji emituje puls. | iPhone, Android | Snimak: [V] Povezani uređaji > Senzor pulsa | demo: da
- **Huawei sat** | Modeli Watch GT, Watch Fit i slični, preko opcije HR Data Broadcasts. Ako opcije nema u meniju, taj model nije podržan. | iPhone, Android | Snimak: [V] Povezani uređaji > Huawei sat | demo: da
- **Garmin sat** | Venu, Vivoactive, Forerunner, Fenix, Epix, Enduro, Tactix, Instinct, preko opcije Broadcast Heart Rate. | iPhone, Android | Snimak: [V] Povezani uređaji > Garmin sat | demo: da
- **Uputstvo: Garmin, Venu 4, Vivoactive 6, Forerunner 165, 255, 265, 570, 955, 965, 970, Fenix 8, Fenix E** | Tačan put kroz meni sata za ove modele. | iPhone, Android | Snimak: Garmin sat, Gde je na tvom modelu | demo: da
- **Uputstvo: Garmin, Venu 3, Vivoactive 5** | Tačan put kroz meni za ove modele. | iPhone, Android | Snimak: Garmin sat, Gde je na tvom modelu | demo: da
- **Uputstvo: Garmin, Fenix 7 i stariji, Epix, Enduro, Tactix, Instinct 2 i 3, Instinct Crossover** | Tačan put kroz meni za ove modele. | iPhone, Android | Snimak: Garmin sat, Gde je na tvom modelu | demo: da
- **Uputstvo: Garmin, Venu 2, Venu Sq, Vivoactive 4 i stariji** | Tačan put kroz meni za ove modele. | iPhone, Android | Snimak: Garmin sat, Gde je na tvom modelu | demo: da
- **Narukvica koja meri na komandu (HSK)** | Jeftina narukvica bez standardnog pulsa radi jer je aplikacija sama pita za merenje. | iPhone, Android | Snimak: pravi uređaj | demo: ne
- **Traži uređaje** | Telefon pronađe uređaje u blizini i prikaže ih sa jačinom signala. | iPhone, Android | Snimak: pravi uređaj, simulator nema Bluetooth | demo: ne
- **Prikaži samo uređaje sa pulsom** | Spisak se sužava na one koji stvarno šalju puls. | iPhone, Android | Snimak: pravi uređaj | demo: ne
- **Zapamćen uređaj i Zaboravi** | Uređaj se pamti i sledeći put se povezuje sam. | iPhone, Android | Snimak: pravi uređaj | demo: ne
- **Baterija uređaja** | Aplikacija pokazuje stanje baterije trake ili sata, kad ga uređaj javlja. | iPhone, Android | Snimak: [V -traka] Ekran treninga | demo: da
- **Ne javljaju se svi** | Pre treninga aplikacija kaže koji sačuvani uređaj se ne javlja. | iPhone, Android | Snimak: pravi uređaj | demo: ne
- **Pokreni bez uređaja i Ne pitaj me više** | Trening može da krene i bez sata ili trake. | iPhone, Android | Snimak: [V -preTreninga] Počni trening, list Poveži uređaj | demo: da
- **Zdravlje (Apple Health)** | Čita puls, kalorije, korake, distancu i puls u mirovanju. | iPhone | Snimak: [V] Povezani uređaji, Zdravlje | demo: da
- **Zdravlje (Health Connect)** | Isto na Androidu, preko Google Health Connect-a. | Android | Snimak: Android, Profil > Povezani uređaji | demo: ne
- **Rad u pozadini** | Android uputstvo po proizvođaču telefona, da telefon ne prekine puls dok je zaključan. | Android | Snimak: Android, Povezani uređaji > Rad u pozadini | demo: ne
- **Dijagnostika: Šta uređaj šalje** | Kad se neki sat neće povezati, aplikacija snimi šta on šalje. | iPhone, Android | Snimak: Senzor pulsa > Uređaj neće da se poveže? | demo: da
- **Dijagnostika: izveštaj** | Rezultat snimanja koji se kopira i šalje podršci. | iPhone, Android | Snimak: pravi uređaj | demo: ne

# 5. WEB NA RAČUNARU

Trener se prijavljuje istim nalogom na `fitlink.rs/dashboard` i radi sa istim podacima kao na telefonu. Demo režim za web ne postoji, pa snimci traže probni trenerski nalog bez pravih klijenata.

## 5.1 Okvir

- **Prijava na fitlink.rs/dashboard** | Isti nalog i isti podaci kao u aplikaciji. | web | Snimak: [W /auth] | demo: ne
- **Bočni meni** | Šest celina: Pregled, Raspored, Sadržaj, Poslovanje, Komunikacija, Nalog. | web | Snimak: [W /trener] levo | demo: ne
- **Brojevi u meniju** | Pored Uživo, Uplate i Poruke stoji koliko ih čeka. | web | Snimak: [W /trener] levo | demo: ne

## 5.2 Pregled

- **Početna na računaru** | Ceo studio na širokom ekranu: današnji raspored, ko trenira, zahtevi i prečice. | web | Snimak: [W /trener] | demo: ne
- **Uredi početnu na računaru** | Delovi se prevlače mišem i sakrivaju, a raspored ostaje na nalogu. | web | Snimak: [W /trener], Uredi početnu | demo: ne
- **Uživo na računaru** | Velika kontrolna tabla svih koji treniraju. | web | Snimak: [W /trener/uzivo] | demo: ne
- **Filter: Svi, Vežba, Odmor** | Trener bira koga gleda. | web | Snimak: [W /trener/uzivo], vrh | demo: ne
- **Vežbači po zonama pulsa** | Raspodela klijenata po stepenu napora. | web | Snimak: [W /trener/uzivo] | demo: ne
- **Prosečan puls u sali** | Jedna brojka za celu grupu koja trenira. | web | Snimak: [W /trener/uzivo] | demo: ne
- **Kriva pulsa u spisku** | Mali grafik pulsa pored svakog klijenta. | web | Snimak: [W /trener/uzivo] | demo: ne
- **Detalj pored spiska** | Klikom na klijenta detalj se otvara desno, a spisak ostaje vidljiv. | web | Snimak: [W /trener/uzivo] | demo: ne
- **Obaveštenje svima sa Uživo** | Poruka svim klijentima direktno sa table. | web | Snimak: [W /trener/uzivo], gore desno | demo: ne
- **Ceo trening uživo** | Isti alati kao na telefonu: serije, redosled, superset, zamena vežbe, poruke. | web | Snimak: [W /trener/vezbac/ID/live] | demo: ne
- **Vežbači na računaru** | Spisak sa filterima, redovnošću i pozivnicama. | web | Snimak: [W /trener/vezbaci] | demo: ne
- **Profil vežbača na računaru** | Sve o klijentu u više kolona. | web | Snimak: [W /trener/vezbaci/ID] | demo: ne
- **Poslednji rekordi i treninzi** | Na profilu odmah spremno za deljenje kao slika. | web | Snimak: [W /trener/vezbaci/ID] | demo: ne
- **Grafici klijenta** | Volumen poslednjih treninga, prosečan puls i trajanje za 30 dana. | web | Snimak: [W /trener/vezbaci/ID] | demo: ne

## 5.3 Raspored

- **Kalendar na računaru** | Mesec i dan zajedno, sa listanjem napred i nazad. | web | Snimak: [W /trener/kalendar] | demo: ne
- **Upis u termin na računaru** | Klijent ili gost se upisuje iz detalja termina. | web | Snimak: [W /trener/kalendar], termin | demo: ne
- **Termini na računaru** | Nedeljna mreža u kojoj klik na polje dodaje ili sklanja vrstu treninga. | web | Snimak: [W /trener/termini] | demo: ne

## 5.4 Sadržaj

- **Biblioteka vežbi na računaru** | Pretraga i filteri sa velikim prikazom vežbe. | web | Snimak: [W /trener/biblioteka] | demo: ne
- **Nova vežba sa video linkom** | Prima YouTube, Vimeo ili direktan .mp4 link. | web | Snimak: [W /trener/biblioteka], Nova vežba | demo: ne
- **Programi treninga na računaru** | Lista programa sa udelom mišića. | web | Snimak: [W /trener/programi] | demo: ne
- **Uređivač programa na računaru** | Dani, vežbe, serije i tipovi serija na širokom ekranu. | web | Snimak: [W /trener/programi/ID] | demo: ne
- **Planovi ishrane na računaru** | Lista planova sa kalorijama. | web | Snimak: [W /trener/ishrana] | demo: ne
- **Uređivač ishrane na računaru** | Dani, obroci, namirnice i nedeljni raspored, uz promenu redosleda namirnica. | web | Snimak: [W /trener/ishrana/ID] | demo: ne

## 5.5 Poslovanje

- **Finansije na računaru** | Prihod po mesecima, raspodela po paketima, najbolji klijenti i članarine na isteku. | web | Snimak: [W /trener/finansije] | demo: ne
- **Paketi članarina na računaru** | Cenovnik sa cenom po treningu. | web | Snimak: [W /trener/paketi] | demo: ne
- **Uplate na računaru** | Zahtevi na čekanju i tabela članarina sa filterima i aktivnošću za 30 dana. | web | Snimak: [W /trener/uplate] | demo: ne

## 5.6 Komunikacija

- **Poruke na računaru** | Spisak razgovora levo, otvoren čet desno. | web | Snimak: [W /trener/chat] | demo: ne
- **Obaveštenja na računaru** | Sve što se desilo kod klijenata. | web | Snimak: [W /trener/notifikacije] | demo: ne
- **Podešavanja obaveštenja na računaru** | Trener bira šta mu stiže. | web | Snimak: [W /trener/podesavanja-obavestenja] | demo: ne
- **Javi se vežbačima na računaru** | Isti spisak onih koji su prestali da dolaze. | web | Snimak: [W /trener/javi-se] | demo: ne
- **Objave na računaru** | Pravljenje slika za Instagram, sa velikim pregledom kartice. | web | Snimak: [W /trener/objave] | demo: ne
- **Slika sa računara** | Fotografija za karticu bira se iz fajlova na računaru. | web | Snimak: [W /trener/objave], stil Foto | demo: ne
- **Podsetnici na računaru** | Podešavanje podsetnika za trenera. | web | Snimak: [W /trener/podsetnici] | demo: ne
- **Podsetnici za klijente na računaru** | Podešavanje šta klijentima stiže. | web | Snimak: [W /trener/podsetnici-klijenti] | demo: ne
- **Podrška na računaru** | Čet sa FitLink timom. | web | Snimak: [W /trener/podrska] | demo: ne

## 5.7 Nalog

- **Profil na računaru** | Studio, kontakt, specijalnosti, račun za uplate, pravila otkazivanja i javna stranica. | web | Snimak: [W /trener/profil] | demo: ne
- **Javna stranica trenera** | Stranica koju vidi bilo ko: o treneru, specijalnosti, paketi i dugme za prijavu. | web | Snimak: `fitlink.rs/t/ime-trenera` | demo: ne

# 6. OBAVEŠTENJA I MEJLOVI

## 6.1 Obaveštenja koja stižu treneru

- **Notifikacije trenera** | Spisak svih dešavanja, po danima, sa dugmetom koje vodi na pravo mesto. | iPhone, Android, web | Snimak: [T] Početna, ikona zvona | demo: da
- **Rezervacija** | Klijent je rezervisao termin. | iPhone, Android, web | Snimak: [T] Notifikacije | demo: da
- **Otkazivanje** | Klijent je otkazao termin. | iPhone, Android, web | Snimak: [T] Notifikacije | demo: da
- **Lista čekanja (trener)** | Klijent se prijavio na listu čekanja. | iPhone, Android, web | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Završen trening** | Klijent je završio trening, sa ulazom u detalj. | iPhone, Android, web | Snimak: [T] Notifikacije | demo: da
- **Lični rekord** | Klijent je oborio rekord, javlja se kad se trening završi, iz konačnih brojki. | iPhone, Android, web | Snimak: [T] Notifikacije | demo: da
- **Poruka vežbača** | Nova poruka u četu. | iPhone, Android, web | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Zahtev za članarinu** | Klijent je izabrao paket i čeka potvrdu. | iPhone, Android, web | Snimak: [T] Notifikacije | demo: da
- **Vežbač potvrdio uplatu** | Klijent javlja da je platio. | iPhone, Android, web | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Istekla članarina** | Klijentu je istekla članarina. | iPhone, Android, web | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **FitLink pretplata** | Trenerova pretplata uskoro ističe. | iPhone, Android, web | Snimak: pravi nalog pred istek | demo: ne
- **Pretplata istekla** | Trenerova pretplata je istekla. | iPhone, Android, web | Snimak: pravi nalog posle isteka | demo: ne
- **Plaćanje pretplate nije prošlo** | Kartica nije prošla pri naplati. | iPhone, Android, web | Snimak: pravi nalog | demo: ne
- **Podsetnik za termin** | Javlja se pre termina, sa imenima ko dolazi. | iPhone, Android, web | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Pregled dana** | Jutarnji pregled današnjih termina. | iPhone, Android, web | Snimak: [T] Notifikacije | demo: da
- **Sutrašnji termini** | Večernji pregled za sledeći dan. | iPhone, Android, web | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne

## 6.2 Šta trener želi da mu stiže

- **Šta ti stiže** | Svaka vrsta obaveštenja ima svoj prekidač. | iPhone, Android, web | Snimak: [T] Notifikacije > podešavanja | demo: da
- **Prekidači: Nova rezervacija, Otkazan termin, Lista čekanja** | Obaveštenja o terminima. | iPhone, Android, web | Snimak: [T] Šta ti stiže | demo: da
- **Prekidači: Završen trening, Novi lični rekord** | Obaveštenja o treninzima. | iPhone, Android, web | Snimak: [T] Šta ti stiže | demo: da
- **Prekidač: Nova poruka** | Obaveštenja o porukama. | iPhone, Android, web | Snimak: [T] Šta ti stiže | demo: da
- **Prekidači: Zahtev za članarinu, Potvrđena uplata, Istekla članarina** | Obaveštenja o novcu. | iPhone, Android, web | Snimak: [T] Šta ti stiže | demo: da

## 6.3 Podsetnici za trenera

- **Podsetnici za termine** | Trener bira kada i kako ga aplikacija podseća na termine. | iPhone, Android, web | Snimak: [T] Profil > Podsetnici za termine | demo: da
- **Podsetnik pred termin** | Prekidač za podsetnike pre svakog termina. | iPhone, Android, web | Snimak: [T] Podsetnici | demo: da
- **Koliko ranije** | 5, 10, 15, 30, 45, 60 ili 120 minuta, ili svoje vreme, do tri podsetnika. | iPhone, Android, web | Snimak: [T] Podsetnici | demo: da
- **Jedna za sve** | Svi koji počinju u isto vreme stižu u jednom obaveštenju. | iPhone, Android, web | Snimak: [T] Podsetnici, Kako da stiže | demo: da
- **Po terminu** | Posebno obaveštenje za svaku vrstu treninga. | iPhone, Android, web | Snimak: [T] Podsetnici, Kako da stiže | demo: da
- **Napomene o klijentu** | U podsetniku piše ko nije platio, kome ističe i ko dolazi prvi put. | iPhone, Android, web | Snimak: [T] Podsetnici, U podsetniku | demo: da
- **Za koje treninge** | Podsetnici se pale ili gase po vrsti treninga. | iPhone, Android, web | Snimak: [T] Podsetnici | demo: da
- **Jutarnji pregled** | Koliko termina trener ima danas i ko je prvi, u sat koji izabere. | iPhone, Android, web | Snimak: [T] Podsetnici, Pregled dana | demo: da
- **Večernji pregled za sutra** | Sutrašnji termini, da isplanira dan. | iPhone, Android, web | Snimak: [T] Podsetnici, Pregled dana | demo: da
- **Ovako stiže** | Živ primer kako će podsetnik izgledati. | iPhone, Android, web | Snimak: [T] Podsetnici, vrh | demo: da

## 6.4 Podsetnici za klijente

- **Šalji podsetnike klijentima** | Jedan prekidač za sve klijente. | iPhone, Android, web | Snimak: [T] Profil > Podsetnici za klijente | demo: da
- **Pred termin (klijenti)** | Podsetnik određeni broj minuta ili sati pre treninga, najviše tri. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente | demo: da
- **Dan pre u isto vreme** | Za termin u 18:00, podsetnik dan ranije u 18:00. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente | demo: da
- **Veče pre** | Podsetnik dan ranije, u izabrano vreme. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente | demo: da
- **Ujutru na dan termina** | Podsetnik istog dana, u izabrano vreme. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente | demo: da
- **Rok za otkazivanje u podsetniku** | Klijent vidi do kad može da otkaže bez gubitka treninga. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente | demo: da
- **Poruka klijentima** | Trenerov tekst na kraju svakog podsetnika, do 140 znakova. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente | demo: da
- **Za koje treninge (klijenti)** | Podsetnici po vrsti treninga. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente | demo: da
- **Ovako stiže vežbaču** | Primer podsetnika koji klijent dobija. | iPhone, Android, web | Snimak: [T] Podsetnici za klijente, vrh | demo: da

## 6.5 Obaveštenja koja stižu vežbaču

- **Notifikacije vežbača** | Spisak po danima, a svako obaveštenje vodi na pravo mesto. | iPhone, Android | Snimak: [V] Početna, ikona zvona | demo: da
- **Sledeći trening** | Na vrhu spiska stoji kartica sa sledećim terminom. | iPhone, Android | Snimak: [V] Notifikacije | demo: da
- **Uključi obaveštenja** | Poziv da se obaveštenja uključe ako su ugašena na telefonu. | iPhone, Android | Snimak: telefon sa isključenim obaveštenjima | demo: ne
- **Nov program** | Trener je dodelio program. | iPhone, Android | Snimak: [V] Notifikacije | demo: da
- **Plan ishrane (obaveštenje)** | Trener je dodelio plan ishrane. | iPhone, Android | Snimak: [V] Notifikacije | demo: da
- **Poruka trenera** | Nova poruka u četu. | iPhone, Android | Snimak: [V] Notifikacije | demo: da
- **Obaveštenje od trenera** | Poruka koju je trener poslao svima. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Članarina ističe** | Tri dana pre isteka, pa na dan isteka. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Članarina istekla** | Javlja se kad članarina prođe, a trener dobija isto obaveštenje. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Potrošen paket** | Paket nema više slobodnih treninga, a klijent se poziva da uzme novi. | iPhone, Android | Snimak: pravi nalog | demo: ne
- **Članarina aktivirana** | Trener je potvrdio uplatu. | iPhone, Android | Snimak: [V] Notifikacije | demo: da
- **Zahtev odbijen** | Trener nije potvrdio zahtev. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Termin otkazan** | Trener je otkazao termin. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Upisan na termin** | Trener je upisao klijenta na termin. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Lista čekanja: oslobodilo se mesto** | Klijent je dobio mesto u terminu. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne
- **Podsetnik za trening** | Stiže kako je trener podesio. | iPhone, Android | Snimak: [V] Notifikacije | demo: da
- **Trening još traje** | Podsetnik klijentu da završi trening koji je ostao upaljen. | iPhone, Android | Snimak: pravi nalog, ovog primera nema u demo spisku | demo: ne

## 6.6 Mejlovi vežbaču

- **Pozivnica** | Mejl od trenera sa šestocifrenim kodom, važi sedam dana. | mejl | Snimak: [T] Pozovi novog vežbača, Primer mejla | demo: da
- **Tvoja članarina je aktivna** | Potvrda sa planom, brojem treninga i datumom važenja. | mejl | Snimak: pravi mejl ili pregled iz funkcije `send-app-email` | demo: ne
- **Članarina ti ističe** | Jedan mejl u poslednja tri dana pre isteka, sa brojem preostalih dana. | mejl | Snimak: pravi mejl | demo: ne
- **Obaveštenje od trenera mejlom** | Ono što trener pošalje svima stiže i na mejl. | mejl | Snimak: pravi mejl | demo: ne

## 6.7 Mejlovi treneru

- **Potvrda naloga** | Link kojim trener aktivira nalog. | mejl | Snimak: `supabase/templates/confirm-sign-up.html` | demo: ne
- **Kod za novu lozinku** | Kod za promenu zaboravljene lozinke. | mejl | Snimak: `supabase/templates/reset-password.html` | demo: ne
- **Tvojih 30 dana je počelo** | Dobrodošlica kad počne proba. | mejl | Snimak: `design/mejlovi/proba/pregled-1-dobrodoslica.png` | demo: ne
- **Još 7 dana probe** | Podsetnik sedam dana pred kraj, sa dve verzije, za trenera sa klijentima i bez njih. | mejl | Snimak: `design/mejlovi/proba/pregled-2-proba7.png` i `pregled-2b-proba7-bez-klijenata.png` | demo: ne
- **Proba ističe za 3 dana** | Podsetnik tri dana pred kraj. | mejl | Snimak: `design/mejlovi/proba/pregled-3-proba3.png` | demo: ne
- **Proba ističe danas** | Poslednji dan probe. | mejl | Snimak: `design/mejlovi/proba/pregled-4-proba-danas.png` | demo: ne
- **Proba je istekla, tvoji podaci su sačuvani** | Dan posle kraja, podaci ostaju. | mejl | Snimak: `design/mejlovi/proba/pregled-5-proba-istekla.png` | demo: ne
- **Pretplata je aktivna** | Potvrda posle plaćanja, sa pregledom svega što trener dobija. | mejl | Snimak: `design/mejlovi/proba/pregled-6-pretplata-aktivna.png` | demo: ne
- **FitLink pretplata ističe** | Podsetnik treneru pred istek pretplate. | mejl | Snimak: pravi mejl | demo: ne
- **FitLink pretplata je istekla** | Mejl posle isteka pretplate. | mejl | Snimak: pravi mejl | demo: ne
- **Tvoj nalog čeka još jedan korak** | Tri sata posle potvrde, trenera koji nije počeo vraća u aplikaciju. | mejl | Snimak: `design/mejlovi/povratak/pregled-1-telefon.png` | demo: ne
- **Sveska, Viber i Excel, ili jedna aplikacija** | Tri dana posle potvrde, poslednji podsetnik. | mejl | Snimak: `design/mejlovi/povratak/pregled-2-telefon.png` | demo: ne
- **Odjava od podsetnika** | Trener jednim klikom isključuje ove mejlove. | mejl, web | Snimak: `fitlink.rs/odjava` | demo: ne

# 7. PRETPLATA I NALOG

## 7.1 Nalog

- **Registruj se kao trener** | Ime, mejl, lozinka i prihvatanje uslova. | iPhone, Android | Snimak: `-demo -odjavljen` > Ja sam Trener | demo: da
- **Proveri mejl** | Ekran koji traži potvrdu naloga, sa ponovnim slanjem. | iPhone, Android, web | Snimak: `-demo -odjavljen`, registracija | demo: da
- **Uloguj se** | Prijava mejlom i lozinkom. | iPhone, Android, web | Snimak: `-demo -odjavljen` > Uloguj se | demo: da
- **Nastavi kao** | Brz povratak na poslednji nalog. | iPhone, Android | Snimak: Prijava posle odjave | demo: ne
- **Zaboravljena lozinka** | Mejl, kod, pa nova lozinka. | iPhone, Android | Snimak: Prijava > Zaboravljena? | demo: da
- **Dovrši profil (trener)** | Trener upisuje sliku, studio, grad, iskustvo, specijalnosti i tekst o sebi. | iPhone, Android | Snimak: [T -profil] | demo: da
- **Odjavi se** | Izlazak iz naloga uz potvrdu. | iPhone, Android, web | Snimak: [T] Profil, dno | demo: da
- **Obriši nalog** | Korisnik sam briše nalog iz aplikacije, uz potvrdu upisom mejla. | iPhone, Android | Snimak: [T] ili [V] Profil > Obriši nalog | demo: da
- **Brisanje naloga na sajtu** | Javna stranica sa uputstvom za brisanje naloga. | web | Snimak: `fitlink.rs/brisanje-naloga` | demo: ne
- **Politika privatnosti i Uslovi korišćenja** | Pravni dokumenti u aplikaciji i na sajtu. | iPhone, Android, web | Snimak: Profil > Uslovi i privatnost | demo: da

## 7.2 Cena i proba

- **Vežbačima besplatno** | Klijent ne plaća FitLink, plaća samo trener. | sajt | Snimak: `fitlink.rs`, odeljak Cena | demo: ne
- **Proba 30 dana bez kartice** | Počinje čim trener potvrdi nalog. | sajt, iPhone, Android | Snimak: `fitlink.rs`, odeljak Cena | demo: ne
- **Mesečna: 49 EUR** | Pretplata iz meseca u mesec. | sajt | Snimak: `fitlink.rs/pretplata` | demo: ne
- **Godišnja: 349 EUR** | Jedna uplata za godinu, oko 29 EUR mesečno, ušteda 239 EUR, uz fakturu za firmu. | sajt | Snimak: `fitlink.rs/pretplata` | demo: ne
- **Sve uključeno** | Neograničen broj vežbača, programi, ishrana, termini, čet, uživo praćenje, sat i IPS QR naplata u oba plana. | sajt | Snimak: `fitlink.rs`, odeljak Cena | demo: ne

## 7.3 Stranica pretplate

- **Stranica Trenerski nalog** | Trener na sajtu vidi stanje pretplate i šta sledi. | sajt | Snimak: `fitlink.rs/pretplata` | demo: ne
- **Izaberi plan** | Izbor mesečnog ili godišnjeg plana. | sajt | Snimak: `fitlink.rs/pretplata`, nalog na probi | demo: ne
- **Preostali dani probe ostaju** | Ko izabere plan ranije ne gubi dane probe. | sajt | Snimak: `fitlink.rs/pretplata`, nalog na probi | demo: ne
- **Plaćanje karticom preko Stripe-a** | Kartica se unosi na zaštićenom obrascu za plaćanje. | sajt | Snimak: `fitlink.rs/pretplata`, test režim | demo: ne
- **Pređi na godišnju** | Mesečni pretplatnik prelazi na godišnji plan. | sajt | Snimak: `fitlink.rs/pretplata`, mesečni nalog | demo: ne
- **Obnovi za još godinu** | Godišnji pretplatnik produžava pristup. | sajt | Snimak: `fitlink.rs/pretplata`, godišnji nalog | demo: ne
- **Otkaži pretplatu** | Pristup ostaje do kraja plaćenog perioda. | sajt | Snimak: `fitlink.rs/pretplata`, aktivan nalog | demo: ne
- **Reaktiviraj pretplatu** | Vraća otkazanu mesečnu pretplatu. | sajt | Snimak: `fitlink.rs/pretplata`, otkazan nalog | demo: ne
- **Kartice** | Dodavanje nove kartice i izbor glavne. | sajt | Snimak: `fitlink.rs/pretplata`, aktivan nalog | demo: ne
- **Fakture** | Spisak računa za preuzimanje. | sajt | Snimak: `fitlink.rs/pretplata`, aktivan nalog | demo: ne
- **FitLink na računaru** | Na stranici pretplate je prečica do kontrolne table, sa linkom za kopiranje. | sajt | Snimak: `fitlink.rs/pretplata` | demo: ne

## 7.4 Stanja pretplate

- **Stanje: Proba bez kartice** | Koliko dana probe je ostalo. | sajt, iPhone, Android | Snimak: `fitlink.rs/pretplata`, nalog na probi | demo: ne
- **Stanje: Proba sa izabranim planom** | Datum prve naplate. | sajt | Snimak: `fitlink.rs/pretplata` | demo: ne
- **Stanje: Pretplata je aktivna** | Datum sledeće naplate ili važenja. | sajt, iPhone, Android | Snimak: [T] Profil, FitLink pretplata | demo: da
- **Stanje: Naplata nije uspela** | Pristup još traje, a trener je upućen da proveri karticu. | sajt | Snimak: `fitlink.rs/pretplata` | demo: ne
- **Stanje: Pretplata je otkazana** | Pristup traje do navedenog datuma. | sajt | Snimak: `fitlink.rs/pretplata` | demo: ne
- **Stanje: Proba je istekla** | Trener bira plan da nastavi. | sajt, iPhone, Android | Snimak: `fitlink.rs/pretplata` | demo: ne
- **Stanje: Pretplata je istekla** | Bez pristupa dok se ne obnovi. | sajt, iPhone, Android | Snimak: [T -zakljucano] | demo: da
- **Stanje: Još nemaš pretplatu** | Nalog koji nikad nije pokrenuo pretplatu. | sajt, iPhone, Android | Snimak: `fitlink.rs/pretplata` | demo: ne

## 7.5 Kad pretplata nije aktivna

- **Nemaš aktivnu pretplatu** | Trener može da razgleda aplikaciju, a izmene su zaključane. | iPhone, Android, web | Snimak: [T -zakljucano] | demo: da
- **Zaključane radnje** | Potvrda uplate, dodela programa, novi paket i poziv vežbača čekaju pretplatu. | iPhone, Android, web | Snimak: [T -zakljucano], dodir na radnju | demo: da
- **Trener je neaktivan** | Klijent vidi da trener nema pretplatu i da treba da mu se javi. | iPhone, Android | Snimak: pravi nalog vežbača | demo: ne

---

# VAN PREZENTACIJE: postoji u kodu, ali nije dostupno ili nije gotovo

Ove stavke nisu u nacrtu slajdova.

- **Ambasadori** | Blok na Početnoj trenera (i na webu) broji klijente koji su doveli nove. Registracija prima `?ref=`, ali nijedan ekran u aplikacijama ni na webu ne pravi takav link, pa se blok u praksi ne puni.
- **Trenerov lični kod: nema ga na trenerovoj strani** | Vežbač može da unese kod (Imam trenerov kod), a sajt kaže da novi klijent ulazi sa tvojim kodom, ali nijedan trenerov ekran na iPhone-u, Androidu ni webu taj kod ne prikazuje. Vidi se samo u admin panelu i u linku javne stranice. Na slajdu koristiti pozivnicu mejlom i javnu stranicu, ili prvo dodati prikaz koda.
- **Uskoro: Fitbit, Polar Flow, WHOOP, Strava** | Samo natpisi na ekranu Povezani uređaji, veza ne postoji.
- **Uskoro: Wear OS** | Natpis na Androidu. Aplikacije za Android satove nema.
- **Polar, Coospo, Wahoo, Magene, Amazfit, Galaxy Watch, Xiaomi** | U kodu su samo imena po kojima trener vidi izvor pulsa. Radi samo uređaj koji emituje standardni Bluetooth puls, pa ovo nisu potvrđeni modeli. Na slajdu reći: Bluetooth traka za grudi.
- **FitPro i srodne narukvice** | Isti protokol kao HSK, ali je u kodu potvrđen samo HSK.
- **Vežbačev web** | Rute `/vezbac` postoje, ali na `fitlink.rs/dashboard` i `app.fitlink.rs` vežbač dobija samo poziv da preuzme aplikaciju.
- **Stara web aplikacija app.fitlink.rs** | Prikazuje dugmad za App Store i Google Play, a radi još samo za pozivnice i javnu stranicu.
- **Mejl Pokreni pretplatu** | Događaj `trainer_billing_intro` je u admin panelu označen kao star, zamenili su ga mejlovi probe.
- **Mejlovi za ocenu aplikacije** | Postoje samo kao dizajn u `design/mejlovi/ocena`, bez funkcije za slanje.
- **Šabloni mejla bez ekrana** | `magic-link-or-otp`, `change-email-address` i `reauthentication` postoje, ali nijedna aplikacija nema radnju koja ih pokreće.
- **Mejl adminu o novom treneru** | Interni mejl, nije opcija za korisnike.
- **Ekran U pripremi, TrakaZakljucano, KruzniTaster, TrakaDana, FlowNamirnice, EkgLinija** | Delovi koda koje nijedan ekran ne koristi.
- **Razvojni izvoz kartica (`-izvezi`)** | Pravi PNG svih kartica, radi samo u razvojnoj verziji. Korisno za pripremu slajdova, nije opcija aplikacije.
