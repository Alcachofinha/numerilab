import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const origin = new URL(process.argv[2] || 'https://numerilab.vercel.app');
if (origin.protocol !== 'https:' || !origin.hostname.endsWith('.vercel.app')) throw new Error('Usa la URL HTTPS de producción de Vercel.');
const root = fileURLToPath(new URL('../dist/', import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function files(directory = '') {
  const all = [];
  for (const entry of await readdir(path.join(root, directory), { withFileTypes: true })) {
    const relative = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) all.push(...await files(relative));
    else all.push(relative);
  }
  return all;
}
const resources = await files();
const checks = await Promise.all(resources.map(async relative => {
  const response = await fetch(new URL(relative === 'index.html' ? '/' : '/' + relative, origin), { signal: AbortSignal.timeout(30000), redirect: 'error' });
  if (response.status !== 200) throw new Error(`${relative}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (hash(bytes) !== hash(await readFile(path.join(root, relative)))) throw new Error(`${relative}: contenido distinto del build local.`);
  if (relative.endsWith('.js') && !/javascript/.test(response.headers.get('content-type') || '')) throw new Error(`${relative}: MIME JavaScript incorrecto.`);
  return relative;
}));
const privatePaths = ['/.env.local', '/.vercel/project.json', '/package.json', '/scripts/build.js', '/tests/numerics.test.js', '/docs/FICHAS_METODOS.md'];
for (const relative of privatePaths) {
  const response = await fetch(new URL(relative, origin), { signal: AbortSignal.timeout(30000), redirect: 'error' });
  const status = response.status;
  await response.body?.cancel();
  if (status !== 404) throw new Error(`${relative}: se esperaba HTTP 404, se recibió ${status}.`);
}
console.log(JSON.stringify({ production: origin.origin, authenticated: false, publicResourcesVerified: checks.length, sha256: 'Todos coinciden con dist/', excludedPathsVerified: privatePaths.length, status: 'OK' }, null, 2));
