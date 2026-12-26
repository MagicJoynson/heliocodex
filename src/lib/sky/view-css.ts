// The look of the drawn views made by sights.ts, set on each page that shows one (inline, so it costs the shared styles nothing).
export const VIEW_CSS = `
.skv { display: block; width: 100%; height: auto; border: 1px solid var(--rule, rgba(236,231,220,.14)); border-radius: 4px; }
.skv .ground { fill: #030408; }
.skv .grid { stroke: rgba(236,231,220,.08); } .skv .horizon { stroke: rgba(236,231,220,.4); }
.skv text { font: 400 15px 'Spectral', 'Spectral Fallback', Georgia, serif; fill: #f1ece1; }
.skv text.ax, .skv text.way { font-size: 13.5px; fill: #b4aea2; }
.skv .stars circle { fill: #dfe5f5; }
.skv .dark { fill: #232840; stroke: #424a6a; } .skv .lit { fill: #f3efe4; }
.skv .streak { stroke: #e9d3a4; stroke-width: 1.2; opacity: .6; } .skv .radiant { fill: #e9d3a4; }
@media (min-width: 37.5em) { .skv text { font-size: 12px; } .skv text.ax, .skv text.way { font-size: 11px; } }
`;
