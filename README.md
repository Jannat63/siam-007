# siamsamin.com

Portfolio site and lead-capture backend for Siam Samin, an SEO, AEO and GEO consultant in Bangladesh.
It replaces the current WordPress site.

| Part | Stack |
|---|---|
| `apps/web` | Next.js 15 (App Router, React 19), TypeScript, Tailwind CSS v4 |
| `apps/api` | Node 22, Express, TypeScript, Prisma 6 (PostgreSQL), zod, JWT cookie auth, pino logs |
| `packages/shared` | Types, zod schemas and the site content shared by both apps |
| `deploy/`, `docker-compose.prod.yml` | Docker, Caddy (automatic HTTPS), deploy and backup scripts |
| `e2e/` | Playwright browser tests |

## What is in it

- Home page with an animated search-to-AI-answer demo, services, case studies, process, tools and FAQ
- Seven service pages that keep the existing WordPress URLs (for example `/search-engine-optimization-seo/`)
- Case studies, blog (markdown, with an RSS feed), about, contact, free SEO audit, privacy, cookie and terms pages
- Contact and audit forms that save leads and email Siam (with an auto-reply to the sender)
- Cookie banner that loads Google Analytics only after a visitor accepts (and appears only when an analytics ID is set)
- Admin panel at `/admin`: dashboard, leads (status workflow), case studies, articles, testimonials, FAQs,
  site settings, image upload, password change
- SEO, AEO and GEO built in: JSON-LD (Person, ProfessionalService, WebSite, Service, FAQPage, Article,
  BreadcrumbList, ProfilePage), canonical URLs, `sitemap.xml`, `robots.txt`, `llms.txt`, `security.txt`, Open Graph image

## Quick start (development)

Requires Node 22 and Docker (or any PostgreSQL 16).

```bash
cp .env.example .env            # then edit JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD (12 to 72 characters)
docker compose up -d            # PostgreSQL on :5432
npm install
npm run build:shared
npm run db:migrate              # applies the migration (creates tables)
npm run db:seed                 # creates the admin user, settings, case studies and FAQs
npm run dev:api                 # http://localhost:4000
npm run dev:web                 # http://localhost:3000  (second terminal)
```

Sign in at <http://localhost:3000/admin/login> with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.
The seed is safe to run again: it never overwrites a password changed in the admin, and it only fills
empty tables, so something deleted in the admin does not come back. To force a password reset run it with
`RESET_ADMIN_PASSWORD=true`.

### Try it locally: a guided tour

With both dev servers running (the quick start above), open <http://localhost:3000> and work through this list.
Nothing here needs email, analytics or a domain.

1. **Home page.** Watch the search-to-AI-answer demo in the hero. Resize the window to check the mobile layout.
2. **Send an enquiry.** Fill in the form on `/contact/` (a too-short message shows the field errors). Because
   `SMTP_HOST` is empty, the two emails (to Siam and the auto-reply) are printed in the API terminal as `[mail:dev]`.
3. **Admin.** Sign in at `/admin/login/`. The new enquiry is under **Leads**: change its status (New, Contacted, Won, Lost).
4. **Publish something.** Add an entry under **Case studies** or **Articles** and tick *Published*. Open `/case-study/` or
   `/blog/` in another tab: it appears within a few seconds. Untick *Published* and it disappears again.
5. **Settings.** Change the WhatsApp number or a hero stat under **Site settings** (the new value shows on the public pages within a few seconds). Invalid values (a LinkedIn link
   that is not `https://`, a WhatsApp number with a `+`) are rejected with a message.
6. **Account.** Change the admin password under **Account**. Other signed-in browsers are signed out.
7. **Machine-readable pages.** Open `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/feed.xml` and view the page
   source of the home page to see the JSON-LD. `/api/ready/` shows whether the API can reach the database.
8. **Cookie banner (optional).** Add `NEXT_PUBLIC_GA_ID=G-TEST123456` to `apps/web/.env.local`, restart `npm run dev:web`,
   and the banner appears. Analytics loads only after you accept.
9. **Run the automated tests** (see Testing below) if you want to see the same checks run by machine.

The password you set in `.env` is the admin password until you change it in the admin. To start again with an
empty database run `docker compose down -v`, then `docker compose up -d`, `npm run db:migrate` and `npm run db:seed`.

### Environment variables

