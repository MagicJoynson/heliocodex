"""Check that every link inside the written content points at something that exists.

Run:  python3 -I scripts/check-content.py     (or: npm run test:content)

Checks  each lesson's view target, needs, next and terms
        each glossary term's see and lesson
        each fact's about list
against the lessons, the glossary, the bodies in src/data, the far places in src/lib/v2/atlas/places.ts
and the ruler's landmarks in src/lib/v2/atlas/landmarks.ts.
Prints every broken link and exits 1 if there are any.
"""
import glob, json, os, re, sys
import yaml

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def path(*p): return os.path.join(ROOT, *p)

lessons = {}
for f in sorted(glob.glob(path('src/content/lessons/*/lesson.yaml'))):
    lessons[os.path.basename(os.path.dirname(f))] = yaml.safe_load(open(f, encoding='utf-8'))

terms = {}
for f in sorted(glob.glob(path('src/content/glossary/*.yaml'))):
    for t in yaml.safe_load(open(f, encoding='utf-8'))['terms']:
        terms[t['id']] = t

facts = []
for f in sorted(glob.glob(path('src/content/facts/*.yaml'))):
    facts += yaml.safe_load(open(f, encoding='utf-8'))['facts']

# everything the 3D view can be pointed at: bodies, then the far places
places = set(re.findall(r"\{ id: '([a-z0-9-]+)'", open(path('src/lib/v2/atlas/places.ts'), encoding='utf-8').read()))
bodies = set(re.findall(r"\bslug: '([a-z0-9-]+)'", open(path('src/data/bodies.ts'), encoding='utf-8').read()))
for f in glob.glob(path('src/data/bodies/*.json')):
    def walk(v):
        if isinstance(v, dict):
            if isinstance(v.get('id'), str): bodies.add(v['id'])
            for x in v.values(): walk(x)
        elif isinstance(v, list):
            for x in v: walk(x)
    walk(json.load(open(f, encoding='utf-8')))
targets = bodies | places
# a fact may also be about a landmark on the atlas ruler, such as a spacecraft
landmarks = set(re.findall(r"\bid: '([a-z0-9-]+)'", open(path('src/lib/v2/atlas/landmarks.ts'), encoding='utf-8').read()))

bad = []
for lid, l in lessons.items():
    t = (l.get('view') or {}).get('target')
    if t and t not in targets: bad.append(f'lesson {lid}: view target "{t}" is not a body or a place')
    for key, pool, what in (('needs', lessons, 'lesson'), ('next', lessons, 'lesson'), ('terms', terms, 'glossary term')):
        for x in l.get(key) or []:
            if x not in pool: bad.append(f'lesson {lid}: {key} has "{x}", which is not a {what}')
        if key != 'terms' and lid in (l.get(key) or []): bad.append(f'lesson {lid}: {key} points at itself')
    for level in ('first-look', 'how-it-works'):
        f = path('src/content/lessons', lid, level + '.md')
        if not os.path.exists(f): bad.append(f'lesson {lid}: no {level}.md')
        # a dollar sign starts an equation, and equations belong in The physics and The frontier
        elif '$' in open(f, encoding='utf-8').read(): bad.append(f'lesson {lid}: {level}.md has a $ in it, which would be set as an equation')

for tid, t in terms.items():
    for x in t.get('see') or []:
        if x not in terms: bad.append(f'glossary {tid}: see has "{x}", which is not a glossary term')
    if t.get('lesson') and t['lesson'] not in lessons: bad.append(f'glossary {tid}: lesson "{t["lesson"]}" does not exist')
    v = (t.get('view') or {}).get('target')
    if v and v not in targets: bad.append(f'glossary {tid}: view target "{v}" is not a body or a place')

for f in facts:
    for x in f['about']:
        if x not in targets and x not in lessons and x not in landmarks: bad.append(f'fact {f["id"]}: about has "{x}", which is not a body, a place, a landmark or a lesson')

# every video needs its poster kept on our own server, so nothing loads from YouTube before Play
for f in glob.glob(path('src', 'content', 'lessons', '*', '*.md')):
    for vid in re.findall(r'data-yt="([^"]+)"', open(f, encoding='utf-8').read()):
        if not re.fullmatch(r'[\w-]{11}', vid): bad.append(f'{f}: video id {vid!r} is not an 11-character YouTube id')
        elif not os.path.exists(path('public', 'img', 'video', vid + '.jpg')): bad.append(f'{f}: video {vid} has no poster at public/img/video/{vid}.jpg')

