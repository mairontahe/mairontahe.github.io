# Container image

Build and test from the repository root:

```sh
docker build --file config/container/Dockerfile --tag mt-p:local .
node scripts/container/smoke.mjs mt-p:local
```

The build stage installs dependencies with `npm ci` and runs `npm run build`. The runtime
stage is Alpine with only the Caddy binary, `Caddyfile` and the compiled `dist/` files. It:

- listens on plain HTTP port **8080**; terminate TLS at the host's load balancer or ingress;
- runs as UID/GID 1000 and needs no Linux capabilities;
- supports a read-only root filesystem, with `/tmp` as the only writable path;
- answers `GET /healthz` with 200 for liveness and readiness probes;
- caches fingerprinted `/assets/*` for a year and revalidates HTML on every visit;
- sends a strict Content Security Policy and other security headers;
- returns 404 for missing files under `/assets` and the app for any other path.

The image needs no environment variables or secrets.

## Hosting

Any platform that runs a container image works, for example Fly.io, Google Cloud Run,
Render, Railway, a VPS with Docker, or Kubernetes. Point it at port 8080 and, where the
platform supports it, at `/healthz` for health checks.

To publish, push the image to a registry such as GHCR and deploy it by digest:

```sh
docker tag mt-p:local ghcr.io/<owner>/mt-p:<version>
docker push ghcr.io/<owner>/mt-p:<version>
```

Before relying on the image in production, pin the `node`, `caddy` and `alpine` base
images in the `Dockerfile` to digests (`image:tag@sha256:...`) so rebuilds are reproducible.

`compose.yaml` runs the image locally with the same hardening:
`docker compose -f config/container/compose.yaml up --build`.
