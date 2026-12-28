import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const homeDir = join(root, 'home');
const hpDist = join(root, 'harry-potter', 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// 1. Copy root portal static files
cpSync(homeDir, dist, { recursive: true });
cpSync(join(root, 'projects.json'), join(dist, 'projects.json'));

// 2. Copy shared icon as both /favicon.svg and /assets/icon.svg
const iconSrc = join(root, 'assets', 'icon.svg');
if (existsSync(iconSrc)) {
  mkdirSync(join(dist, 'assets'), { recursive: true });
  cpSync(iconSrc, join(dist, 'favicon.svg'));
  cpSync(iconSrc, join(dist, 'assets', 'icon.svg'));
}

// 3. Copy built Harry Potter site to /harry-potter/
if (!existsSync(hpDist)) {
  throw new Error(`Missing ${hpDist}. Run "npm run build:hp" first.`);
}
cpSync(hpDist, join(dist, 'harry-potter'), { recursive: true });

console.log('Assembled ./dist successfully:');
console.log('  - / (portal from home/)');
console.log('  - /projects.json');
console.log('  - /harry-potter/ (from harry-potter/dist/)');
