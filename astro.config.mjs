// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLinksValidator from 'starlight-links-validator';
import machines from './src/data/machines.json' with { type: 'json' };
import upgrades from './src/data/omio-upgrades.json' with { type: 'json' };

/**
 * Hides a menu item until the Omio upgrade it needs is finished.
 * @param {any} item
 */
const isReady = (item) => !item.needs || upgrades.some((upgrade) => upgrade.id === item.needs && upgrade.done);

/**
 * Turns the short page names in machines.json into full page addresses.
 * @param {string} base
 * @param {any} item
 * @returns {any}
 */
function machineItem(base, item) {
  if (typeof item === 'string') return `${base}/${item}`;
  const { needs, ...rest } = item;
  if (item.items) {
    return { ...rest, collapsed: true, items: item.items.filter(isReady).map((/** @type {any} */ i) => machineItem(base, i)) };
  }
  return { ...rest, slug: item.slug ? `${base}/${item.slug}` : base };
}

const machineMenus = machines.map((machine) => ({
  label: machine.name,
  collapsed: true,
  items: machine.sidebar.map((item) => machineItem(`fabrication/${machine.slug}`, item)),
}));

export default defineConfig({
  site: 'https://docs.team401.org',
  trailingSlash: 'always',
  // Old addresses of pages that moved.
  redirects: {
    '/programming/hardware-setup/': '/electrical/robot-controller/',
    '/programming/hardware-setup/radio-programming/': '/electrical/radio-programming/',
    '/fabrication/omio-x8/macros/': '/fabrication/omio-upgrades/macros/',
    '/fabrication/omio-x8/screenset/': '/fabrication/omio-upgrades/screenset/',
    '/fabrication/omio-x8/references/': '/fabrication/omio-upgrades/references/',
    '/fabrication/omio-x8/upgrades/': '/fabrication/omio-upgrades/',
    ...Object.fromEntries(
      ['parts', 'ideas', ...upgrades.map((upgrade) => upgrade.id)].map((page) => [
        `/fabrication/omio-x8/upgrades/${page}/`,
        `/fabrication/omio-upgrades/${page}/`,
      ]),
    ),
  },
  integrations: [
    starlight({
      title: '401 Docs',
      description: 'Documentation from FRC Team 401, Copperhead Robotics.',
      logo: { src: './src/assets/logo.png', alt: 'Team 401' },
      favicon: '/favicon.png',
      customCss: ['./src/styles/team401.css'],
      routeMiddleware: './src/route-data.ts',
      lastUpdated: true,
      editLink: { baseUrl: 'https://github.com/team401/Docs/edit/main/' },
      social: [
        { icon: 'external', label: 'Team 401 website', href: 'https://team401.org' },
        { icon: 'github', label: 'GitHub', href: 'https://github.com/team401' },
        { icon: 'instagram', label: 'Instagram', href: 'https://instagram.com/team401' },
        { icon: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@FRCTeam401CopperheadRobotics' },
        { icon: 'email', label: 'Email', href: 'mailto:team401@mcps.org' },
      ],
      plugins: [starlightLinksValidator(), starlightImageZoom()],
      // The order of the pages in the left menu. Add new pages here.
      sidebar: [
        {
          label: 'Design',
          items: ['design', 'design/featurescripts', 'design/team-designs'],
        },
        {
          label: 'Electrical',
          items: [
            { slug: 'electrical', label: 'Overview' },
            'electrical/robot-controller',
            'electrical/radio-programming',
            'electrical/fritzing',
          ],
        },
        // Machines come from src/data/machines.json.
        {
          label: 'Fabrication',
          items: [
            { slug: 'fabrication', label: 'Machines' },
            ...machineMenus,
            // Kept apart from the machines, because students don't need it to run the router.
            {
              label: 'Omio X8 upgrades',
              collapsed: true,
              items: [
                { slug: 'fabrication/omio-upgrades', label: 'Overview' },
                'fabrication/omio-upgrades/parts',
                ...upgrades.map((upgrade) => `fabrication/omio-upgrades/${upgrade.id}`),
                'fabrication/omio-upgrades/ideas',
                'fabrication/omio-upgrades/macros',
                'fabrication/omio-upgrades/screenset',
                'fabrication/omio-upgrades/references',
              ],
            },
          ],
        },
        {
          label: 'Programming',
          items: [
            {
              label: 'Getting Started',
              items: [
                { slug: 'programming/getting-started', label: 'Start Here' },
                'programming/getting-started/installing-git',
                'programming/getting-started/installing-wpilib',
                'programming/getting-started/optional-software',
                'programming/getting-started/post-csa',
              ],
            },
            'programming/software-workflow',
            'programming/coding-standards',
            'programming/drive-with-joysticks',
            'programming/phoenix-swerve',
            {
              label: 'Vision',
              items: [
                { slug: 'programming/vision', label: 'Overview' },
                'programming/vision/coprocessor-setup',
                'programming/vision/camera-setup',
                'programming/vision/vision-in-code',
                'programming/vision/apriltags',
                'programming/vision/apriltag-accuracy',
                'programming/vision/photonvision-problems',
                'programming/vision/overlayroot',
              ],
            },
          ],
        },
        { label: 'Contributing', items: ['contributing', 'contributing/machine-docs'] },
      ],
    }),
  ],
});
