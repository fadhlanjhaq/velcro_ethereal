# syntax=docker/dockerfile:1

# =============================================================================
# Next.js storefront — production image (standalone output)
#
# This image is for PRE-DEPLOY VALIDATION, not day-to-day dev. It builds the
# app fully; there is no source bind-mount / hot reload. Day-to-day dev stays
# native (`npm run dev`).
# =============================================================================

# ---------------------------------------------------------------------------
# Stage 1: deps — install node_modules from the lockfile
# ---------------------------------------------------------------------------
FROM node:22-alpine AS deps

# libc6-compat covers glibc-linked binaries some npm packages ship on Alpine.
RUN apk add --no-cache libc6-compat

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------------------
# Stage 2: builder — produce the standalone production build
# ---------------------------------------------------------------------------
FROM node:22-alpine AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

# Production gate (see src/proxy.ts): while this is not "true", every (main)
# route redirects to /coming-soon. Next.js inlines NEXT_PUBLIC_* at compile time
# via webpack's DefinePlugin, so the value has to be present as an ENV *before*
# `npm run build` — it cannot be corrected later from the runtime environment
# the way LARAVEL_API_URL can. Declared inside this stage deliberately: an ARG
# placed before the first FROM is global and would not be visible here. Defaults
# to false so a build without --build-arg stays gated instead of going live by
# accident.
ARG NEXT_PUBLIC_SITE_LIVE=false
ENV NEXT_PUBLIC_SITE_LIVE=$NEXT_PUBLIC_SITE_LIVE

# Shop gate (see src/lib/shop-status.ts): while this is not "true", /shop,
# /cart and /checkout redirect to /shop-segera. Build-time inlined like the
# flags above. Defaults to true now that Midtrans is live; pass
# --build-arg NEXT_PUBLIC_SHOP_OPEN=false to close the shop again.
ARG NEXT_PUBLIC_SHOP_OPEN=true
ENV NEXT_PUBLIC_SHOP_OPEN=$NEXT_PUBLIC_SHOP_OPEN

# Midtrans Snap client-side config. Same rule as NEXT_PUBLIC_SITE_LIVE above:
# NEXT_PUBLIC_* is inlined by webpack at `npm run build`, so these must be ENV
# before the build runs and cannot be corrected from the runtime environment.
# No default for the client key (nothing safe to fall back to); IS_PRODUCTION
# defaults to false so an unspecified build points at the sandbox, not live.
ARG NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
ENV NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=$NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
ARG NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=false
ENV NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=$NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION

# Disable next/image optimization (images.unoptimized in next.config.ts) — for
# the LOCAL docker stack only, set via docker-compose.override.yml. Locally the
# photo URLs are http://localhost:8080/storage/..., which remotePatterns does
# not allow and which the optimizer inside this container could not reach
# anyway (its localhost is not nginx). Read at `npm run build` like the flags
# above. Defaults to false: the production build command in docs/deploy.md does
# not pass this arg, so production keeps image optimization on.
ARG NEXT_IMAGE_UNOPTIMIZED=false
ENV NEXT_IMAGE_UNOPTIMIZED=$NEXT_IMAGE_UNOPTIMIZED

# Requires `output: 'standalone'` in next.config.ts (produces .next/standalone).
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 3: runner — minimal image, ships only the standalone output
# ---------------------------------------------------------------------------
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Run as a non-root user.
RUN addgroup -g 1001 -S nodejs \
    && adduser -S -u 1001 -G nodejs nextjs

# The standalone folder bundles server.js + only the node_modules it traced.
# public/ and .next/static are NOT included by standalone and are copied in so
# server.js can serve them.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
