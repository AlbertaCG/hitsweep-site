# HitSweep coming-soon page (static)
> **Branch `staging/phase1-waitlist-site` (draft PR, not for `main` yet).** Phase 1 waitlist staging preview: Dina's Dec 18 Option B landing page with Mable's Phase 1 waitlist form in the hero card, the marketing-only Pass/Fail sample report inline (`sample-report/`), Dina's cookie banner with Mable's approved text and basic consent mode (`assets/consent.js`), and draft `/privacy/` and `/terms/` pages. `main` publishes to hitsweep.io through GitHub Pages, so this branch stays a draft until Matt approves. The waitlist form posts to `https://api.hitsweep.io/v1/signups` only when served from `hitsweep.io` or `www.hitsweep.io`; on any other host a valid submit shows the success message and sends nothing. The GA4 measurement ID in `assets/consent.js` is still the placeholder `G-XXXXXXXXXX`, so no GA4 script loads even after Accept.


Built Dec 14, 2026 by Dev Danny from Designer Dina's final brand kit (Direction B "Checkpoint"):
`/workspace/shared/tag-qa-sprint0/brand/final/`. It matches `reference/coming-soon-b-final` (1280 and 390) with the render-only caption strip left out.

**Status: ready for GitHub Pages. Not yet enabled and no DNS changes made.** See "Hosting on GitHub Pages" below for the post-merge steps.

## Files
| Path | What it is |
|---|---|
| index.html | The page. Copy is word for word from the reference (Mable's draft + Matt's headline). Both logos are the kit's outlined lockup SVG, inlined (`role="img"`, `aria-label="HitSweep"`), as in the reference |
| styles.css | Page styles from the reference, plus self-hosted `@font-face` rules |
| tokens.css | Brand tokens, unchanged copy of `tokens/tokens.css` |
| fonts/manrope-latin-wght.woff2 | Manrope variable (headings, logo is outlined so it doesn't need it) |
| fonts/inter-latin-wght.woff2 | Inter variable, weight axis only (body). The opsz build was tried and set the text narrower than the reference, so it isn't used |
| fonts/geist-mono-latin-500.woff2 | Geist Mono 500 (ids, URLs, placeholders) |
| fonts/OFL-*.txt | SIL Open Font License 1.1 for each font. Keep these alongside the font files |
| favicon.ico, favicon.svg, apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png, site.webmanifest | Favicon set and manifest from the kit's `favicon/` (src-*.svg not shipped) |

Fonts are Latin-subset WOFF2 from Fontsource (@fontsource-variable/manrope 5.3.2, @fontsource-variable/inter 5.3.2, @fontsource/geist-mono 5.3.1). The page makes **no third-party requests**: no Google Fonts, no analytics, no tag managers.

## Head
- `<title>HitSweep</title>` (same as the reference).
- Meta description = the subhead: "HitSweep scans your site and checks that your GA4, Adobe Analytics and GTM tags fire the way they should."
- `<meta name="robots" content="noindex, nofollow">` for now. There's deliberately no robots.txt, because a Disallow would stop crawlers seeing the noindex.
- Open Graph + `twitter:card=summary`, image `icon-512.png` (cobalt tile with the mark). The OG URLs are absolute and assume `https://hitsweep.io/`. Change them if the page is served elsewhere.
- Favicon links from `favicon/head-snippet.html`, written as relative paths so the folder also works under a subpath.

## Resolved placeholders
- **Contact address:** a mailto link to hello@hitsweep.io (forwards to Matt's inbox via ImprovMX).
- **Privacy:** links to the existing albertacg.com policy, https://albertacg.com/privacy-policy/. The Terms link is removed until HitSweep has its own terms.

## Still open
1. **Copy claims Mable still has to confirm** (used verbatim): "blocked" conversions, the "private link" for 30 days, "only to the people who requested the scan", and "Launching early 2027".
2. **Camel-case "HitSweep" and the trademark check.**
3. HitSweep's own privacy policy and terms before customers start running scans (Feb 8).
4. No waitlist form, on purpose.

## Accessibility and performance
- Semantic `header`, `main`, `section`, `footer`, one `h1` and a `ul` for the points. Decorative SVG icons and the sample scan card are `aria-hidden`.
- Every text pair meets WCAG AA (lowest 5.54:1, per tokens).
- No layout shift: the logos have fixed sizes, and the two main fonts are preloaded with `font-display: swap`. Measured CLS was 0 at 1280 and 390 in headless Chrome. No horizontal overflow at 390.

## Preview locally
```
cd /workspace/hitsweep-site && python3 -m http.server 8080
```
Then open http://localhost:8080/.

## Hosting on GitHub Pages
The site is plain static files with no build step. `CNAME` (containing `hitsweep.io`) and an empty `.nojekyll` are in the repo root.

Post-merge steps:
1. Repo Settings > Pages: Source = "Deploy from a branch", branch `main`, folder `/ (root)`.
2. Set the custom domain to `hitsweep.io` (matches the CNAME file).
3. Add the DNS records at Namecheap (below), and wait for the DNS check to pass.
4. Tick "Enforce HTTPS" once the certificate is issued.

### DNS records for hitsweep.io
| Host | Type | Value |
|---|---|---|
| @ | A | 185.199.108.153 |
| @ | A | 185.199.109.153 |
| @ | A | 185.199.110.153 |
| @ | A | 185.199.111.153 |
| www | CNAME | albertacg.github.io |

The www CNAME target is the org's Pages host, `<org>.github.io` in lowercase (org `AlbertaCG`, so `albertacg.github.io`). Remove the existing parking redirect and parking `www` record first.

**Do not touch the MX, TXT (SPF), DKIM CNAME or DMARC records.** They carry the SES email on mail.hitsweep.io, the root DMARC and the ImprovMX forwarding for hello@hitsweep.io.

Optional: Pages can't send an `X-Robots-Tag` header, so `<meta name="robots" content="noindex, nofollow">` in index.html is the noindex control until launch.
