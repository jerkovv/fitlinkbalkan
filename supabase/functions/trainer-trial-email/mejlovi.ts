import { logoPlocica } from "../_shared/logoPlocica.ts";
// Mejlovi probe bez kartice: trener dobija 30 dana cim potvrdi nalog, a pretplatu pokrece
// na sajtu tek pred kraj probe. Redosled:
//   dobrodoslica      cim proba pocne (sta sve aplikacija radi i kako na racunaru)
//   proba7            7 dana pre kraja
//   proba3            3 dana pre kraja
//   probaDanas        na dan kraja
//   probaIstekla      dan posle kraja (poslednji o probi)
//   pretplataAktivna  kad plati (sta sve dobija i dashboard na racunaru)
// Sablon je isti kao u ostalim mejlovima: Poppins, zvanican logo kao slika, svetla kartica sa
// tamnom temom. Bez cena. Slike su pravi ekrani i zive na fitlink.rs/slike/mejl/ (landing repo).
// Pregled bez slanja: node design/mejlovi/proba/proba.cjs. Ovaj fajl ne koristi Deno, da bi ga
// pregled mogao da ucita.

export type Mejl = { tema: string; html: string };
// Linkovi jednog mejla. Kad mejl ide po rasporedu, "pretplata" vodi kroz fitlink.rs/api/mejl
// (belezi klik pa salje dalje), "piksel" belezi otvaranje, a "odjava" nosi kljuc reda iz dnevnika.
export type Veze = { odjava: string; pretplata?: string; piksel?: string };
// Sta se zna o treneru. Brojke su za vreme probe; nula znaci da toga jos nema.
export type Trener = {
  ime: string;
  kraj: Date; // poslednji dan probe
  vezbaca: number;
  treninga: number; // zavrseni treninzi njegovih vezbaca od pocetka probe
  programa: number;
  mejl?: string; // mejl naloga, da trener zna sa cim se prijavljuje
};

const SLIKE = "https://fitlink.rs/slike/mejl/";
const PRETPLATA_URL = "https://fitlink.rs/pretplata";
// Aplikacija se otvara iz prodavnice; app.fitlink.rs je stara web verzija i ne sme u mejl.
const APP_STORE = "https://apps.apple.com/rs/app/fitlink-trener-i-ve%C5%BEba%C4%8Di/id6766111046";
const GOOGLE_PLAY = "https://play.google.com/store/apps/details?id=rs.fitlink.app";
const SAJT = "https://fitlink.rs";
const DASHBOARD = "fitlink.rs/dashboard";
const LOGO_SVETLA = "https://fitlink.rs/slike/mejl-logo-svetla.png";
const LOGO_TAMNA = "https://fitlink.rs/slike/mejl-logo-tamna.png";
const FONT = "'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const LJUBICASTA = "#8a36e8";

// ---- Delovi sablona ----

const raz = (h: number) => `<div style="height:${h}px; line-height:${h}px; font-size:0;">&nbsp;</div>`;
const veza = (href: string, t: string) =>
  `<a class="t-accent" href="${href}" style="color:${LJUBICASTA}; text-decoration:none; font-weight:500;">${t}</a>`;
const dugme = (href: string, t: string) =>
  `<a href="${href}" style="display:block; text-align:center; background-color:${LJUBICASTA}; background-image:linear-gradient(135deg,#8a36e8 0%,#603dea 55%,#e84bae 100%); color:#ffffff; font-family:${FONT}; font-size:16px; font-weight:600; text-decoration:none; padding:16px 32px; border-radius:12px; box-shadow:0 8px 22px -8px rgba(138,54,232,0.5);">${t}</a>`;
// Dva dugmeta jedno pored drugog: App Store i Google Play.
const prodavnice = () => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td width="50%" style="padding-right:6px;"><a href="${APP_STORE}" style="display:block; text-align:center; background-color:${LJUBICASTA}; background-image:linear-gradient(135deg,#8a36e8 0%,#603dea 55%,#e84bae 100%); color:#ffffff; font-family:${FONT}; font-size:15px; font-weight:600; line-height:20px; text-decoration:none; padding:14px 10px; border-radius:12px;"><img src="${SLIKE}znak-apple.png" width="20" height="20" alt="" style="display:inline-block; width:20px; height:20px; border:0; vertical-align:-4px; margin-right:8px;">App Store</a></td>
    <td width="50%" style="padding-left:6px;"><a href="${GOOGLE_PLAY}" style="display:block; text-align:center; background-color:${LJUBICASTA}; background-image:linear-gradient(135deg,#8a36e8 0%,#603dea 55%,#e84bae 100%); color:#ffffff; font-family:${FONT}; font-size:15px; font-weight:600; line-height:20px; text-decoration:none; padding:14px 10px; border-radius:12px;"><img src="${SLIKE}znak-google-play.png" width="20" height="20" alt="" style="display:inline-block; width:20px; height:20px; border:0; vertical-align:-4px; margin-right:8px;">Google Play</a></td>
  </tr></table>`;
const nadnaslov = (t: string) =>
  `<div class="t-accent" style="font-size:12px; font-weight:600; letter-spacing:1.2px; text-transform:uppercase; color:${LJUBICASTA};">${t}</div>`;
const naslov = (t: string, px = 26) =>
  `<div class="t-primary" style="font-family:${FONT}; font-size:${px}px; font-weight:600; letter-spacing:-0.4px; color:#16161f; line-height:1.25;">${t}</div>`;
const tekst = (t: string) => `<div class="t-body" style="font-size:15px; color:#4b4b57; line-height:1.7;">${t}</div>`;
const sitno = (t: string) => `<div class="t-muted" style="font-size:13px; color:#8c8c99; line-height:1.6;">${t}</div>`;
const crta = () => `<div class="hairline" style="border-top:1px solid #ececf2; font-size:0; line-height:0;">&nbsp;</div>`;
const slika = (href: string, ime: string, alt: string) =>
  `<a href="${href}" style="text-decoration:none;"><img src="${SLIKE}${ime}.jpg" width="512" alt="${alt}" style="display:block; width:100%; max-width:512px; height:auto; border:0; outline:none; border-radius:16px;"></a>`;

// Par ekrana: levo sta trener pravi, desno sta klijent vidi.
const par = (href: string, ime: string, n: string, ti: string, klijent: string, alt: string) => `${slika(href, ime, alt)}
  ${raz(18)}
  <div class="t-primary" style="font-size:19px; font-weight:600; letter-spacing:-0.3px; color:#16161f; line-height:1.3;">${n}</div>
  ${raz(8)}
  <div class="t-body" style="font-size:14px; color:#4b4b57; line-height:1.65;"><span class="t-accent" style="font-weight:600; color:${LJUBICASTA};">Ti:</span> ${ti}</div>
  ${raz(6)}
  <div class="t-body" style="font-size:14px; color:#4b4b57; line-height:1.65;"><span class="t-primary" style="font-weight:600; color:#16161f;">Klijent:</span> ${klijent}</div>`;

const stavke = (niz: string[]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${niz.map((t) => `<tr>
      <td valign="top" width="26" style="padding:5px 0; font-size:15px; font-weight:600; color:#1f9d63;">&#10003;</td>
      <td valign="top" class="t-body" style="padding:5px 0; font-size:15px; color:#4b4b57; line-height:1.6;">${t}</td>
    </tr>`).join("")}
  </table>`;

