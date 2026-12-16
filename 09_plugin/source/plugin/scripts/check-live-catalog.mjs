import ts from 'typescript';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';

const require=createRequire(import.meta.url);
require.extensions['.ts']=(module,path)=>{
 const source=readFileSync(path,'utf8');
 const {outputText}=ts.transpileModule(source,{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}
 });
 module._compile(outputText,path);
};
const {parseCatalog,resolveButton,resolveTextBox,findDataComponent,resolveDataComponent}=require(resolve('src/themes/catalog.ts'));
const {resolveSupported}=require(resolve('src/themes/controls.ts'));
 const [uiPath='dist/ui.html',snapshotPath]=process.argv.slice(2);
 const ui=await readFile(uiPath,'utf8');
 const urls=[...new Set(ui.match(/https:\/\/raw\.githubusercontent\.com\/olanalitic-art\/ALTA\/[^"'\s]+?\.json/g)??[])];
 if(urls.length!==1)throw Error('Expected exactly one catalog URL in '+uiPath+', found '+urls.length);
 const [url]=urls;
 const response=snapshotPath?null:await fetch(url+'?check='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(response&&!response.ok)throw Error('HTTP '+response.status);
 const cors=response?.headers.get('access-control-allow-origin');
 if(response&&cors!=='*')throw Error('Public iframe CORS not confirmed: '+cors);
 const json=snapshotPath?JSON.parse(await readFile(snapshotPath,'utf8')):await response.json();
 const catalog=parseCatalog(json);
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
 const pilotCases=[
  ['ComboBox','Default'],['ComboBox','Invalid'],['ComboBox','Loading'],
  ['ComboBox','Disable'],['ProgressBar',''],['DropdownOpen','']
 ];
 for(const [component,state] of pilotCases)for(const theme of ['Light','Dark']){
  const figmaName=component==='ComboBox'?'Dropdown':component;
  const context={component:'',variant:'',state,theme,names:['AltaIDE/'+figmaName]};
  const mapping=findDataComponent(catalog,context);
  const result=mapping&&resolveDataComponent(mapping,{...context,component});

  if(result?.status!=='ready'||!result.brushes.length){
   throw Error('Missing pilot combination: '+[component,state,theme].join('/'));
  }
 }
 console.log(JSON.stringify({url,snapshotPath,http:response?.status,cors,schema:json.schema_version,font:font.value,buttonCombinations:matched,textBoxCombinations:textBoxMatched,controls:counts,pilotCombinations:pilotCases.length*2,sourceCommit:json.source?.commit}));
