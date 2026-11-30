# Sklapa slajdove (deck/) u jednu stranu sa pravim slajdovima 16:9.
# python3 gradi.py  ->  ~/Documents/fitlink-landing/prezentacija.html
import json, re, os
OVDE = os.path.dirname(os.path.abspath(__file__))
IZLAZ = os.path.expanduser('~/Documents/fitlink-landing/prezentacija.html')
BLOB = {
 '15cdbc1e1a3e84bcf832f2fbd47be64b':'fitlink-logo.svg','0f35d94e09a35ee920dd59384e28a26c':'fitlink-znak.svg',
 '9def68ca3d18687da2654f9f12a4c470':'tel-t-pocetna.webp','6e43d0816f8a0c1fd46b00216e5db7f0':'tel-t-studio.webp',
 'a05c2402b095485ed30a28eac0eed565':'tel-t-vezbaci.webp','a8b088fceae4047c6db86d4da92daf08':'tel-t-uzivo-spisak.webp',
 '08fb77b82ff1d4dac5ff19928a715388':'tel-t-uzivo-detalj.webp','045cb484934000b3e6695eaf8ed8706a':'tel-zakljucan-ekran.webp',
 '225548ac5a2aeef342fe46d109ea03c6':'tel-t-kalendar.webp','ccbaa37104a191984b3ed0eb5eb2d90d':'tel-t-uplate.webp',
 'a817382f6512e6e660001467930c4fa0':'tel-t-finansije.webp','c7a14f1a79cc07c5f74086716d5baf15':'tel-t-programi.webp',
 '00b69e05cae389548bfc06db162f0773':'tel-t-urednik.webp','f0ff72e2793ec59d83830cf14cfc517a':'tel-t-biblioteka.webp',
 '2cbd7244292c327afdd9cb301ad46ee6':'tel-t-ishrana.webp','1a3c9ee8af706da596d56087a7d3da77':'tel-t-profil.webp',
 '28f4b19ccee192ce4a77764b52f3ede9':'tel-a-pocetna.webp','f05bf164a86b21836b6ace6763701637':'tel-a-dan.webp',
 '94447eeceba7b8b644cae846a49e0282':'tel-a-rezervisi.webp','7aeeaa816ab61c2b0dd6c4e50df615da':'tel-a-trening.webp',
 '253fd292d22e3cc3bca1d23ee95e5cf7':'tel-a-odmor.webp','1eba63ac02d807b66449ebe21a04bc67':'tel-a-slobodan.webp',
 '1d24bfd5f3f605128d55092ce2357e2f':'tel-a-ishrana.webp','d8842ff4200a7530397e0af430af2538':'tel-a-napredak.webp',
 'ce8824fa6bc84730456e0c7b7ce32295':'sat-t-p-uzivo.webp','58708eaea5484d1840d777f41fa4df0a':'sat-t-p-vezbac.webp',
 'ef987817bb1fb7b13b4ec473e8076788':'sat-t-p-danas.webp','445a1ff21bcd6472a6ab0845ef60e8ad':'sat-izbor.webp',
 'f468d4df28b86d4b001c0c17c0b0b5a0':'sat-v-set.webp','733dabe28604a38e4a53ce1f94d15c83':'sat-v-pauza.webp',
 '96a4a7c98a9bbdd4f8140ac68e97908d':'sat-prsten.webp','2c822b367a122119cce596896829b244':'sat-poruka.webp',
}
dek = json.load(open(f'{OVDE}/deck/project/deck.json')) if os.path.exists(f'{OVDE}/deck/project/deck.json') else json.load(open(f'{OVDE}/deck/deck.json'))
K = f'{OVDE}/deck/project' if os.path.exists(f'{OVDE}/deck/project') else f'{OVDE}/deck'
css = open(f'{K}/deck.css').read()
slajdovi = []
for i, sid in enumerate(dek['order']):
    h = open(f'{K}/slides/{sid}.html').read().strip()
    h = re.sub(r'<aside>.*?</aside>\s*', '', h, flags=re.S)
    def zameni(m):
        assert m.group(1) in BLOB, m.group(1)
        return 'slike/' + BLOB[m.group(1)]
    h = re.sub(r'/_blob/([0-9a-f]{32})', zameni, h)
    h = h.replace('<div class="pg"></div>', f'<div class="pg">{i+1}</div>')
    slajdovi.append(h)
sablon = open(f'{OVDE}/sablon.html').read()
out = sablon.replace('/*DEK_CSS*/', css).replace('<!--SLAJDOVI-->', '\n'.join(slajdovi)).replace('{{N}}', str(len(slajdovi)))
open(IZLAZ, 'w').write(out)
print('slajdova:', len(slajdovi), '->', IZLAZ, len(out)//1024, 'KB')