The API reads the repo-root `.env`. Next.js does not: put the web variables in `apps/web/.env.local`
(or set them in your host's dashboard). Production values live in `.env.production`
(template: `deploy/env.production.example`).

| Variable | App | Notes |
|---|---|---|
| `DATABASE_URL` | api | PostgreSQL connection string |
| `JWT_SECRET` | api | 32+ random characters. In production the API refuses to start with a short or placeholder value |
| `WEB_ORIGIN` | api | Public origin of the website. Must be `https://` in production. Used for CORS and the admin origin check |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | api | Used by `db:seed` to create the first admin |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | api | Leave `SMTP_HOST` empty to log emails instead of sending them |
| `MAIL_FROM`, `MAIL_TO` | api | Sender and lead-notification recipient |
| `UPLOAD_DIR` | api | Local-disk uploads (default `uploads`) |
| `WEB_INTERNAL_URL`, `REVALIDATE_SECRET` | api, web | Lets the API refresh the website after an admin edit. The secret must be identical in both |
| `TRUST_PROXY_HOPS` | api | Reverse proxies in front of the API (default 1). Affects client IPs and rate limits |
| `LOG_LEVEL` | api | `info` by default |
| `LOGIN_ATTEMPTS_PER_15_MIN` | api | Default 10 per IP. Only raise for automated tests |
| `API_URL` | web | Where the Next.js server reaches the API. **Also needed when building**: Next.js fixes its `/api` rewrites at build time |
| `NEXT_PUBLIC_SITE_URL` | web | Public site URL, used for canonicals, sitemap and JSON-LD. Fixed at build time |
| `NEXT_PUBLIC_GA_ID` | web | Optional GA4 ID. Fixed at build time. Setting it turns the cookie banner on |
| `API_REVALIDATE_SECONDS` | web | How long pages are cached (default 300 in production, 2 in development) |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev:api` / `npm run dev:web` | Dev servers |
| `npm run typecheck` | Shared, API and web type checks |
| `npm test` | API unit and integration tests (vitest, needs the test database below) |
| `npm run test:e2e` | Browser tests against the production build (see Testing) |
| `npm run build` | Builds shared, then API, then web |
| `npm run start:api` / `npm run start:web` | Production servers from the build |
| `npm run db:migrate` | `prisma migrate dev` (local development) |
| `npm run db:deploy` | `prisma migrate deploy` (production) |
| `npm run db:seed` | Seeds admin user and starting data |

## How it fits together

```
Browser ──> Caddy ──/api/*──────────> Express API ──> PostgreSQL
              ├─────/uploads/*─────> uploaded files (volume)
              └─────everything else > Next.js ──server-side data──> Express API
```

- In development there is no Caddy: Next.js rewrites `/api/*` and `/uploads/*` to the API, so the admin cookie
  (`siam_admin`, httpOnly, 7 days) is first-party on the site's own domain.
- Admin sessions are checked against the database on every request. Deleting the account or changing the
  password ends other sessions. Admin writes also pass an origin check.
- The public lead endpoint has a honeypot field and is rate limited (6 valid submissions per hour per IP;
  failed validations do not count). Sign-in is limited per IP (10 per 15 minutes) and per account (20 failures per hour).
- Uploads are checked by their actual file contents (JPG, PNG, WebP, AVIF only), not the type the browser claims.
- Pages are cached for 5 minutes and refreshed immediately after an admin edit (in development the cache is 2 seconds, so edits show almost at once). If the API is down, cached
  pages keep being served instead of falling back to placeholder content or turning into 404s.
- Services are written in code (`packages/shared/src/content.ts`) on purpose: they are the highest-value SEO
  pages and changes should be reviewed. Case studies, posts, testimonials, FAQs and settings are edited in `/admin`.

## Testing

Three layers, all run in CI (`.github/workflows/ci.yml`):

1. **Unit and API integration tests** (`apps/api/src/tests`, vitest). These use a real PostgreSQL database
   that they empty, so they refuse to run unless its name ends in `_test`:
   ```bash
   createdb siamsamin_test   # then apply the migration to it
   npm test                  # uses postgresql://siam:siam@127.0.0.1:5432/siamsamin_test, or TEST_DATABASE_URL
   ```
2. **End-to-end browser tests** (`e2e/`, Playwright) against the production build: every page, the forms,
   the admin, security headers, cache refresh after edits, accessibility (axe, WCAG 2.1 AA) and the cookie banner.
   ```bash
   API_URL=http://127.0.0.1:4100 NEXT_PUBLIC_GA_ID=G-E2ETEST01 NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3100 npm run build
   # an empty database with the migration applied and `npm run db:seed` run (see playwright.config.ts for defaults)
   E2E_EXPECT_ANALYTICS=1 npm run test:e2e
   ```
3. **CI-only checks:** the migration is applied to an empty database and compared with `schema.prisma`
   (fails on drift), the dependency audit, and a build of the Docker images that starts the stack and
   checks it is healthy and seeded.

## Deploying

See **[docs/deployment.md](docs/deployment.md)**: first deploy, updates, rollback, backups and restore,
monitoring, email, secrets and troubleshooting. In short:

```bash
cp deploy/env.production.example .env.production   # fill in every value
./deploy/deploy.sh
```

## Before launch

- Confirm the unverified numbers and details in `docs/content-guide.md` (hero stats, case-study results, city, years of experience).
- Add a real portrait at `apps/web/public/images/siam-samin.jpg`. Until then a monogram is shown.
- Have the privacy, cookie and terms pages read by someone qualified. They are plain-language templates with no governing-law clause.
- Re-create the existing blog article in `/admin/posts` with its original slug, then work through `docs/seo-checklist.md`.
- Testimonials and the latest-posts section stay hidden until real published entries exist.
- Set up an external uptime monitor and a daily off-server copy of `./deploy/backup.sh` output (see docs/deployment.md).

## Docs

- `docs/deployment.md`: deploy, operate, back up, restore
- `docs/content-guide.md`: claims policy, items to confirm, known gaps
- `docs/seo-checklist.md`: launch and migration checklist
- `docs/design-system.md`: colors, type and layout rules
- `docs/redirects.csv`: old WordPress URL to new URL map
