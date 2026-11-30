# FitLink: unslop pravac

Mockupi po skill-u unslop (Damir Sokolovsky, @heydamir, CC BY 4.0). Samo prikaz, ne menja pravi sajt ni aplikaciju.

## Pravac

- **Proizvod.** Aplikacija za personalne trenere i njihove vežbače: puls i kalorije uživo, termini, članarine, programi i ishrana, na telefonu, satu i računaru. Plaća trener, vežbaču je besplatno.
- **Karakter.** Tačan, fizički, topao.
- **Svet.** Večernji termin u teretani: crni gumeni pod, tegovi sa utisnutim kilama, kreda na šipci, sat na ruci koji pokazuje puls.
- **Momenti.** (1) Puls obojen po zonama 1 do 5, gde svaka boja znači jednu zonu: grafik pulsa i spisak uživo. (2) Na glavnoj strani ploča tega od 20 kg nacrtana ciframa kilaža i pulsa, sa beleškama iz treninga zakačenim za nju.
- **Potpis.** Zonska traka: pet uskih crtica uz broj pulsa, upaljene do trenutne zone, u boji te zone. Ide samo uz puls, nigde drugde.

## Vrednosti

VLASNIK JE TRAZIO SVOJE BOJE (Ponoć iz aplikacije). Ovo vazi umesto graphite.

Neutralne (Ponoć, tamno sa ljubicastim tonom, kao iOS Tema):
- najdublja površina (sidebar) #0B0A10, pozadina #0F0D15, kartica #15121C, podignuto (aktivan red, polje) #1F1B28, jos vise #2A2535
- linija: rgba(236,228,255,.08)
- tekst: primarni #F6F3FB, sekundarni #B9B2C9, prigušen #8A83A0

Akcenat (brend ljubičasta):
- puna #7C3AED (beli tekst 5,7:1), kao tekst/ikona na tamnom #C4A2FF
- glavno dugme: brend prelaz `linear-gradient(100deg,#7C3AED,#5B4BEF)` sa belim tekstom, bez sjaja i bez obojene senke. Prelaz SAMO na glavnom dugmetu.
- akcenat ima i: izbor u meniju (podignuta povrsina + ljubicasta ikona/oznaka), jednu ključnu brojku, istaknut stubic u grafiku.
- i dalje bez prelaznog teksta, sjaja, mrlja.

(Stara graphite vrednost, ako zatreba za poredjenje: #0f0f10 / #141415 / #19191b / #232325, tekst #ededed #a1a1a6 #85858b.)

Zone pulsa (jedine boje u "momentu"): z1 #5B8DEF, z2 #4CC38A, z3 #E8C547, z4 #EE8A3C, z5 #E5484D.
Značenje: dobro #4cc38a, loše #e5484d.

Slova: Geist (interfejs, 400/500, 600 retko) + Geist Mono (brojke, meta, oznake). Google Fonts:
`https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap`
Brojke uvek `font-variant-numeric: tabular-nums`, srpski zapis (1.248, 49 EUR, 4,2%).

Ikone: lucide, 16 ili 18 px, linija 1.5, boja sekundarnog/prigušenog teksta.
`<script src="https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js"></script>` pa `lucide.createIcons({attrs:{'stroke-width':1.5}})`.

Razmak: mreža od 4 px (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128).
Uglovi: kontrole 8, kartice 14, paneli 18, uglovi unutra = spolja minus razmak.
Pokret: jedna kriva cubic-bezier(0.22, 1, 0.36, 1), 150 ms za hover, jedan ulaz na učitavanju.

## Tekst

- Srpski latinica, bez em/en crtica (samo običan hyphen), bez uzvičnika, bez emoji.
- Kratki natpisi, dugmad i naslovi bez tačke na kraju.
- Bez VELIKIH SLOVA sa razmakom; sve rečenično.
- Promena uvek sa poređenjem: "+3 vs prošle nedelje".
- Bez izmišljenih tvrdnji ("hiljade trenera"). Brojke iz pravog proizvoda: 4.699 vežbi, više od 1.000 namirnica, 49 EUR mesečno, 349 EUR godišnje, 30 dana besplatno.

## Ne

Bez prelaza boje na površinama, prelaznog teksta, sjaja, obojenih senki, mrlja, stakla, šuma, bento mreže, pulsiranja koje ne znači "uživo", pill svuda.
Uživo tačka sme da pulsira jer stvarno znači uživo.
