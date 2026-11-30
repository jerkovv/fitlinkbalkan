#!/usr/bin/env python3
# Pravi FitLink-prezentacija-sve.pdf iz prezentacija.html (preko ../pdf.mjs).
# Slike za PDF se privremeno smanje i pretvore u JPEG, da fajl ne bude ogroman; prozirne ivice telefona se seku u CSS-u.
import os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
OVDE = os.path.dirname(os.path.abspath(__file__))
PRIV = f'{OVDE}/.pdf-slike'
IZLAZ = f'{OVDE}/FitLink-prezentacija-sve.pdf'

def spremi(rel):
    im = Image.open(f'{OVDE}/{rel}')
    ime = os.path.basename(rel).rsplit('.', 1)[0] + '.jpg'
    if im.mode == 'RGBA':
        poz = Image.new('RGB', im.size, (11, 10, 16)); poz.paste(im, (0, 0), im); im = poz
    else: im = im.convert('RGB')
    gr = 640 if im.width <= 800 else 1500
    if im.width > gr: im = im.resize((gr, round(im.height * gr / im.width)), Image.LANCZOS)
    im.save(f'{PRIV}/{ime}', quality=84, optimize=True, progressive=True)
    return rel, f'.pdf-slike/{ime}'

def main():
    h = open(f'{OVDE}/prezentacija.html', encoding='utf-8').read()
    shutil.rmtree(PRIV, ignore_errors=True); os.makedirs(PRIV)
    sl = sorted(set(re.findall(r'src="((?:ekrani|obrada)/[^"]+)"', h)))
    with ThreadPoolExecutor(6) as ex:
        for rel, novo in ex.map(spremi, sl): h = h.replace(f'src="{rel}"', f'src="{novo}"')
    # border-radius, ne clip-path: clip-path brise slike koje prelaze ivicu strane u PDF-u
    css = '<style>.tel img{border-radius:16.6% / 8.2%}.tel img[src*="-a-"]{border-radius:15.5% / 7.6%}</style></head>'
    h = h.replace('</head>', css, 1)
    privremeni = f'{OVDE}/.pdf.html'
    open(privremeni, 'w', encoding='utf-8').write(h)
    try:
        subprocess.run(['node', f'{OVDE}/../pdf.mjs', 'file://' + privremeni, IZLAZ], check=True)
    finally:
        os.remove(privremeni); shutil.rmtree(PRIV, ignore_errors=True)
    print(f'{os.path.getsize(IZLAZ) // 1024 // 1024} MB -> {IZLAZ}')
    uporedi()

def uporedi():
    """Svaka strana PDF-a se poredi sa slajdom na ekranu, da nijedna slika ne nestane u štampi."""
    import glob, tempfile
    import numpy as np
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['swiftc', '-O', f'{OVDE}/alati/pdf-strane.swift', '-o', f'{t}/str'], check=True, stderr=subprocess.DEVNULL)
        subprocess.run(['node', f'{OVDE}/alati/kroz.mjs', 'snimi', f'{OVDE}/prezentacija.html', f'{t}/e'], check=True, stdout=subprocess.DEVNULL)
        ekr = sorted(glob.glob(f'{t}/e/*.jpg'))
        subprocess.run([f'{t}/str', IZLAZ, t] + [str(i) for i in range(1, len(ekr) + 1)], check=True, stdout=subprocess.DEVNULL)
        lose = []
        for i, f in enumerate(ekr, 1):
            a = np.array(Image.open(f).convert('RGB').resize((480, 270))).astype(float)
            b = np.array(Image.open(f'{t}/pdf-{i}.jpg').convert('RGB').resize((480, 270))).astype(float)
            r = float(np.abs(a - b).mean())
            if r > 6: lose.append(f'{os.path.basename(f)} ({r:.1f})')
    if lose: sys.exit('PDF SE RAZLIKUJE OD EKRANA: ' + ', '.join(lose))
    print(f'PDF proveren: {len(ekr)} strana odgovara ekranu')

if __name__ == '__main__': main()
