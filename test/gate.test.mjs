// Runs the built Worker with a pretend auth service, and checks that nothing
// is readable without signing in.
import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { after, before, test } from 'node:test';
import { build } from 'esbuild';
import { convertV4MiniflareOptions, Miniflare, Response } from 'miniflare';

const site = 'https://docs.team401.org';
const page = { accept: 'text/html' };
const secret = 'test-secret-that-is-long-enough-to-use';
let mf, options, reply, sent;

const get = (path, headers = page, from = site) =>
  mf.dispatchFetch(from + path, { headers, redirect: 'manual' });
const cookies = (response) =>
  Object.fromEntries(response.headers.getSetCookie().map((c) => c.split(';')[0].split(/=(.*)/su)));

async function signIn(next, from = site) {
  const start = await get(next, page, from);
  const flow = cookies(start)['__Host-team401_docs_flow'];
  const authorize = new URL(start.headers.get('location'));
  const back = await get(`/auth/callback?code=abc&state=${authorize.searchParams.get('state')}`, {
    ...page,
    cookie: `__Host-team401_docs_flow=${flow}`,
  }, from);
  return { authorize, back, session: cookies(back)['__Host-team401_docs_session'] };
}

before(async () => {
  const { outputFiles } = await build({
    entryPoints: ['worker/index.ts'],
    bundle: true,
    format: 'esm',
    write: false,
  });
  options = {
    modules: true,
    script: outputFiles[0].text,
    compatibilityDate: '2026-11-28',
    bindings: { SESSION_SECRET: secret },
    serviceBindings: { ASSETS: (request) => {
        const { pathname } = new URL(request.url);
        if (pathname === '/plan') return new Response(null, { status: 307, headers: { location: '/plan/' } });
        if (pathname !== '/plan/') return new Response(`asset ${pathname}`);
        return new Response(
          '<head><title>x</title><meta property="og:title" content="Nuts &amp; bolts"/>' +
            "<meta property='og:description' content='Say \"hi\" <b>'/></head><body>private words</body>",
          { headers: { 'content-type': 'text/html; charset=utf-8' } },
        );
      },
    },
    outboundService: async (request) => {
      sent = { url: request.url, body: await request.json() };
      return reply();
    },
  };
  mf = new Miniflare(convertV4MiniflareOptions(options));
});
after(() => mf.dispose());

const member = () => Response.json({ memberId: 'm1' });

test('signed out: pages go to sign-in, everything else is refused', async () => {
  const response = await get('/fabrication/');
  assert.equal(response.status, 303);
  assert.match(response.headers.get('location'), /^https:\/\/auth\.team401\.org\/authorize\?application=docs&/u);
  for (const path of ['/pagefind/pagefind.js', '/_astro/x.webp', '/fabrication/', '/404.html'])
    assert.equal((await get(path, { accept: '*/*' })).status, 401, path);
  assert.equal((await get('/', { ...page, cookie: '__Host-team401_docs_session=made-up' })).status, 303);
});

test('a plain http visit moves to https before sign-in', async () => {
  const response = await mf.dispatchFetch('http://docs.team401.org/fabrication/?a=1', { headers: page, redirect: 'manual' });
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), `${site}/fabrication/?a=1`);
});

test('signing in returns to the page and opens the docs', async () => {
  reply = member;
  const { authorize, back, session } = await signIn('/fabrication/?a=1');
  assert.equal(back.status, 303);
  assert.equal(back.headers.get('location'), `${site}/fabrication/?a=1`);
  assert.equal(sent.url, 'https://auth.team401.org/api/exchange');
  assert.equal(sent.body.redirectUri, `${site}/auth/callback`);
  assert.equal(
    createHash('sha256').update(sent.body.codeVerifier).digest('base64url'),
    authorize.searchParams.get('code_challenge'),
  );
  const signedIn = { ...page, cookie: `__Host-team401_docs_session=${session}` };
  const response = await get('/fabrication/', signedIn);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'asset /fabrication/');
  assert.equal(response.headers.get('cache-control'), 'private, no-cache');
  const old = await get('/Docs/design/?x=1', signedIn);
  assert.equal(old.headers.get('location'), `${site}/design/?x=1`);
  const sneaky = await get('/docs//evil.example/', signedIn);
  assert.equal(new URL(sneaky.headers.get('location')).origin, site);
});

test('a refused, forged or broken sign-in gives no session', async () => {
  reply = () => Response.json({ error: 'access_denied' }, { status: 403 });
  let result = await signIn('/');
  assert.equal(result.back.status, 403);
  assert.equal(result.session, undefined);
  reply = () => new Response('oops', { status: 500 });
  result = await signIn('/');
  assert.equal(result.back.status, 400);
  assert.equal(result.session, undefined);
  assert.equal((await get('/auth/callback?code=abc&state=forged')).status, 400);
});

