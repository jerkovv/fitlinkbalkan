#!/usr/bin/env python3
# Proverava prezentaciju. python3 provera.py            -> svih 98 slajdova i svih 566 opcija
#                         python3 provera.py --do 34    -> samo slajdovi 1 do 34 i njihove opcije
#                         python3 provera.py --od 35 --do 54  -> samo jedna celina (Vežbač)
# Izlazi sa kodom 1 ako nešto ne valja.
import json, os, re, subprocess, sys, glob, tempfile, unicodedata
from concurrent.futures import ThreadPoolExecutor
OVDE = os.path.dirname(os.path.abspath(__file__))
DO = int(sys.argv[sys.argv.index('--do') + 1]) if '--do' in sys.argv else 98
OD = int(sys.argv[sys.argv.index('--od') + 1]) if '--od' in sys.argv else 1
KRAJ_ODELJKA = {'1': 34, '2': 54, '3': 62, '4': 68, '5': 84, '6': 91, '7': 97}   # poslednji slajd svake celine po planu
POCETAK_ODELJKA = {'1': 4, '2': 35, '3': 55, '4': 63, '5': 69, '6': 85, '7': 92}
ZABRANJENO = [r'\brpe\b', r'sablon', r'\b1rm\b', r'ambasador', r'trenerov kod', r'licni kod', r'\beu\b', r'polar', r'coospo', r'wahoo', r'magene', r'amazfit',
              r'galaxy', r'xiaomi', r'fitbit', r'whoop', r'strava', r'wear os', r'uredjaj koji salje puls', r'uredaj koji salje puls', r'zakljucan ekran']
NA_SLICI = [r'gmail', r'-\s?30\s?%', r'\bpad\b', r'odradio', r'termin u sreda', r'polar', r'fitbit', r'whoop', r'strava', r'wear os', r'coospo', r'wahoo', r'magene', r'amazfit', r'galaxy', r'xiaomi', r'ambasador']
NA_SLICI_TACNO = ['USKORO']   # naslov liste integracija koje ne postoje; oznaka članarine "Uskoro" je dozvoljena
GRESKE = []
def greska(vrsta, tekst): GRESKE.append((vrsta, tekst))

def norm(s):
    s = s.lower().replace('đ', 'd').replace('×', 'x')
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9%+,./@-]+', ' ', s)).strip()

def u_opsegu(o):
    g = o['odeljak'].split('.')[0]
    return POCETAK_ODELJKA[g] >= OD and KRAJ_ODELJKA[g] <= DO

def ocr_bin():
    b = f'{OVDE}/alati/ocr-bin'
    if not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(f'{OVDE}/alati/ocr.swift'):
        subprocess.run(['swiftc', '-O', f'{OVDE}/alati/ocr.swift', '-o', b], check=True)
    return b

def ocr(putanje):
    """Tekst sa slika. Rezultat se čuva, pa se čita samo ono što je novo ili izmenjeno."""
    kes_f = f'{OVDE}/alati/ocr-kes.json'
    kes = json.load(open(kes_f, encoding='utf-8')) if os.path.exists(kes_f) else {}
    stari = json.load(open(f'{OVDE}/alati/ocr-ekrani.json', encoding='utf-8'))
    def uzmi(p):
        rel = os.path.relpath(p, OVDE); m = os.path.getmtime(p)
        if rel in kes and kes[rel]['m'] == m: return rel, kes[rel]
        if rel.startswith('ekrani/') and os.path.basename(p) in stari:
            return rel, {'m': m, 'r': [x['t'] for x in stari[os.path.basename(p)]]}
        izl = subprocess.run([ocr_bin(), p], capture_output=True, text=True).stdout
        r = next(iter(json.loads(izl).values())) if izl.strip() else []
        return rel, {'m': m, 'r': [x['t'] for x in r]}
    ocr_bin()
    with ThreadPoolExecutor(6) as ex:
        for rel, v in ex.map(uzmi, putanje): kes[rel] = v
    json.dump(kes, open(kes_f, 'w', encoding='utf-8'), ensure_ascii=False)
    return {k: v['r'] for k, v in kes.items()}

