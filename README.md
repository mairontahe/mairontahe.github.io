# mt-p

A single-page portfolio site: an entry gate, expandable discipline headlines, an about
section, animated stats, work experience and a call to action that links to LinkedIn.

Built with React, TypeScript and [Vite+](https://viteplus.dev), styled with plain CSS
Modules, and served from a small non-root Caddy container.

## Editing content

All copy lives in [`src/content/site.ts`](src/content/site.ts): name, disciplines, bio,
stats, experience, capabilities, skills, contact link and social links. It is sourced from
the owner's LinkedIn profile, which is also the site's point of contact; the site shows no
email address. To show a photo instead of the monogram card, put it in `public/` and set
`portrait` (for example `'/portrait.jpg'`).

Colours, fonts and spacing are CSS custom properties at the top of
[`src/index.css`](src/index.css).

## Development

```sh
vp install        # or: npm install
npm run dev       # development server
npm run build     # type-check and production build into dist/
npm run lint      # oxlint, type-aware checks and CSS rule order
npm run format    # format with vp fmt
npm test          # type-check, unit tests and Playwright end-to-end tests
```

Playwright needs a browser once: `npx playwright install chromium`.

## Container

The image builds the site with Node and serves `dist/` with Caddy on plain HTTP port 8080
as UID 1000. It works with a read-only root filesystem and all capabilities dropped.

```sh
npm run image:build                                        # docker build → mt-p:local
npm run image:smoke                                        # run it and check pages and headers
docker compose -f config/container/compose.yaml up --build # serve on http://localhost:8080
```

See [`config/container/README.md`](config/container/README.md) for hosting notes.

## Layout

| Path                        | Contents                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `src/content/`              | Site copy and its types                                                                                          |
| `src/sections/<name>/`      | One folder per page section, component and CSS Module together                                                   |
| `src/components/<purpose>/` | Reusable UI: navigation, entry gate, reveal, icons, decor, the page cube (`cube/`), the background (`backdrop/`) |
| `src/lib/`                  | Hooks and pure helpers, with colocated `*.unit.spec.ts` tests                                                    |
| `tests/e2e/`                | Playwright tests against the production build                                                                    |
| `config/`                   | Container and tool configuration                                                                                 |
| `scripts/`                  | Container smoke test and repository checks                                                                       |
