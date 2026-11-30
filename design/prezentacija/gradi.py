# Sklapa slajdove (deck/) u jednu stranu sa pravim slajdovima 16:9.
# python3 gradi.py [izlaz.html]  ->  podrazumevano ~/Documents/fitlink-landing/prezentacija.html
# Nove slike (tel2-*.webp) su u ekrani/ i pre objave se kopiraju u fitlink-landing/slike/.
# DEK=<folder sa deck.json> gradi iz drugog foldera.
import json, re, os, sys
OVDE = os.path.dirname(os.path.abspath(__file__))
IZLAZ = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/Documents/fitlink-landing/prezentacija.html')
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
 '22b2b26d86ce252a36bebc3f3f9908e8':'tel2-a-clanarina.webp',
 '7277a5d71eae323ac7328aad9f91bb07':'tel2-a-dan.webp',
 'd73c445b0db6c2d953d9906c4b02e748':'tel2-a-ishrana.webp',
 '8505c65591f6d7ee85d74089665d7c86':'tel2-a-napredak.webp',
 '15c3209b9f9335ec7343b60fbcec1b7a':'tel2-a-odmor.webp',
 '28b0027cfd0956d369b16fabe3d1a9cf':'tel2-a-pocetna.webp',
 'b73a0f70d440edb2925af5a8b4e858b1':'tel2-a-rezervisi.webp',
 '85f6dda1de4d2cc11881595cf74d945e':'tel2-a-slobodan.webp',
 '8718ec57999e7b378bd2c3beb2ba8c00':'tel2-a-trening.webp',
 '7b0deaf4aa8f7b4f4f92a3ef0652aaa4':'tel2-t-clanarine.webp',
 'ba527dbfa57dbef03071a94a3ee672ad':'tel2-t-finansije.webp',
 '17edb0bcf5b0f95843e42ac1ae5b41e1':'tel2-t-ishrana.webp',
 '873debef84bf406c82e5b05a1b69efb0':'tel2-t-kalendar.webp',
 '0070a1ba635dfa78a1ab280751416773':'tel2-t-obavestenje-svima.webp',
 '9975c977ccaa531508f4ef926c94c5f1':'tel2-t-objave.webp',
 '03a3c9d2082b4ff39d6115fd7e212fe3':'tel2-t-pocetna.webp',
 '7003ada357621fa694aa7d8a82a117b0':'tel2-t-podeli-mesec.webp',
 'a6705a7f11a4026b2bf1832d7cb0f1a6':'tel2-t-podeli-termini.webp',
 'a098f8647a5f448cd389f602e116d24d':'tel2-t-podrska.webp',
 'b4460590bc478791d19818e4c5a71d63':'tel2-t-podsetnici.webp',
 '3ef5e5dd2053a8d574b91553bb935a45':'tel2-t-profil.webp',
 'c89d6dd8526fc04230fa9c74075ac9cb':'tel2-t-programi.webp',
 '053221e2340a6f4da4425c75e3c373ac':'tel2-t-studio.webp',
 '19baba32ec845c8b83340cf612171110':'tel2-t-tip-serije.webp',
 '10f25bc87f0a5a8692b26e6f25bf9e33':'tel2-t-uplate.webp',
 'b310a0c2de9f387046e5a7611ea4ae71':'tel2-t-uredi.webp',
 '289c03ba6365ee97b996924ef16b2c81':'tel2-t-urednik.webp',
 '9146c21b62b0b827649ebe90b6fb2549':'tel2-t-uzivo-detalj.webp',
 '70fc8ed793867d70d1cf80b575558aea':'tel2-t-uzivo-spisak.webp',
 '425343df1a6f9ce82aae461b04c0707e':'tel2-t-vezbaci.webp',
 '1e87aec9ab2a279abd066a3bddd276fd':'web-pocetna.webp',
 '3efb392a2f66d8b5b9a4c1d8bca44a44':'tel2-a-zavrsen.webp',
}
K = os.environ.get('DEK') or (f'{OVDE}/deck/project' if os.path.exists(f'{OVDE}/deck/project') else f'{OVDE}/deck')
dek = json.load(open(f'{K}/deck.json'))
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
