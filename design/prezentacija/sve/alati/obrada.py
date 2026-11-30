#!/usr/bin/env python3
# Pravi obradjene kopije slika u sve/obrada/. Originali u sve/ekrani/ se nikad ne diraju.
# python3 alati/obrada.py          -> napravi sve kopije po RECEPTIMA
# gradi.py sam bira kopiju iz obrada/ kad postoji fajl istog imena.
import json, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
SVE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EK, OB = f'{SVE}/ekrani', f'{SVE}/obrada'
OCR = json.load(open(f'{SVE}/alati/ocr-ekrani.json'))

def font(tezina, px): return ImageFont.truetype(f'{SVE}/font/Poppins-{tezina}.ttf', px)

def obrisi(im, b):
    """Prekriva pravougaonik tako sto svaki red prelazi iz leve u desnu susednu boju (radi i na gradijentu)."""
    x0, y0, x1, y1 = b
    a = np.array(im).astype(float)
    for y in range(y0, y1):
        l, r = a[y, x0 - 2:x0].mean(axis=0), a[y, x1:x1 + 2].mean(axis=0)
        for x in range(x0, x1):
            t = (x - x0) / max(1, x1 - x0 - 1)
            a[y, x] = l * (1 - t) + r * t
    return Image.fromarray(a.round().astype('uint8'), im.mode)

def boja_teksta(im, b):
    x0, y0, x1, y1 = b
    a = np.array(im.convert('RGB'))[y0:y1, x0:x1].reshape(-1, 3)
    return tuple(int(v) for v in a[a.sum(axis=1).argmax()])

def pisi(im, xy, tekst, tezina, px, boja):
    # crta na 4x pa smanjuje, da ivice slova budu glatke kao na ekranu
    x, y = xy
    f = font(tezina, px * 4)
    l, t, r, bt = f.getbbox(tekst)
    w, h = (r + 8 * 4) // 4 + 1, (bt + 8 * 4) // 4 + 1
    m = Image.new('L', (w * 4, h * 4), 0)
    ImageDraw.Draw(m).text((8, 8), tekst, font=f, fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    sloj = Image.new(im.mode, (w, h), boja + ((255,) if im.mode == 'RGBA' else ()))
    im.paste(sloj, (x - 2, y - 2), m)
    return im

def zameni(im, b, tekst, tezina='Regular', px=None, boja=None, pad=3):
    x0, y0, x1, y1 = b
    boja = boja or boja_teksta(im, b)
    px = px or round((y1 - y0) * .86)
    im = obrisi(im, (x0 - pad, y0 - pad, x1 + pad, y1 + pad))
    return pisi(im, (x0, y0 - round(px * .12)), tekst, tezina, px, boja)

def pomeri_gore(im, x0, x1, y0, y1, dy):
    """Sece prazan red teksta: pomera deo ekrana nagore i popunjava dno bojom reda ispod."""
    a = np.array(im)
    a[y0 - dy:y1 - dy, x0:x1] = a[y0:y1, x0:x1].copy()
    a[y1 - dy:y1, x0:x1] = a[y1 + 2, x0:x1]
    return Image.fromarray(a, im.mode)

def mejlovi(im, ime):
    for x in OCR[ime]:
        if 'gmail' in x['t']:
            im = zameni(im, tuple(x['b']), 'ime@primer.rs')
    return im

def ucitaj(ime): return Image.open(f'{EK}/{ime}').copy()

def r_polar(ime):
    im = ucitaj(ime)
    for x in OCR[ime]:
        if x['t'].strip() == 'Polar':
            b = x['b']; im = zameni(im, (b[0] + 2, b[1], b[2], b[3]), 'Traka za puls', px=16)
    return im

def r_pad(ime):
    im = ucitaj(ime)
    im = obrisi(im, (556, 386, 660, 428))     # oznaka -30% na kartici
    im = obrisi(im, (84, 876, 460, 948))      # -30% i "do danas..."
    return obrisi(im, (560, 846, 678, 906))   # oznaka "pad"

def r_upis(ime):
    im = ucitaj(ime)
    im = obrisi(im, (66, 212, 640, 306))
    return pomeri_gore(im, 50, 712, 312, 1398, 92)

def r_cet(ime):
    im = ucitaj(ime)
    for b in [(76, 1053, 130, 1077), (76, 1149, 132, 1173), (626, 1246, 682, 1270)]:
        im = obrisi(im, b)
    # vreme ispred reci "procitano" se brise, a rec se ispisuje ponovo uz desnu ivicu
    boja = (238, 226, 248)
    im = obrisi(im, (530, 955, 686, 987))
    f = font('Regular', 18); w = f.getbbox('pročitano')[2]
    return pisi(im, (680 - w, 958), 'pročitano', 'Regular', 18, boja)

def r_vreme_poruke(ime):
    return obrisi(ucitaj(ime), (616, 1370, 672, 1397))

def r_red_ispod(ime):
    return obrisi(ucitaj(ime), (84, 1446, 672, 1500))

RECEPTI = {
    # ime izlaza: (izvor, funkcija)
    '03-w-pocetna.webp': r_polar,
    '07-t-kontakt.webp': lambda i: mejlovi(ucitaj(i), i),
    '08-t-clanarina-meni.webp': lambda i: mejlovi(ucitaj(i), i),
    '17-t-dodeli-vezbacu.webp': lambda i: mejlovi(ucitaj(i), i),
    '21-t-dodeli-plan.webp': lambda i: mejlovi(ucitaj(i), i),
    '25-t-finansije.webp': r_pad,
    '26-t-trend.webp': r_pad,
    '09-t-upisi-trening.webp': r_upis,
    '30-t-cet.webp': r_cet,
    '13-t-brze-poruke.webp': r_vreme_poruke,
    '33-t-uredi-profil.webp': r_red_ispod,
}
ISECCI = {
    # novo ime: (izvor, (x0, y0, x1, y1))
    '23-w-lista-cekanja.webp': ('73-w-termin.webp', (722, 66, 1279, 1200)),
    '09-t-zdravlje-kartice.webp': ('09-t-zdravlje.webp', (56, 336, 704, 612)),
    '09-t-napredak-meni.webp': ('07-t-kontakt.webp', (44, 360, 716, 812)),
    '32-t-potpis-polja.webp': ('32-t-potpis.webp', (40, 590, 720, 1268)),
    '32-t-izgled-polja.webp': ('32-t-izgled.webp', (40, 590, 720, 1196)),
}

if __name__ == '__main__':
    os.makedirs(OB, exist_ok=True)
    for ime, f in RECEPTI.items():
        f(ime).save(f'{OB}/{ime}', quality=92, method=5)
    for ime, (izv, b) in ISECCI.items():
        ucitaj(izv).crop(b).save(f'{OB}/{ime}', quality=92, method=5)
    print('obradjeno:', len(RECEPTI) + len(ISECCI))
