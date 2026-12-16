# HitSweep coming-soon page (static)

Built Dec 14, 2026 by Dev Danny from Designer Dina's final brand kit (Direction B "Checkpoint"):
`/workspace/shared/tag-qa-sprint0/brand/final/`. It matches `reference/coming-soon-b-final` (1280 and 390) with the render-only caption strip left out.

**Status: ready for GitHub Pages. Not yet enabled and no DNS changes made.** See "Hosting on GitHub Pages" below for the post-merge steps.

The beta signup form is a draft. Its copy is not approved, the terms and privacy links are `#`, and `SIGNUP_API_BASE_URL` in `signup.js` is a placeholder until `POST /v1/signups` is deployed. This repo publishes from `main` via GitHub Pages, so do not merge the form until Matt approves the copy, the policies are published, and the API is in production.

## Files
| Path | What it is |
|---|---|
| index.html | The page. Copy is word for word from the reference (Mable's draft + Matt's headline). Both logos are the kit's outlined lockup SVG, inlined (`role="img"`, `aria-label="HitSweep"`), as in the reference. The signup section is filled by `signup.js` |
| signup.js | Beta signup form. All form strings are in `SIGNUP_COPY`. The API origin is `SIGNUP_API_BASE_URL` |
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
4. Beta signup form, draft only. Strings and the API host are at the top of `signup.js`. Terms and privacy `href`s are `#` until those pages exist. The mailing address is `[TBD]`. `terms_version` and `consent_wording_version` are `draft-unapproved`.

## Accessibility and performance
- Semantic `header`, `main`, `section`, `footer`, one `h1` and a `ul` for the points. Decorative SVG icons and the sample scan card are `aria-hidden`.
- The signup form labels every control. Errors sit on the field. The terms checkbox is required and the marketing checkbox starts unticked and is not required. The honeypot is off-screen, out of the tab order, and hidden from screen readers.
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