// Numerisani koraci u sivom okviru.
const koraci = (niz: [string, string][]) => `<table role="presentation" class="panel" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f6fa; border:1px solid #e8e8f0; border-radius:14px;">
    ${niz.map(([n, t], i) => `<tr>
      <td valign="top" width="44" class="${i ? "hairline" : ""}" style="padding:16px 0 16px 18px; ${i ? "border-top:1px solid #e8e8f0;" : ""}">
        <div class="krug" style="width:28px; height:28px; border-radius:14px; background-color:#efe6fd; color:${LJUBICASTA}; font-size:13px; font-weight:600; line-height:28px; text-align:center;">${i + 1}</div>
      </td>
      <td valign="top" class="${i ? "hairline" : ""}" style="padding:16px 18px 16px 12px; ${i ? "border-top:1px solid #e8e8f0;" : ""}">
        <div class="t-primary" style="font-size:15px; font-weight:600; color:#16161f; line-height:1.35;">${n}</div>
        <div class="t-muted" style="font-size:13px; color:#8c8c99; line-height:1.55; padding-top:2px;">${t}</div>
      </td>
    </tr>`).join("")}
  </table>`;

// Do tri krupne brojke u jednom redu (vezbaci, treninzi, programi).
const brojke = (niz: [number, string][]) => `<table role="presentation" class="panel" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f6fa; border:1px solid #e8e8f0; border-radius:14px;">
    <tr>
    ${niz.map(([b, t], i) => `<td align="center" valign="top" width="${Math.floor(100 / niz.length)}%" class="${i ? "hairline" : ""}" style="padding:18px 6px 16px 6px; ${i ? "border-left:1px solid #e8e8f0;" : ""}">
        <div class="t-primary" style="font-size:28px; font-weight:600; letter-spacing:-0.6px; color:#16161f; line-height:1.1;">${b}</div>
        <div class="t-muted" style="font-size:12px; color:#8c8c99; line-height:1.4; padding-top:4px;">${t}</div>
      </td>`).join("")}
    </tr>
  </table>`;

// Istaknut okvir sa upozorenjem (sta se desava kad proba istekne).
const okvir = (t: string) => `<table role="presentation" class="okvir" width="100%" cellpadding="0" cellspacing="0" style="background-color:#fff6ec; border:1px solid #f6dcbc; border-radius:14px;">
    <tr><td class="t-body" style="padding:16px 18px; font-size:14px; color:#4b4b57; line-height:1.65;">${t}</td></tr>
  </table>`;

function mejl(o: { pre: string; dno: string; telo: string; veze: Veze; odjava?: boolean }): string {
  return logoPlocica(`<!DOCTYPE html>
<html lang="sr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>FitLink</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<style>
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  @media (prefers-color-scheme: dark) {
    .email-bg { background-color: #0d0d12 !important; }
    .email-card { background-color: #14141a !important; border-color: #292932 !important; }
    .t-primary { color: #f3f3f7 !important; }
    .t-body { color: #c2c2cd !important; }
    .t-muted { color: #9a9aa6 !important; }
    .t-footer { color: #74747f !important; }
    .panel { background-color: #1b1b22 !important; border-color: #292932 !important; }
    .okvir { background-color: #2a2015 !important; border-color: #4a3620 !important; }
    .hairline { border-color: #292932 !important; }
    .krug { background-color: #2a2140 !important; color: #b58cff !important; }
    .t-accent { color: #b58cff !important; }
    .logo-svetla { display: none !important; }
    .logo-tamna { display: block !important; }
  }
  @media (max-width: 620px) {
    .pad { padding: 32px 22px 30px 22px !important; }
    .pad-foot { padding: 20px 22px 24px 22px !important; }
    .email-wrap { padding: 18px 12px !important; }
  }
</style>
</head>
<body class="email-bg" style="margin:0; padding:0; background-color:#ededf3; -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale;">
<div style="display:none; max-height:0; overflow:hidden; opacity:0;">${o.pre}</div>

<table role="presentation" class="email-bg" width="100%" cellpadding="0" cellspacing="0" style="background-color:#ededf3;">
<tr>
<td align="center" class="email-wrap" style="padding:40px 16px;">

<table role="presentation" class="email-card" width="600" cellpadding="0" cellspacing="0" style="width:100%; max-width:600px; background-color:#ffffff; border-radius:20px; border:1px solid #e6e6ee; box-shadow:0 4px 28px rgba(22,22,38,0.07); overflow:hidden;">

<tr><td class="pad" style="padding:44px 44px 40px 44px; font-family:${FONT};">

  <img class="logo-svetla" src="${LOGO_SVETLA}" width="148" height="25" alt="FitLink" style="display:block; border:0; outline:none; width:148px; height:25px; margin-left:-2px;">
  <!--[if !mso]><!--><img class="logo-tamna" src="${LOGO_TAMNA}" width="148" height="25" alt="FitLink" style="display:none; border:0; outline:none; width:148px; height:25px; margin-left:-2px;"><!--<![endif]-->

  ${raz(22)}
  ${crta()}
  ${raz(30)}
${o.telo}
${o.veze.piksel ? `<img src="${o.veze.piksel}" width="1" height="1" alt="" style="display:block; border:0; width:1px; height:1px;">` : ""}
</td></tr>

<tr><td class="hairline pad-foot" style="padding:24px 44px 30px 44px; border-top:1px solid #eeeef4; font-family:${FONT};">
  <div class="t-muted" style="font-size:13px; color:#8c8c99; line-height:1.6;">FitLink, aplikacija za trenere.</div>
  ${raz(3)}
  <div class="t-footer" style="font-size:12px; color:#abacb6; line-height:1.6;">${o.dno}${o.odjava === false ? "" : ` <a class="t-footer" href="${o.veze.odjava}" style="color:#abacb6; text-decoration:underline;">Odjavi se od podsetnika</a>`}</div>
</td></tr>

</table>
</td>
</tr>
</table>
</body>
</html>`);
}

// ---- Pomocno ----

const MESECI = ["januara", "februara", "marta", "aprila", "maja", "juna", "jula", "avgusta", "septembra", "oktobra", "novembra", "decembra"];
// "20. decembra" po Beogradu.
export function datum(d: Date): string {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Belgrade", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const [, m, dan] = s.split("-").map(Number);
  return `${dan}. ${MESECI[m - 1]}`;
}

// Srpski oblik reci uz broj: 1 vezbac, 2 vezbaca, 5 vezbaca; 1 trening, 2 treninga, 5 treninga.
function oblik(n: number, jedan: string, dva: string, pet: string): string {
  const d = n % 10, s = n % 100;
  if (d === 1 && s !== 11) return jedan;
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return dva;
  return pet;
}
const vezbaca = (n: number) => `${n} ${oblik(n, "vežbač", "vežbača", "vežbača")}`;
const zdravo = (ime: string) => (ime ? `Zdravo ${ime}, ` : "Zdravo, ");

// Sta se desava kad proba istekne, sa brojem vezbaca kad ga ima.
function posledica(t: Trener): string {
  return t.vezbaca > 0
    ? `izmene u aplikaciji se zaključavaju, a ${vezbaca(t.vezbaca)} ${t.vezbaca === 1 ? "gubi" : "gube"} pristup svojim treninzima, ishrani i terminima`
    : "izmene u aplikaciji se zaključavaju";
}

// Brojke iz probe; prazno kad jos nema nicega.
function doSada(t: Trener): string {
  if (t.vezbaca === 0 && t.treninga === 0 && t.programa === 0) return "";
  return brojke([
    [t.vezbaca, oblik(t.vezbaca, "vežbač", "vežbača", "vežbača")],
    [t.treninga, oblik(t.treninga, "trening", "treninga", "treninga")],
    [t.programa, oblik(t.programa, "program", "programa", "programa")],
  ]);
}

