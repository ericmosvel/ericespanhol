import { lstatSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const groups = {
  build: ['dist'],
  tests: ['.test-dist', 'coverage', 'playwright-report', 'test-results'],
  cache: ['.astro/.prerender', 'node_modules/.astro/assets'],
};

const [group, ...extra] = process.argv.slice(2);
if (extra.length || !Object.hasOwn(groups, group)) {
  throw new Error('Expected one cleanup group: build, tests or cache');
}

// Accept only known outputs. Never follow a symlink or Windows junction into another project.
for (const directory of groups[group]) {
  let path = root;
  for (const part of directory.split('/')) {
    path = join(path, part);
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(`Refusing to clean through a link: ${path}`);
    }
  }
  rmSync(path, { recursive: true, force: true, maxRetries: 3 });
  console.log(`Cleaned ${directory}/`);
}
