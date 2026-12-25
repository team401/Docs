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
| `npm run deploy` | Build and deploy to Cloudflare |

## Sign-in

Only Team 401 members can read the site. A small Worker in `worker/` checks every request, including pictures and search data, and sends signed-out visitors to [auth.team401.org](https://auth.team401.org).

The session is a signed cookie, so there is no database. It lasts 4 hours. After that, the browser checks with auth.team401.org again. Members who are still signed in there come straight back, and removed members don't.

The `@team401/auth-worker` package isn't used here because it needs a D1 database.

`npm run dev` has no sign-in, because it only runs on your computer.

## Deployment

Nothing is published yet, and merging does not deploy. Run the **Deploy** workflow by hand from the Actions tab. It needs the `CLOUDFLARE_API_TOKEN` secret, with permission to edit Workers.

### Going live

1. Register `docs` in the [auth repo](https://github.com/team401/auth) with a migration, like `0017_calibration_application.sql`. Use the `active_member` policy, the origin `https://docs.team401.org` and the callback `https://docs.team401.org/auth/callback`. Without this, auth.team401.org refuses the sign-in.
2. Set the cookie secret with `openssl rand -base64 48 | npx wrangler secret put SESSION_SECRET`. Changing it later signs everyone out.
3. Remove the current redirect on `docs.team401.org`.
4. Uncomment `routes` in `wrangler.jsonc` and run the **Deploy** workflow.
5. Open the site in a private browser window. It should ask you to sign in.
6. Redirect `team401.org/Docs/*` to `docs.team401.org/*` so old links keep working.
7. Add `push: branches: [main]` to `.github/workflows/deploy.yml` so merges deploy.
8. Turn off GitHub Pages and delete the `gh-pages` branch, which still holds a copy of the old site.
