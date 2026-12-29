/** Serves the built site. Everything here is public. */
interface Env {
  ASSETS: Fetcher;
}

const LIVE_HOST = 'docs.team401.org';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.protocol === 'http:' && url.hostname === LIVE_HOST) {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    // Links to the old GitHub Pages site had /Docs/ in front of every page.
    // Dropping extra slashes keeps /docs//other.site from leaving this site.
    const old = /^\/docs\/+(.*)$/iu.exec(url.pathname);
    if (old) {
      url.pathname = `/${old[1]}`;
      return Response.redirect(url.toString(), 301);
    }

    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    response.headers.set('x-content-type-options', 'nosniff');
    response.headers.set('x-frame-options', 'DENY');
    response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    // Keep pull request previews out of search results.
    if (url.hostname !== LIVE_HOST) response.headers.set('x-robots-tag', 'noindex');
    return response;
  },
} satisfies ExportedHandler<Env>;
