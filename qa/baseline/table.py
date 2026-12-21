"""Builds baseline.md / baseline.csv from measure.cjs output + fill.py output.
Usage: table.py <out-dir> <title>"""
import json, sys, os, csv, glob
out, title = sys.argv[1], sys.argv[2]
tpl = [t[0] for t in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'templates.json')))]
W = [1440, 390, 1920]
D = {}
for w in W:
    fill = json.load(open(f'{out}/{w}/fill.json'))
    for t in tpl:
        p = f'{out}/{w}/{t}.json'
        if not os.path.exists(p): continue
        r = json.load(open(p)); r['fill'] = fill.get(t); D[(t, w)] = r
rows = []
for t in tpl:
    for w in W:
        r = D.get((t, w))
        if not r: continue
        tx = r.get('text', {}); tot = tx.get('total') or 1
        rows.append(dict(template=t, path=r['path'], width=w, status=r.get('status'),
          fill_median_pct=round(100 * r['fill']['median']) if r.get('fill') else '',
          screens_under_quarter_pct=round(100 * r['fill']['under_quarter']) if r.get('fill') else '',
          small_text_under14_pct=round(100 * tx.get('lt14', 0) / tot, 1),
          text_under15_pct=round(100 * tx.get('lt15', 0) / tot, 1),
          page_screens=r.get('pageScreens'), capped=r.get('capped'),
          cls_load=round(r.get('clsLoad', 0), 3), cls_after_scroll=round(r.get('clsAfterScroll', 0), 3),
          console_errors=len(r.get('errors', [])), axe_violations=len(r.get('axe', [])),
          axe_ids=' '.join(a['id'] for a in r.get('axe', [])),
          sideways=r.get('sidewaysScroll'), elements=r.get('doc', {}).get('elements'),
          targets_under24=r.get('targets', {}).get('small'), targets_total=r.get('targets', {}).get('total'),
          error=r.get('error', ''), errs=' | '.join(r.get('errors', []))[:200]))
with open(f'{out}/baseline.csv', 'w', newline='') as f:
    wr = csv.DictWriter(f, fieldnames=list(rows[0])); wr.writeheader(); wr.writerows(rows)
# markdown: one line per template, three widths
def cell(t, w, k):
    for r in rows:
        if r['template'] == t and r['width'] == w: return r[k]
    return '-'
md = [f'# {title}', '',
 'Columns per width (1440 / 390 / 1920): median screen fill %, share of characters under 14 px %, page length in screens, CLS on load.', '',
 '| Template | Path | Fill % | Under 14 px % | Screens | CLS | Errors | axe |', '|---|---|---|---|---|---|---|---|']
for t in tpl:
    p = next((r['path'] for r in rows if r['template'] == t), '')
    f = lambda k: ' / '.join(str(cell(t, w, k)) for w in W)
    err = sum(cell(t, w, 'console_errors') for w in W if cell(t, w, 'console_errors') != '-')
    ax = sum(cell(t, w, 'axe_violations') for w in W if cell(t, w, 'axe_violations') != '-')
    md.append(f"| {t} | {p} | {f('fill_median_pct')} | {f('small_text_under14_pct')} | {f('page_screens')} | {f('cls_load')} | {err} | {ax} |")
open(f'{out}/baseline.md', 'w').write('\n'.join(md) + '\n')
print(len(rows), 'rows')
