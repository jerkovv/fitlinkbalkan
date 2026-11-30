#!/usr/bin/env python3
# Sklapa prezentaciju iz sadrzaj/*.json. python3 gradi.py  ->  prezentacija.html i pokrivenost.json
# Uputstvo je u KAKO.md. SADRZAJ=<folder> gradi iz drugog foldera (za probu).
import json, os, re, html, sys
OVDE = os.path.dirname(os.path.abspath(__file__))
SADRZAJ = os.environ.get('SADRZAJ') or f'{OVDE}/sadrzaj'
IZLAZ = os.environ.get('IZLAZ') or f'{OVDE}/prezentacija.html'
GRUPE = ['uvod', 'trener', 'vezbac', 'sat', 'uredjaji', 'web', 'obavestenja', 'pretplata']
ODELJCI = {'trener': '1', 'vezbac': '2', 'sat': '3', 'uredjaji': '4', 'web': '5', 'obavestenja': '6', 'pretplata': '7'}
POZADINE = [('8%', '12%', '96%', '92%'), ('92%', '10%', '6%', '95%'), ('4%', '88%', '92%', '8%'), ('96%', '84%', '10%', '6%'),
            ('50%', '-8%', '90%', '100%'), ('20%', '105%', '84%', '6%'), ('72%', '6%', '4%', '60%')]

def e(s): return html.escape(str(s), quote=True)
def t(s):
    s = e(s).replace('\n', '<br>')
    return re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)

def upisi(put, tekst):
    # ceo fajl se pojavi odjednom, pa dva agenta koja grade u isto vreme ne vide polovinu fajla
    pr = f'{put}.{os.getpid()}.tmp'
    with open(pr, 'w', encoding='utf-8') as f: f.write(tekst)
    os.replace(pr, put)

def citaj_opcije():
    opc, od = [], None
    for red in open(f'{OVDE}/../sve-opcije.md', encoding='utf-8'):
        if red.startswith('# VAN PREZENTACIJE'): break
        m = re.match(r'## (\d\.\d+) (.+)', red)
        if m: od = m.group(1); naziv = m.group(2).strip(); continue
        m = re.match(r'- \*\*(.+?)\*\* \| (.+?) \|', red)
        if m and od: opc.append({'odeljak': od, 'tema': naziv, 'opcija': m.group(1), 'opis': m.group(2)})
    return opc

OPISI = {}
for f in ('ekrani.json', 'ekrani-web.json'):
    for v in json.load(open(f'{OVDE}/{f}', encoding='utf-8'))['slajdovi'].values():
        for x in v: OPISI.setdefault(x['fajl'], x['opis'])
KORISCENE = {}

def putanja(ime, sid):
    KORISCENE.setdefault(ime, []).append(sid)
    if os.path.exists(f'{OVDE}/obrada/{ime}'): return f'obrada/{ime}'
    if os.path.exists(f'{OVDE}/ekrani/{ime}'): return f'ekrani/{ime}'
    raise SystemExit(f'NEMA SLIKE: {ime} (slajd {sid})')

def natpis(x):
    if not x.get('natpis'): return ''
    m = f"<small>{t(x['opis'])}</small>" if x.get('opis') else ''
    return f"<figcaption>{t(x['natpis'])}{m}</figcaption>"

def ekran(x, sid, stil=''):
    v = x.get('vrsta', 'tel')
    if v == 'kolona':   # vise manjih ekrana jedan ispod drugog
        return f'<div class="kln">{"".join(ekran(y, sid) for y in x["stavke"])}</div>'
    src = putanja(x['slika'], sid)
    alt = e(x.get('alt') or OPISI.get(x['slika']) or x.get('natpis') or 'Ekran aplikacije FitLink')
    st = stil
    if x.get('w'): st += f"--w:{x['w']}px;"
    if x.get('h'): st += f"--h:{x['h']}px;"
    st = f' style="{st}"' if st else ''
    img = f'<img src="{src}" alt="{alt}">'
    if v == 'tel': telo = img
    elif v == 'sat': telo = f'<div class="ok">{img}</div>'
    elif v == 'isecak': telo = img
    elif v == 'mejl': telo = f'<div class="ok">{img}</div>'
    elif v == 'web':
        adr = e(x.get('adresa', 'fitlink.rs/dashboard'))
        telo = f'<div class="prz"><div class="prt"><i></i><i></i><i></i><span>{adr}</span></div>{img}</div>'
    else: raise SystemExit(f'nepoznata vrsta ekrana: {v}')
    kl = {'tel': 'tel', 'sat': 'sat', 'isecak': 'isc', 'mejl': 'mej', 'web': 'web'}[v]
    return f'<figure class="ek {kl}"{st}>{telo}{natpis(x)}</figure>'

