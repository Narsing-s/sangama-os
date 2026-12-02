import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const output = path.join(root, 'dist');
const required = ['index.html', 'manifest.webmanifest', 'registerSW.js', 'sw.js'];

for (const file of required) {
  try {
    await access(path.join(output, file));
  } catch {
    throw new Error(`Build output is incomplete: missing dist/${file}`);
  }
}

const html = await readFile(path.join(output, 'index.html'), 'utf8');
const assets = [
  ...[...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((match) => match[1])
].filter((asset) => asset.startsWith('/'));

if (assets.length === 0) {
  throw new Error('Build output has no JavaScript or CSS asset references in index.html');
}

for (const asset of assets) {
  const relative = asset.replace(/^\/+/, '');
  try {
    await access(path.join(output, relative));
  } catch {
    throw new Error(`Build output references a missing asset: ${asset}`);
  }
}

console.log(`Verified Vite/PWA output: ${required.length} required files and ${assets.length} referenced assets.`);
