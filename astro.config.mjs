// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLinksValidator from 'starlight-links-validator';

export default defineConfig({
  site: 'https://docs.team401.org',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: '401 Docs',
      description: 'Documentation from FRC Team 401, Copperhead Robotics.',
      logo: { src: './src/assets/logo.png', alt: 'Team 401' },
      favicon: '/favicon.png',
      customCss: ['./src/styles/team401.css'],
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
        { label: 'Electrical', items: ['electrical/fritzing'] },
        { label: 'Fabrication', items: ['fabrication'] },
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
              label: 'Hardware Setup',
              items: [
                { slug: 'programming/hardware-setup', label: 'Overview' },
                'programming/hardware-setup/radio-programming',
              ],
            },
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
        { label: 'Contributing', items: ['contributing'] },
      ],
    }),
  ],
});
