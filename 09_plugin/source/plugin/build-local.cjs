const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function bundle(entry) {
 const modules = [];
 const ids = new Map();
 function add(file) {
  if (ids.has(file)) return ids.get(file);
  const id = modules.length;
  ids.set(file, id);
  modules.push('');
  let code = fs.readFileSync(file, 'utf8').replace(/^#![^\n]*/, '');
  if (file.endsWith('.json')) code = 'module.exports='+code;
  else if (/\.tsx?$/.test(file)) code = ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2017, jsx:ts.JsxEmit.ReactJSX, esModuleInterop:true}}).outputText;
  code = code.replace(/\bprocess\.env\.NODE_ENV\b/g, '"production"').replace(/\brequire\((["'])([^"']+)\1\)/g,(match,quote,ref)=>{
   if (ref.startsWith('node:')) return match;
   const target = ref.startsWith('.') ? path.resolve(path.dirname(file),ref) : ref;
   const resolved = ['', '.ts', '.tsx'].map(ext=>target+ext).find(f=>path.isAbsolute(f)&&fs.existsSync(f)&&fs.statSync(f).isFile()) || require.resolve(target,{paths:[path.dirname(file)]});
   return 'load('+add(resolved)+')';
  });
  modules[id]='function(module,exports,load){\n'+code+'\n}';
  return id;
 }
 add(path.resolve(entry));
 return '(()=>{const modules=['+modules.join(',\n')+'];const cache={};function load(id){if(cache[id])return cache[id].exports;const m=cache[id]={exports:{}};modules[id](m,m.exports,load);return m.exports;}return load(0);})();\n';
}
fs.mkdirSync('dist', {recursive: true});
for(const [entry,out] of [['src/sandbox/code.ts','dist/code.js'],['src/ui/main.tsx','dist/ui.js']]) fs.writeFileSync(out,bundle(entry));
