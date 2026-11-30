// Tri primera mejla vezbacu sa molbom da oceni aplikaciju u prodavnici (samo pregled, nista se ne salje).
//   node ocena.cjs && python3 snimi.py
// Sablon je isti kao u ostalim mejlovima aplikacije: Poppins, zvanican logo kao slika, svetla kartica.
// Ime trenera ide samo u nominativu. Ne trazi se "5 zvezdica" i nema nagrade za ocenu (prodavnice to brane).
const fs = require('fs');
const path = require('path');

const APP_STORE = 'https://apps.apple.com/app/id6766111046?action=write-review';
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=rs.fitlink.app';
const LOGO_SVETLA = 'https://fitlink.rs/slike/mejl-logo-svetla.png';
const FONT = "'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const raz = (h) => `<div style="height:${h}px; line-height:${h}px; font-size:0;">&nbsp;</div>`;
const nadnaslov = (t) => `<div style="font-size:12px; font-weight:600; letter-spacing:1.2px; text-transform:uppercase; color:#8a36e8;">${t}</div>`;
const naslov = (t, px = 26) => `<div style="font-family:${FONT}; font-size:${px}px; font-weight:600; letter-spacing:-0.4px; color:#16161f; line-height:1.25;">${t}</div>`;
const tekst = (t) => `<div style="font-size:15px; color:#4b4b57; line-height:1.7;">${t}</div>`;
const sitno = (t) => `<div style="font-size:13px; color:#8c8c99; line-height:1.6;">${t}</div>`;
const crta = () => `<div style="border-top:1px solid #ececf2; font-size:0; line-height:0;">&nbsp;</div>`;
const jako = (t) => `<span style="font-weight:600; color:#16161f;">${t}</span>`;
const dugme = (t, url) => `<a href="${url}" style="display:block; text-align:center; background-color:#8a36e8; background-image:linear-gradient(135deg,#8a36e8 0%,#603dea 55%,#e84bae 100%); color:#ffffff; font-family:${FONT}; font-size:16px; font-weight:600; text-decoration:none; padding:16px 32px; border-radius:12px; box-shadow:0 8px 22px -8px rgba(138,54,232,0.5);">${t}</a>`;
// Pet praznih zvezdica: vezbac ih sam "puni" u prodavnici, mejl ne sugerise ocenu.
const zvezdice = () => `<div style="font-size:40px; line-height:1; letter-spacing:8px; color:#8a36e8; text-align:center;">&#9734;&#9734;&#9734;&#9734;&#9734;</div>`;
const koraci = (niz) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f6fa; border:1px solid #e8e8f0; border-radius:14px;">
    ${niz.map(([n, t], i) => `<tr>
      <td valign="top" width="44" style="padding:16px 0 16px 18px; ${i ? 'border-top:1px solid #e8e8f0;' : ''}">
        <div style="width:28px; height:28px; border-radius:14px; background-color:#efe6fd; color:#8a36e8; font-size:13px; font-weight:600; line-height:28px; text-align:center;">${i + 1}</div>
      </td>
      <td valign="top" style="padding:16px 18px 16px 12px; ${i ? 'border-top:1px solid #e8e8f0;' : ''}">
        <div style="font-size:15px; font-weight:600; color:#16161f; line-height:1.35;">${n}</div>
        <div style="font-size:13px; color:#8c8c99; line-height:1.55; padding-top:2px;">${t}</div>
      </td>
    </tr>`).join('')}
  </table>`;
const redovi = (niz) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f6fa; border:1px solid #e8e8f0; border-radius:14px;">
    ${niz.map(([a, b], i) => `<tr>
      <td style="padding:14px 20px; ${i ? 'border-top:1px solid #e8e8f0; ' : ''}font-size:13px; color:#8c8c99;">${a}</td>
      <td align="right" style="padding:14px 20px; ${i ? 'border-top:1px solid #e8e8f0; ' : ''}font-size:14px; font-weight:600; color:#16161f;">${b}</td>
    </tr>`).join('')}
  </table>`;

const mejl = (telo) => `<!DOCTYPE html>
<html lang="sr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>FitLink</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<style>@media (max-width: 620px) { .pad { padding: 32px 22px 30px 22px !important; } .pad-foot { padding: 20px 22px 24px 22px !important; } .email-wrap { padding: 18px 12px !important; } }</style>
</head>
<body style="margin:0; padding:0; background-color:#ededf3; -webkit-font-smoothing:antialiased;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#ededf3;"><tr><td align="center" class="email-wrap" style="padding:40px 16px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%; max-width:600px; background-color:#ffffff; border-radius:20px; border:1px solid #e6e6ee; box-shadow:0 4px 28px rgba(22,22,38,0.07); overflow:hidden;">
<tr><td class="pad" style="padding:44px 44px 40px 44px; font-family:${FONT};">
  <img src="${LOGO_SVETLA}" width="148" height="25" alt="FitLink" style="display:block; border:0; width:148px; height:25px; margin-left:-2px;">
  ${raz(22)}${crta()}${raz(30)}
${telo}
</td></tr>
<tr><td class="pad-foot" style="padding:24px 44px 30px 44px; border-top:1px solid #eeeef4; font-family:${FONT};">
  <div style="font-size:13px; color:#8c8c99; line-height:1.6;">FitLink, tvoj trening na jednom mestu.</div>
  ${raz(3)}
  <div style="font-size:12px; color:#abacb6; line-height:1.6;">Ovu molbu šaljemo jednom. Nešto ti smeta ili fali? Piši nam na <a href="mailto:info@fitlink.rs" style="color:#abacb6; text-decoration:underline;">info@fitlink.rs</a></div>
</td></tr>
</table></td></tr></table></body></html>`;

