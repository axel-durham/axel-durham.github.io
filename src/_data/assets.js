import { createHash } from 'node:crypto';
import { globSync, readFileSync } from 'node:fs';

// A short hash of the stylesheet and scripts, added to their addresses. A new version of the site then never runs with
// files a browser saved from the last one. The import map does the same for modules that import each other.
export default function () {
  const files = globSync('src/assets/**/*.{css,js}').sort();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(readFileSync(file));
  const version = hash.digest('hex').slice(0, 10);
  const modules = files
    .filter((file) => file.endsWith('.js'))
    .map((file) => file.replaceAll('\\', '/').replace(/^src/, ''));
  return {
    version,
    importMap: JSON.stringify({ imports: Object.fromEntries(modules.map((m) => [m, `${m}?v=${version}`])) }),
  };
}
