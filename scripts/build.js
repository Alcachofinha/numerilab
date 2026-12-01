import { copyFile, lstat, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.resolve(root, 'dist');
// Only this generated directory may be cleared; never follow a directory link.
if (path.dirname(output) !== path.resolve(root) || path.basename(output) !== 'dist') throw new Error('Directorio de salida no seguro.');
const existing = await lstat(output).catch(error => { if (error.code !== 'ENOENT') throw error; });
if (existing?.isSymbolicLink()) throw new Error('dist no puede ser un enlace simbólico.');

async function modules(directory) {
  const found = [];
  for (const entry of await readdir(path.join(root, directory), { withFileTypes: true })) {
    if (entry.isSymbolicLink()) throw new Error(`No se admiten enlaces: ${entry.name}`);
    const relative = `${directory}/${entry.name}`;
    if (entry.isDirectory()) found.push(...await modules(relative));
    else if (entry.isFile() && entry.name.endsWith('.js')) found.push(relative);
  }
  return found;
}
const source = await modules('src');
const files = ['index.html', 'styles.css', ...source, 'vendor/xlsx.full.min.js', 'vendor/LICENSE-SheetJS.txt', 'examples/datos_interpolacion.csv', 'examples/datos_temperatura.csv', 'examples/datos_ejemplo.xlsx'];
files.push('assets/logos/unmsm.png', 'assets/logos/fiee.png');
const allowed = new Set(files);
for (const file of source) {
  const checked = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
  if (checked.status !== 0) throw new Error(`Error de sintaxis en ${file}: ${checked.stderr}`);
  const contents = await readFile(path.join(root, file), 'utf8');
  for (const match of contents.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)) {
    const dependency = path.posix.normalize(path.posix.join(path.posix.dirname(file), match[1]));
    if (!match[1].startsWith('.') || !allowed.has(dependency)) throw new Error(`Importación no incluida: ${file} → ${match[1]}`);
  }
}
for (const file of files) {
  const info = await lstat(path.join(root, file));
  if (!info.isFile() || info.isSymbolicLink()) throw new Error(`Recurso no válido: ${file}`);
}
const html = await readFile(path.join(root, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)) {
  if (!allowed.has(match[1].slice(2))) throw new Error(`Recurso HTML no incluido: ${match[1]}`);
}
await rm(output, { recursive: true, force: true });
for (const file of files) {
  const target = path.join(output, file);
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(path.join(root, file), target);
}
const size = (await Promise.all(files.map(file => stat(path.join(output, file))))).reduce((sum, info) => sum + info.size, 0);
console.log(`Build estático verificado: ${files.length} archivos, ${(size / 1024).toFixed(1)} KiB en dist/.`);
console.log('La salida contiene únicamente la aplicación, su biblioteca y ejemplos sintéticos.');
