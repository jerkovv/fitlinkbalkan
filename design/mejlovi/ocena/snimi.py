#!/usr/bin/env python3
"""Snima tri primera (A, B, C) jedan pored drugog u pregled-ocena.png: python3 snimi.py"""
import subprocess, pathlib
from PIL import Image, ImageChops
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
TU = pathlib.Path(__file__).parent
slike = []
for f in sorted(TU.glob('[ABC]-*.html')):
    iz = TU / (f.stem + '.png')
    subprocess.run([CH, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--blink-settings=preferredColorScheme=1', '--window-size=680,3200', '--virtual-time-budget=5000',
                    f'--screenshot={iz}', f'file://{f}'], capture_output=True)
    im = Image.open(iz).convert('RGB')
    b = ImageChops.difference(im, Image.new('RGB', im.size, im.getpixel((2, 2)))).getbbox()
    im = im.crop((0, 0, im.width, min(im.height, b[3] + 60))); iz.unlink(); slike.append(im)
o = Image.new('RGB', (sum(i.width for i in slike), max(i.height for i in slike)), slike[0].getpixel((2, 2)))
x = 0
for i in slike: o.paste(i, (x, 0)); x += i.width
o.save(TU / 'pregled-ocena.png'); print(o.size)
