import {build} from 'esbuild';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir = await mkdtemp(join(tmpdir(), 'alphateams-test-'));
try {
  const file = join(dir, 'test.mjs');
  await build({entryPoints:['tests/themes.test.ts'], outfile:file, bundle:true, platform:'node', format:'esm', target:'node20', define:{__html__:'""'}});
  await import(pathToFileURL(file).href);
} finally { await rm(dir, {recursive:true, force:true}); }
