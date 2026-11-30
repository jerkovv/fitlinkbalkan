# Skilovi po reklami (Meta, novembar 2026)

Svaka reklama je prošla isti put: tekst, dizajn, nezavisan pregled, ispravke. Kolone "Princip" i "Šablon" su ono što je za tu reklamu konkretno došlo iz skila.

| # | Naslov na slici | Tip | Princip (marketing-psychology) | Šablon (ad-creative) | Posle pregleda |
|---|---|---|---|---|---|
| 01 | Ovu poruku više ne šalješ ti | poruka | Liking / Similarity Bias | Problem / Solution | ispravljen datum |
| 02 | Ko nije platio članarinu? | kartica | Zeigarnik Effect | Problem / Solution | bez izmena |
| 03 | Kraj meseca, a zaradu sabiraš iz sveske | telefon | Hyperbolic Discounting / Present Bias | Headline Statement | bez izmena |
| 04 | Termin se popunio dok si držao trening | poruka | Availability Heuristic | Lifestyle Hero | bez izmena |
| 05 | Prazno mesto popuni lista čekanja | kartica | Loss Aversion | Problem / Solution | prerađena posle pregleda |
| 06 | “Ne mogu večeras, javljam se sutra” | tipografija | Commitment & Consistency | Headline Statement | uvećan podnaslov |
| 07 | Vidiš ko gura, a ko se štedi | telefon | Jobs to Be Done | Headline Statement | bez izmena |
| 08 | Vidiš puls svih i na zaključanom telefonu | telefon | EAST Framework (Easy, Timely) | Feature Spotlight | prerađena posle pregleda |
| 09 | “Meni Viber grupa radi posao” | pre-posle | Confirmation Bias | Challenging Your Beliefs | ujednačen naziv termina |
| 10 | Trener danju, sekretar uveče | pre-posle | Opportunity Cost | With / Without | prerađena posle pregleda |
| 11 | 4.699 vežbi sa snimkom | broj | Anchoring Effect | Stat Callout | nov naslov |
| 12 | Napiši program jednom, dodeli jednim dodirom | kartica | Activation Energy | Feature Spotlight | prerađena posle pregleda (izbačeno lažno dugme) |
| 13 | Plan ishrane složen do grama | kartica | Status-Quo Bias | Callout | bez izmena |
| 14 | Probaj 30 dana sa svojim klijentima | broj | Endowment Effect | Stat Callout | bez izmena |
| 15 | Više klijenata, ista cena | spisak | Mental Accounting | Competitor Callout | nov naslov i ekran |
| 16 | 14 dana ga nema na treningu | broj | BJ Fogg Behavior Model | Stat Callout | kartica u jednini |
| 17 | PDF u poruci ili program u aplikaciji? | telefon | Contrast Effect | Us vs. Them | razmak do dugmeta |
| 18 | Puls stiže i sa trake | sat | Regret Aversion | FAQ Card | prerađena posle pregleda (izbačen sat) |
| 19 | Ceo program kucaš palcem? | tipografija | Framing Effect | Headline Statement | ispravljen dan i množina |
| 20 | Aplikacija za trenere, cela na srpskom | spisak | Unity Principle | Callout | zamenjen ekran |

## Skilovi koji su radili na svih 20

| Faza | Skil | Šta je dao |
|---|---|---|
| Tekst | `copywriting` | Test naslova (jasno, konkretno, tačno), samo tvrdnje koje proizvod može da pokrije, zabranjeni AI oblici rečenica. |
| Tekst | `marketing-psychology` | Po jedan princip na reklamu, svih 20 različiti (vidi tabelu). |
| Tekst | `ad-creative` | Udica u prve tri reči, raspon svesti publike (ne zna za problem, zna, traži alat), Meta ograničenja dužine, naziv šablona statične reklame. |
| Tekst | `copy-editing` | Završni prolaz kroz sve tekstove. |
| Tekst | `antislop:antislop-copywriting` | Bez izmišljenih detalja, rečenica ima vršioca. |
| Dizajn | `antislop:antislop-ui` | Najviše dva izvora sjaja, jedan akcenat po slici, bez pilula i ukrasnih ikona, senka samo gde nešto lebdi. |
| Dizajn | `antislop:antislop` | Jedna žiža po slici, razlog za svaku odluku, bez izmišljenih brojki. |
| Dizajn | `ad-creative` (static-ad-templates) | Raspored po šablonu: brojka nosi kadar, naslov kao slika, pre i posle, pitanje pa odgovor. Pravilo da Meta odbija lažna sistemska obaveštenja i dugmad. |
| Pregled | `ad-creative` | Procena rizika kod Meta pregleda; po tome su prerađene 10 i 12. |
| Pregled | `copy-editing` | Prolazi "jasnoća" i "dokaži": slika mora da potvrdi naslov (uhvatilo 11, 15, 18, 20). |
| Pregled | `marketing:brand-review` | Stepeni ozbiljnosti nalaza, provera rečnika i tuđih imena. |

## Ocena skilova

**Vredi zadržati**
- `ad-creative`: najkorisniji od svih. Dao je i strukturu teksta i raspored slike, i jedini je uhvatio rizik odbijanja kod Meta.
- `copywriting` i `marketing-psychology`: nose naslove.
- `copy-editing`: koristan i za tekst i kao lektorski prolaz nad gotovom slikom.
- `antislop:antislop-ui` i `antislop:antislop`: drže dizajn pod kontrolom (doza sjaja, jedna žiža). Pola pravila je za sajtove i ne važi za sliku.

**Malo koristi za reklame**
- `marketing:brand-review`: koristan samo u pregledu.
- `antislop:antislop-layoutmobile`: bavi se prelomima sajta; uzeta samo provera na širini telefona.
- `ad-creative` referenca `meta-creative-formats.md`: rang formata, ne pomaže kad su formati već izabrani.

**Nisu pomogli**
- `antislop:antislop-human`: o pristupačnosti interfejsa.
- `anthropic-skills:meta-ads-audit`: pregleda postojeći oglasni nalog.
- `marketing:draft-content`: gura heštegove i emodžije.

**Instalirano, čeka svoj red**
- `ads` (ranije `paid-ads`): za plan kampanje, budžet i čitanje rezultata, ne za izradu slika.

## Šta nije skil, a nosi izgled
- Pravi ekrani aplikacije u telefonu (`design/motion/zajednicko/ekrani`).
- Kartice iz aplikacije napravljene u kodu (`design/motion/ava-fitlink/zajednicko/kartice.js`).
- Zvaničan logo, Poppins i Ponoć boje (`osnova/`).
- Pravila iz `UPUTSTVO.md`.
