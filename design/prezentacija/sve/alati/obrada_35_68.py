#!/usr/bin/env python3
# Obradjene kopije slika za slajdove 35 do 68. Originali u ekrani/ se ne diraju.
# python3 alati/obrada_35_68.py
# Slike koje koriste i slajdovi 1 do 34 dobijaju novo ime (v-...), da oni ostanu isti kao pre.
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from obrada import OCR, OB, ucitaj, obrisi, pisi, zameni, font
from PIL import Image, ImageDraw, ImageFont
import numpy as np

SF = '/System/Library/Fonts/SFCompact.ttf'

def kutija(ime, tekst):
    for x in OCR[ime]:
        if tekst in x['t']: return tuple(x['b'])
    raise SystemExit(f'nema "{tekst}" na {ime}')

def kutije(ime, tekst): return [tuple(x['b']) for x in OCR[ime] if tekst in x['t']]

def boja_svetla(im, b):
    x0, y0, x1, y1 = b
    a = np.array(im.convert('RGB'))[y0:y1, x0:x1].reshape(-1, 3)
    return tuple(int(v) for v in a[a.sum(axis=1).argmax()])

def red(im, b, tekst, tezina='Regular', px=None, boja=None):
    """Zamenjuje ceo red teksta, poravnat levo."""
    return zameni(im, b, tekst, tezina=tezina, px=px, boja=boja)

# --- sat: vreme u uglu -------------------------------------------------------
def sat_vreme(im, b, vreme):
    x0, y0, x1, y1 = b
    boja = boja_svetla(im, b)
    im = obrisi(im, (x0 - 4, y0 - 3, x1 + 6, y1 + 3))
    f = ImageFont.truetype(SF, 124)
    f.set_variation_by_name('Regular')
    l, t, r, bt = f.getbbox(vreme)
    w, h = r + 12, bt + 12
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).text((6, 6), vreme, font=f, fill=255)
    m = m.crop(m.getbbox())
    v = y1 - y0
    m = m.resize((round(m.width * v / m.height), v), Image.LANCZOS)
    sloj = Image.new(im.mode, m.size, boja + ((255,) if im.mode == 'RGBA' else ()))
    im.paste(sloj, (x1 - m.width, y0), m)
    return im

def sat(ime, vreme='18:24', izmene=()):
    im = ucitaj(ime)
    for x in OCR[ime]:
        t = x['t'].strip()
        if len(t) == 5 and t[2] == ':' and x['b'][1] < 80 and x['b'][0] > 200:
            im = sat_vreme(im, tuple(x['b']), vreme)
    for staro, novo, tez in izmene:
        b = next(tuple(x['b']) for x in OCR[ime] if x['t'].strip() == staro)
        im = red(im, b, novo, tezina=tez, px=round((b[3] - b[1]) * .84))
    return im

