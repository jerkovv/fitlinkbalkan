#!/usr/bin/env python3
"""Snima kartice.html: izlaz/_pregled.png (sve), izlaz/celina-N.png i svaku karticu u punoj velicini.
   python3 snimi.py            sve
   python3 snimi.py s1 k3      samo navedene celine ili kartice"""
import pathlib, subprocess, sys
from PIL import Image, ImageChops
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
TU = pathlib.Path(__file__).parent
IZ = TU / 'izlaz'; IZ.mkdir(exist_ok=True)
STORY = {'k1', 'k3', 'k10', 'k12', 'k13'}
IME = {'k1': 'rekord-story', 'k2': 'rekord-objava', 'k3': 'trening-story', 'k4': 'trening-objava',
       'k5': 'mesec-1-naslovna', 'k6': 'mesec-2-dolasci', 'k7': 'mesec-3-napredak', 'k8': 'mesec-4-zbir',
       'k9': 'mesec-5-poziv', 'k10': 'trener-mesec-story', 'k11': 'trener-mesec-objava',
       'k12': 'vezbac-story', 'k13': 'nalepnica-story'}

def snimi(hes, sirina, visina, razmera, izlaz, strana='kartice.html'):
    subprocess.run([CH, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    f'--force-device-scale-factor={razmera}', f'--window-size={sirina},{visina}',
                    '--virtual-time-budget=6000', f'--screenshot={izlaz}',
                    f'file://{TU / strana}' + (f'#{hes}' if hes else '')],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    return Image.open(izlaz).convert('RGB')

def obrezi(im, rub=0):
    b = ImageChops.difference(im, Image.new('RGB', im.size, im.getpixel((2, 2)))).getbbox()
    return im.crop((0, 0, min(im.width, b[2] + rub), min(im.height, b[3] + rub)))

sta = sys.argv[1:]
for k, ime in IME.items():
    if sta and k not in sta: continue
    v = 1920 if k in STORY else 1350
    f = IZ / f'{ime}.png'
    snimi(k, 1080, v + 200, 1, f).crop((0, 0, 1080, v)).save(f, optimize=True); print('ok', ime)
for n in range(1, 7):
    if sta and f's{n}' not in sta: continue
    f = IZ / f'celina-{n}.png'
    obrezi(snimi(f's{n}', 2100, 1100, 2, f), 72).save(f, optimize=True); print('ok celina', n)
if not sta:
    f = IZ / '_pregled.png'
    im = snimi('', 2060, 5000, 1, f)
    b = ImageChops.difference(im, Image.new('RGB', im.size, im.getpixel((2, im.height - 2)))).getbbox()
    im.crop((0, 0, 2060, min(im.height, b[3] + 40))).save(f, optimize=True); print('ok pregled', im.size)

# Drugi list (opcije.html): celine o1..o5 i sest novih kartica n1..n6.
NOVE = {'n1': ('pre-i-posle-story', 1920), 'n2': ('slobodni-termini-story', 1920), 'n3': ('grupni-trening-story', 1920),
        'n4': ('trening-nedelje-story', 1920), 'n5': ('jubilej-objava', 1350), 'n6': ('najredovniji-objava', 1350)}
for k, (ime, v) in NOVE.items():
    if sta and k not in sta: continue
    f = IZ / f'{ime}.png'
    snimi(k, 1080, v + 200, 1, f, 'opcije.html').crop((0, 0, 1080, v)).save(f, optimize=True); print('ok', ime)
for n, ime in enumerate(('opcije-izgledi', 'opcije-uredjivanje', 'nove-kartice', 'mesto-trener', 'mesto-klijent'), 1):
    if sta and f'o{n}' not in sta: continue
    f = IZ / f'{ime}.png'
    obrezi(snimi(f'o{n}', 2500, 1100, 2, f, 'opcije.html'), 72).save(f, optimize=True); print('ok', ime)
