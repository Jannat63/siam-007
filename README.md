# siamsamin.com

Portfolio site and lead-capture backend for Siam Samin, an SEO, AEO and GEO consultant in Bangladesh.
It replaces the current WordPress site.

| Part | Stack |
|---|---|
| `apps/web` | Next.js 15 (App Router, React 19), TypeScript, Tailwind CSS v4 |
| `apps/api` | Node, Express, TypeScript, Prisma 6 (PostgreSQL), zod, JWT cookie auth |
| `packages/shared` | Types, zod schemas and the site content shared by both apps |

The site works without the API. If the API is unreachable, pages fall back to the content in
`packages/shared/src/content.ts`, so `next build` needs no database.

## What is in it

- Home page with an animated search-to-AI-answer demo, services, case studies, process, tools and FAQ
- Seven service pages that keep the existing WordPress URLs (for example `/search-engine-optimization-seo/`)
- Case studies, blog (markdown), about, contact, free SEO audit, privacy, cookie and terms pages
- Contact and audit forms that save leads and email Siam (with an auto-reply to the sender)
- Admin panel at `/admin`: dashboard, leads (status workflow), case studies, blog posts, testimonials, FAQs, site settings, image upload
- SEO, AEO and GEO built in: JSON-LD (Person, ProfessionalService, WebSite, Service, FAQPage, Article, BreadcrumbList, ProfilePage), canonical URLs, `sitemap.xml`, `robots.txt`, `llms.txt`, Open Graph image

## Quick start

Requires Node 22 and Docker (or any PostgreSQL 16).

```bash
cp .env.example .env            # then edit JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d            # PostgreSQL on :5432
npm install
npm run build:shared
npm run db:migrate              # applies the migration (creates tables)
npm run db:seed                 # creates the admin user, settings, case studies and FAQs
npm run dev:api                 # http://localhost:4000
npm run dev:web                 # http://localhost:3000  (second terminal)
```

Sign in at <http://localhost:3000/admin/login> with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.
Re-running the seed after changing `ADMIN_PASSWORD` resets that admin's password. It does not overwrite
case studies, FAQs or settings that already exist.

### Environment variables

The API reads the repo-root `.env`. Next.js does not: put the web variables in `apps/web/.env.local`
(or set them in your host's dashboard).

| Variable | App | Notes |
|---|---|---|
| `DATABASE_URL` | api | PostgreSQL connection string |
| `JWT_SECRET` | api | 16+ characters. `openssl rand -base64 48` |
| `WEB_ORIGIN` | api | Public origin of the website. Used for CORS and the admin origin check |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | api | Used by `db:seed` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | api | Leave `SMTP_HOST` empty to log emails to the console (`[mail:dev]`) |
| `MAIL_FROM`, `MAIL_TO` | api | Sender and lead-notification recipient |
| `UPLOAD_DIR` | api | Local-disk uploads (default `uploads`) |
| `API_URL` | web | Where the Next.js server reaches the API |
| `NEXT_PUBLIC_SITE_URL` | web | Public site URL, used for canonicals, sitemap and JSON-LD |
| `NEXT_PUBLIC_GA_ID` | web | Optional GA4 ID. See the cookie banner note below |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev:api` / `npm run dev:web` | Dev servers |
| `npm run typecheck` | Shared, API and web type checks |
| `npm test` | API unit tests (vitest) |
| `npm run build` | Builds shared, then API, then web |
| `npm run db:migrate` | `prisma migrate dev` (local development) |
| `npm run db:deploy` | `prisma migrate deploy` (production) |
| `npm run db:seed` | Seeds admin user and starting data |

## How it fits together

```
Browser ──> Next.js (apps/web) ──/api/*, /uploads/*──> Express (apps/api) ──> PostgreSQL
```

Next.js rewrites `/api/*` and `/uploads/*` to the API, so the admin cookie (`siam_admin`, httpOnly,
7 days) is first-party on the site's own domain. Admin writes also pass an origin check. The public
lead endpoint has a honeypot field and is rate limited (6 valid submissions per hour per IP, failed
validations do not count). Login is limited to 10 attempts per 15 minutes.

Services are written in code (`packages/shared/src/content.ts`) on purpose, since they are the
highest-value SEO pages and changes should go through review. Case studies, posts, testimonials,
FAQs and settings are edited in `/admin`.

## Deploying

Run PostgreSQL, the API and the web app as three processes (or two, with a managed database).

1. `npm ci && npm run build`
2. `npm run db:deploy` against the production database, then `npm run db:seed` once
3. Start the API: `npm run start -w @siam/api`
4. Start the site: `npm run start -w @siam/web` with `API_URL` pointing at the API
5. Put both behind HTTPS on one domain. Only the web app needs to be public.
   The API must see `WEB_ORIGIN` set to the public site URL, and `NODE_ENV=production` so the admin cookie is `secure`.
6. Persist `UPLOAD_DIR` (a volume) or move `apps/api/src/services/upload.ts` to object storage.

Moving from WordPress: `docs/redirects.csv` lists the old URLs. Most paths are unchanged. Re-create the
existing blog article in `/admin/posts` with its original slug, then run through `docs/seo-checklist.md`.

## Before launch

- Confirm the unverified numbers and details in `docs/content-guide.md` (hero stats, case-study results, city, years of experience).
- Add a real portrait at `apps/web/public/images/siam-samin.jpg`. Until then a monogram is shown.
- The privacy, cookie and terms pages are plain-language templates. They have no governing-law or jurisdiction clause, so have them read by someone qualified before launch.
- There is no cookie-consent banner yet. Add one before setting `NEXT_PUBLIC_GA_ID`.
- The first migration (`apps/api/prisma/migrations/0001_init`) was written by hand in Prisma's format.
  On a normal machine run `npm run db:migrate` and check that Prisma reports no drift.
- Testimonials and the latest-posts section stay hidden until real published entries exist.

## Docs

- `docs/content-guide.md`: claims policy, items to confirm, voice
- `docs/seo-checklist.md`: launch and migration checklist
- `docs/design-system.md`: colors, type and layout rules
- `docs/redirects.csv`: old WordPress URL to new URL map
