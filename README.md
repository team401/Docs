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
| `npm test` | Check that the site can't be read without signing in |
| `npm run check` | Run every check above, the same as Cloudflare does |
| `npm run deploy` | Build and deploy to Cloudflare |

## Sign-in

Only Team 401 members can read the site. A small Worker in `worker/` checks every request, including pictures and search data, and sends signed-out visitors to [auth.team401.org](https://auth.team401.org).

The session is a signed cookie, so there is no database. It lasts 4 hours. After that, the browser checks with auth.team401.org again. Members who are still signed in there come straight back, and removed members don't.

The `@team401/auth-worker` package isn't used here because it needs a D1 database.

`npm run dev` has no sign-in, because it only runs on your computer.

## Deployment

[Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) checks and deploys this site. Nothing runs in GitHub Actions, so it uses none of the team's Actions minutes.

| When | What happens |
| --- | --- |
| Push to any branch | `npm run check`. The result shows on the pull request |
| Merge to `main` | `npm run check`, then `npx wrangler deploy` |

The settings are in the Cloudflare dashboard, under the `team401-docs` Worker > **Settings > Build**. The Worker's own settings are in `wrangler.jsonc`.

### Going live

Merging deploys the site, but it has no web address until step 3.

1. Merge and deploy the `docs` registration in the [auth repo](https://github.com/team401/auth), all the way to production. Without it, auth.team401.org refuses the sign-in.
2. Remove the current redirect on `docs.team401.org`.
3. Uncomment `routes` in `wrangler.jsonc` and merge that to `main`.
4. Open the site in a private browser window. It should ask you to sign in.
5. Redirect `team401.org/Docs/*` to `docs.team401.org/*` so old links keep working.
6. Turn off GitHub Pages and delete the `gh-pages` branch, which still holds a copy of the old site.

The sign-in cookie is signed with the Worker's `SESSION_SECRET`, which is already set. To replace it, run `openssl rand -base64 48 | npx wrangler secret put SESSION_SECRET`. That signs everyone out.
