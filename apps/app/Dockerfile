# syntax=docker/dockerfile:1.7

FROM node:24-alpine AS builder

SHELL ["/bin/sh", "-e", "-c"]

WORKDIR /app

ENV CI=true \
    PNPM_HOME="/pnpm" \
    PATH="/pnpm:$PATH"

ARG PNPM_VERSION=11.4.0
ARG PACKAGE_REGISTRY=https://registry.npmmirror.com
ENV COREPACK_NPM_REGISTRY=${PACKAGE_REGISTRY} \
    COREPACK_ENABLE_UNSAFE_CUSTOM_URLS=1 \
    NPM_CONFIG_REGISTRY=${PACKAGE_REGISTRY}

RUN corepack enable && \
    corepack prepare "pnpm@${PNPM_VERSION}" --activate || \
    npm install --global "pnpm@${PNPM_VERSION}"

# The build context is the repository root (see compose.app.yaml); install from every workspace manifest so the
# lockfile stays valid, but only for the app and the packages it uses.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/app/package.json apps/app/
COPY apps/admin/package.json apps/admin/
COPY packages/tooling/package.json packages/tooling/
COPY apps/storybook/package.json apps/storybook/
COPY packages/i18n/ packages/i18n/
COPY packages/ui/package.json packages/ui/
COPY packages/caption-renderer/package.json packages/caption-renderer/
RUN --mount=type=cache,id=perpix-pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm config set registry "${PACKAGE_REGISTRY}" && \
    pnpm install --frozen-lockfile --filter perpix-app...

COPY . .

ENV NODE_ENV=production \
    VITE_APP_FONT_BASE_URL=/fonts

ARG VITE_OBJECT_STORAGE_PUBLIC_ENDPOINT
ARG VITE_PERPIX_API_URL
ARG VITE_PERPIX_APP_URL
ARG VITE_PERPIX_MAIN_URL
ARG VITE_APP_FONT_BASE_URL
ARG VITE_APP_TELEGRAM_SUPPORT
ARG VITE_APP_SUPPORT_EMAIL=app.perpixai@gmail.com
ARG VITE_APP_SENTRY_DSN
ARG VITE_APP_CLARITY_PROJECT_ID
ARG VITE_APP_PERPIX_TAX_PERCENT
ARG VITE_LLM_GATEWAY_URL

ENV VITE_OBJECT_STORAGE_PUBLIC_ENDPOINT=${VITE_OBJECT_STORAGE_PUBLIC_ENDPOINT} \
    VITE_PERPIX_API_URL=${VITE_PERPIX_API_URL} \
    VITE_PERPIX_APP_URL=${VITE_PERPIX_APP_URL} \
    VITE_PERPIX_MAIN_URL=${VITE_PERPIX_MAIN_URL} \
    VITE_APP_FONT_BASE_URL=${VITE_APP_FONT_BASE_URL} \
    VITE_APP_TELEGRAM_SUPPORT=${VITE_APP_TELEGRAM_SUPPORT} \
    VITE_APP_SUPPORT_EMAIL=${VITE_APP_SUPPORT_EMAIL} \
    VITE_APP_SENTRY_DSN=${VITE_APP_SENTRY_DSN} \
    VITE_APP_CLARITY_PROJECT_ID=${VITE_APP_CLARITY_PROJECT_ID} \
    VITE_APP_PERPIX_TAX_PERCENT=${VITE_APP_PERPIX_TAX_PERCENT} \
    VITE_LLM_GATEWAY_URL=${VITE_LLM_GATEWAY_URL}

# Without it every setup command on /developers would show a placeholder host.
RUN test -n "$VITE_LLM_GATEWAY_URL" || { echo "VITE_LLM_GATEWAY_URL is required" >&2; exit 1; }

RUN pnpm --filter perpix-app build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner

USER nginx
WORKDIR /usr/share/nginx/html

COPY --chown=nginx:nginx apps/app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=nginx:nginx /app/apps/app/dist .

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
