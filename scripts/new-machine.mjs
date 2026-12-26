// Starts the docs for a new machine:  npm run new-machine -- "Haas Mini Mill"
import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const name = process.argv.slice(2).join(' ').trim();
const slug = name
  .toLowerCase()
  .replace(/[^a-z0-9]+/gu, '-')
  .replace(/^-|-$/gu, '');
if (!slug) {
  console.error('Give the machine a name, like: npm run new-machine -- "Haas Mini Mill"');
  process.exit(1);
}

const from = 'templates/machine';
const to = `src/content/docs/fabrication/${slug}`;
const exists = await access(to).then(
  () => true,
  () => false,
);
if (exists) {
  console.error(`${to} already exists.`);
  process.exit(1);
}

await mkdir(`${to}/images`, { recursive: true });
for (const file of await readdir(from)) {
  const text = await readFile(`${from}/${file}`, 'utf8');
  const page = text
    .replaceAll('{{NAME}}', name.replaceAll('"', '\\"'))
    .replaceAll('{{SLUG}}', slug)
    // MDX writes comments differently, and a missing picture would stop the build.
    .replace(/^!\[.*\]\(\.\/images\/.*\)$/gmu, (picture) => `{/* Add this picture: ${picture} */}`)
    .replace(/<!--(.*?)-->/gsu, '{/*$1*/}');
  await writeFile(`${to}/${file}`, page);
}

const list = 'src/data/machines.json';
const machines = JSON.parse(await readFile(list, 'utf8'));
machines.push({
  slug,
  name,
  about: 'Write one line about this machine',
  sidebar: [
    { slug: '', label: 'Overview' },
    'safety',
    'startup',
    'setup',
    'operation',
    'maintenance',
    'troubleshooting',
  ],
});
await writeFile(list, `${JSON.stringify(machines, null, 2)}\n`);
console.log(`Made ${to}. Fill in each page, then edit the "about" line in ${list}.`);
