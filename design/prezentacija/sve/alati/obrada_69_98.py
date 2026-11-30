#!/usr/bin/env python3
# Obradjene kopije slika za slajdove 69 do 98 i dnevni sat za slajdove 1 do 15. Originali u ekrani/ se ne diraju.
# python3 alati/obrada_69_98.py [deo imena ...]
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from obrada import OB, ucitaj, obrisi, pisi, zameni
from obrada_35_68 import sat
from PIL import Image
import numpy as np

SIVA = (143, 136, 165)

def izbaci_redove(im, opsezi):
    """Vadi vodoravne pojaseve iz mejla (mejl je slozen od redova, pa se spoj ne vidi)."""
    a = np.array(im)
    ostaje = np.ones(a.shape[0], bool)
    for y0, y1 in opsezi: ostaje[y0:y1] = False
    return Image.fromarray(a[ostaje], im.mode)

# --- racunar: sadrzaj bez bocnog menija, da slova na slajdu budu krupna --------
KROP_WEB = {
    '70-w-ceo-trening.webp': (430, 96, 1870, 1196),
    '71-w-vezbaci.webp': (430, 96, 1870, 1120),
    '72-w-profil.webp': (430, 84, 1870, 1160),
    '72-w-merenja.webp': (430, 96, 1870, 1000),
    '73-w-kalendar.webp': (430, 96, 1870, 1240),
    '74-w-termini.webp': (430, 84, 1870, 1250),
    '75-w-biblioteka.webp': (430, 96, 1870, 1120),
    '76-w-program.webp': (430, 100, 1870, 1250),
    '77-w-ishrana.webp': (430, 96, 1870, 1250),
    '78-w-finansije.webp': (430, 100, 1870, 1240),
    '78-w-finansije-klijenti.webp': (430, 84, 1870, 1200),
    '79-w-uplate.webp': (430, 96, 1870, 1250),
    '79-w-clanarine.webp': (430, 84, 1870, 990),
    '80-w-paketi.webp': (430, 84, 1870, 1240),
    '81-w-poruke.webp': (430, 96, 1870, 1216),
    '82-w-objave.webp': (430, 100, 1870, 1200),
    '82-w-objave-kartica.webp': (430, 100, 1870, 1200),
    '83-w-podsetnici.webp': (430, 96, 1870, 1160),
    '84-w-profil.webp': (430, 96, 1870, 1250),
    '93-s-izaberi-plan.webp': (316, 96, 1984, 1200),
    '94-s-proba-sa-karticom.webp': (316, 96, 1984, 1236),
    '94-s-naplata-nije-uspela.webp': (316, 96, 1984, 1236),
    '94-s-otkazana.webp': (316, 96, 1984, 1120),
    '95-s-kartice-fakture.webp': (316, 96, 1984, 1236),
    # prozori preko stranice
    '73-w-termin.webp': (716, 60, 1284, 1204),
    '76-w-tip-serije.webp': (700, 196, 1300, 1072),
    '80-w-novi-paket.webp': (672, 298, 1328, 954),
}

def r_web(i): return ucitaj(i).convert('RGB').crop(KROP_WEB[i])

def r_uzivo(i):
    im = zameni(ucitaj(i), (583, 806, 619, 819), 'Traka', px=15, pad=1)
    return im.convert('RGB').crop((430, 84, 1870, 1196))

def r_termini(i):
    # u mrezi pise "1 mesta" i "Nedeljni sablon"
    from obrada import OCR
    im = ucitaj(i)
    for x in OCR[i]:
        t = x['t'].strip()
        if t == '1 mesta': im = zameni(im, tuple(x['b']), '1 mesto', px=15, pad=1)
        elif 'ablon' in t: im = zameni(im, tuple(x['b']), 'Nedeljni raspored', tezina='SemiBold', pad=2)
    for b in ((545, 546, 597, 559), (731, 546, 785, 559), (915, 544, 969, 559)):   # OCR ih nije nasao u prvom prolazu
        im = zameni(im, b, '1 mesto', px=15, pad=1)
    return im.convert('RGB').crop(KROP_WEB[i])

def r_pocetna(i):
    return zameni(ucitaj(i), (1122, 393, 1162, 406), 'Traka za puls', px=16)

def r_profil_studio(i):
    im = zameni(ucitaj(i), (941, 1177, 1154, 1192), '000-0000001234567-00', px=17)
    return im.convert('RGB').crop((430, 84, 1880, 985))

# --- sajt ---------------------------------------------------------------------
def r_cena(i):
    # bez trenerovog licnog koda: ostaje samo da je vezbacima besplatno
    im = obrisi(ucitaj(i).convert('RGB'), (419, 836, 948, 880))
    return im.crop((0, 150, 2000, 930))

def r_brisanje(i):
    # stranica dalje pominje otkazivanje u prodavnici, pa se koristi samo gornji deo
    return ucitaj(i).convert('RGB').crop((470, 180, 1530, 835))

# --- telefon ------------------------------------------------------------------
def r_detalj_vreme(i):
    return zameni(ucitaj(i), (159, 948, 338, 968), '18. nov 2026. u 18:41', tezina='Medium')

def bez_trake(i, do):
    # traka Ukljuci obavestenja se vadi, a ostatak ekrana se podigne (samo do reda gde su ivice ekrana jos prave)
    im = ucitaj(i); a = np.array(im); dy, od, x0, x1 = 146, 396, 44, 716
    a[od - dy:do - dy, x0:x1] = a[od:do, x0:x1].copy()
    a[do - dy:do, x0:x1] = a[do + 2, x0:x1]
    return Image.fromarray(a, im.mode)

