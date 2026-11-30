// FitLink reklame: mala osnova za staticne oglase 1080x1350.
// Ucitava se POSLE ava.js, kartice.js i haos.js (window.AVA, window.FK, window.HAOS).
(function () {
  const R = {};
  const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1012.12 152.08"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9A0FF"/><stop offset=".5" stop-color="#9B7BFF"/><stop offset="1" stop-color="#FF86CC"/></linearGradient></defs><path fill="#F6F3FB" d="M985.49,19.31h-4.73v-2.78h12.87v2.78h-4.73v11.98h-3.42v-11.98Z"/><path fill="#F6F3FB" d="M1008.92,31.3l-.02-8.86-4.35,7.3h-1.54l-4.32-7.11v8.67h-3.21v-14.77h2.83l5.53,9.18,5.44-9.18h2.81l.04,14.77h-3.21Z"/><path fill="#F6F3FB" d="M281.18,119.51V16.17h64.96v17.72h-45.47v24.95h41.93v17.72h-41.93v42.96h-19.49Z"/><path fill="#F6F3FB" d="M389.55,119.51V16.17h19.49v103.34h-19.49Z"/><path fill="#F6F3FB" d="M481.96,119.51V33.89h-30.12v-17.72h79.72v17.72h-30.12v85.63h-19.49Z"/><path fill="#F6F3FB" d="M574.38,119.51V16.17h19.49v85.63h47.24v17.72h-66.73Z"/><path fill="#F6F3FB" d="M683.92,119.51V16.17h19.49v103.34h-19.49Z"/><path fill="#F6F3FB" d="M752.42,119.51V16.17h37.06l20.52,90.05h2.66V16.17h19.19v103.34h-37.06l-20.52-90.05h-2.66v90.05h-19.19Z"/><path fill="#F6F3FB" d="M880.86,119.51V16.17h19.49v41.04h2.66l33.51-41.04h24.95l-43.11,50.93,44.58,52.41h-25.69l-34.25-41.93h-2.66v41.93h-19.49Z"/><path fill="url(#g)" d="M194.88,0l-41.85,23.96v22.51l34.6-19.81,29.42,51.39-75.08,42.98c-3.04,1.74-5.72.57-6.73-.02-1.01-.59-3.36-2.33-3.36-5.83v-10.64s58.43-33.45,58.43-33.45l-9.7-16.95-48.73,27.9v-23.45s0,0,0,0v-22.51l-.03.02c-.18-9.26-5.05-17.54-13.09-22.2-8.2-4.75-18.01-4.78-26.23-.07L0,66.78l48.83,85.3,44.16-25.28v-22.51l-36.91,21.13-29.42-51.39L102.24,30.76c3.04-1.74,5.72-.57,6.73.02s3.36,2.33,3.36,5.83v10.64s-55.68,31.88-55.68,31.88l9.7,16.95,45.98-26.32v23.45s-.06.04-.06.04v22.51l.08-.04c.18,9.26,5.05,17.54,13.09,22.2,8.2,4.75,18.01,4.78,26.23.07l92.03-52.68L194.88,0Z"/></svg>`;
  const EKRANI = '../../../motion/zajednicko/ekrani/';
  const SATOVI = '../osnova/slike/';

  // R.platno({sjaj: [[x, y, precnik, 'slabo'?], ...]}) pravi koren #r i vraca ga.
  // x i y su centar izvora u px platna (sme i van platna), precnik u px. Podrazumevano: gore desno i dole levo.
  R.platno = (o = {}) => {
    const r = document.createElement('div'); r.id = 'r'; document.body.appendChild(r);
    const sj = o.sjaj || [[1040, 60, 980], [-60, 1400, 900, 'slabo']];
    sj.forEach(([x, y, d, k]) => {
      const e = document.createElement('div'); e.className = 'sj' + (k ? ' ' + k : '');
      e.style.cssText = `left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px`;
      r.appendChild(e);
    });
    R.koren = r;
    return r;
  };
  // zvanican logo (znak u gradijentu, FITLINK kao putanja). Nikad ne kucaj natpis fontom.
  R.logo = () => `<span class="logo">${LOGO}</span>`;
  // R.zaglavlje('Aplikacija za trenere') -> logo levo, tiha oznaka desno (ili prazno)
  R.zaglavlje = (oznaka = 'Aplikacija za trenere') => `<div class="zag">${R.logo()}<span class="oznaka">${oznaka}</span></div>`;
  // R.dno('30 dana besplatno') -> dugme i adresa sajta u dnu
  R.dno = (tekst = '30 dana besplatno', adresa = 'fitlink.rs') => `<div class="dno"><span class="dug">${tekst}</span><span class="adr">${adresa}</span></div>`;
  // pravi ekran u telefonu; ime bez prefiksa "okvir-": t-uplate, t-uzivo-spisak, a-trening, zakljucan-ekran...
  R.telefon = (ime, w = 600, stil = '') => `<img class="tel" src="${EKRANI}okvir-${ime}.webp" style="width:${w}px;${stil}" alt="">`;
  // pravi ekran sata: sat-t-p-uzivo, sat-t-p-danas, sat-t-p-vezbac, sat-v-set, sat-v-pauza, sat-prsten, sat-poruka, sat-lestvica
  R.sat = (ime, w = 280, stil = '') => `<div class="sat" style="width:${w}px;${stil}"><img src="${SATOVI}${ime}.webp" alt=""></div>`;
  // kartica iz aplikacije: R.kartica(FK.zbir('k1'), {x, y, z}) ; z je uvecanje (2.4 = 2.4 px platna po 1 pt aplikacije)
  R.kartica = (html, o = {}) => `<div class="kar" style="left:${o.x || 0}px;top:${o.y || 0}px;--z:${o.z || 2.4};${o.stil || ''}">${html}</div>`;
  R.stiklir = '<svg viewBox="0 0 24 24" fill="none" stroke="#3DDC97" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  // Posle ubacivanja HTML-a: ozivi brojke u karticama i javi da je spremno za snimanje.
  R.gotovo = async (posle) => {
    await window.AVA.spremno;
    if (window.FK) window.FK.pripremi(R.koren);
    if (posle) posle();
    window.AVA.zrno(R.koren);
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(f => { i.onload = i.onerror = f; })));
    document.body.dataset.spremno = '1';
  };
  window.R = R;
})();
