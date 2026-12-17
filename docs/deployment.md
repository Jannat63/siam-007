# Deployment and operations

The production setup is one server running Docker. Caddy handles HTTPS, the website and the API run as
separate containers, and PostgreSQL keeps its data in a Docker volume.

```
Internet ──> Caddy (80/443, automatic HTTPS)
               ├─ /api/*      ──> api  (Express)  ──> PostgreSQL
               ├─ /uploads/*  ──> files on the uploads volume
               └─ everything else ──> web (Next.js) ──> api (for page data)
```

Only Caddy is reachable from the internet. `/revalidate/` (used by the API to refresh the website after
an admin edit) is blocked at Caddy.

## What you need

- A Linux server with 2 GB RAM or more (1 GB can build the images only if you add swap)
- Docker Engine with the Compose plugin
- A domain name, with A (and AAAA) records for `yourdomain` and `www.yourdomain` pointing at the server
- Ports 80 and 443 open (443 for TCP and UDP)
- An SMTP account for lead emails (any provider; the lead is saved even if email fails)

## First deploy

```bash
git clone https://github.com/Jannat63/siam-007.git /opt/siamsamin
cd /opt/siamsamin
cp deploy/env.production.example .env.production
nano .env.production            # fill in every value (see the comments in the file)
./deploy/deploy.sh
```

`deploy.sh` builds the images, runs the database migration and the first seed, starts everything and
waits until the API and the website report healthy. The first visit to the site can take a few seconds
while Caddy obtains the HTTPS certificate.

Then open `https://yourdomain/admin/login/`, sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and:

1. Open **Account** and change the password (the one in `.env.production` is only for the first sign-in).
2. Open **Site settings** and confirm the phone, WhatsApp, city, booking link and hero numbers.
3. Send yourself a test enquiry from the contact page and confirm the email arrives. If it does not,
   run `docker compose --env-file .env.production -f docker-compose.prod.yml logs api` and look for
   `SMTP verification failed`.

## Updating

```bash
cd /opt/siamsamin
git pull
./deploy/deploy.sh
```

New database migrations are applied automatically before the new API starts. The old containers keep
serving until the new ones are built, so downtime is a few seconds while containers are replaced.

## Rolling back

```bash
git log --oneline -5            # find the last good commit
git checkout <commit>
./deploy/deploy.sh
```

Migrations only move forward. If the bad release included a migration that changed data, restore the
database from the backup taken before it (see below) instead of only rolling the code back. Take a
backup (`./deploy/backup.sh`) before every update that includes a new folder in
`apps/api/prisma/migrations/`.

## Backups

```bash
./deploy/backup.sh              # writes backups/db-DATE.sql.gz and backups/uploads-DATE.tar.gz
```

Run it daily with cron, and copy the `backups/` folder to another machine or to object storage. A backup
on the same disk does not survive the disk failing.

```
15 3 * * * cd /opt/siamsamin && ./deploy/backup.sh >> backups/backup.log 2>&1
```

**Restore** (replaces the current database and uploads). The names below are the defaults
(`siam` and `siamsamin`); use the `POSTGRES_USER` and `POSTGRES_DB` from your `.env.production` if you changed them.

```bash
C="docker compose --env-file .env.production -f docker-compose.prod.yml"
DUMP=backups/db-YYYYMMDD-HHMMSS.sql.gz
UPLOADS=backups/uploads-YYYYMMDD-HHMMSS.tar.gz

$C stop web api caddy                                   # nobody is writing while we restore
$C exec -T db psql -U siam -d postgres -c "DROP DATABASE IF EXISTS siamsamin" -c "CREATE DATABASE siamsamin"
gunzip -c "$DUMP" | $C exec -T db psql -U siam -d siamsamin -q
$C run --rm --no-deps -T api sh -c "cd /data && tar xzf -" < "$UPLOADS"
./deploy/deploy.sh                                      # starts everything again
```

The database part of this procedure (dump, drop, create, load) was tested on a copy of a real database and
restored every table and row.

Practise a restore on a spare machine once. A backup you have never restored is a guess.

