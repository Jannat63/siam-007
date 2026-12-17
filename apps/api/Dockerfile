# syntax=docker/dockerfile:1
# Build from the repository root:  docker build -f apps/api/Dockerfile --target api .
# Targets: "api" (the running service) and "migrate" (one-off job: database migrations + seed).

FROM node:22-alpine AS base
# Prisma's migration engine needs OpenSSL on Alpine
RUN apk add --no-cache openssl
WORKDIR /repo

# ---- all dependencies (build tools included) ----
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci

# ---- compile ----
FROM deps AS build
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @siam/shared && npm run build -w @siam/api

# ---- production dependencies only ----
FROM base AS prod-deps
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
# npm may place a package inside a workspace's own node_modules instead of the root one, so those
# folders are created up front (they can be empty) and copied into the final image as well.
RUN mkdir -p apps/api/node_modules packages/shared/node_modules \
 && npm ci --omit=dev -w @siam/api -w @siam/shared \
 # npm still installs the Prisma command-line tools here (an optional peer of @prisma/client).
 # The running API does not use them (engine-free client), so leave them out of the image.
 && rm -rf node_modules/prisma node_modules/.bin/prisma node_modules/effect node_modules/deepmerge-ts \
    node_modules/@prisma/engines node_modules/@prisma/engines-version node_modules/@prisma/fetch-engine \
    node_modules/@prisma/get-platform node_modules/@prisma/config

# ---- one-off job: apply migrations, then seed an empty database ----
FROM build AS migrate
WORKDIR /repo/apps/api
ENV NODE_ENV=production
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx prisma/seed.ts"]

# ---- the API service ----
FROM base AS api
ENV NODE_ENV=production
COPY --from=prod-deps /repo/node_modules node_modules
COPY --from=prod-deps /repo/apps/api/node_modules apps/api/node_modules
COPY --from=prod-deps /repo/packages/shared/node_modules packages/shared/node_modules
# The generated Prisma client lives in node_modules/.prisma
COPY --from=build /repo/node_modules/.prisma node_modules/.prisma
COPY --from=build /repo/packages/shared/package.json packages/shared/package.json
COPY --from=build /repo/packages/shared/dist packages/shared/dist
COPY --from=build /repo/apps/api/package.json apps/api/package.json
COPY --from=build /repo/apps/api/dist apps/api/dist
# Uploaded images live on a volume mounted here
RUN mkdir -p /data/uploads && chown -R node:node /data
ENV UPLOAD_DIR=/data/uploads PORT=4000
USER node
WORKDIR /repo/apps/api
EXPOSE 4000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4000/api/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/server.js"]
