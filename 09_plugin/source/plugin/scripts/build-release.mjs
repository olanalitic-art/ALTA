import { cp, mkdir, mkdtemp, readFile, rename, rm, symlink, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const variants = {
  stable: { name: 'Плагин ALTA', id: 'designlint-alta-inspector-stable', zip: 'Плагин ALTA.zip' },
  test: { name: 'Test — Плагин ALTA', id: 'designlint-alta-inspector-test', zip: 'Test - Плагин ALTA.zip' },
};
const mode = process.argv[2] ?? 'both';
if (process.argv.length > 3 || !['stable', 'test', 'both'].includes(mode)) {
  throw new Error('Использование: node scripts/build-release.mjs [stable|test|both]');
}

function run(cwd, command, args) {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

async function replaceOnce(file, pattern, replacement) {
  const original = await readFile(file, 'utf8');
  const matches = original.match(pattern);
  if (!matches || matches.length !== 1) throw new Error('Ожидалась одна настройка в ' + file);
  await writeFile(file, original.replace(pattern, () => replacement));
}

const releaseRoot = join(root, 'dist', 'releases');
await mkdir(releaseRoot, { recursive: true });
const staging = await mkdtemp(join(releaseRoot, '.build-'));
const target = join(releaseRoot, 'release-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + staging.split('-').at(-1));
try {
  for (const variant of mode === 'both' ? Object.keys(variants) : [mode]) {
    const { name, id, zip } = variants[variant];
    const url = 'https://raw.githubusercontent.com/olanalitic-art/ALTA/main/09_plugin/' +
      variant + '/alta-themes.' + variant + '.json';
    const work = join(staging, 'work-' + variant);
    const output = join(staging, variant);
    await mkdir(work);
    await cp(join(root, 'src'), join(work, 'src'), { recursive: true });
    for (const file of ['build-local.cjs', 'tsconfig.json', 'tsconfig.inspector.json']) {
      await cp(join(root, file), join(work, file));
    }
    await mkdir(join(work, 'scripts'));
    await cp(join(root, 'scripts/build-ui.mjs'), join(work, 'scripts/build-ui.mjs'));
    await symlink(join(root, 'node_modules'), join(work, 'node_modules'), 'dir');
    await replaceOnce(join(work, 'src/themes/store.ts'),
      /export const CATALOG_URL='[^']+';/g, "export const CATALOG_URL='" + url + "';");
    await replaceOnce(join(work, 'src/themes/controller.ts'),
      /title:'[^']+'/g, "title:'" + name + "'");

    run(work, process.execPath, ['node_modules/typescript/bin/tsc', '--noEmit', '-p', 'tsconfig.inspector.json']);
    run(work, process.execPath, ['build-local.cjs']);
    run(work, process.execPath, ['scripts/build-ui.mjs']);

    const manifest = JSON.parse(await readFile(join(root, 'manifest.json'), 'utf8'));
    manifest.name = name;
    manifest.id = id;
    if (manifest.main !== 'dist/code.js' || manifest.ui !== 'dist/ui.html') {
      throw new Error('Проверьте пути файлов в manifest.json');
    }
    const html = await readFile(join(work, manifest.ui), 'utf8');
    const code = await readFile(join(work, manifest.main), 'utf8');
    const urls = [...new Set(html.match(/https:\/\/raw\.githubusercontent\.com\/olanalitic-art\/ALTA\/[^"'\s]+?\.json/g) ?? [])];
    if (urls.length !== 1 || urls[0] !== url || !code.includes(name)) {
      throw new Error('Адрес справочника или название не совпадает для ' + variant);
    }

    await mkdir(join(output, 'dist'), { recursive: true });
    await writeFile(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
    await cp(join(work, manifest.main), join(output, manifest.main));
    await cp(join(work, manifest.ui), join(output, manifest.ui));
    run(output, 'zip', ['-q', '-X', zip, 'manifest.json', manifest.main, manifest.ui]);
    run(output, 'unzip', ['-tq', zip]);
    await rm(work, { recursive: true, force: true });
    console.log(name + ': ' + url);
  }
  await rename(staging, target);
  console.log('Сборки готовы: ' + target);
} finally {
  await rm(staging, { recursive: true, force: true });
}