// Kako se pokrece pretplata; kartica se unosi tek ovde.
const kakoPretplata = (pretplata: string) => koraci([
  [`Otvori ${veza(pretplata, "fitlink.rs/pretplata")}`, "Prijavi se istim mejlom i lozinkom kao u aplikaciji."],
  ["Izaberi plan i unesi karticu", "Mesečni ili godišnji. Otkazuješ kad hoćeš."],
  ["Nastavi u aplikaciji", "Sve ostaje kako jeste, ti i tvoji vežbači ništa ne primećujete."],
]);

// Isti nalog i na racunaru.
function racunar(): string {
  return `${nadnaslov("I na računaru")}
  ${raz(8)}
  ${naslov("Tvoj studio na velikom ekranu", 21)}
  ${raz(10)}
  ${tekst(`Otvori ${veza(`https://${DASHBOARD}`, DASHBOARD)} i prijavi se istim mejlom i lozinkom. Programe, planove ishrane i kalendar slažeš uz miš i tastaturu, a sve što promeniš odmah je i u telefonu, kod tebe i kod klijenata.`)}
  ${raz(20)}
  ${slika(`https://${DASHBOARD}`, "dashboard-racunar", "FitLink na računaru: početna trenera")}
  ${raz(16)}
  ${sitno(`Sačuvaj adresu ${veza(`https://${DASHBOARD}`, DASHBOARD)} u pregledaču. Telefon i računar mogu da budu otvoreni u isto vreme.`)}`;
}

// ---- Mejl: proba je pocela ----
export function dobrodoslica(t: Trener, veze: Veze): Mejl {
  return {
    tema: "Tvojih 30 dana je počelo",
    html: mejl({
      pre: `Aplikacija je otključana do ${datum(t.kraj)}. Evo kako da uvedeš prvog klijenta još danas.`,
      dno: "Ovaj mejl stiže jer imaš FitLink nalog za trenera.",
      odjava: false,
      veze,
      telo: `
  ${nadnaslov("Proba je počela")}
  ${raz(8)}
  ${naslov("Imaš 30 dana da probaš sve")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}nalog je potvrđen i aplikacija je otključana do <strong class="t-primary" style="color:#16161f; font-weight:600;">${datum(t.kraj)}</strong>. Kartica ti ne treba. Sve radi odmah, a o pretplati ti pišemo pred kraj probe.`)}
  ${raz(26)}
  ${koraci([
    ["Pozovi prve klijente", "Na ekranu Vežbači dodirni znak za poziv i upiši mejl. Klijentu stiže mejl sa kodom i linkom za aplikaciju, za njega besplatnu."],
    ["Napravi program ili plan ishrane", "Složiš ga jednom kao šablon i dodeliš kome hoćeš."],
    ["Otvori termine", "Klijenti rezervišu sami, a ti u kalendaru vidiš ko dolazi."],
  ])}
  ${raz(26)}
  ${tekst("Aplikacija je na telefonu. Ako je još nemaš, preuzmi je i prijavi se istim mejlom i lozinkom:")}
  ${raz(14)}
  ${prodavnice()}
  ${raz(38)}
  ${nadnaslov("Šta sve dobijaš")}
  ${raz(8)}
  ${naslov("Ti napraviš, klijent dobije u telefon", 21)}
  ${raz(10)}
  ${tekst("Na svakoj slici levo je tvoj ekran, a desno ono što u istom trenutku vidi tvoj klijent.")}
  ${raz(26)}
  ${[
    ["par-program-serije", "Programi sa serijama i kilažom",
      "Složiš dane i vežbe iz biblioteke od 4.699 vežbi sa animacijom, upišeš serije, kilažu i ponavljanja.",
      "Otvori trening u telefonu i upisuje šta je uradio, serija po serija.",
      "Program sa serijama i kilažom kod trenera i trening kod vežbača"],
    ["par-uzivo", "Puls i kalorije uživo",
      "Vidiš puls, zonu i kalorije svakog vežbača dok trenira, i ispraviš seriju usred treninga.",
      "Trenira sa satom ili trakom za puls, a aplikacija radi i bez uređaja.",
      "Puls vežbača uživo kod trenera i trening kod vežbača"],
    ["par-clanarine", "Članarine i uplate",
      "Paketi na mesec ili na broj treninga. Zahtev potvrdiš jednim dodirom i vidiš ko još nije platio.",
      "Vidi koliko mu je treninga ostalo, a podsetnik pred istek stiže sam.",
      "Uplate i članarine kod trenera i početni ekran vežbača"],
  ].map((c) => par(SAJT, ...(c as [string, string, string, string, string]))).join(raz(38))}
  ${raz(36)}
  ${crta()}
  ${raz(30)}
  ${nadnaslov("Unutra te čeka i")}
  ${raz(12)}
  ${stavke([
    "Plan ishrane do grama, iz više od 1.000 namirnica",
    "Termini i rezervacije, sa listom čekanja i otkaznim rokom",
    "Spisak klijenata koji nisu trenirali više od 14 dana",
    "Slike za Instagram iz rekorda i treninga tvojih klijenata",
  ])}
  ${raz(34)}
  ${crta()}
  ${raz(30)}
  ${racunar()}
  ${raz(34)}
  ${crta()}
  ${raz(24)}
  ${sitno(`Proba traje do ${datum(t.kraj)}. Nastavak posle toga pokrećeš na ${veza(veze.pretplata ?? PRETPLATA_URL, "fitlink.rs/pretplata")}, a ako ne pokreneš, ništa se ne naplaćuje.`)}`,
    }),
  };
}

// ---- Mejl: nalog potvrdjen, a trener jos nije usao u aplikaciju (3 h i 3. dan) ----
// ponovo: drugi put, kad se ni posle prvog mejla nije prijavio.
export function instalirajAplikaciju(t: Trener, veze: Veze, ponovo = false): Mejl {
  const prijava = t.mejl
    ? `Otvori FitLink i prijavi se mejlom ${jak(t.mejl)} i lozinkom koju si upisao pri registraciji.`
    : "Otvori FitLink i prijavi se istim mejlom i lozinkom koje si upisao pri registraciji.";
  return {
    tema: ponovo ? "Proba ti teče, a FitLink još nije na telefonu" : "Tvoj FitLink nalog te čeka u aplikaciji",
    html: mejl({
      pre: ponovo
        ? `Proba traje do ${datum(t.kraj)}. Preuzmi aplikaciju i prijavi se, to je dva minuta.`
        : "Preuzmi aplikaciju na telefon i prijavi se istim mejlom. Proba je već počela.",
      dno: "Ovaj mejl stiže jer imaš FitLink nalog za trenera, a još se nisi prijavio u aplikaciji.",
      veze,
      telo: `
  ${nadnaslov("Nalog je spreman")}
  ${raz(8)}
  ${naslov("Još jedan korak do prvog klijenta")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}nalog je potvrđen i proba traje do ${jak(datum(t.kraj))}. Sve se radi iz aplikacije na telefonu: tamo pozivaš klijente, praviš programe i vidiš ko trenira.`)}
  ${raz(24)}
  ${prodavnice()}
  ${raz(30)}
  ${koraci([
    ["Preuzmi FitLink", "Iz App Store-a ili sa Google Play-a, dugmetom iznad. Besplatno je."],
    ["Prijavi se", prijava],
    ["Dodaj prvog klijenta", "Na ekranu Vežbači dodirni znak za poziv i upiši njegov mejl. Aplikacija je za njega besplatna."],
  ])}
  ${raz(36)}
  ${crta()}
  ${raz(30)}
  ${nadnaslov("Šta te čeka unutra")}
  ${raz(8)}
  ${naslov("Ti napraviš, klijent dobije u telefon", 21)}
  ${raz(22)}
  ${par(SAJT, "par-program-serije", "Programi sa serijama i kilažom",
    "Složiš dane i vežbe, upišeš serije, kilažu i ponavljanja.",
    "Otvori trening u telefonu i upisuje šta je uradio, serija po serija.",
    "Program sa serijama i kilažom kod trenera i trening kod vežbača")}
  ${raz(30)}
  ${sitno(`Zaboravio si lozinku? Na ekranu za prijavu, pored polja za lozinku, dodirni Zaboravljena? Pitanje? Odgovori na ovaj mejl ili piši na ${veza("mailto:info@fitlink.rs", "info@fitlink.rs")}.`)}`,
    }),
  };
}