test('sign-in never sends people to another site', async () => {
  reply = member;
  for (const next of ['https://evil.example', '//evil.example', '/\\evil.example', '/auth/start']) {
    const { back } = await signIn(`/auth/start?next=${encodeURIComponent(next)}`);
    assert.equal(back.headers.get('location'), `${site}/`, next);
  }
  reply = () =>
    Response.json({ error: 'onboarding_required', onboardingUrl: 'https://evil.example/' }, { status: 403 });
  assert.equal((await signIn('/')).back.status, 403);
  reply = () =>
    Response.json(
      { error: 'password_change_required', changeUrl: 'https://auth.team401.org/change-password.html' },
      { status: 403 },
    );
  const { back } = await signIn('/');
  assert.match(back.headers.get('location'), /^https:\/\/auth\.team401\.org\/change-password\.html\?return_to=/u);
});

test('a changed, expired or wrongly signed cookie is refused', async () => {
  reply = member;
  const { session } = await signIn('/');
  const [expires, id, signature] = session.split('.');
  const sign = (payload, key) =>
    `${payload}.${createHmac('sha256', key).update(`__Host-team401_docs_session:docs.team401.org:${payload}`).digest('base64url')}`;
  const status = async (value) =>
    (await get('/', { ...page, cookie: `__Host-team401_docs_session=${value}` })).status;

  assert.equal(sign(`${expires}.${id}`, secret), session);
  assert.equal(await status(session), 200);
  assert.equal(await status(`${Number(expires) + 9999}.${id}.${signature}`), 303);
  assert.equal(await status(`${expires}.${id}x.${signature}`), 303);
  assert.equal(await status(`${expires}.${id}.${'A'.repeat(43)}`), 303);
  assert.equal(await status(sign(`${expires}.${id}`, 'some-other-secret-that-is-long-enough')), 303);
  assert.equal(await status(sign(`1000000000.${id}`, secret)), 303);
  assert.ok(Number(expires) * 1000 - Date.now() <= 4 * 60 * 60_000);
});

test('a preview uses staging sign-in, and its session only works there', async () => {
  reply = member;
  const preview = 'https://my-branch-team401-docs.team-401-resources.workers.dev';
  const { authorize, back, session } = await signIn('/fabrication/', preview);
  assert.equal(authorize.origin, 'https://auth-staging.team401.org');
  assert.equal(authorize.searchParams.get('redirect_uri'), `${preview}/auth/callback`);
  assert.equal(sent.url, 'https://auth-staging.team401.org/api/exchange');
  assert.equal(back.headers.get('location'), `${preview}/fabrication/`);
  const signedIn = { ...page, cookie: `__Host-team401_docs_session=${session}` };
  assert.equal((await get('/', signedIn, preview)).status, 200);
  assert.equal((await get('/', signedIn)).status, 303);
  assert.equal((await get('/', page, preview)).status, 303);
  assert.equal((await get('/_astro/x.webp', { accept: '*/*' }, preview)).status, 401);
});

test('link preview bots get a card, and nothing else', async () => {
  const agents = [
    'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
    'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)',
    'Mozilla/5.0 (Macintosh) AppleWebKit/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0',
    'WhatsApp/2.23.20.0',
  ];
  for (const agent of agents) {
    const bot = { accept: '*/*', 'user-agent': agent, range: 'bytes=0-10' };
    const response = await get('/plan/?a=1', bot);
    assert.equal(response.status, 200, agent);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex');
    const text = await response.text();
    assert.match(text, /property="og:title" content="Nuts &amp; bolts"/u);
    assert.match(text, /property="og:description" content="Say &quot;hi&quot; &lt;b&gt;"/u);
    assert.match(text, /property="og:image" content="https:\/\/docs\.team401\.org\/link-preview\/plan\.png"/u);
    assert.doesNotMatch(text, /private words/u);
    assert.equal((await get('/plan', bot)).headers.get('location'), '/plan/');
    for (const path of ['/pagefind/pagefind.js', '/_astro/x.webp', '/manuals/x.pdf'])
      assert.equal((await get(path, bot)).status, 401, path);
  }
  assert.equal((await get('/link-preview/plan.png', { accept: 'image/*' })).status, 200);
  for (const path of ['/link-preview/../plan/', '/link-preview/plan/', '/link-preview/x.png/plan', '/link-preview/%2e%2e%2fplan.png'])
    assert.equal((await get(path, { accept: '*/*' })).status, 401, path);
  const person = { ...page, 'user-agent': 'Mozilla/5.0 (iPhone) Safari/604.1' };
  assert.equal((await get('/plan/', person)).status, 303);
});

test('without the secret, the site shows an error and not the docs', async () => {
  const broken = new Miniflare(convertV4MiniflareOptions({ ...options, bindings: {} }));
  for (const headers of [page, { ...page, cookie: '__Host-team401_docs_session=x' }]) {
    const response = await broken.dispatchFetch(`${site}/`, { headers, redirect: 'manual' });
    assert.equal(response.status, 503);
    assert.doesNotMatch(await response.text(), /asset/u);
  }
  await broken.dispose();
});
