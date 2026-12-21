# Reading Core Web Vitals from real visitors (Cloudflare Web Analytics)

End result: a table of the 75th-percentile LCP, INP and CLS for the whole site and for each page type, which becomes the field baseline for the review waves.

The lab baseline in this folder cannot replace this. It needs your Cloudflare account, which only you can open. I could not check the dashboard screens myself; the path below is taken from Cloudflare's own page (developers.cloudflare.com/web-analytics/data-metrics/core-web-vitals/, read 20 Dec 2026). If a screen differs, send me a screenshot of that step.

1. Sign in to Cloudflare with the personal account that holds the Heliocodex site.
2. In the left menu choose Web Analytics, then choose heliocodex.com.
3. Choose Core Web Vitals. No setting needs switching on; the site's own analytics snippet already sends the data.
4. Set the date range to the longest available, then note the 75th percentile (P75) for LCP, INP and CLS, with the Good / Needs improvement / Poor rating. Cloudflare shows P75 in each table; expanding a row shows P50, P90 and P99.
5. Use the filter on URL path to repeat step 4 for these paths: `/`, `/learn`, `/learn/how-big-is-space`, `/earth`, `/stars`, `/stars/catalogue`, `/explore`, `/glossary/accretion`, `/telescopes/webb`, `/sky/week`, `/sources`.
6. Send me a screenshot of each result, or type the numbers.

Limits: CLS is reported only for Chromium browsers (Chrome, Edge); Firefox and Safari do not provide it. Pages with few visits give noisy figures.
