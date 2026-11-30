import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=await mkdtemp(join(tmpdir(),'alphateams-live-'));
try {
 const file=join(dir,'catalog.mjs');
 await build({stdin:{contents:"export {parseCatalog,resolveButton,resolveTextBox} from './src/themes/catalog'; export {resolveSupported} from './src/themes/controls';",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',target:'node20'});
 const {parseCatalog,resolveButton,resolveTextBox,resolveSupported}=await import(pathToFileURL(file).href);
 const url='https://raw.githubusercontent.com/olanalitic-art/ALTA/main/08_tests/AltaThemes_TestBrush/alta-themes.five-components.source-verified.json';
 const response=await fetch(url+'?check='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 const cors=response.headers.get('access-control-allow-origin');
 if(cors!=='*')throw Error('Public iframe CORS not confirmed: '+cors);
 const json=await response.json();const catalog=parseCatalog(json);
 let matched=0;
 for(const variant of ['Primary','Secondary','dialog'])for(const state of ['Default','Hover','Pressed','Disabled'])for(const theme of ['Light','Dark']){
  const result=resolveButton(catalog,{component:'Button',variant,state,theme});
  if(result.status!=='ready')throw Error('Missing combination: '+[variant,state,theme].join('/'));
  matched++;
 }
 let textBoxMatched=0;
 for(const state of ['Default_Placeholder','Default_Filled','Hover_Placeholder','Hover','Edit','Invalid','Disable','Hover_Invalid','Edit_Invalid'])for(const theme of ['Light','Dark']){
  const result=resolveTextBox(catalog,{component:'TextBox',variant:'',state,theme});
  if(result.status!=='ready')throw Error('Missing TextBox combination: '+[state,theme].join('/'));
  textBoxMatched++;
 }
 if(resolveTextBox(catalog,{component:'TextBox',variant:'',state:'EditBlue',theme:'Light'}).status!=='unmatched')throw Error('EditBlue must not be guessed');
 const font=resolveTextBox(catalog,{component:'TextBox',variant:'',state:'Default',theme:'Light'}).parameters.find(p=>p.property.endsWith('FontFamily'));
 if(font?.value!=='Rubik'||font.resource!=='RubikFont')throw Error('Bundled font resource not resolved');
 const counts={CheckBox:0,RadioButton:0,ToggleButton:0};
 const states={CheckBox:['Default','Hovered','Pressed','Invalid','Disabled'],RadioButton:['Default','Hover','Focused','Disabled'],ToggleButton:['Active','Disable']};
 for(const component of Object.keys(states))for(const checked of ['Unchecked','Checked'])for(const state of states[component])for(const theme of ['Light','Dark']){
  const context={component,variant:component==='ToggleButton'?'SlideSwitch':'',state,checked,theme};
  if(resolveSupported(catalog,context).status!=='ready')throw Error('Missing control combination: '+JSON.stringify(context));counts[component]++;
 }
 for(const context of [{component:'CheckBox',variant:'',checked:'Indeterminate',state:'Default',theme:'Light'},{component:'RadioButton',variant:'',checked:'Checked',state:'Invalid',theme:'Dark'}])if(resolveSupported(catalog,context).status!=='unmatched')throw Error('Unconfirmed control state guessed');
 console.log(JSON.stringify({http:response.status,cors,schema:json.schema_version,font:font.value,buttonCombinations:matched,textBoxCombinations:textBoxMatched,controls:counts,sourceCommit:json.source?.commit}));
}finally{await rm(dir,{recursive:true,force:true})}
