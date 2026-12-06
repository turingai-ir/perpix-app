# syntax=docker/dockerfile:1.7

FROM node:24-alpine AS builder

SHELL ["/bin/sh", "-e", "-c"]

WORKDIR /app

ENV CI=true \
    PNPM_HOME="/pnpm" \
    PATH="/pnpm:$PATH"

ARG PNPM_VERSION=11.4.0
ARG PACKAGE_REGISTRY=https://registry.npmjs.org
ENV NPM_CONFIG_REGISTRY=${PACKAGE_REGISTRY}

RUN npm install --global --force "pnpm@${PNPM_VERSION}"

# The build context is the repository root (see compose.yaml); install from every workspace manifest so the
# lockfile stays valid, but only for the admin panel and the packages it uses.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/app/package.json apps/app/
COPY apps/admin/package.json apps/admin/
COPY packages/tooling/package.json packages/tooling/
COPY apps/storybook/package.json apps/storybook/
COPY packages/i18n/ packages/i18n/
COPY packages/ui/package.json packages/ui/
COPY packages/caption-renderer/package.json packages/caption-renderer/
RUN --mount=type=cache,id=perpix-admin-pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm config set registry "${PACKAGE_REGISTRY}" && \
    pnpm install --frozen-lockfile --filter perpix-admin-panel...

COPY . .

ENV NODE_ENV=production

# Vite loads VITE_* values from apps/admin/.env (copied above by `COPY . .`;
# Komodo writes that file next to this app's compose.yaml). No ARG/ENV needed.

RUN pnpm --filter perpix-admin-panel build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner

USER nginx
WORKDIR /usr/share/nginx/html

COPY --chown=nginx:nginx apps/admin/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=nginx:nginx /app/apps/admin/dist .

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
