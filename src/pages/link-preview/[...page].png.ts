/**
 * Draws the picture for each page's link preview while the site builds.
 * The Worker shows these without a sign-in, so they only hold a page's title.
 */
import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import satori from 'satori';
import sharp from 'sharp';
import machines from '~/data/machines.json';

const font = (name: string) => readFile(`node_modules/@expo-google-fonts/inter/${name}/Inter_${name}.ttf`);
const fonts = [
  { name: 'Inter', weight: 500 as const, data: await font('500Medium') },
  { name: 'Inter', weight: 800 as const, data: await font('800ExtraBold') },
];
const logo = `data:image/png;base64,${await readFile('src/assets/logo.png', 'base64')}`;

/** The line above the title: the machine, or else the part of the site. */
function sectionOf(id: string) {
  const [section, folder, page] = id.split('/');
  if (section === 'fabrication' && page) {
    if (folder === 'omio-upgrades') return 'Omio X8 upgrades';
    const machine = machines.find(({ slug }) => slug === folder);
    if (machine) return machine.name;
  }
  return folder ? section[0].toUpperCase() + section.slice(1) : '';
}

export const getStaticPaths = (async () =>
  (await getCollection('docs')).map(({ id, data }) => ({
    params: { page: id || 'index' },
    props: { title: id && id !== 'index' ? data.title : '401 Docs', section: sectionOf(id) },
  }))) satisfies GetStaticPaths;

const box = (style: object, ...children: unknown[]) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

export const GET: APIRoute<{ title: string; section: string }> = async ({ props: { title, section } }) => {
  const picture = box(
    {
      width: '100%',
      height: '100%',
      boxSizing: 'border-box',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px 56px',
      background: '#861f41',
      color: '#fff',
      fontFamily: 'Inter',
      fontWeight: 500,
    },
    { type: 'img', props: { src: logo, width: 267, height: 114 } },
    box(
      { flexDirection: 'column' },
      box({ fontSize: 38, color: '#ffb68a', marginBottom: 12 }, section),
      box({ fontSize: title.length > 26 ? 72 : 96, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }, title),
    ),
    box(
      { justifyContent: 'space-between', borderTop: '3px solid #ffb68a', paddingTop: 28, fontSize: 32 },
      box({}, 'FRC Team 401 · Copperhead Robotics'),
      box({ fontWeight: 800 }, 'Docs'),
    ),
  );
  const svg = await satori(picture as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts });
  const png = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