def ekrani(s, od=0, do=None): return ''.join(ekran(x, s['_id']) for x in s.get('ekrani', [])[od:do])

def zaglavlje(s, g):
    u = s.get('uloga', g.get('uloga')); k = s.get('uloga_klasa', g.get('uloga_klasa', ''))
    r = f'<span class="rola {k}">{e(u)}</span>' if u else ''
    o = f'<span class="tema">{e(s["oznaka"])}</span>' if s.get('oznaka') else ''
    oz = f'<div class="ozn">{r}{o}</div>' if (r or o) else ''
    uv = f'<p class="uvod">{t(s["uvod"])}</p>' if s.get('uvod') and not s.get('_uvod_desno') else ''
    return f'<div class="gl">{oz}<h2>{t(s["naslov"])}</h2>{uv}</div>'

def tacke(s, lista=None):
    lista = lista if lista is not None else s.get('tacke', [])
    if not lista: return ''
    out = []
    for i, x in enumerate(lista):
        zn = f'<span class="b">{i + 1}</span>' if s.get('numerisano') else '<span class="c"></span>'
        p = f"<p>{t(x['tekst'])}</p>" if x.get('tekst') else ''
        out.append(f"<li>{zn}<div><h3>{t(x['naslov'])}</h3>{p}</div></li>")
    return f'<ul class="tck">{"".join(out)}</ul>'

def brojka(s):
    b = s.get('brojka')
    return f'<div class="brj"><b>{e(b["vrednost"])}</b><span>{t(b["tekst"])}</span></div>' if b else ''

def oznake(s):
    bl = s.get('uz') or []
    if isinstance(bl, dict): bl = [bl]
    out = ''
    for b in bl:
        c = ''.join(f'<span class="cp">{t(x)}</span>' for x in b['stavke'])
        out += f'<div class="uz"><p class="uzn">{t(b["naslov"])}</p><div class="cps">{c}</div></div>'
    return out

def txt(s, g): return f'<div class="txt">{zaglavlje(s, g)}{brojka(s)}{tacke(s)}{oznake(s)}</div>'

def vrh(s, g):
    s2 = dict(s, _uvod_desno=True)
    uv = f'<p class="uvod">{t(s["uvod"])}</p>' if s.get('uvod') else ''
    return f'<div class="vrh">{zaglavlje(s2, g)}<div class="ds">{uv}{oznake(s)}</div></div>'

STRELICA = '<svg class="str" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
VEZA = '<svg viewBox="0 0 76 36" aria-hidden="true"><path d="M3 18h70M14 8L3 18l11 10M62 8l11 10-11 10"/></svg>'

def r_obican(s, g): return f'<div class="okv">{txt(s, g)}<div class="ekr">{ekrani(s)}</div></div>'
def r_red(s, g): return f'<div class="okv">{vrh(s, g)}<div class="ekr">{ekrani(s)}</div></div><div class="senka"></div>'
def r_satovi(s, g): return f'<div class="okv">{vrh(s, g)}<div class="ekr">{ekrani(s)}</div></div>'

def r_koraci(s, g):
    st = s['ekrani']; out = ''
    for i, x in enumerate(st):
        o = dict(x); nas, op = o.pop('natpis', ''), o.pop('opis', '')
        str_ = STRELICA if i < len(st) - 1 else ''
        out += f'<div class="kor">{ekran(o, s["_id"])}<div class="opis"><div class="nb">{i + 1}</div><h3>{t(nas)}</h3><p>{t(op)}</p></div>{str_}</div>'
    s2 = dict(s); 
    return f'<div class="okv">{vrh(s, g)}<div class="ekr">{out}</div></div>'

def r_poredjenje(s, g):
    out = ''
    for p in s['paneli']:
        slike = ''.join(ekran(x, s['_id']) for x in p['ekrani'])
        tx = f"<p>{t(p['tekst'])}</p>" if p.get('tekst') else ''
        out += f'<div class="pan">{slike}<div class="opis"><h3>{t(p["naslov"])}</h3>{tx}{tacke({}, p.get("tacke", []))}</div></div>'
    return f'<div class="okv">{vrh(s, g)}<div class="pp">{out}</div></div>'

