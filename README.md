# 401 Docs

401 Docs was started in the summer of 2019 and is an ongoing effort to improve Team 401 by documenting our procedures and experiences.

The site is built with [Starlight](https://starlight.astro.build/) and hosted on Cloudflare Workers.

## Run it locally

You need Node.js. The version is in `.nvmrc`.

```bash
npm ci
npm run dev
```

Pages are in `src/content/docs/`. See the [contributing guide](src/content/docs/contributing/index.mdx) for how to add and edit them.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site locally |
| `npm run build` | Build the site into `dist/` and check internal links |
| `npm run preview` | Serve the built site locally |
| `npm run lint` | Check Markdown style. `npm run lint:fix` fixes what it can |
| `npm run typecheck` | Check the Astro and TypeScript files |
| `npm run deploy` | Build and deploy to Cloudflare |

## Deployment

Nothing is published yet. Merging does not deploy, and the Worker has no web address.

The Worker is `team401-docs`, set up in `cloudflare.config.ts`. Run the **Deploy** workflow by hand from the Actions tab. It needs the `CLOUDFLARE_API_TOKEN` secret.

### Going live

This repo is private, but **a private repo does not make the website private**. Do these in order:

1. In Cloudflare Zero Trust, create an Access application for `docs.team401.org` and choose who can sign in.
2. Remove the current redirect on `docs.team401.org`.
3. Add `domains: ['docs.team401.org']` in `cloudflare.config.ts` and run the **Deploy** workflow.
4. Open the site in a private browser window. It should ask you to sign in.
5. Redirect `team401.org/Docs/*` to `docs.team401.org/*` so old links keep working. Page addresses have not changed.
6. Add `push: branches: [main]` to `.github/workflows/deploy.yml` so merges deploy.
7. Turn off GitHub Pages and delete the `gh-pages` branch, which still holds a copy of the old site.
