FROM node:24.22.3-bookworm-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530 AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json vite.config.ts index.html ./
COPY deploy ./deploy
COPY public ./public
COPY src ./src
ARG UMAMI_WEBSITE_ID=
RUN VITE_UMAMI_WEBSITE_ID="$UMAMI_WEBSITE_ID" npm run build

# Runs without root: the port is above 1024, and what nginx writes goes to /tmp.
FROM nginx:1.30.9-alpine-slim@sha256:2192246648c6f5e77d39051cc572201eca0eb006a4bad0347eeab4768415b682
RUN sed -i -e '/^user /d' -e 's,^pid .*,pid /tmp/nginx.pid;,' /etc/nginx/nginx.conf
COPY deploy/headers.conf /etc/nginx/headers.conf
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist /usr/share/nginx/html
USER nginx