const ZASTO = 'Nama to mnogo znači: po ocenama nas pronalaze novi treneri i vežbači.';

// A: kratka molba, jedno dugme za prodavnicu sa koje je vezbac (primer: iPhone)
const A = {
  ime: 'A-kratka-molba',
  tema: 'Jedna molba od FitLink-a',
  html: mejl(`
  ${nadnaslov('Molba')}
  ${raz(8)}
  ${naslov('Oceni FitLink u App Store-u')}
  ${raz(14)}
  ${tekst(`Zdravo Ana, treninge ti vodi ${jako('Marko Marković')}, a aplikaciju u kojoj ih upisuješ pravimo mi. Ako ti pomaže, ostavi nam ocenu. Traje pola minuta.`)}
  ${raz(26)}
  ${zvezdice()}
  ${raz(26)}
  ${dugme('Oceni u App Store-u', APP_STORE)}
  ${raz(18)}
  ${sitno(`Otvara se prozor za ocenu: dodirni zvezdice i, ako želiš, napiši rečenicu ili dve. ${ZASTO}`)}`),
};

// B: uputstvo korak po korak za obe prodavnice (kad ne znamo koji telefon vezbac ima)
const B = {
  ime: 'B-sa-uputstvom',
  tema: 'Oceni FitLink u tri koraka',
  html: mejl(`
  ${nadnaslov('Molba')}
  ${raz(8)}
  ${naslov('Tri koraka do ocene')}
  ${raz(14)}
  ${tekst(`Zdravo Ana, ocena u prodavnici je najveća pomoć koju možeš da nam daš. ${ZASTO} Evo kako, za iPhone i za Android.`)}
  ${raz(28)}
  ${nadnaslov('Ako imaš iPhone')}
  ${raz(12)}
  ${koraci([
    ['Dodirni dugme ispod', 'Otvara se FitLink u App Store-u, sa prozorom za ocenu.'],
    ['Izaberi zvezdice', 'Jedan dodir na broj zvezdica koji misliš da zaslužujemo.'],
    ['Napiši rečenicu, ako želiš', 'Šta ti najviše pomaže na treningu. Na kraju dodirni Send.'],
  ])}
  ${raz(16)}
  ${dugme('Oceni u App Store-u', APP_STORE)}
  ${raz(32)}
  ${nadnaslov('Ako imaš Android')}
  ${raz(12)}
  ${koraci([
    ['Dodirni dugme ispod', 'Otvara se FitLink na Google Play-u.'],
    ['Spusti se do “Ocenite ovu aplikaciju”', 'Dodirni broj zvezdica koji misliš da zaslužujemo.'],
    ['Napiši rečenicu, ako želiš', 'Šta ti najviše pomaže na treningu. Na kraju dodirni Objavi.'],
  ])}
  ${raz(16)}
  ${dugme('Oceni na Google Play-u', GOOGLE_PLAY)}`),
};

// C: posle rezultata, sa pravim brojem treninga vezbaca (primer: Android)
const C = {
  ime: 'C-posle-rezultata',
  tema: '12 treninga je iza tebe',
  html: mejl(`
  ${nadnaslov('Tvoj napredak')}
  ${raz(8)}
  ${naslov('12 treninga je iza tebe')}
  ${raz(14)}
  ${tekst('Zdravo Ana, od kada treniraš uz FitLink, u aplikaciji je upisano 12 tvojih treninga.')}
  ${raz(22)}
  ${redovi([['Završeni treninzi', '12'], ['Trener', 'Marko Marković'], ['Poslednji trening', '17.11.2026.']])}
  ${raz(24)}
  ${tekst(`Ako ti je aplikacija pomogla da ih odradiš, ostavi nam ocenu na Google Play-u. ${ZASTO}`)}
  ${raz(24)}
  ${dugme('Oceni na Google Play-u', GOOGLE_PLAY)}
  ${raz(18)}
  ${sitno('Otvara se FitLink na Google Play-u. Spusti se do “Ocenite ovu aplikaciju”, dodirni zvezdice i, ako želiš, napiši rečenicu ili dve.')}`),
};

for (const m of [A, B, C]) {
  fs.writeFileSync(path.join(__dirname, m.ime + '.html'), m.html);
  console.log(m.ime, '|', m.tema);
}
