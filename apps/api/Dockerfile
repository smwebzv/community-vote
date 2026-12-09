# Built with the repository root as context, so the workspace lockfile and
# packages/shared are in reach:
#   docker build -f apps/api/Dockerfile .
FROM node:26-alpine AS builder
RUN apk add --no-cache openssl libc6-compat && npm install -g pnpm@10
WORKDIR /repo

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --filter @community-vote/api...

COPY packages/shared packages/shared
COPY apps/api apps/api
WORKDIR /repo/apps/api
RUN pnpm exec prisma generate
RUN pnpm run build

# Same paths as the builder (/repo/apps/api): pnpm's node_modules/.bin
# scripts carry absolute paths into /repo/node_modules.
FROM node:26-alpine AS runner
RUN apk add --no-cache openssl libc6-compat
WORKDIR /repo/apps/api
ENV NODE_ENV=production
ENV PORT=3001

# node_modules is copied whole on purpose: docker-entrypoint.sh runs
# `prisma migrate deploy`, and prisma/dotenv are devDependencies. The app's
# node_modules links into the workspace's, so both come along. The shared
# package holds types only and is not needed at run time.
COPY --from=builder /repo/node_modules /repo/node_modules
COPY --from=builder /repo/apps/api/package.json ./
COPY --from=builder /repo/apps/api/node_modules ./node_modules
COPY --from=builder /repo/apps/api/dist ./dist
COPY --from=builder /repo/apps/api/generated ./generated
COPY --from=builder /repo/apps/api/prisma ./prisma
COPY --from=builder /repo/apps/api/prisma.config.ts ./
COPY apps/api/docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

EXPOSE 3001
CMD ["./docker-entrypoint.sh"]