def r_bez_trake_spisak(i): return bez_trake(i, 1380)
def r_bez_trake_detalj(i): return bez_trake(i, 1290)

def r_registracija(i):
    return zameni(ucitaj(i), (94, 735, 320, 760), 'ime@primer.rs', pad=2)

# --- mejlovi: samo kartica mejla, najbolji deo --------------------------------
X0, X1 = 121, 1879

def mejl(i, y1=None, izbaci=(), y0=121, pre=None):
    im = ucitaj(i).convert('RGB')
    if pre: im = pre(im)
    pomak = sum(b - a for a, b in izbaci)
    if izbaci: im = izbaci_redove(im, izbaci)
    return im.crop((X0, y0, X1, (y1 - pomak) if y1 else im.height - 122))

def nad_obradom(i):
    # slika koja vec ima kopiju u obrada/ dobija izmenu preko nje
    return Image.open(f'{OB}/{i}').copy() if os.path.exists(f'{OB}/{i}') else ucitaj(i)

def izmene(i, *par):
    from obrada import OCR
    im = nad_obradom(i)
    for staro, novo in par:
        for x in OCR[i]:
            if staro in x['t']:
                b = tuple(x['b']); im = zameni(im, b, novo, px=9 if b[3] - b[1] < 14 else round((b[3] - b[1]) * .92), pad=2)
    return im

def r_dobrodoslica(im):
    return zameni(im, (466, 1401, 1433, 1442), 'Složiš ga jednom i dodeliš kome hoćeš.', px=34, boja=(120, 113, 135))

def bez_trajanja(im):
    # pozivnica kaze 24 sata, a kod vazi 7 dana
    return obrisi(im, (838, 1134, 1162, 1186))

MEJLOVI = {
    '89-m-pozivnica.webp': dict(pre=bez_trajanja),
    '89-m-clanarina-aktivna.webp': {},
    '89-m-clanarina-istice.webp': {},
    '90-m-dobrodoslica.webp': dict(y1=2190, pre=r_dobrodoslica),
    '90-m-proba-7-dana.webp': dict(y1=1720),
    '90-m-proba-3-dana.webp': dict(y1=2440, izbaci=[(800, 1150)]),
    '90-m-proba-danas.webp': dict(izbaci=[(866, 1164)]),
    '91-m-proba-istekla.webp': dict(izbaci=[(534, 956), (1528, 1722)]),
    '91-m-pretplata-aktivna.webp': dict(y1=1800),
    '91-m-povratak-1.webp': dict(y1=3200, izbaci=[(690, 930)]),
    '91-m-povratak-2.webp': dict(y1=2290),
}

RECEPTI = {i: r_web for i in KROP_WEB}
RECEPTI.update({
    '69-w-pocetna.webp': r_pocetna,
    '70-w-uzivo.webp': r_uzivo,
    '74-w-termini.webp': r_termini,
    '84-w-profil-studio.webp': r_profil_studio,
    '92-s-cena.webp': r_cena,
    '97-s-brisanje-naloga.webp': r_brisanje,
    '85-t-detalj.webp': r_detalj_vreme,
    '88-v-notifikacije.webp': r_bez_trake_spisak,
    '88-v-detalj.webp': r_bez_trake_detalj,
    '97-registracija.webp': r_registracija,
})
# nista licno ni stvarno na slikama: telefon, banka, Instagram nalog, rec sablon
TEL = '+381 60 000 0000'
for i, par in {
    '07-t-beleska.webp': (('+381 64', TEL),), '07-t-kontakt.webp': (('+381 64', TEL),), '08-t-clanarina-meni.webp': (('+381 64', TEL),),
    '33-t-rezervacije-uplata.webp': (('Banca Intesa', 'Primer banka'),), '52-v-ips-qr.webp': (('Banca Intesa', 'Primer banka'),),
    '08-t-dodeli-program.webp': (('Iz šablona', 'Gotov program'),), '08-t-dodeli-ishranu.webp': (('Iz sablona', 'Gotov plan'),),
    '31-t-mesec.webp': (('@marko.pt', 'Studio Forma'),), '31-t-rekord.webp': (('@marko.pt', 'Studio Forma'),),
    '31-t-termini.webp': (('@marko.pt', 'Studio Forma'),), '31-t-zavrsen.webp': (('@marko.pt', 'Studio Forma'),),
    '32-t-mesec-klijenta.webp': (('@marko.pt', 'Studio Forma'),), '33-t-uredi-profil.webp': (('@marko.pt', '@studio.forma'),),
}.items():
    RECEPTI[i] = (lambda i, par=par: izmene(i, *par))
RECEPTI['32-t-potpis-polja.webp'] = lambda i: zameni(nad_obradom(i), (51, 279, 162, 304), 'studio.forma', pad=2)
for i, kw in MEJLOVI.items():
    RECEPTI[i] = (lambda i, kw=kw: mejl(i, **kw))
# sat: dnevno vreme i na slajdovima 1, 2, 3, 13, 15 i na uvodu celine Sat
for i in ('56-s-set', '56-s-kardio', '57-s-prsten', '59-s-t-uzivo', '60-s-t-zaborav'):
    RECEPTI[f'{i}.webp'] = lambda i: sat(i)

if __name__ == '__main__':
    samo = sys.argv[1:] or None
    for ime, f in RECEPTI.items():
        if samo and not any(s in ime for s in samo): continue
        f(ime).save(f'{OB}/{ime}', quality=92, method=5)
        print(ime)
