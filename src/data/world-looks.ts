// The Moon and six small worlds each have a heading face and a ground of their own, as the planets do. Every face is one that a planet's page
// already uses, so no font file is added, and only the one a page needs is fetched. The styles are written into that page alone.
import archivo from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
import bevan from '@fontsource/bevan/files/bevan-latin-400-normal.woff2?url';
import caslon from '@fontsource/libre-caslon-display/files/libre-caslon-display-latin-400-normal.woff2?url';
import instrument from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url';
import italiana from '@fontsource/italiana/files/italiana-latin-400-normal.woff2?url';
import shoulders from '@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2?url';
import young from '@fontsource/young-serif/files/young-serif-latin-400-normal.woff2?url';

interface Look { url: string; ground: string; tint: string; /** beside the usual size of a heading */ size: number; line?: number; weight?: number; stretch?: string; axes?: string; space?: string }
const LOOKS: Record<string, Look> = {
  moon: { url: caslon, ground: '#121316', tint: '#efece4', size: 1.12 },
  io: { url: bevan, ground: '#17140a', tint: '#f3df8f', size: .84, line: 1.2 },
  ceres: { url: archivo, ground: '#131210', tint: '#ebe6dc', size: 1, weight: 600, stretch: '68%', axes: 'font-weight:100 900;font-stretch:62% 125%;' },
  triton: { url: shoulders, ground: '#091516', tint: '#f3d3c7', size: 1.24, line: 1.02, weight: 600, axes: 'font-weight:100 900;', space: '.01em' },
  enceladus: { url: italiana, ground: '#0a1017', tint: '#e6f1fb', size: 1.1, space: '.01em' },
  titan: { url: instrument, ground: '#1a1007', tint: '#f7cd94', size: 1.18, line: 1.08 },
  pluto: { url: young, ground: '#190e0d', tint: '#f3dfc6', size: .92, line: 1.18 },
};

/** The black round the photograph a page opens on turns into the page's own ground at its foot. */
export function lookOf(id: string): string {
  const l = LOOKS[id];
  if (!l) return '';
  // global.css sets the face of every heading with !important, so this has to as well
  const face = `font-family:'World Look',var(--r-serif)!important;font-weight:${l.weight ?? 400};${l.stretch ? `font-stretch:${l.stretch};` : ''}letter-spacing:${l.space ?? 'normal'};line-height:${l.line ?? 1.14};`;
  return `@font-face{font-family:'World Look';src:url(${l.url}) format('woff2');font-display:swap;${l.axes ?? ''}}`
    + `:root{--ground:${l.ground}}@media screen{body:has(.reading){background:var(--ground)}main .world-record :is(h1,h2){color:${l.tint}}.op-band::after{content:'';position:absolute;z-index:2;inset:45% 0 0;pointer-events:none;mix-blend-mode:lighten;background:linear-gradient(transparent,var(--ground))}}`
    + `main .world-record :is(h1,h2){${face}text-wrap:balance}main .world-record h1{font-size:clamp(${(2.7 * l.size).toFixed(2)}rem,${(5.2 * l.size).toFixed(2)}vw,${(4.8 * l.size).toFixed(2)}rem)}`
    + `main .world-record h2{font-size:clamp(${(1.75 * l.size).toFixed(2)}rem,${(1.2 * l.size).toFixed(2)}rem + ${(1.6 * l.size).toFixed(2)}vw,${(2.6 * l.size).toFixed(2)}rem)}`
    + `main .world-record .row>.hang h2{font-size:clamp(${(1.5 * l.size).toFixed(2)}rem,${(2.4 * l.size).toFixed(2)}vw,${(1.95 * l.size).toFixed(2)}rem)}`;
}
