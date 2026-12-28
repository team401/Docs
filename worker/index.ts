import { finishSignIn, isSignedIn, messagePage, safeNextPath, startSignIn } from './auth';
import { isPreviewBot, PREVIEW_IMAGE, previewCard } from './link-preview';

interface Env {
  ASSETS: Fetcher;
  SESSION_SECRET?: string;
}

async function handle(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);

  if (request.method !== 'GET' && request.method !== 'HEAD')
    return new Response('Method not allowed', { status: 405 });
  // Sign-in cookies need https, so move a plain http visit over first.
  if (url.protocol === 'http:' && url.hostname === 'docs.team401.org') {
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  if (url.pathname === '/robots.txt' || url.pathname === PREVIEW_IMAGE) return env.ASSETS.fetch(request);
  if (url.pathname === '/auth/start') return startSignIn(request, url.searchParams.get('next') ?? '/');
  if (url.pathname === '/auth/callback') return finishSignIn(request, env.SESSION_SECRET);

  if (!(await isSignedIn(request, env.SESSION_SECRET))) {
    if (isPreviewBot(request)) {
      const card = await previewCard(url, env.ASSETS);
      if (card) return card;
    }
    // Send people to sign in. Pictures, scripts and search data just get refused.
    const isPage = (request.headers.get('accept') ?? '').includes('text/html');
    return isPage
      ? startSignIn(request, safeNextPath(url.pathname + url.search))
      : new Response('Sign in first.', { status: 401, headers: { 'cache-control': 'no-store' } });
  }

  // Links to the old GitHub Pages site had /Docs/ in front of every page.
  const old = /^\/docs(\/.*)$/iu.exec(url.pathname);
  if (old) return Response.redirect(new URL(safeNextPath(old[1]) + url.search, url).toString(), 301);

  const asset = await env.ASSETS.fetch(request);
  const response = new Response(asset.body, asset);
  // Only the reader's own browser may keep a copy, and it has to check back.
  response.headers.set('cache-control', 'private, no-cache');
  response.headers.set('x-content-type-options', 'nosniff');
  response.headers.set('x-frame-options', 'DENY');
  response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  return response;
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      // If the session check breaks, show nothing rather than the docs.
      console.error(error);
      return messagePage(503, '401 Docs is unavailable', 'Try again in a few minutes.');
    }
  },
} satisfies ExportedHandler<Env>;