// ---- Mejl: trener je u aplikaciji, a jos nije pozvao nijednog klijenta (jednom, umesto mejla serije upoznaj) ----
export function prviKlijent(t: Trener, veze: Veze): Mejl {
  return {
    tema: "Pozovi prvog klijenta",
    html: mejl({
      pre: "Kad se poveže prvi klijent, vidiš njegove treninge, puls i napredak.",
      dno: "Ovaj mejl stiže jer probaš FitLink, a na tvom spisku još nema vežbača.",
      veze,
      telo: `
  ${nadnaslov("Prvi klijent")}
  ${raz(8)}
  ${naslov("FitLink pravo oživi sa prvim klijentom")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}aplikacija ti je spremna. Kad se poveže prvi klijent, vidiš njegove treninge, puls i napredak, a on dobija tvoj program u telefon.`)}
  ${raz(26)}
  ${nadnaslov("Kako da ga pozoveš")}
  ${raz(14)}
  ${koraci([
    ["Otvori karticu Vežbači", "Dole na ekranu aplikacije."],
    ["Dodirni znak za poziv", "Gore desno, pored naslova Vežbači."],
    ["Upiši ime i mejl klijenta", "Dodirni Pošalji pozivnicu. Klijentu stiže mejl sa kodom i linkom, a aplikacija je za njega besplatna."],
  ])}
  ${raz(22)}
  ${okvir(`${jak("Savet:")} počni sa jednim klijentom koji redovno trenira. Za par treninga vidiš kako izgleda kad sve radi.`)}
  ${raz(36)}
  ${crta()}
  ${raz(30)}
  ${nadnaslov("Šta dobijaš sa prvim klijentom")}
  ${raz(8)}
  ${naslov("Vidiš ceo trening, dok traje", 21)}
  ${raz(22)}
  ${par(SAJT, "par-uzivo", "Puls i kalorije uživo",
    "Vidiš puls, zonu i kalorije svakog vežbača dok trenira, i ispraviš seriju usred treninga.",
    "Trenira sa satom ili trakom za puls, a aplikacija radi i bez uređaja.",
    "Puls vežbača uživo kod trenera i trening kod vežbača")}
  ${raz(30)}
  ${sitno(`Proba traje do ${datum(t.kraj)}. Pitanje? Odgovori na ovaj mejl ili piši na ${veza("mailto:info@fitlink.rs", "info@fitlink.rs")}.`)}`,
    }),
  };
}

// ---- Mejl: jednokratni poziv treneru koji jos nije u aplikaciji ----
// potvrda: link koji potvrdjuje nalog (za one koji nisu potvrdili mejl); bez njega trener je
// vec potvrdio, proba mu tece, a nije se prijavio u aplikaciji.
export function pozivUAplikaciju(t: Trener, veze: Veze, potvrda?: string): Mejl {
  const mejlNaloga = t.mejl ? jak(t.mejl) : "istim mejlom";
  const prijava = t.mejl
    ? `Otvori FitLink i prijavi se mejlom ${jak(t.mejl)} i lozinkom koju si upisao pri registraciji.`
    : "Otvori FitLink i prijavi se istim mejlom i lozinkom koje si upisao pri registraciji.";
  const sta = `
  ${nadnaslov("Šta te čeka unutra")}
  ${raz(8)}
  ${naslov("Ti napraviš program, klijent ga dobije u telefon", 21)}
  ${raz(22)}
  ${par(SAJT, "par-program-serije", "Programi sa serijama i kilažom",
    "Složiš dane i vežbe, upišeš serije, kilažu i ponavljanja.",
    "Otvori trening u telefonu i upisuje šta je uradio, serija po serija.",
    "Program sa serijama i kilažom kod trenera i trening kod vežbača")}
  ${raz(26)}
  ${par(SAJT, "par-uzivo", "Puls i kalorije uživo",
    "Vidiš puls, zonu i kalorije svakog klijenta dok trenira.",
    "Trenira sa satom ili trakom za puls, a aplikacija radi i bez uređaja.",
    "Puls vežbača uživo kod trenera i trening kod vežbača")}`;
  const pitanje = `Pitanje? Piši na ${veza("mailto:info@fitlink.rs", "info@fitlink.rs")}.`;

  if (potvrda) {
    return {
      tema: "Tvojih 30 dana još nije počelo",
      html: mejl({
        pre: "Jedan dodir i proba kreće. Bez kartice, 30 dana.",
        dno: "Ovaj mejl stiže jer si napravio FitLink nalog za trenera, a još ga nisi potvrdio.",
        veze,
        telo: `
  ${nadnaslov("Jedan korak")}
  ${raz(8)}
  ${naslov("Tvoja proba kreće kad potvrdiš nalog")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}napravio si FitLink nalog za trenera, ali ga još nisi potvrdio. Dodirni dugme i proba odmah kreće: 30 dana, bez kartice.`)}
  ${raz(24)}
  ${dugme(potvrda, "Potvrdi nalog i počni")}
  ${raz(30)}
  ${koraci([
    ["Potvrdi nalog", "Dugmetom iznad. Proba od 30 dana kreće istog trena."],
    ["Preuzmi FitLink", "Iz App Store-a ili sa Google Play-a. Besplatno je."],
    ["Prijavi se i pozovi klijenta", `Prijavi se mejlom ${mejlNaloga}, pa na ekranu Vežbači pozovi prvog klijenta. Za njega je aplikacija besplatna.`],
  ])}
  ${raz(24)}
  ${prodavnice()}
  ${raz(36)}
  ${crta()}
  ${raz(30)}
  ${sta}
  ${raz(30)}
  ${sitno(`Dugme radi ograničeno vreme. Ako ne radi, piši na ${veza("mailto:info@fitlink.rs", "info@fitlink.rs")} i poslaćemo ti novo.`)}`,
      }),
    };
  }

  return {
    tema: "Tvoj nalog je spreman, fali samo aplikacija",
    html: mejl({
      pre: `Proba traje do ${datum(t.kraj)}. Preuzmi FitLink i prijavi se istim mejlom.`,
      dno: "Ovaj mejl stiže jer imaš FitLink nalog za trenera, a još se nisi prijavio u aplikaciji.",
      veze,
      telo: `
  ${nadnaslov("Za dva minuta si unutra")}
  ${raz(8)}
  ${naslov("Proba ti teče, a FitLink još nije na telefonu")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}nalog ti je potvrđen i proba traje do ${jak(datum(t.kraj))}. Sve se radi iz aplikacije: tamo pozivaš klijente, praviš programe i vidiš ko trenira.`)}
  ${raz(24)}
  ${prodavnice()}
  ${raz(30)}
  ${koraci([
    ["Preuzmi FitLink", "Iz App Store-a ili sa Google Play-a, dugmetom iznad. Besplatno je."],
    ["Prijavi se", prijava],
    ["Pozovi prvog klijenta", "Na ekranu Vežbači dodirni znak za poziv i upiši njegov mejl. Za njega je aplikacija besplatna."],
  ])}
  ${raz(22)}
  ${okvir(`${jak("Kartica ne treba.")} Ništa se ne naplaćuje dok sam ne pokreneš pretplatu.`)}
  ${raz(36)}
  ${crta()}
  ${raz(30)}
  ${sta}
  ${raz(30)}
  ${sitno(`Zaboravio si lozinku? Na ekranu za prijavu, pored polja za lozinku, dodirni Zaboravljena? ${pitanje}`)}`,
    }),
  };
}

// ---- Mejl: 7 dana pre kraja ----
export function proba7(t: Trener, veze: Veze): Mejl {
  const pretplata = veze.pretplata ?? PRETPLATA_URL;
  const ima = t.vezbaca > 0;
  return {
    tema: "Još 7 dana probe",
    html: mejl({
      pre: ima
        ? `Pokreni pretplatu do ${datum(t.kraj)} i ${vezbaca(t.vezbaca)} nastavlja bez prekida.`
        : "Najbolje se vidi sa pravim klijentom. Pozovi prvog još danas.",
      dno: "Ovaj podsetnik stiže jer se tvoja proba bliži kraju.",
      veze,
      telo: ima ? `
  ${nadnaslov("Još 7 dana")}
  ${raz(8)}
  ${naslov("Tvoj studio za tri nedelje")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}proba traje do <strong class="t-primary" style="color:#16161f; font-weight:600;">${datum(t.kraj)}</strong>. Ovo je urađeno do sada:`)}
  ${raz(18)}
  ${doSada(t)}
  ${raz(22)}
  ${tekst("Da bi sve nastavilo da radi i posle probe, pokreni pretplatu na sajtu. Tvoji vežbači ne primete ništa: isti programi, isti termini, ista aplikacija.")}
  ${raz(24)}
  ${dugme(pretplata, "Pokreni pretplatu")}
  ${raz(34)}
  ${crta()}
  ${raz(30)}
  ${nadnaslov("Kako")}
  ${raz(8)}
  ${naslov("Tri koraka na sajtu", 21)}
  ${raz(20)}
  ${kakoPretplata(pretplata)}` : `
  ${nadnaslov("Još 7 dana")}
  ${raz(8)}
  ${naslov("Probaj sa pravim klijentom")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}proba traje do <strong class="t-primary" style="color:#16161f; font-weight:600;">${datum(t.kraj)}</strong>, a na tvom spisku još nema vežbača. FitLink se najbolje vidi kad klijent trenira iz telefona, a ti gledaš uživo.`)}
  ${raz(24)}
  ${koraci([
    ["Pozovi klijenta", "Na ekranu Vežbači dodirni znak za poziv i upiši njegov mejl. Stiže mu kod i link za aplikaciju, za njega besplatnu."],
    ["Dodeli mu program", "Ili uzmi šablon koji već imaš."],
    ["Otvori Uživo dok trenira", "Vidiš seriju, kilažu i puls u istom trenutku."],
  ])}
  ${raz(26)}
  ${prodavnice()}
  ${raz(18)}
  ${sitno(`Za nastavak posle probe, pretplata se pokreće na ${veza(pretplata, "fitlink.rs/pretplata")}`)}`,
    }),
  };
}

// ---- Mejl: 3 dana pre kraja ----
export function proba3(t: Trener, veze: Veze): Mejl {
  const pretplata = veze.pretplata ?? PRETPLATA_URL;
  return {
    tema: "Proba ističe za 3 dana",
    html: mejl({
      pre: `Pokreni pretplatu do ${datum(t.kraj)} i nastavi bez prekida.`,
      dno: "Ovaj podsetnik stiže jer se tvoja proba bliži kraju.",
      veze,
      telo: `
  ${nadnaslov("Podsetnik")}
  ${raz(8)}
  ${naslov("Proba ističe za 3 dana")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}tvoja proba traje do <strong class="t-primary" style="color:#16161f; font-weight:600;">${datum(t.kraj)}</strong>.`)}
  ${raz(18)}
  ${okvir(`Kad proba istekne, ${posledica(t)}. Sve što je uneto ostaje sačuvano.`)}
  ${raz(18)}
  ${doSada(t) ? `${doSada(t)}${raz(24)}` : ""}
  ${dugme(pretplata, "Pokreni pretplatu")}
  ${raz(30)}
  ${kakoPretplata(pretplata)}`,
    }),
  };
}