# --- QR kod: izgleda isto, ali se ne moze ocitati -----------------------------
def qr_pokvari(im, seme=7, y_od=0, y_do=None):
    a = np.array(im.convert('RGB')).astype(int)
    H, W = a.shape[:2]
    sv = (a.min(axis=2) > 235)
    sv[:y_od] = False
    if y_do: sv[y_do:] = False
    # beli panel sa kodom: najveci blok belih piksela u sredini ekrana
    kol = np.where(sv[:, 150:610].sum(axis=0) > 60)[0] + 150
    x0p, x1p = kol.min(), kol.max()
    red_ = np.where(sv[:, x0p:x1p].sum(axis=1) > (x1p - x0p) * .3)[0]
    y0p, y1p = red_.min(), red_.max()
    tam = (a[y0p:y1p + 1, x0p:x1p + 1].max(axis=2) < 90)
    # uglovi panela su zaobljeni, pa se granice koda traze samo kroz sredinu panela
    k = np.where(tam[44:-44, :].sum(axis=0) > 6)[0]
    r = np.where(tam[:, 44:-44].sum(axis=1) > 6)[0]
    qx0, qx1, qy0 = x0p + k.min(), x0p + k.max() + 1, y0p + r.min()
    S = qx1 - qx0
    # broj modula: trazi mrezu po kojoj su polja najcistija
    naj, nN = -1, 0
    for N in range(21, 62, 4):
        m = S / N; sk = 0
        for i in range(N):
            for j in range(min(N, int((y1p - qy0) / m))):
                c = tam[int(qy0 - y0p + (j + .5) * m), int(qx0 - x0p + (i + .5) * m)] if int(qy0 - y0p + (j + .5) * m) < tam.shape[0] else False
                x = tam[int(qy0 - y0p + j * m + 1):int(qy0 - y0p + (j + 1) * m - 1), int(qx0 - x0p + i * m + 1):int(qx0 - x0p + (i + 1) * m - 1)]
                if x.size: sk += (x == c).mean()
        sk /= max(1, N * min(N, int((y1p - qy0) / m)))
        if sk > naj: naj, nN = sk, N
    N = nN; m = S / N; R = random.Random(seme)
    cuvaj = lambda i, j: (i < 8 and j < 8) or (i >= N - 8 and j < 8) or (i < 8 and j >= N - 8)
    bela, crna = np.array([255, 255, 255]), a[qy0 + 2, qx0 + 2]
    for j in range(N):
        y0, y1 = round(qy0 + j * m), round(qy0 + (j + 1) * m)
        if y0 > y1p: break
        for i in range(N):
            if cuvaj(i, j): continue
            x0, x1 = round(qx0 + i * m), round(qx0 + (i + 1) * m)
            a[y0:min(y1, y1p + 1), x0:x1] = crna if R.random() < .5 else bela
    print(f'  QR: {N} modula, {S}px, cistoca mreze {naj:.3f}')
    izl = Image.fromarray(a.astype('uint8'), 'RGB')
    if im.mode == 'RGBA': izl.putalpha(im.getchannel('A'))   # providni uglovi okvira ostaju providni
    return izl

# --- recepti -----------------------------------------------------------------
def r_kod_poziva(i):
    im = ucitaj(i)
    im = zameni(im, kutija(i, 'ana.markovic'), 'ime@primer.rs')
    return obrisi(im, (100, 1006, 660, 1094))

def r_telefon(i):
    return zameni(ucitaj(i), kutija(i, '+381'), '+381 60 000 0000')

def r_dani(i):
    im = ucitaj(i)
    for x in OCR[i]:
        t = x['t']
        if t.startswith('1 vežba'):
            n = t.replace('1 vežba', '5 vežbi').replace('Termin u sreda', 'Termin u sredu').replace('•', '·')
            im = zameni(im, tuple(x['b']), n, px=18)
    return im

def r_zavrsen(i):
    im = ucitaj(i)
    for st, nv in (('23:16', '18:00'), ('23:44', '18:28'), ('00:11', '18:55')):
        b = next(tuple(x['b']) for x in OCR[i] if x['t'].strip() == st)
        im = zameni(im, b, nv, pad=2)
    return im

def r_poruke(i):
    im = ucitaj(i)
    for x in OCR[i]:
        t = x['t'].strip()
        b = tuple(x['b'])
        if b[1] < 200: continue
        if t.endswith('pročitano'):
            boja = boja_svetla(im, b)
            im = obrisi(im, (b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3))
            f = font('Regular', 17); w = f.getbbox('pročitano')[2]
            im = pisi(im, (b[2] - w, b[1] + 1), 'pročitano', 'Regular', 17, boja)
        elif len(t) == 5 and t[2] == ':':
            im = obrisi(im, (b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3))
    return im

def r_polar(i, b=None, nv='Traka za puls', **kw):
    im = ucitaj(i)
    b = b or next(tuple(x['b']) for x in OCR[i] if 'Polar' in x['t'])
    return zameni(im, b, nv, **kw)

def bez_uskoro(i, y_skok_od, y_do, dy, x0=44, x1=716):
    """Sklanja blok Uskoro: donji deo ekrana podigne, a dno popuni pozadinom."""
    im = ucitaj(i)
    a = np.array(im)
    a[y_skok_od - dy:y_do - dy, x0:x1] = a[y_skok_od:y_do, x0:x1].copy()
    a[y_do - dy:y_do, x0:x1] = a[y_do + 3, x0:x1]
    return Image.fromarray(a, im.mode)

