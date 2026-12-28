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
| `npm run preview:cloudflare` | Upload the built site as a Cloudflare preview. Cloudflare runs this for each branch |

## Sign-in

Only Team 401 members can read the site. A small Worker in `worker/` checks every request, including pictures and search data, and sends signed-out visitors to [auth.team401.org](https://auth.team401.org).

The session is a signed cookie, so there is no database. It lasts 4 hours. After that, the browser checks with auth.team401.org again. Members who are still signed in there come straight back, and removed members don't.

The `@team401/auth-worker` package isn't used here because it needs a D1 database.

Links shared in Slack, Discord, iMessage and similar apps show a card. The bots that draw it can't sign in, so `worker/link-preview.ts` gives them only a page's title, description and picture. `src/pages/link-preview/` draws the pictures when the site builds. Anyone can pretend to be one of those bots, so treat titles and descriptions as public.

`npm run dev` has no sign-in, because it only runs on your computer.

## Deployment

[Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) checks and deploys this site. Nothing runs in GitHub Actions, so it uses none of the team's Actions minutes.

| When | What happens |
| --- | --- |
| Push to any branch except `main` | `npm run check`, then `npm run preview:cloudflare --if-present`. The result and the preview link show on the pull request |
| Merge to `main` | `npm run check`, then `npx wrangler deploy` |

The settings are in the Cloudflare dashboard, under the `team401-docs` Worker > **Settings > Build**. The Worker's own settings are in `wrangler.jsonc`.

### Where it runs

The site is live at docs.team401.org. Merging to `main` deploys it. The address is a Worker route in `wrangler.jsonc`, and the live site has no other address.

Still to do: turn off GitHub Pages and delete the `gh-pages` branch, which still holds a copy of the old site.

The sign-in cookie is signed with the Worker's `SESSION_SECRET`, which is already set. To replace it, run `openssl rand -base64 48 | npx wrangler secret put SESSION_SECRET`. That signs everyone out.

### Previews

Each branch gets its own address, ending in `team401-docs.team-401-resources.workers.dev`. Previews need a sign-in too, but they use auth-staging.team401.org, so you need an account there. It already accepts the team's `workers.dev` addresses.

Previews have their own `SESSION_SECRET`. To replace it, run `openssl rand -base64 48 | npx wrangler preview base-config secret put SESSION_SECRET`, then push to the branch again. Never use the live secret. A session only works on the address that made it.