// ---- Mejl: na dan kraja ----
export function probaDanas(t: Trener, veze: Veze): Mejl {
  const pretplata = veze.pretplata ?? PRETPLATA_URL;
  return {
    tema: "Proba ističe danas",
    html: mejl({
      pre: "Pokreni pretplatu danas i sutra sve radi kao i do sada.",
      dno: "Ovaj podsetnik stiže jer tvoja proba ističe danas.",
      veze,
      telo: `
  ${nadnaslov("Danas")}
  ${raz(8)}
  ${naslov("Poslednji dan probe")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}tvoja proba ističe danas. Pokreni pretplatu i sutra sve radi kao i do sada${t.vezbaca > 0 ? `, za tebe i za ${vezbaca(t.vezbaca)}` : ""}.`)}
  ${raz(18)}
  ${okvir(`Bez pretplate, od sutra ${posledica(t)}.`)}
  ${raz(24)}
  ${dugme(pretplata, "Pokreni pretplatu")}
  ${raz(18)}
  ${sitno(`Plan, kartica i fakture su uvek na ${veza(pretplata, "fitlink.rs/pretplata")}`)}`,
    }),
  };
}

// ---- Mejl: dan posle kraja, poslednji o probi ----
export function probaIstekla(t: Trener, veze: Veze): Mejl {
  const pretplata = veze.pretplata ?? PRETPLATA_URL;
  return {
    tema: "Proba je istekla, tvoji podaci su sačuvani",
    html: mejl({
      pre: "Pokreni pretplatu i sve se otključa za nekoliko sekundi.",
      dno: "Ovo je poslednji mejl o probi.",
      veze,
      telo: `
  ${nadnaslov("Proba je istekla")}
  ${raz(8)}
  ${naslov("Sve je tu, samo zaključano")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}proba je istekla ${datum(t.kraj)}. Klijenti, programi, planovi ishrane i uplate su sačuvani, ali ${t.vezbaca > 0 ? `${vezbaca(t.vezbaca)} trenutno ne ${t.vezbaca === 1 ? "može" : "mogu"} da trenira${t.vezbaca === 1 ? "" : "ju"} iz aplikacije, a ti ne možeš da menjaš ništa` : "izmene u aplikaciji su zaključane"}.`)}
  ${raz(18)}
  ${doSada(t) ? `${doSada(t)}${raz(24)}` : ""}
  ${dugme(pretplata, "Pokreni pretplatu")}
  ${raz(18)}
  ${tekst("Čim pokreneš pretplatu, aplikacija se otključa sama, za nekoliko sekundi, kod tebe i kod tvojih vežbača.")}
  ${raz(24)}
  ${sitno("Više ti nećemo pisati o probi. Nalog ostaje tvoj i čeka kad god odlučiš.")}`,
    }),
  };
}

