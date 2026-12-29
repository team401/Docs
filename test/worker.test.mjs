// Runs the built Worker, and checks that anyone can read the site.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { build } from 'esbuild';
import { convertV4MiniflareOptions, Miniflare, Response } from 'miniflare';

const site = 'https://docs.team401.org';
let mf;
const get = (url) => mf.dispatchFetch(url, { redirect: 'manual' });

before(async () => {
  const { outputFiles } = await build({
    entryPoints: ['worker/index.ts'],
    bundle: true,
    format: 'esm',
    write: false,
  });
  mf = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: outputFiles[0].text,
      compatibilityDate: '2026-11-28',
      serviceBindings: { ASSETS: (request) => new Response(`asset ${new URL(request.url).pathname}`) },
    }),
  );
});
after(() => mf.dispose());

test('anyone can read pages, pictures and search data', async () => {
  for (const path of ['/', '/fabrication/', '/_astro/x.webp', '/pagefind/pagefind.js']) {
    const response = await get(site + path);
    assert.equal(response.status, 200, path);
    assert.equal(await response.text(), `asset ${path}`);
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.equal(response.headers.get('x-robots-tag'), null);
  }
});

test('previews are readable, but kept out of search results', async () => {
  const response = await get('https://my-branch-team401-docs.team-401-resources.workers.dev/fabrication/');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('x-robots-tag'), 'noindex');
});

test('a plain http visit moves to https', async () => {
  const response = await get('http://docs.team401.org/fabrication/?a=1');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), `${site}/fabrication/?a=1`);
});

test('old /Docs/ links go to the same page, and never to another site', async () => {
  assert.equal((await get(`${site}/Docs/design/?x=1`)).headers.get('location'), `${site}/design/?x=1`);
  assert.equal((await get(`${site}/Docs/`)).headers.get('location'), `${site}/`);
  for (const path of ['/docs//evil.example/', '/docs/\\evil.example/'])
    assert.equal(new URL((await get(site + path)).headers.get('location')).origin, site, path);
});
