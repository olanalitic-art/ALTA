import { build } from 'esbuild';
import { mkdtemp,rm } from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=await mkdtemp(join(tmpdir(),'alta-inspector-test-'));
try{const file=join(dir,'test.mjs');await build({entryPoints:['tests/inspector.test.ts'],outfile:file,bundle:true,platform:'node',format:'esm',target:'node20'});await import(pathToFileURL(file).href);}finally{await rm(dir,{recursive:true,force:true});}