# a moon count written into a lesson or a fact must match the one dated list every page counts from
moon_list = json.load(open(path('src', 'data', 'bodies', 'moons.json'), encoding='utf-8'))['moons']
moon_n = {}
for m in moon_list: moon_n[m['parent']] = moon_n.get(m['parent'], 0) + 1
# moons JPL lists without an orbit are counted too (see src/data/moon-counts.ts)
for m in json.load(open(path('src', 'data', 'bodies', 'moons.json'), encoding='utf-8')).get('withoutOrbit', []): moon_n[m['parent']] = moon_n.get(m['parent'], 0) + 1
for f in glob.glob(path('src', 'content', '**', '*.md'), recursive=True) + glob.glob(path('src', 'content', '**', '*.yaml'), recursive=True):
    text = open(f, encoding='utf-8').read()
    for world in ('jupiter', 'saturn', 'uranus', 'neptune', 'pluto'):
        for n in re.findall(world.capitalize() + r"[^.]{0,40}?\b(\d{1,3}) (?:known |confirmed )?moons", text):
            if int(n) != moon_n.get(world): bad.append(f'{os.path.relpath(f, ROOT)}: says {world.capitalize()} has {n} moons; the list in src/data/bodies/moons.json has {moon_n.get(world)}')
# the moon lesson's table gives each planet's total and how many are far out: both from the same list, split by distance
moons_data = json.load(open(path('src', 'data', 'bodies', 'moons.json'), encoding='utf-8'))
moon_table = open(path('src', 'content', 'lessons', 'what-a-moon-is', 'how-it-works.md'), encoding='utf-8').read()
for world, far_km in (('jupiter', 5e6), ('saturn', 8e6), ('uranus', 2e6), ('neptune', 8e5)):
    far = sum(1 for m in moons_data['moons'] if m['parent'] == world and m['orbit']['aKm'] > far_km)
    row = re.search(r'^\| ' + world.capitalize() + r' \| (\d+)[^|]*\| (\d+) \|', moon_table, re.M)
    if not row or (int(row[1]), int(row[2])) != (moon_n[world], far):
        bad.append(f'what-a-moon-is/how-it-works.md: the {world.capitalize()} row should read {moon_n[world]} moons, {far} far out (src/data/bodies/moons.json)')
# pages built on plans or news: list them with when they were last checked, and say which are due
import datetime
due = []
for f in sorted(glob.glob(path('src', 'content', 'lessons', '*', '*.md'))):
    m = re.match(r'---\n(.*?)\n---', open(f, encoding='utf-8').read(), re.S)
    head = yaml.safe_load(m.group(1)) if m else {}
    r = (head or {}).get('recheck')
    if r:
        by = r['by'] if isinstance(r['by'], datetime.date) else datetime.date.fromisoformat(str(r['by']))
        due.append((by, os.path.relpath(f, ROOT), head.get('lastChecked'), r['what']))
for by, f, last, what in due:
    print(f'{"DUE  " if by <= datetime.date.today() else "     "}re-check by {by}: {f} (last checked {last}): {what}')
# dates that sit beside a changing figure: a spacecraft or telescope's `asOf`, and a record figure's `checked`. A warning, not a failure, once one is over 90 days old
MONTHS = {m: i + 1 for i, m in enumerate('January February March April May June July August September October November December'.split())}
def parse_day(t):
    m = re.match(r'(\d{1,2}) ([A-Z][a-z]+) (\d{4})$', t.strip())
    return datetime.date(int(m.group(3)), MONTHS[m.group(2)], int(m.group(1))) if m and m.group(2) in MONTHS else None
stale = []
for f, key in (('src/data/spacecraft.ts', 'asOf'), ('src/data/telescopes.ts', 'asOf'), ('src/data/deep-sky.ts', 'checked')):
    text = open(path(f), encoding='utf-8').read()
    # a mission that has ended has no changing figure to keep fresh, so its date is not flagged
    for block in re.split(r"\n  \{\n", text):
        if re.search(r"\bstatus: 'ended'", block): continue
        for m in re.finditer(r"\b" + key + r": '([^']+)'", block):
            d = parse_day(m.group(1))
            if d and (datetime.date.today() - d).days > 90: stale.append((d, f, m.group(1)))
for d, f, t in sorted(set(stale)):
    print(f'STALE {f}: a figure was checked on {t}, more than 90 days ago')
# every deep-sky record names at least one lesson, and each of those lessons exists, so a record never stands without its explanation
ds = open(path('src/data/deep-sky.ts'), encoding='utf-8').read()
for rec in re.split(r"\n  \{\n    id: ", ds)[1:]:
    rid = re.match(r"'([^']+)'", rec).group(1)
    m = re.search(r"\n    lessons: \[([^\]]*)\]", rec)
    ids = re.findall(r"'([^']+)'", m.group(1)) if m else []
    if not ids: bad.append(f'deep-sky/{rid}: no lesson listed')
    for i in ids:
        if i not in lessons: bad.append(f'deep-sky/{rid}: lesson "{i}" does not exist')
for b in bad: print(b)
print(f'{len(lessons)} lessons, {len(terms)} glossary terms, {len(facts)} facts, {len(targets)} places to point at: ' + (f'{len(bad)} broken links' if bad else 'all links hold'))
sys.exit(1 if bad else 0)
