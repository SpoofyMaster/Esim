# BLEUSIM API image (built from the repository root: docker build -f apps/api/Dockerfile .).
# Runs TypeScript with tsx like `pnpm --filter @bleusim/api start`; applies database migrations on start.
FROM node:22-bookworm-slim
ENV NODE_ENV=production PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api
# Only the API and the packages it uses; dev dependencies stay (tsx, prisma CLI for migrations).
RUN pnpm install --frozen-lockfile --prod=false --filter "@bleusim/api..." --filter "@bleusim/database"
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["sh", "-c", "pnpm --filter @bleusim/database migrate:deploy && pnpm --filter @bleusim/api start"]
