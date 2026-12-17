# syntax=docker/dockerfile:1
# Build from the repository root:  docker build -f apps/web/Dockerfile .
# NEXT_PUBLIC_* values are baked into the pages at build time, so pass them as build arguments.

FROM node:22-alpine AS base
WORKDIR /repo

FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci

FROM deps AS build
ARG NEXT_PUBLIC_SITE_URL=https://siamsamin.com
ARG NEXT_PUBLIC_GA_ID=
# Next.js fixes its /api and /uploads rewrites at build time, so the API address is needed here too
ARG API_URL=http://api:4000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    API_URL=$API_URL NEXT_TELEMETRY_DISABLED=1
COPY packages/shared packages/shared
COPY apps/web apps/web
# There is no API during the build: pages are built with the content shipped in the code,
# and the API refreshes them as soon as it starts.
RUN npm run build -w @siam/shared && npm run build -w @siam/web

FROM base AS web
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /repo/apps/web/.next/standalone ./
COPY --from=build /repo/apps/web/.next/static apps/web/.next/static
COPY --from=build /repo/apps/web/public apps/web/public
# The image cache of next/image is written at runtime
RUN mkdir -p apps/web/.next/cache && chown -R node:node apps/web/.next
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "apps/web/server.js"]