// ---- Mejl: pretplata je pokrenuta ----
export function pretplataAktivna(t: Trener, veze: Veze): Mejl {
  const pretplata = veze.pretplata ?? PRETPLATA_URL;
  return {
    tema: "Pretplata je aktivna",
    html: mejl({
      pre: "Hvala ti. Evo šta sve imaš, i kako da otvoriš FitLink na računaru.",
      dno: "Ovaj mejl stiže jer je na tvom nalogu pokrenuta FitLink pretplata.",
      odjava: false,
      veze,
      telo: `
  ${nadnaslov("Pretplata je aktivna")}
  ${raz(8)}
  ${naslov("Hvala ti, sve radi bez prekida")}
  ${raz(14)}
  ${tekst(`${zdravo(t.ime)}pretplata je pokrenuta. Ti${t.vezbaca > 0 ? ` i ${vezbaca(t.vezbaca)}` : ""} nastavljate tačno tamo gde ste stali.`)}
  ${raz(30)}
  ${nadnaslov("Šta sve imaš")}
  ${raz(12)}
  ${stavke([
    "Programi sa serijama i kilažom, iz biblioteke od 4.699 vežbi",
    "Planovi ishrane do grama, iz više od 1.000 namirnica",
    "Termini i rezervacije, sa listom čekanja i otkaznim rokom",
    "Članarine i uplate: znaš ko je platio, a ko nije",
    "Puls i kalorije svakog vežbača, uživo",
    "Slike za Instagram iz rekorda i treninga tvojih klijenata",
    "Neograničen broj vežbača, za njih je aplikacija besplatna",
  ])}
  ${raz(34)}
  ${crta()}
  ${raz(30)}
  ${racunar()}
  ${raz(34)}
  ${crta()}
  ${raz(30)}
  ${nadnaslov("Pretplata")}
  ${raz(8)}
  ${tekst(`Plan, karticu i fakture menjaš na ${veza(pretplata, "fitlink.rs/pretplata")}. Tamo možeš i da otkažeš, kad god hoćeš.`)}
  ${raz(26)}
  ${tekst("FitLink na telefonu:")}
  ${raz(12)}
  ${prodavnice()}`,
    }),
  };
}

// ---- Serija "Upoznaj FitLink": po jedan deo aplikacije, tokom probe ----
// Salje se izmedju dobrodoslice i proba7 (dan probe u zagradi):
//   upoznaj_uzivo (2), upoznaj_termini (4), upoznaj_clanarine (6), upoznaj_programi (9),
//   upoznaj_ishrana (12), upoznaj_napredak (15), upoznaj_vezbaci (18), upoznaj_sat (20).
// Pisano najjednostavnije moguce: kratke recenice, gde se sta nalazi u aplikaciji i sta trener
// od toga ima. Bez strucnih skracenica bez objasnjenja. Uredjaj se zove punim imenom (Apple Watch).

const UPOZNAJ_UKUPNO = 8;
const jak = (t: string) => `<strong class="t-primary" style="color:#16161f; font-weight:600;">${t}</strong>`;

// Kad trener jos nema vezbaca, svaki mejl iz serije zavrsava pozivom prvog.
function prviVezbac(t: Trener): string {
  if (t.vezbaca > 0) return "";
  return `${raz(30)}
  ${okvir(`${jak("Još nemaš nijednog vežbača u aplikaciji.")} Sve ovo vidiš tek kad dodaš klijenta. U aplikaciji otvori karticu ${jak("Vežbači")} (dole na ekranu), dodirni dugme za poziv i upiši mejl klijenta. Njemu stiže mejl sa kodom i linkom. Aplikacija je za njega besplatna.`)}`;
}

// Jedna stavka: kratko ime funkcije i jedna rečenica šta radi.
const st = (ime: string, opis: string) => `${jak(ime)} ${opis}`;

function upoznaj(o: {
  t: Trener; veze: Veze; broj: number; tema: string; pre: string; nad: string; naslov: string;
  uvod: string; slika?: [string, string]; ispodSlike?: string; stavke: string[]; danas: [string, string][]; posle?: string;
}): Mejl {
  return {
    tema: o.tema,
    html: mejl({
      pre: o.pre,
      dno: `Ovaj mejl stiže jer probaš FitLink. Tokom probe ti šaljemo ${UPOZNAJ_UKUPNO} kratkih mejlova, svaki o jednom delu aplikacije.`,
      veze: o.veze,
      telo: `
  ${nadnaslov(`Upoznaj FitLink · ${o.broj} od ${UPOZNAJ_UKUPNO} · ${o.nad}`)}
  ${raz(8)}
  ${naslov(o.naslov)}
  ${raz(14)}
  ${tekst(`${zdravo(o.t.ime)}${o.uvod}`)}
  ${o.slika ? `${raz(24)}${slika(SAJT, o.slika[0], o.slika[1])}` : ""}
  ${o.ispodSlike ? `${raz(12)}${sitno(o.ispodSlike)}` : ""}
  ${raz(28)}
  ${nadnaslov("Šta tačno možeš")}
  ${raz(12)}
  ${stavke(o.stavke)}
  ${o.posle ? `${raz(30)}${crta()}${raz(30)}${o.posle}` : ""}
  ${raz(30)}
  ${nadnaslov("Probaj danas, korak po korak")}
  ${raz(14)}
  ${koraci(o.danas)}
  ${prviVezbac(o.t)}
  ${raz(30)}
  ${tekst("Nemaš aplikaciju na telefonu? Preuzmi je i prijavi se istim mejlom i lozinkom:")}
  ${raz(12)}
  ${prodavnice()}
  ${raz(22)}
  ${sitno(`Proba traje do ${datum(o.t.kraj)}. Kartica ti ne treba i sve je otključano. Pitanje? Odgovori na ovaj mejl ili piši na ${veza("mailto:info@fitlink.rs", "info@fitlink.rs")}.`)}`,
    }),
  };
}

export function upoznajUzivo(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 1, nad: "Trening uživo",
    tema: "Gledaj trening svog klijenta uživo, sa telefona",
    pre: "Dok klijent trenira, ti na svom telefonu vidiš koju vežbu radi, koju seriju i koliki mu je puls.",
    naslov: "Vidiš ceo trening klijenta, dok traje",
    uvod: `kad tvoj klijent pokrene trening u svojoj aplikaciji, ti to odmah vidiš na svom telefonu. Vidiš koju vežbu radi, koja je serija po redu, koliko mu je ostalo do kraja pauze i koliki mu je puls. Ovo radi i kad nisi pored njega, na primer kad trenira sam ili online.`,
    slika: ["par-uzivo", "Levo ekran trenera sa pulsom klijenta, desno trening u telefonu klijenta"],
    ispodSlike: "Levo je tvoj telefon, desno telefon tvog klijenta, u istom trenutku.",
    stavke: [
      st("Svi koji treniraju sada, na jednom ekranu.", "Za svakog vidiš ime, vežbu, seriju, puls i potrošene kalorije."),
      st("Menjaš trening dok traje.", "Promeniš kilažu, dodaš seriju ili zameniš vežbu, a klijent tu promenu odmah vidi u svom telefonu."),
      st("Šalješ poruku usred treninga.", "Jednim dodirom: \"Smanji tempo\", \"Spusti težinu\", \"Bravo, samo tako!\" ili tvoj tekst. Pojavi se klijentu na telefonu i na Apple Watch-u."),
      st("Na zaključanom ekranu.", "Na tvom iPhone-u, bez otvaranja aplikacije, vidiš ko trenira i sa kojim pulsom."),
      st("Zaboravljen trening.", "Ako je klijent zaboravio da ugasi trening, dobiješ upozorenje i ugasiš ga ti, dugmetom Zaustavi."),
      st("Puls stiže sa:", "Apple Watch-a, trake za grudi (Polar, Garmin, Wahoo i druge) ili Garmin i Huawei sata. Bez ičega toga trening radi normalno, samo nema pulsa."),
    ],
    danas: [
      ["Dodeli klijentu trening", "Ili neka u svojoj aplikaciji pokrene Slobodan trening, to je trening bez plana."],
      ["Neka stavi Apple Watch ili traku za puls", "Ako nema, nije problem: vidiš vežbe i serije, samo bez pulsa."],
      ["Otvori ekran Uživo", "To je veliko okruglo dugme u sredini donje trake u aplikaciji. Pošalji mu jednu brzu poruku i vidi kako stiže."],
    ],
  });
}

