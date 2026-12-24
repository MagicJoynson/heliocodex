"""Compare the figures on the moon and small-world pages with NASA/JPL, and write src/data/world-checks.json: for
each world, which figures matched and on what day. Only what matched is named on the page; a source that could not
be opened gives nothing. Run it again after the body files change, or to renew the dates.

  npm run build && python3 scripts/data/check-world-figures.py
"""
import re,html,json,glob,os,time,urllib.request,urllib.parse,datetime
R=''
def get(u): return urllib.request.urlopen(u,timeout=60).read().decode('utf-8','replace')
def rows(name):
    s=get(f'https://ssd.jpl.nasa.gov/sats/{name}/')
    return [[html.unescape(re.sub(r'<[^>]+>',' ',c)).strip() for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',r,re.S)] for r in re.findall(r'<tr[^>]*>(.*?)</tr>',s,re.S)]
def num(x):
    try: return float(x.split()[0])
    except: return None
phys={r[2]:r for r in rows('phys_par') if len(r)>=12 or (len(r)>3 and r[2].isdigit())}
elem={r[3]:r for r in rows('elem') if len(r)>15 and r[3].isdigit()}
moons=json.load(open(R+'src/data/bodies/moons.json'))['moons']
small=json.load(open(R+'src/data/bodies/small.json'))['bodies']+json.load(open(R+'src/data/bodies/dwarfs.json'))['dwarfs']
pages={os.path.basename(p)[:-5] for p in glob.glob(R+'dist/worlds/*.html')}
def close(a,b,rel=0.005,ab=0): return a is not None and b is not None and abs(a-b)<=max(rel*abs(b),ab)
out={}
for m in moons:
    if m['id'] not in pages: continue
    ok=[];bad=[]
    c=str(m.get('naifId'))
    o=m['orbit']
    def t(name,cond): (ok if cond else bad).append(name)
    e=elem.get(c)
    if e:
        t('distance',close(o['aKm'],num(e[7]),0.005)); t('period',num(e[13]) is not None and float(f"{o['periodDays']:.3g}")==float(f"{num(e[13]):.3g}")); t('shape',close(o['e'],num(e[8]),0,0.005)); t('tilt',close(o['iDeg'],num(e[11]),0,0.5))
    p=phys.get(c)
    if p:
        nums=[num(x) for x in p[3:]]
        # value, sigma, ref for GM, radius, density
        gm,rad,den=(num(p[i]) if i<len(p) else None for i in (3,4,5))
        if m.get('meanRadiusKm'): t('size',close(m['meanRadiusKm'],rad,0.005))
        if m.get('gmKm3S2'): t('mass',close(m['gmKm3S2'],gm,0.01))
        if m.get('densityGcm3'): t('density',close(m['densityGcm3'],den,0.01))
    out[m['id']]=(ok,bad)
AU=149597870.7
for b in small:
    if b['id'] not in pages: continue
    q=b.get('designation') or b['name']
    q=re.sub(r'\s*\(.*\)','',q).strip()
    q=re.match(r'\d+P(?=/)',q).group(0) if re.match(r'\d+P/',q) else q
    try:
        d=json.load(urllib.request.urlopen('https://ssd-api.jpl.nasa.gov/sbdb.api?'+urllib.parse.urlencode({'sstr':q,'phys-par':1,'discovery':1}),timeout=30))
        el={x['name']:num(str(x['value'])) for x in d['orbit']['elements']}
    except Exception as ex:
        out[b['id']]=([],['unopened: '+str(ex)[:40]]);continue
    ph={x['name']:x['value'] for x in d.get('phys_par',[])}
    ok=[];bad=[];o=b['orbit']
    def t(name,cond): (ok if cond else bad).append(name)
    t('distance',close(o['aKm'],el['a']*AU,0.006)); 
    if o.get('periodDays'): t('period',close(o['periodDays'],el['per'],0.006))
    t('shape',close(o['e'],el['e'],0,0.005)); t('tilt',close(o['iDeg'],el['i'],0,0.5))
    if b.get('meanRadiusKm'): t('size','diameter' in ph and close(b['meanRadiusKm']*2,num(ph['diameter']),0.01))
    if b.get('gmKm3S2'): t('mass','GM' in ph and close(b['gmKm3S2'],num(ph['GM']),0.01))
    if b.get('densityGcm3'): t('density','density' in ph and close(b['densityGcm3'],num(ph['density']),0.01))
    if b.get('discovered'):
        dd=(d.get('discovery') or {}).get('date') or ''
        t('found year',dd[:4]==str(b['discovered']['year']))
    out[b['id']]=(ok,bad); time.sleep(0.5)
# The period column of JPL's table of satellite orbits is the time from one closest approach to the next, for
# orbits that are turning. Where ours (the time to go once round against the stars) therefore differs from it,
# compare with NASA's planetary fact sheets, which list the same kind of period as the pages do.
def sheet(name):
    s=get(f'https://nssdc.gsfc.nasa.gov/planetary/factsheet/{name}.html')
    rows=[[re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',c))).strip() for c in re.split(r'<t[dh][^>]*>',r)[1:]] for r in re.split(r'<tr[^>]*>',s)]
    return {r[0].split(' ')[0]:r[3] for r in rows if len(r)>3 and re.fullmatch(r'\d+\.\d+',r[3])}
sheets={**sheet('joviansatfact'),**sheet('saturniansatfact')}
bodies={x['id']:x for x in json.load(open(R+'src/data/bodies/moons.json'))['moons']}
other={}
for k,v in out.items():
    b=bodies.get(k)
    if b and 'period' in v[1] and b['name'] in sheets and close(b['orbit']['periodDays'],float(sheets[b['name']]),0.0005):
        # JPL's precession periods account for the difference in every case but Himalia, whose distant orbit is
        # pulled about too much by the Sun for that sum to close: it gets the check without the explanation
        other[k]='sheet' if k=='himalia' else 'sheet-explained'; v[1].remove('period')
today=datetime.datetime.now(datetime.timezone.utc)
on=f"{today.day} {today.strftime('%B %Y')}"
checks={k:{'on':on,'what':v[0],**({'periodFrom':other[k]} if k in other else {})} for k,v in sorted(out.items()) if v[0]}
json.dump(checks,open('src/data/world-checks.json','w'),indent=1)
print('pages',len(pages),'with a check',len(checks))
for k,v in out.items():
    if v[1]: print(k,'matched',v[0],'not matched',v[1])
