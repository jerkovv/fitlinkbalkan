#!/usr/bin/env python3
# Snima oglase iz oglasi/*.html u izlaz/*.png (1080x1350, renderovano na 2x pa smanjeno) i pravi kontakt-list.
#   python3 snimi.py            sve
#   python3 snimi.py 03 07      samo oni ciji naziv pocinje tim brojem ili ga sadrzi
import glob, os, subprocess, sys
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
sta = sys.argv[1:]
# python3 snimi.py story [03- 07-]  snima oglasi-story/*.html (1080x1920) u izlaz-story/
STORY = bool(sta) and sta[0] == 'story'
if STORY: sta = sta[1:]
ULAZ, IZLAZ = ('oglasi-story', 'izlaz-story') if STORY else ('oglasi', 'izlaz')
VIS = 1920 if STORY else 1350
fajlovi = sorted(glob.glob(os.path.join(D, ULAZ, '*.html')))
if sta: fajlovi = [f for f in fajlovi if any(s in os.path.basename(f) for s in sta)]
os.makedirs(os.path.join(D, IZLAZ), exist_ok=True)
for f in fajlovi:
    ime = os.path.basename(f)[:-5]
    veliki = os.path.join(D, IZLAZ, ime + '@2x.png')
    subprocess.run([CH, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', '--window-size=1080,%d' % (VIS + 210), '--virtual-time-budget=8000',
                    '--screenshot=' + veliki, 'file://' + f], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    # Prozor je visi od platna pa se sece na 2160x2700: kad je prozor tacno 1350, Chrome povremeno
    # ne iscrta donjih 75 px (dugme ostane odseceno), bez greske.
    im = Image.open(veliki).convert('RGB')
    if im.size[0] != 2160 or im.size[1] < VIS * 2: print('  PAZNJA', ime, im.size)
    im = im.crop((0, 0, 2160, VIS * 2))
    im.resize((1080, VIS), Image.LANCZOS).save(os.path.join(D, IZLAZ, ime + '.png'), optimize=True)
    os.remove(veliki)
    print('ok', ime)
# kontakt-list svih gotovih
gotovi = sorted(g for g in glob.glob(os.path.join(D, IZLAZ, '*.png')) if not os.path.basename(g).startswith('_'))
if gotovi:
    k = 5; w, h = 432, (768 if STORY else 540); red = (len(gotovi) + k - 1) // k
    o = Image.new('RGB', (k * (w + 12) + 12, red * (h + 12) + 12), (30, 30, 34))
    for i, g in enumerate(gotovi):
        o.paste(Image.open(g).convert('RGB').resize((w, h), Image.LANCZOS), (12 + (i % k) * (w + 12), 12 + (i // k) * (h + 12)))
    o.save(os.path.join(D, IZLAZ, '_pregled.png'))