def main():
    # gradi u svoj privremeni fajl, da se dva agenta ne sapliću oko prezentacija.html
    privremeni = f'{OVDE}/.provera-{os.getpid()}.html'
    subprocess.run([sys.executable, f'{OVDE}/gradi.py'], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, IZLAZ=privremeni))
    pok = json.load(open(f'{OVDE}/pokrivenost.json', encoding='utf-8'))
    izo = json.load(open(f'{OVDE}/sadrzaj/izostavljeno.json', encoding='utf-8'))
    with tempfile.TemporaryDirectory() as tmp:
        try:
            subprocess.run(['node', f'{OVDE}/alati/kroz.mjs', 'meri', privremeni, f'{tmp}/m.json'], check=True, stdout=subprocess.DEVNULL)
        finally:
            os.remove(privremeni)
        mera = json.load(open(f'{tmp}/m.json', encoding='utf-8'))

    # koji slajd je koji
    sadrzaj = {}
    for f in glob.glob(f'{OVDE}/sadrzaj/*.json'):
        if f.endswith('izostavljeno.json'): continue
        g = json.load(open(f, encoding='utf-8'))
        for s in g.get('slajdovi', []):
            sid = s.get('id') or f's{s["broj"]}'; sadrzaj[sid] = s
    opseg = {sid: s for sid, s in sadrzaj.items() if OD <= s['broj'] <= DO}
    brojevi = sorted(s['broj'] for s in opseg.values())
    for n in range(OD, DO + 1):
        if n not in brojevi: greska('nema slajda', str(n))

    # 1. raspored: prelivanje, preklapanje, sitan tekst, slike
    for sid, m in mera.items():
        if sid in opseg or sid.startswith('d-'):
            for n in m['nalazi']: greska(n['v'], f"{sid}: {n['d']}")

    # 2. tekst na slajdovima
    for sid in list(opseg) + [k for k in mera if k.startswith('d-')]:
        if sid not in mera: greska('slajd nije u prezentaciji', sid); continue
        tx = norm(mera[sid]['tekst']); bel = norm(opseg.get(sid, {}).get('beleske', ''))
        for rx in ZABRANJENO:
            for gde, x in (('tekst', tx), ('beleške', bel)):
                if re.search(rx, x): greska('zabranjena reč', f'{sid} ({gde}): {rx}')
        for gde, x in (('tekst', tx), ('beleške', bel)):
            if re.search(r'\bzon[aeiu]\b', x) and 'napor' not in x: greska('zona bez objašnjenja', f'{sid} ({gde})')
            if 'ips' in x.split() and not ('aplikacij' in x and 'bank' in x): greska('IPS QR bez "iz aplikacije banke"', f'{sid} ({gde})')
        if sid in opseg and not opseg[sid].get('beleske'): greska('nema beleški', sid)

    # 3. em i en crtice u svemu što smo napisali
    fajlovi = glob.glob(f'{OVDE}/sadrzaj/*.json') + [f'{OVDE}/{x}' for x in ('prezentacija.html', 'deck.css', 'gradi.py', 'sablon.html', 'KAKO.md', 'za-vlasnika.md') if os.path.exists(f'{OVDE}/{x}')]
    for f in fajlovi:
        for i, red in enumerate(open(f, encoding='utf-8'), 1):
            if any(chr(k) in red for k in (0x2013, 0x2014, 0x2015)): greska('em ili en crtica', f'{os.path.basename(f)}:{i}')

    # 4. pokrivenost: svaka opcija ima slajd, a dokaz stvarno postoji na tom slajdu
    po_id = {}
    for sid, s in opseg.items():
        po_id[sid] = [os.path.join(OVDE, p) for p in mera.get(sid, {}).get('slike', [])]
    sve_slike = sorted({p for v in po_id.values() for p in v})
    tekst_slika = ocr(sve_slike)
    def ocr_slajda(sid): return ' '.join(norm(' '.join(tekst_slika.get(os.path.relpath(p, OVDE), []))) for p in po_id.get(sid, []))
    n_ok = n_izo = 0
    for o in pok['opcije']:
        if not u_opsegu(o): continue
        ime = f"{o['odeljak']} {o['opcija']}"
        if o['status'] == 'izostavljeno': n_izo += 1; continue
        if o['status'] != 'na_slajdu': greska('opcija bez slajda', ime); continue
        if not OD <= o['slajd'] <= DO: greska('opcija na slajdu van opsega', ime); continue
        d = norm(o['dokaz'])
        if d in norm(mera[o['id']]['tekst']) or d in ocr_slajda(o['id']): n_ok += 1
        else: greska('dokaz nije na slajdu', f"{ime} -> slajd {o['slajd']}: \"{o['dokaz']}\"")

    # 5. slike: ništa zabranjeno na slikama i ništa nije ostalo neiskorišćeno
    for p in sve_slike:
        rel = os.path.relpath(p, OVDE)
        for red in tekst_slika.get(rel, []):
            n = norm(red)
            for rx in NA_SLICI:
                if re.search(rx, n): greska('problem na slici', f'{rel}: "{red}"')
            if red.strip() in NA_SLICI_TACNO: greska('problem na slici', f'{rel}: "{red}"')
    koriscene = set(pok['slike'])
    ocekivane = set()
    for f in ('ekrani.json', 'ekrani-web.json'):
        for br, v in json.load(open(f'{OVDE}/{f}', encoding='utf-8'))['slajdovi'].items():
            if OD <= int(br) <= DO: ocekivane |= {x['fajl'] for x in v}
    if OD == 1 and DO >= 98: ocekivane |= {os.path.basename(x) for x in glob.glob(f'{OVDE}/ekrani/*.webp')}
    for f in sorted(ocekivane - koriscene - set(izo.get('slike', {}))): greska('neiskorišćena slika', f)
    for f in sorted(koriscene & set(izo.get('slike', {}))): greska('slika je i izostavljena i korišćena', f)

    print(f'Slajdova: {len(opseg)} ({OD} do {DO}) | opcija na slajdu: {n_ok} | izostavljeno po pravilu: {n_izo} | slika proverenih: {len(sve_slike)}')
    if GRESKE:
        print(f'NE PROLAZI: {len(GRESKE)} grešaka')
        for v, t in GRESKE: print(f'  [{v}] {t}')
        sys.exit(1)
    print('PROLAZI')

if __name__ == '__main__': main()
