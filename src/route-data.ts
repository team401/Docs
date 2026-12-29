/** Adds each page's link preview picture, drawn by src/pages/link-preview. */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const onRequest = defineRouteMiddleware(({ locals, site }) => {
  const { id, entry, head } = locals.starlightRoute;
  // The home page has no id, and the "not found" page has no picture of its own.
  const page = !id || id === '404' ? 'index' : id;
  const picture = {
    'og:image': new URL(`/link-preview/${page}.png`, site).href,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': `${entry.data.title}, Team 401 Docs`,
  };
  for (const [property, content] of Object.entries(picture))
    head.push({ tag: 'meta', attrs: { property, content }, content: '' });
  head.push({ tag: 'meta', attrs: { name: 'theme-color', content: '#861f41' }, content: '' });
});
