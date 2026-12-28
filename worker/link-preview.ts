/**
 * Lets chat apps show a card for a link to the docs. Their bots can't sign in,
 * so they get a page with only the title, description and picture.
 *
 * Anyone can claim to be one of these bots, so never put more than that here.
 */
const BOTS =
  /facebookexternalhit|facebot|twitterbot|slackbot|discordbot|linkedinbot|telegrambot|skypeuripreview|^whatsapp\//iu;

/** The pictures made by src/pages/link-preview. Bots load these without signing in. */
export const isPreviewImage = (path: string) => /^\/link-preview\/[\w/-]+\.png$/u.test(path);

export function isPreviewBot(request: Request) {
  return BOTS.test(request.headers.get('user-agent') ?? '');
}

const escapeText = (text: string) => text.replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** The card for a page, or null if the address isn't a page. */
export async function previewCard(url: URL, assets: Fetcher) {
  // A fresh request, so the bot's own headers can't ask for part of the file.
  const page = await assets.fetch(new Request(url), { redirect: 'manual' });
  const location = page.headers.get('location');
  if (location) return new Response(null, { status: page.status, headers: { location } });
  if (!page.headers.get('content-type')?.startsWith('text/html')) return null;

  const found: Record<string, string> = {};
  await new HTMLRewriter()
    .on('meta[property="og:title"], meta[property="og:description"]', {
      element(tag) {
        found[tag.getAttribute('property') ?? ''] = tag.getAttribute('content') ?? '';
      },
    })
    .transform(page)
    .arrayBuffer();

  // Pages that don't exist get the home page's picture.
  const slug = (page.ok && found['og:title'] && url.pathname.replace(/^\/|\/$/gu, '')) || 'index';
  const title = found['og:title'] || '401 Docs';
  const tags = {
    'og:site_name': '401 Docs',
    'og:type': 'article',
    'og:url': url.origin + url.pathname,
    'og:title': title,
    'og:description': found['og:description'] || 'Documentation from FRC Team 401, Copperhead Robotics.',
    'og:image': `${url.origin}/link-preview/${slug}.png`,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': `${title}, Team 401 Docs`,
  };
  const lines = Object.entries(tags).map(
    ([name, value]) => `    <meta property="${name}" content="${escapeText(value)}" />`,
  );
  return new Response(
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeText(tags['og:title'])}</title>
    <meta name="description" content="${escapeText(tags['og:description'])}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#861f41" />
${lines.join('\n')}
  </head>
  <body></body>
</html>
`,
    {
      status: page.status,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'x-robots-tag': 'noindex',
      },
    },
  );
}