RECEPTI = {
    '35-v-kod-poziva.webp': r_kod_poziva,
    '35-v-dovrsi-profil.webp': r_telefon,
    '53-v-uredi-podatke.webp': r_telefon,
    '36-v-tvoj-plan.webp': r_dani,
    '36-v-ceo-program.webp': r_dani,
    '43-v-treninzi.webp': r_dani,
    '42-v-zavrsen.webp': r_zavrsen,
    '42-v-po-vezbi.webp': r_zavrsen,
    '42-v-komentar.webp': r_zavrsen,
    '53-v-poruke.webp': r_poruke,
    '53-v-podrska.webp': r_poruke,
    '54-a-zdravstveni.webp': lambda i: zameni(ucitaj(i), kutija(i, 'Poslednje'), 'Poslednje povlačenje: danas u 12:22'),
    '54-v-trening-sa-sata.webp': lambda i: zameni(ucitaj(i), kutija(i, '19. NOV'), '19. NOV U 18:22', tezina='Medium'),
    '64-a-senzor.webp': lambda i: r_polar(i, tezina='Medium'),
    '64-a-trazi.webp': lambda i: r_polar(i, tezina='Medium'),
    '64-v-kartica-uredjaja.webp': lambda i: r_polar(i, b=(114, 447, 200, 463), px=15),
    '68-a-rad-u-pozadini.webp': lambda i: r_polar(i, nv='Traka za puls · 132 bpm uživo ·'),
    '52-v-ips-qr.webp': lambda i: qr_pokvari(ucitaj(i), y_od=270, y_do=628),
    '52-v-kes-ili-racun.webp': lambda i: qr_pokvari(ucitaj(i), y_od=1040),
    '63-a-povezani.webp': lambda i: bez_uskoro(i, 1180, 1420, 178),
    '63-v-povezani-iphone.webp': lambda i: bez_uskoro(i, 1094, 1340, 110),
    # sat: vreme u uglu prati dan u sali
    '55-s-izbor.webp': lambda i: sat(i, izmene=(('Na redu • 6 vežbi', 'Na redu · 5 vežbi', 'Regular'), ('6 vežbi', '5 vežbi', 'Regular'))),
    '55-s-pocetni.webp': lambda i: sat(i, izmene=(('6 vežbi', '5 vežbi', 'Regular'),)),
    '60-s-t-danas.webp': lambda i: sat(i, '08:25', izmene=(('Group HIIT', 'Grupni HIIT', 'Medium'),)),
    '60-s-t-termin.webp': lambda i: sat(i, '17:35'),
}
for ime in ('55-s-nalog', '55-s-pokretanje', '56-s-brojcanik', '56-s-superset', '57-s-lestvica', '57-s-tabla', '57-s-traka',
            '58-s-kraj', '58-s-pauza', '58-s-poruka', '58-s-slobodan', '59-s-t-poruka', '59-s-t-puls', '59-s-t-vezbac', '60-s-t-zahtev'):
    RECEPTI[f'{ime}.webp'] = lambda i: sat(i)
# ove slike su i na slajdovima 1 do 34 ili na uvodnom slajdu celine, pa kopija dobija novo ime
NOVO_IME = {'v-57-s-prsten.webp': '57-s-prsten.webp', 'v-56-s-set.webp': '56-s-set.webp', 'v-56-s-kardio.webp': '56-s-kardio.webp', 'v-59-s-t-uzivo.webp': '59-s-t-uzivo.webp', 'v-60-s-t-zaborav.webp': '60-s-t-zaborav.webp'}

# isecci: pravih fotografija tela u demou nema, pa slajd 50 koristi samo delove ekrana bez slike
ISECCI = {
    '50-i-dodaj.webp': ('49-v-tabela.webp', (52, 1092, 708, 1257)),
    '50-i-privatno.webp': ('50-a-fotka.webp', (50, 622, 712, 828)),
    '50-i-podeli.webp': ('50-a-fotografije.webp', (52, 706, 712, 904)),
}

if __name__ == '__main__':
    samo = sys.argv[1:] or None
    for ime, f in RECEPTI.items():
        if samo and not any(s in ime for s in samo): continue
        print(ime); f(ime).save(f'{OB}/{ime}', quality=92, method=5)
    for novo, izv in NOVO_IME.items():
        if samo and not any(s in novo for s in samo): continue
        print(novo); sat(izv).save(f'{OB}/{novo}', quality=92, method=5)
    for novo, (izv, b) in ISECCI.items():
        if samo and not any(x in novo for x in samo): continue
        print(novo); ucitaj(izv).crop(b).save(f'{OB}/{novo}', quality=92, method=5)
