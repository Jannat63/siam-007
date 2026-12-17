# Content guide

## Claims policy

Every number on the site needs a source and a date range, kept in the case study `results` field.
If it cannot be shown in a Search Console, GA4 or ad account screenshot, it does not go on the site.
No invented testimonials, client names, logos or addresses. The testimonials section stays hidden
until at least one real, published testimonial exists.

## Needs Siam's confirmation before launch

These come from the current siamsamin.com and were not independently verifiable:

| Item | Where | What to do |
|---|---|---|
| +230% organic traffic (migration and education agency, 12+ months) | Hero stats, case study | Add a GSC screenshot and date range |
| 150+ keywords in the top 10 | Hero stats | Say which projects and add a source, or remove |
| 4.1x Meta ads ROAS | Hero stats | Say which campaigns and add a source, or remove |
| +196% traffic, 340+ enquiries (aesthetic clinic) | Case study | Add a source and date range |
| +200% GBP visibility, 150+ calls (automotive) | Case study | Add a source and date range |
| City: Satkhira or Khulna | Footer, contact, schema | Confirm one. Edit in /admin/settings |
| Years of experience: 3+ (old site also said 4+) | About | Confirm |
| Project count (old site said 10+, 25+) | Not used | Confirm if wanted |

The old site's "+78.4% impressions" (2,300 to 9,000+) and "+158% average position" cards were left out
because the numbers are inconsistent. Add them back with correct figures if wanted.

## Voice

Plain words, active voice, specific nouns. Say what you do and what the client gets.
Avoid "best SEO expert", "guaranteed", "game-changing" and similar claims.

## Service pages

Service copy lives in `packages/shared/src/content.ts` on purpose: these are the highest-value SEO
pages, so changes go through a pull request. Case studies, blog posts, testimonials and FAQs are
edited in /admin.

## Legal pages

`/privacy-policy/`, `/cookie-policy/` and `/terms/` are plain-language templates written for this site.
They have no governing-law or jurisdiction clause and have not been reviewed by a lawyer. Have them
checked before launch, especially if the site starts collecting more than contact details.

## Known gaps

- Services are edited in code, not in /admin. This is deliberate (they are the main SEO pages), but it means a developer is needed to change them.
- The portrait is a monogram until `apps/web/public/images/siam-samin.jpg` exists.
- Uploaded images live on the server's disk. Fine for one server; move to object storage before running several.
- Browser-side errors are not reported anywhere. Add an error tracker (for example Sentry) if you want alerts.
- The cookie banner and the cookie policy text assume Google Analytics is the only non-essential cookie. Update both if you add other tools (ads, heatmaps, chat widgets).
