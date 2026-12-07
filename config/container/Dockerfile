# syntax=docker/dockerfile:1
# Build from the repository root:
#   docker build --file config/container/Dockerfile --tag mt-p:local .
# Pin each base image to a digest (image:tag@sha256:...) before publishing for production.

FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM caddy:2-alpine AS server
# Port 8080 needs no file capabilities, so the binary runs with all capabilities dropped.
RUN setcap -r /usr/bin/caddy

# The runtime holds only the Caddy binary, its config and the compiled site.
FROM alpine:3.23 AS runtime
ENV XDG_CONFIG_HOME=/tmp/caddy XDG_DATA_HOME=/tmp/caddy
WORKDIR /srv
COPY --from=server /usr/bin/caddy /usr/bin/caddy
COPY config/container/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
USER 1000:1000
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
ENTRYPOINT ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