def r_spisak(s, g):
    st = ''
    for x in s.get('stavke', []):
        bj = f' style="color:{e(x["boja"])}"' if x.get('boja') else ''
        sl = f'<span class="sl1"{bj}>{e(x["slovo"])}</span>' if x.get('slovo') else ''
        p = f"<p>{t(x['tekst'])}</p>" if x.get('tekst') else ''
        st += f'<div class="st">{sl}<div><h3>{t(x["naslov"])}</h3>{p}</div></div>'
    k = s.get('kolone', 3)
    return f'<div class="okv"><div class="ekr">{ekrani(s)}</div><div class="txt">{zaglavlje(s, g)}{brojka(s)}<div class="stv" style="--k:{k}">{st}</div>{oznake(s)}</div></div>'

def r_fokus(s, g):
    lev, des = s.get('levo', []), s.get('desno', [])
    return (f'<div class="okv"><div class="kol">{zaglavlje(s, g)}{tacke(s, lev)}</div>'
            f'<div class="ekr">{ekrani(s)}</div><div class="kol">{tacke(s, des)}{oznake(s)}</div></div>')

def r_naslovna(s, g):
    u = ''.join(f'<span>{e(x)}</span>' for x in s.get('uredjaji', []))
    sc = ''.join(ekran(x, s['_id'], x.get('poz', '')) for x in s.get('ekrani', []))
    return (f'<div class="okv"><div class="nsl"><img class="logo" src="logo/fitlink-logo.svg" alt="FitLink">'
            f'<h1>{t(s["naslov"])}</h1><p class="uvod">{t(s.get("uvod", ""))}</p><div class="uredj">{u}</div></div>'
            f'<div class="scn">{sc}</div></div>')

def r_povezano(s, g):
    out = []
    for x in s['uloge']:
        o = dict(x); n, p = o.pop('natpis'), o.pop('opis')
        out.append(f'<div class="uloga">{ekran(o, s["_id"])}<div class="opis"><h3>{t(n)}</h3><p>{t(p)}</p></div></div>')
    return f'<div class="okv">{vrh(s, g)}<div class="pov">{f"<div class=vez>{VEZA}</div>".join(out)}</div></div>'

def r_scena(s, g):
    sc = ''.join(ekran(x, s['_id'], x.get('poz', '')) for x in s.get('ekrani', []))
    return f'<div class="okv">{txt(s, g)}<div class="scn">{sc}</div></div>'

RASPOREDI = {'tri': r_obican, 'cetiri': r_obican, 'dva': r_obican, 'kaskada': r_obican, 'racunar': r_obican, 'racunar-dva': r_obican,
             'red': r_red, 'racunar-sirok': r_red, 'satovi': r_satovi, 'mejlovi': r_satovi, 'koraci': r_koraci, 'poredjenje': r_poredjenje,
             'spisak': r_spisak, 'fokus': r_fokus, 'naslovna': r_naslovna, 'zavrsna': r_naslovna, 'povezano': r_povezano, 'scena': r_scena}

def podnozje(s, g, ind, uk):
    d = s.get('broj', '')
    tema = f'<b>{e(s["oznaka"])}</b>' if s.get('oznaka') else ''
    gr = f'<span>{e(g["naziv"])}</span>' if g.get('naziv') else ''
    tok = f'<div class="tok" style="width:{round(100 * (ind + 1) / uk, 2)}%"></div>'
    return (f'<footer class="pod"><div class="l"><img src="logo/fitlink-znak.svg" alt=""><span>fitlink.rs</span></div>'
            f'<div class="s">{gr}{tema}</div><div class="d">{d}</div></footer>{tok}')

def slajd(s, g, ind, uk):
    sid = s['_id']; r = s['raspored']
    if r not in RASPOREDI: raise SystemExit(f'nepoznat raspored: {r} (slajd {sid})')
    gx, gy, hx, hy = POZADINE[ind % len(POZADINE)]
    kl = ['sl', r] + (['obr'] if s.get('obrnuto') else []) + (['ist'] if s.get('istaknut') else []) + (['tris'] if s.get('tris') else [])
    st = f'--gx:{gx};--gy:{gy};--hx:{hx};--hy:{hy};' + (s.get('stil') or '')
    br = f' data-br="{s["broj"]}"' if s.get('broj') else ''
    bel = f'<aside class="bel">{e(s.get("beleske", ""))}</aside>'
    pod = '' if r in ('naslovna', 'zavrsna') else podnozje(s, g, ind, uk)
    return f'<section id="{e(sid)}" class="{" ".join(kl)}" style="{st}"{br} data-celina="{e(g.get("naziv", ""))}">{RASPOREDI[r](s, g)}{pod}{bel}</section>'

