# Baseline measurements (HR-008)

Scripts that measure every page template the same way, so later waves can be compared with the first one.

- `templates.json`: the 54 page templates and one address for each. The review's "44 page types" are not listed in it, so this is our own list, wider than 44.
- `measure.cjs <base-url> <width>x<height> <out-dir> [template ...]`: Playwright. For each template: load, wait, CLS, console errors, failed requests, axe-core (WCAG 2.0, 2.1 and 2.2 A and AA), share of visible characters under 13, 14 and 15 px, targets under 24 px, page length in screens, sideways scroll, then a screenshot of every screen (up to 40).
- `fill.py <out-dir>/<width>`: screen fill. Each screenshot is cut into 16 px blocks; a block is filled when its luminance range exceeds 32. Median per template.
- `table.py <out-dir> <title>`: builds `baseline.md` and `baseline.csv`.
- `cls-narrow.cjs <base-url> <out.json>`: CLS at 390 px without phone emulation.

Run: `npm i` here, then `node measure.cjs https://heliocodex.com 1440x900 out`, same for `390x844` and `1920x1080`, `python3 fill.py out/1440` and so on, then `python3 table.py out "title"`.

Phone runs use phone emulation (touch, mobile viewport). `live-80e19a7/` holds the result for live main at 80e19a7 on 20 Dec 2026.

Limits: one lab run per page, headless Chromium, software graphics. The fill figure is our reproduction of the review's method; it lands a few points away from the review's numbers (home 29 against 35, first-look lesson 14 against 16 to 19). Compare waves against this table, not against the review's.