export function upoznajTermini(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 2, nad: "Termini",
    tema: "Klijenti sami zakazuju termine u aplikaciji",
    pre: "Bez poruka \"ima li mesta u 18h\". Klijent vidi slobodne termine i sam se upiše.",
    naslov: "Termini bez dopisivanja",
    uvod: "umesto da ti klijenti pišu na Viber da pitaju ima li mesta, oni u svojoj aplikaciji vide tvoje slobodne termine i sami se upišu. Ti u kalendaru vidiš ko dolazi i kada.",
    slika: ["par-termini", "Levo kalendar trenera, desno klijent bira termin"],
    ispodSlike: "Levo je tvoj kalendar, desno klijent bira termin u svom telefonu.",
    stavke: [
      st("Vrste termina.", "Napraviš npr. \"Personalni trening\" od 60 minuta za 1 osobu ili \"Grupni trening\" za 8 osoba."),
      st("Nedeljni raspored.", "Upišeš jednom u koje dane i sate radiš, i to se ponavlja svake nedelje."),
      st("Klijent zakazuje sam.", "Vidi tvoje slobodne termine za narednih 14 dana i upiše se jednim dodirom."),
      st("Lista čekanja.", "Kad je termin pun, klijent stane u red. Čim neko otkaže, prvi iz reda automatski dobija mesto."),
      st("Rok za otkazivanje.", "Odrediš do kada klijent može da otkaže besplatno (npr. 12 sati ranije). Ako otkaže kasnije, trening mu se računa."),
      st("Podsetnici stižu sami.", "Klijentu pred termin, a tebi ujutru spisak za danas i uveče spisak za sutra."),
      st("Slobodni termini za Instagram.", "Aplikacija napravi sliku tvojih slobodnih termina za narednu nedelju, samo je podeliš."),
    ],
    danas: [
      ["Otvori karticu Kalendar", "Dole na ekranu aplikacije."],
      ["Napravi vrstu termina", "Upiši ime, koliko traje i koliko ljudi može da dođe."],
      ["Upiši nedeljni raspored", "Izaberi dane i sate. Od tog trenutka tvoji klijenti vide termine i zakazuju sami."],
    ],
  });
}

export function upoznajClanarine(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 3, nad: "Članarine i uplate",
    tema: "Znaš tačno ko je platio, a ko nije",
    pre: "Članarine, preostali treninzi i uplate na jednom mestu. Bez sveske i Excel-a.",
    naslov: "Članarine bez sveske",
    uvod: "aplikacija sama vodi koliko je ko platio, koliko mu treninga je ostalo i kada mu ističe članarina. Ti ne moraš ništa da pamtiš ni da zapisuješ, a klijent isto to vidi u svom telefonu.",
    slika: ["par-clanarine", "Levo uplate i članarine kod trenera, desno članarina kod klijenta"],
    ispodSlike: "Levo vidiš uplate i članarine, desno klijent vidi koliko mu je treninga ostalo.",
    stavke: [
      st("Paketi.", "Napraviš ponudu, npr. \"8 treninga za 30 dana, 6.000 din\". Možeš da imaš do 20 paketa."),
      st("Klijent sam bira paket.", "Izabere ga u aplikaciji i plati kako mu odgovara: keš, ili uplatom na tvoj račun skeniranjem IPS QR koda u aplikaciji svoje banke."),
      st("Ti samo potvrdiš.", "Stigne ti zahtev, dodirneš Potvrdi i članarina je aktivna."),
      st("Treninzi se skidaju sami.", "Svaki trening se oduzme od paketa. Klijent vidi koliko mu je ostalo."),
      st("Pauza.", "Ako se klijent razboli ili otputuje, pauziraš članarinu i dani mu ne propadaju."),
      st("Ko kasni sa uplatom.", "Na jednom ekranu vidiš ko je platio ovaj mesec, a kome ističe članarina u narednih 14 dana."),
      st("Koliko si zaradio.", "Zarada po mesecima i koji paketi ti donose najviše."),
    ],
    danas: [
      ["Otvori karticu Finansije, pa Paketi", "Napravi paket: broj treninga, koliko dana važi i cena."],
      ["Upiši podatke za uplatu", "U svom profilu, deo Uplata na račun. Iz njih aplikacija pravi IPS QR kod za klijente."],
      ["Upiši članarine klijentima koje već imaš", "Svakome jednom. Posle se sve vodi samo."],
    ],
  });
}

export function upoznajProgrami(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 4, nad: "Programi treninga",
    tema: "Program napraviš jednom, a daš ga kome hoćeš",
    pre: "Bez PDF-a i slika u Viberu. Klijent otvori aplikaciju i vidi tačno šta radi danas.",
    naslov: "Programi bez PDF-a",
    uvod: "program treninga napraviš jednom u aplikaciji i daš ga jednom ili više klijenata. Klijent u svom telefonu vidi koje vežbe radi danas, koliko serija, koliko ponavljanja i sa kojom kilažom, i upisuje šta je uradio.",
    slika: ["par-program-serije", "Levo program kod trenera, desno trening u telefonu klijenta"],
    ispodSlike: "Levo praviš program, desno klijent radi taj trening u svom telefonu.",
    stavke: [
      st("4.699 vežbi je već tu.", "Svaka ima snimak kako se radi i kratko uputstvo. Možeš da dodaš i svoju vežbu sa svojim snimkom."),
      st("Serije, ponavljanja, kilaža i pauza.", "Za svaku vežbu upišeš koliko serija, koliko ponavljanja, koju kilažu i koliko traje pauza."),
      st("Supersetovi i posebne serije.", "Dve vežbe jedna za drugom bez pauze, zagrevne serije, serije do otkaza, drop set i druge."),
      st("Jedan program, više klijenata.", "Napraviš ga jednom kao šablon i daš kome hoćeš. Ako jednom klijentu nešto promeniš, to važi samo za njega."),
      st("\"Prošli put\".", "Klijent kod svake vežbe vidi koliko je podigao prošli put, pa zna koliko da doda."),
      st("Pauza se meri sama.", "Posle serije aplikacija sama odbrojava pauzu i javi kad je vreme za sledeću."),
      st("Trenirao je bez telefona?", "Ti upišeš njegov trening umesto njega, da ništa ne fali u istoriji."),
    ],
    danas: [
      ["Napravi program", "Na početnom ekranu aplikacije, deo Programi. Dodaj dane (npr. Dan 1, Dan 2) i vežbe."],
      ["Daj ga klijentu", "Otvori klijenta u kartici Vežbači i izaberi \"Iz šablona\"."],
      ["Pošalji", "Klijent ga odmah vidi u svojoj aplikaciji."],
    ],
  });
}