def podela(g, ind, uk):
    p = g['podela']; sid = f'd-{g["grupa"]}'
    tem = ''.join(f'<li>{e(x)}</li>' for x in p.get('teme', []))
    sc = ''.join(ekran(x, sid, x.get('poz', '')) for x in p.get('ekrani', []))
    tok = f'<div class="tok" style="width:{round(100 * (ind + 1) / uk, 2)}%"></div>'
    pod = f'<footer class="pod"><div class="l"><img src="logo/fitlink-znak.svg" alt=""><span>fitlink.rs</span></div><div class="s"></div><div class="d"></div></footer>{tok}'
    bel = f'<aside class="bel">{e(p.get("beleske", ""))}</aside>'
    return (f'<section id="{sid}" class="sl podela" data-celina="{e(g["naziv"])}"><div class="okv"><div class="pdl"><p class="pdb">{e(p.get("nadnaslov", ""))}</p>'
            f'<h1>{t(p["naslov"])}</h1><p class="uvod">{t(p.get("uvod", ""))}</p><ul class="tem">{tem}</ul></div><div class="kol-t">{sc}</div></div>{pod}{bel}</section>')

def glavno():
    grupe = []
    for ime in GRUPE:
        f = f'{SADRZAJ}/{ime}.json'
        if os.path.exists(f):
            g = json.load(open(f, encoding='utf-8')); g['grupa'] = ime; grupe.append(g)
    redosled = []
    for g in grupe:
        if not g.get('slajdovi'): continue
        if g.get('podela'): redosled.append(('p', g, None))
        for s in sorted(g['slajdovi'], key=lambda x: x['broj']):
            s['_id'] = s.get('id') or f's{s["broj"]}'; redosled.append(('s', g, s))
    brojevi = [x[2]['broj'] for x in redosled if x[0] == 's']
    if len(brojevi) != len(set(brojevi)): raise SystemExit('dva slajda imaju isti broj')
    uk = len(redosled); html_s = []
    for i, (v, g, s) in enumerate(redosled):
        html_s.append(podela(g, i, uk) if v == 'p' else slajd(s, g, i, uk))
    sab = open(f'{OVDE}/sablon.html', encoding='utf-8').read()
    upisi(IZLAZ, sab.replace('<!--SLAJDOVI-->', '\n'.join(html_s)))

    # pokrivenost: svaka opcija iz sve-opcije.md -> slajd i dokaz
    opc = citaj_opcije(); po = {(o['odeljak'], o['opcija']): o for o in opc}
    izo = json.load(open(f'{SADRZAJ}/izostavljeno.json', encoding='utf-8')) if os.path.exists(f'{SADRZAJ}/izostavljeno.json') else {}
    for o in opc: o.update(slajd=None, id=None, dokaz=None, status='ceka')
    for k, r in izo.get('opcije', {}).items():
        od, ime = k.split(' ', 1)
        if (od, ime) not in po: raise SystemExit(f'izostavljeno.json: nepoznata opcija {k}')
        po[(od, ime)].update(status='izostavljeno', razlog=r)
    for v, g, s in redosled:
        if v != 's': continue
        for od, st in (s.get('pokriva') or {}).items():
            for ime, dokaz in st.items():
                if (od, ime) not in po: raise SystemExit(f'slajd {s["broj"]}: nepoznata opcija "{od} {ime}"')
                o = po[(od, ime)]
                if o['status'] == 'na_slajdu': raise SystemExit(f'opcija "{od} {ime}" je mapirana dvaput ({o["slajd"]} i {s["broj"]})')
                o.update(slajd=s['broj'], id=s['_id'], dokaz=dokaz or ime, status='na_slajdu')
    if not os.environ.get('SADRZAJ'):   # proba iz drugog foldera ne dira pravu pokrivenost
        upisi(f'{OVDE}/pokrivenost.json', json.dumps({'ukupno': len(opc), 'opcije': opc, 'slike': KORISCENE}, ensure_ascii=False, indent=1))
    gotovo = sum(1 for o in opc if o['status'] == 'na_slajdu')
    print(f'slajdova: {len(brojevi)} + podele {uk - len(brojevi)} | opcija na slajdu {gotovo}/{len(opc)} | {IZLAZ}')

if __name__ == '__main__': glavno()
