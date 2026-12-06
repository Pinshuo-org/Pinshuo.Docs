# syntax=docker/dockerfile:1
# Static-site image for the local Coolify deployment: build with pnpm and Node, serve with nginx.
# The npm registry defaults to the public one. To build through a local mirror, set the build argument
# NPM_REGISTRY in Coolify (or pass --build-arg NPM_REGISTRY=<mirror url>). Never commit a mirror URL here:
# `pnpm run check:registry` fails on it.
FROM node:24-bookworm-slim AS build

# npm and pnpm both read npm_config_registry. Packages from the default registry record no download URL in the lockfile,
# so switching registries needs no lockfile change.
ARG NPM_REGISTRY=https://registry.npmjs.org/
ENV npm_config_registry=${NPM_REGISTRY}
# pnpm 12 ignores the npm_config_registry variable and reads only ~/.npmrc; without this line pnpm install silently uses registry.npmjs.org.
RUN printf 'registry=%s\n' "${NPM_REGISTRY}" > /root/.npmrc

ARG PNPM_VERSION=12.16.1
RUN npm install -g pnpm@${PNPM_VERSION}
WORKDIR /app

# 依赖层: 只复制清单文件,源码变化不会使它失效。
COPY package.json pnpm-lock.yaml ./
# pnpm 12 reads overrides / allowBuilds / minimumReleaseAgeExclude from pnpm-workspace.yaml, not package.json. Without it
# the install ignores them and --frozen-lockfile can fail. The star keeps the template working for a repo that has none.
COPY pnpm-workspace.yaml* ./
RUN pnpm install --frozen-lockfile

COPY . .
# 构建命令来自 package.json 的脚本名,默认 build; 项目需要别的(如 build:nd)时用 --build-arg 或 Coolify 的构建参数覆盖。
ARG BUILD_SCRIPT=build
RUN pnpm run ${BUILD_SCRIPT}

FROM nginx:alpine
# 输出目录默认 dist。
ARG DIST_DIR=dist
COPY --from=build /app/${DIST_DIR} /usr/share/nginx/html
EXPOSE 80