## Monitoring

- **Uptime:** point an external monitor (UptimeRobot, Better Stack, anything) at
  `https://yourdomain/api/ready`. It returns 200 only when the API can reach the database, and 503 otherwise.
  Also monitor `https://yourdomain/` itself.
- **Logs:** every service writes to Docker's log. The API writes one JSON line per request with a request ID
  (also sent to the browser as the `x-request-id` header), the visitor's IP and the status code.
  `docker compose --env-file .env.production -f docker-compose.prod.yml logs -f api`
- **Container health:** `docker compose ... ps` shows `healthy` for `api` and `web`. Containers restart
  automatically after a crash or a reboot.
- **Disk:** the database, uploads and Caddy certificates are Docker volumes. Watch free disk space.
- **Docker logs growth:** add `{"log-driver":"local","log-opts":{"max-size":"10m","max-file":"5"}}` to
  `/etc/docker/daemon.json` so logs cannot fill the disk.
- **Errors on the website:** browser errors are not collected anywhere. If you want that, add an error
  tracking service (Sentry) to `apps/web/src/app/global-error.tsx` and `error.tsx`.

## Email

Lead notifications and auto-replies go through the SMTP server in `.env.production`. Leads are always
saved first, so a mail outage never loses an enquiry; check **Admin > Leads**. If `SMTP_HOST` is empty the
API logs a warning at start-up and prints emails to the log instead of sending them.

To avoid replies landing in spam, send from your own domain and add the SPF and DKIM records your SMTP
provider gives you.

## Secrets

| Secret | If it leaks or must change |
|---|---|
| `JWT_SECRET` | Change it and redeploy. Everyone is signed out. |
| `REVALIDATE_SECRET` | Change it and redeploy. |
| `ADMIN_PASSWORD` | Only used once. Change the real password in **Admin > Account**. For a forgotten password set `RESET_ADMIN_PASSWORD=true` with a new `ADMIN_PASSWORD`, deploy once, then set it back to `false`. |
| `POSTGRES_PASSWORD` | Changing it in the file does not change the existing database user. Run `ALTER USER` in psql first, then update the file. |

Never commit `.env.production`. It is listed in `.gitignore`.

## Things worth knowing

- **Caching:** public pages are cached for 5 minutes, and an admin edit refreshes them straight away.
  If the API is down, pages that were already built keep being served; pages never built before show an
  error instead of a wrong "not found". A deploy starts the website with pages built from the content in
  the code, and the API refreshes them with real data as soon as it is up (usually within a minute).
- **A CDN in front** (Cloudflare and similar): the website sends `s-maxage=300, stale-while-revalidate`
  headers, so a CDN can show an old page for a while after an edit. Either purge the CDN after big edits
  or configure it to cache HTML for no more than a few minutes.
- **More than one server:** uploads are stored on local disk, and the cache refresh only reaches one web
  container. For several servers, move uploads to object storage first.
- **Behind another proxy:** `TRUST_PROXY_HOPS` (default 1) must equal the number of reverse proxies in
  front of the API. A wrong value makes every visitor share one IP and one rate limit.
- **Updating Node and base images:** Dependabot opens pull requests for npm packages, Docker base images and
  GitHub Actions. CI must pass before merging.

## Troubleshooting

| Symptom | Look at |
|---|---|
| Certificate error on first visit | DNS not pointing at the server yet, or ports 80/443 blocked. `logs caddy` |
| `deploy.sh` says `web` never became healthy | `logs web`. Usually a build or `API_URL` problem |
| Site shows old content after an edit | `logs api` for `Site refresh was rejected` (the two `REVALIDATE_SECRET` values differ) |
| Admin says "Too many attempts" | The sign-in limiter (10 per 15 minutes per IP, 20 failures per hour per account). Wait, or check `TRUST_PROXY_HOPS` |
| Everyone gets rate limited | `TRUST_PROXY_HOPS` is wrong (all visitors share one IP) |
| No lead emails | `logs api` for `SMTP verification failed`, then check SMTP settings and spam folders |