export function upoznajIshrana(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 5, nad: "Ishrana",
    tema: "Plan ishrane do grama, u telefonu klijenta",
    pre: "Klijent u aplikaciji vidi šta jede danas, u koliko sati i koliko grama.",
    naslov: "Plan ishrane koji klijent stvarno otvori",
    uvod: "plan ishrane više ne šalješ kao sliku na Viber, gde se izgubi. Napraviš ga u aplikaciji, a klijent svaki dan u svom telefonu vidi šta jede, u koliko sati i koliko grama. Kalorije se računaju same.",
    slika: ["par-ishrana", "Levo plan ishrane kod trenera, desno obroci za danas kod klijenta"],
    ispodSlike: "Levo praviš plan, desno klijent vidi obroke za danas.",
    stavke: [
      st("Obroci po satima.", "Npr. doručak u 8h, užina u 11h, ručak u 14h."),
      st("Različiti dani.", "Jedan plan za dan kad trenira, drugi za dan odmora."),
      st("Grami ili komadi.", "Upišeš \"150 g piletine\" ili \"2 jajeta\". Kalorije, proteini, ugljeni hidrati i masti se računaju sami."),
      st("1.033 namirnice su već tu.", "Možeš da izdvojiš samo posne, veganske ili one bez glutena."),
      st("Nema namirnice?", "Dodaš svoju za par sekundi."),
      st("Klijent beleži šta je jeo.", "Ti vidiš da li se drži plana."),
    ],
    danas: [
      ["Napravi plan ishrane", "Na početnom ekranu aplikacije, deo Ishrana i paketi. Upiši cilj i dnevne kalorije."],
      ["Dodaj obroke i namirnice", "Za svaki obrok izaberi namirnice i upiši grame."],
      ["Daj ga klijentu", "Iz profila klijenta. Odmah ga vidi u svojoj aplikaciji."],
    ],
  });
}

export function upoznajNapredak(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 6, nad: "Napredak",
    tema: "Klijent vidi da napreduje, a ti to deliš na Instagramu",
    pre: "Rekordi, merenja i slike pre i posle se beleže sami. Od toga za minut napraviš objavu.",
    naslov: "Napredak koji se vidi",
    uvod: "klijent ostaje duže kad vidi da napreduje. Aplikacija sama beleži njegove rekorde i treninge, a ti iz toga za minut napraviš gotovu sliku za Instagram, bez Canve i dizajnera.",
    slika: ["par-napredak", "Levo spisak klijenata kod trenera, desno napredak kod klijenta"],
    ispodSlike: "Levo vidiš sve klijente, desno klijent vidi svoj napredak.",
    stavke: [
      st("Rekordi.", "Kad klijent podigne više nego ikad, aplikacija to zapamti i javi ti."),
      st("Koliko redovno trenira.", "Broj treninga po nedeljama i koliko dana zaredom nije preskočio."),
      st("Merenja.", "Kilaža, struk, ruke, noge i procenat masti, sa poređenjem dva merenja."),
      st("Slike pre i posle.", "Klijent ih slika u aplikaciji. Ostaju privatne dok ih on ne podeli sa tobom."),
      st("Gotove slike za Instagram.", "Rekord klijenta, završen trening, tvoji slobodni termini, tvoj mesec u brojkama, pre i posle. Za story ili objavu."),
      st("Ime klijenta biraš ti.", "Na slici može da piše celo ime, samo inicijal ili ništa."),
    ],
    danas: [
      ["Otvori klijenta", "U kartici Vežbači. Tu su njegovi rekordi, merenja i slike."],
      ["Napravi prvu objavu", "Na početnom ekranu, deo Objave. Izaberi rekord klijenta ili tvoj mesec u brojkama i podeli na Instagram."],
    ],
  });
}

export function upoznajVezbaci(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 7, nad: "Klijenti",
    tema: "Vrati klijente koji su prestali da dolaze",
    pre: "Aplikacija ti pokaže ko je počeo da preskače, pre nego što odustane.",
    naslov: "Niko ti ne promakne",
    uvod: "klijent retko kaže da odustaje. Samo prestane da dolazi. Aplikacija ti sama pokaže ko je počeo da preskače, pa mu se javiš na vreme.",
    stavke: [
      st("Ko je usporio, a ko nestao.", "Spisak klijenata koji nisu trenirali 15 do 45 dana, onih koji nisu više od 45 dana i onih koji još nisu ni počeli."),
      st("Jedna poruka za više njih.", "Izabereš ih, napišeš poruku jednom, a svako je dobije posebno, sa svojim imenom, kao da si pisao samo njemu."),
      st("Poruke sa klijentima.", "Dopisuješ se sa klijentima u aplikaciji, ne na Viberu."),
      st("Obaveštenje svima.", "Npr. \"Ne radim 25. decembra\". Stiže svima u aplikaciju i na mejl."),
      st("Ko ti je doveo klijente.", "Vidiš koji klijenti su ti preporučili nove."),
      st("Tvoja stranica.", "fitlink.rs/t/tvoje-ime, sa tvojim paketima i opisom. Staviš link u Instagram opis i novi klijenti se prijave sami."),
    ],
    danas: [
      ["Otvori karticu Vežbači", "Pogledaj ko nije trenirao duže od dve nedelje."],
      ["Javi im se", "U kartici Vežbači dodirni \"Javi se vežbačima\". Izaberi ih i napiši jednu poruku."],
      ["Uključi svoju stranicu", "U profilu, deo Javna stranica. Kopiraj link u Instagram opis."],
    ],
  });
}

export function upoznajSat(t: Trener, veze: Veze): Mejl {
  return upoznaj({
    t, veze, broj: 8, nad: "Apple Watch i računar",
    tema: "FitLink radi i na Apple Watch-u i na računaru",
    pre: "Ako imaš Apple Watch, pratiš klijente sa ruke. A na računaru sve slažeš brže.",
    naslov: "Na Apple Watch-u i na računaru",
    uvod: `FitLink ne radi samo na telefonu. Ako ti ili tvoji klijenti imate ${jak("Apple Watch")} (pametni sat kompanije Apple, za iPhone), aplikacija FitLink se sama pojavi i na njemu. Tako pratiš klijente bez vađenja telefona iz džepa. Ko nema Apple Watch, sve radi normalno na telefonu.`,
    stavke: [
      st("Na tvom Apple Watch-u:", "ko trenira u ovom trenutku i sa kojim pulsom, i koje termine imaš danas."),
      st("Poruka sa ruke.", "Klijentu pošalješ \"Bravo, samo tako!\" sa svog Apple Watch-a, a njemu stigne na njegov."),
      st("Upozorenje na ruci.", "Apple Watch ti zavibrira kad klijent ima previsok puls duže od 2 minuta."),
      st("Uplata sa ruke.", "Kad klijent plati članarinu, potvrdiš to na Apple Watch-u."),
      st("Klijent trenira sa Apple Watch-a.", "Na njemu vidi vežbu i seriju, upiše ponavljanja, a pauza se sama odbrojava."),
    ],
    posle: racunar(),
    danas: [
      ["Otvori FitLink na svom Apple Watch-u", "Ako imaš Apple Watch, aplikacija je već na njemu, uz aplikaciju na iPhone-u."],
      ["Otvori fitlink.rs/dashboard na računaru", "Prijavi se istim mejlom i lozinkom kao u aplikaciji."],
    ],
  });
}
