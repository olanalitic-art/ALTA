import assert from 'node:assert/strict';
import fixture from './fixtures/button-source.json';
import textboxFixture from './fixtures/textbox-source.json';
import fiveFixture from './fixtures/five-components-source.json';
import {resolveSupported} from '../src/themes/controls';
import {definitionFor,brushReference} from '../src/themes/reference';
import {parseCatalog, resolveButton,resolveTextBox,resolveComponent} from '../src/themes/catalog';
import {contextFromProperties, readSelection} from '../src/themes/selection';
import {CatalogStore} from '../src/themes/store';
import {startThemes} from '../src/themes/controller';
import {selectionMessage} from '../src/themes/messages';
import {colorDifference} from '../src/themes/figma-colors';

let passed = 0;
async function test(name:string, fn:()=>unknown) { await fn(); console.log('PASS',name); passed++; }
const catalog = () => parseCatalog(structuredClone(fixture));
const context = {component:'Button',variant:'Primary',state:'Default',theme:'Light'};
const full=()=>parseCatalog(structuredClone(fiveFixture));
const checkedContext=(component:string,state='Default',checked='Unchecked',theme='Light')=>({component,variant:component==='ToggleButton'?'SlideSwitch':'',state,checked,theme});
await test('Font family resolves from actual bundled definition while preserving resource expression',()=>{
 const data={...structuredClone(textboxFixture),source_files:[{path:'Alta.Themes/Fonts/Fonts.axaml',content:'<ResourceDictionary><FontFamily x:Key="RubikFont">avares://Alta.Themes/Fonts/Rubik</FontFamily></ResourceDictionary>'}]};
 const c=parseCatalog(data);const r=resolveTextBox(c,{component:'TextBox',variant:'',state:'Default',theme:'Light'});
 const font=r.parameters.find(p=>p.property==='TemplatedControl.FontFamily');assert.equal(font?.value,'Rubik');assert.equal(font?.resource,'RubikFont');assert.equal(font?.expression,'{StaticResource RubikFont}');assert.equal(font?.uri,'avares://Alta.Themes/Fonts/Rubik');
 const button=resolveButton(c,context);assert.equal(button.parameters.find(p=>p.property==='FontFamily')?.value,'Rubik');
 data.source_files[0].content=data.source_files[0].content.replace('/Fonts/Rubik','/Fonts/Changed');
 const changed=resolveTextBox(parseCatalog(data),{component:'TextBox',variant:'',state:'Default',theme:'Light'});assert.equal(changed.parameters.find(p=>p.property==='TemplatedControl.FontFamily')?.value,'{StaticResource RubikFont}');
});
await test('Full brush reference preserves declarations and preview without claiming active roles',()=>{
 const c=full(),component=definitionFor(c,'TextBox')!;const r=resolveSupported(c,{component:'TextBox',variant:'',state:'Default_Placeholder',theme:'Light'});
 const refs=brushReference(component,'Light',new Set(r.brushes.map(b=>b.key)));assert.equal(refs.length,17);assert.equal(r.brushes.length,3);
 for(const key of ['TextControlPlaceholderForegroundBrush','TextControlHintForegroundBrush']){const b=refs.find(b=>b.key===key)!;assert.ok(b.status.includes('применение'));assert.ok(b.color);assert.equal(r.brushes.some(b=>b.key===key),false)}
 assert.equal(refs.find(b=>b.key==='TextControlPlaceholderForegroundBrush')?.color,'#B3BACB');assert.equal(refs.find(b=>b.key==='DefaultBackgroundBrush')?.status,'Только Design Preview');
 assert.equal(definitionFor(c,'NotAComponent'),undefined);
});
await test('Five component source validates repeated RadioButton bases with distinct provenance',()=>{
 const c=full();assert.ok(c.checkbox);assert.ok(c.radio);assert.ok(c.toggle);
 const bad=structuredClone(fiveFixture);const radio=bad.components.find(c=>c.developer_name==='RadioButton')!;radio.style_rules.push(structuredClone(radio.style_rules[0]));assert.throws(()=>parseCatalog(bad));
});
await test('CheckBox unchecked states and checked invalid retain exact source resources',()=>{
 const c=full();const normal=resolveSupported(c,checkedContext('CheckBox'));assert.equal(normal.status,'ready');assert.equal(normal.brushes.length,2);
 assert.equal(normal.brushes.find(b=>b.property==='NormalRectangle.BorderBrush')?.key,'CheckBoxUncheckedBorderBrush');
 const hover=resolveSupported(c,checkedContext('CheckBox','Hovered'));assert.equal(hover.brushes.find(b=>b.property==='NormalRectangle.BorderBrush')?.key,'CheckBoxUncheckedBorderHoverBrush');
 const invalid=resolveSupported(c,checkedContext('CheckBox','Invalid','Checked'));assert.equal(invalid.brushes.find(b=>b.property==='NormalRectangle.BorderBrush')?.key,'CheckBoxUncheckedBorderInvalidBrush');
 assert.equal(invalid.brushes.find(b=>b.property==='NormalRectangle.Background')?.key,'CheckBoxCheckedBackgroundInvalidBrush');assert.ok(invalid.notes?.some(n=>n.includes('Opacity=0')));
 const disabled=resolveSupported(c,checkedContext('CheckBox','Disabled','Checked'));assert.equal(disabled.brushes.find(b=>b.property==='CheckGlyph.Stroke')?.key,'CheckBoxCheckedGlyphDisabledBrush');
 assert.equal(resolveSupported(c,checkedContext('CheckBox','Default','Indeterminate')).status,'unmatched');
});
await test('RadioButton visible parts and disabled inheritance match exact selectors',()=>{
 const c=full();const on=resolveSupported(c,checkedContext('RadioButton','Active','Checked'));assert.equal(on.status,'ready');assert.equal(on.brushes.length,2);assert.equal(on.brushes.some(b=>b.property==='InnerEllipse.Stroke'),false);
 const hover=resolveSupported(c,checkedContext('RadioButton','Hovered','Checked'));assert.equal(hover.brushes.find(b=>b.property==='InnerEllipse.Fill')?.key,'RadioButtonOnBackgroundHoverBrush');assert.ok(hover.notes?.some(n=>n.includes('CheckGlyph')));
 const focus=resolveSupported(c,checkedContext('RadioButton','Focused','Checked'));assert.equal(focus.brushes.length,4);assert.equal(focus.brushes.find(b=>b.property==='ExtraEllipse.Stroke')?.key,'RadioButtonOnOuterCircleFocusBrush');
 const disabled=resolveSupported(c,checkedContext('RadioButton','Disabled','Checked'));assert.equal(disabled.brushes.find(b=>b.property==='InnerEllipse.Stroke')?.key,'RadioButtonOffOuterCircleDisabledBrush');assert.equal(disabled.brushes.find(b=>b.property==='CheckEllipse.Fill')?.key,'RadioButtonInnerCircleDisabledBrush');
 assert.equal(resolveSupported(c,checkedContext('RadioButton','Invalid','Checked')).status,'unmatched');
});
await test('Toggle SlideSwitch on/off/disabled has track and source-qualified knob roles',()=>{
 const c=full();for(const checked of ['Checked','Unchecked'])for(const theme of ['Light','Dark']){
  const r=resolveSupported(c,checkedContext('ToggleButton','Active',checked,theme));assert.equal(r.status,'ready');assert.equal(r.brushes.length,3);
  assert.equal(r.brushes.find(b=>b.property==='Background')?.key,checked==='Checked'?'ToggleActiveBackgroundBrush':'ToggleInactiveBackgroundBrush');
  assert.equal(r.brushes.find(b=>b.property==='Knob.Background')?.key,'ToggleCircleBackgroundBrush');assert.ok(r.notes?.some(n=>n.includes('без /template/')));
  const disabled=resolveSupported(c,checkedContext('ToggleButton','Disable',checked,theme));assert.equal(disabled.brushes.find(b=>b.property==='Background')?.key,'ToggleDisabledBackgroundBrush');
 }
 assert.equal(resolveSupported(c,checkedContext('ToggleButton','Hover')).status,'unmatched');
});
await test('Real Figma check/radio/toggle properties are distinct from visual variants',()=>{
 assert.deepEqual(contextFromProperties(['AltaIDE/Checkbox'],{Type:'Checked',State:'Hovered',Theme:'Dark'}),checkedContext('CheckBox','Hovered','Checked','Dark'));
 assert.deepEqual(contextFromProperties(['AltaIDE/Radio'],{Selected:'On',State:'Active',Theme:'Light'}),checkedContext('RadioButton','Active','Checked'));
 assert.deepEqual(contextFromProperties(['AltaIDE/Toggle'],{Checked:'False',State:'Disable',Theme:'Light'}),checkedContext('ToggleButton','Disable'));
 for(const name of ['AltaIDE/CheckboxLable','AltaIDE/RadioSet','AltaIDE/ToggleLable','constructor'])assert.equal(contextFromProperties([name],{State:'Default'}).component,'');
});
await test('Actual Components Light mode overrides stale Checkbox Theme Dark',async()=>{
 const instance:any={type:'INSTANCE',name:'AltaIDE/Checkbox',componentProperties:{Type:{type:'VARIANT',value:'Unchecked'},State:{type:'VARIANT',value:'Default'},Theme:{type:'VARIANT',value:'Dark'}},resolvedVariableModes:{components:'light'},getMainComponentAsync:async()=>({name:'Type=Unchecked, State=Default, Theme=Dark',parent:{type:'COMPONENT_SET',name:'AltaIDE/Checkbox'}})};
 const api:any={currentPage:{selection:[instance]},variables:{getVariableCollectionByIdAsync:async()=>({name:'Components',modes:[{modeId:'light',name:'Light'}]})}};
 assert.equal((await readSelection(api)).context?.theme,'Light');
});
await test('Primary uses source brushes and parameters',()=>{
 const r=resolveButton(catalog(),context);assert.equal(r.status,'ready');
 assert.equal(r.brushes[0].key,'ButtonControlBackgroundBrush');assert.equal(r.brushes[0].color,'#4561DB');
 assert.equal(r.parameters.find(x=>x.property==='Padding')?.value,'12,4');
 assert.equal(r.parameters.find(x=>x.property==='FontFamily')?.value,'{DynamicResource RubikFont}');
});
await test('Dark and Hover use correct source definitions',()=>{
 const r=resolveButton(catalog(),{...context,state:'Hover',theme:'Dark'});
 assert.equal(r.brushes[0].key,'ButtonControlBackgroundHoverBrush');assert.equal(r.brushes[0].color,'#1E4898');
});
await test('Secondary Hover retains base Foreground, no invented Hover key',()=>{
 const r=resolveButton(catalog(),{...context,variant:'Secondary',state:'Hover'});
 assert.equal(r.status,'ready');assert.equal(r.brushes.length,3);
 assert.equal(r.brushes.find(x=>x.property==='Foreground')?.key,'ButtonControlSecondaryForegroundBrush');
 assert.equal(r.brushes.find(x=>x.property==='BorderBrush')?.key,'ButtonControlSecondaryBorderHoverBrush');
});
await test('Unknown state, variant, theme, component never fall back',()=>{
 for(const override of [{state:'Active'},{state:'Loading'},{variant:'Danger'},{theme:'Unknown'},{component:'IconButton'}]) {
  const r=resolveButton(catalog(),{...context,...override});assert.equal(r.status,'unmatched');assert.equal(r.brushes.length,0);
 }
});
await test('Malformed or conflicting catalog rejected',()=>{
 for(const bad of [null,{}, {...fixture,schema_version:'1.0'}, {...fixture,components:[]}])assert.throws(()=>parseCatalog(bad));
 const bad=structuredClone(fixture);bad.components[0].style_rules.push(structuredClone(bad.components[0].style_rules[5]));
 assert.throws(()=>parseCatalog(bad));
});
await test('Names and properties identify Button without matching other controls',()=>{
 assert.deepEqual(contextFromProperties(['Button'],{'Variant':'Primary','State':'Active','Theme':'Dark'}),{...context,state:'Active',theme:'Dark'});
 assert.equal(contextFromProperties(['Buttons'],{'Type':'Secondary','State':'Hover','Theme':'Light'}).variant,'Secondary');
 assert.notEqual(contextFromProperties(['ToggleButton'],{'State':'Default','Theme':'Light'}).component,'Button');
 assert.equal(contextFromProperties(['Button'],{'State':'Default','Theme':'Light'}).variant,'');
 assert.equal(contextFromProperties(['Button'],{'State':'Default','Theme':'Light','Тема':'Dark'}).theme,'');
});
await test('Real AltaIDE family name identifies Primary and Secondary without Variant property',()=>{
 assert.deepEqual(contextFromProperties(['AltaIDE/ButtonPrimary'],{State:'Default'}),{component:'Button',variant:'Primary',state:'Default',theme:''});
 assert.equal(contextFromProperties(['AltaIDE/ButtonSecondary'],{State:'Hover'}).variant,'Secondary');
 assert.equal(contextFromProperties(['AltaIDE/ToggleButtonPrimary'],{State:'Default'}).component,'');
});
await test('Real AltaIDE Input identifies standalone TextBox, retains Figma state',()=>{
 assert.deepEqual(contextFromProperties(['AltaIDE/Input','Default_Placeholder, L'],{State:'Default_Placeholder',Size:'L'}),{component:'TextBox',variant:'',state:'Default_Placeholder',theme:''});
 for(const name of ['AltaIDE/InputIcons','AltaIDE/InputNumber','AltaIDE/NumberInput'])assert.equal(contextFromProperties([name],{State:'Default'}).component,'');
});
await test('TextBox base uses source brushes and exact shared typography, not owner contexts',()=>{
 const catalog=parseCatalog(structuredClone(textboxFixture));
 const r=resolveComponent(catalog,{component:'TextBox',variant:'',state:'Default_Placeholder',theme:'Light'});
 assert.equal(r.status,'ready');assert.equal(r.brushes.length,3);
 assert.equal(r.brushes.find(x=>x.property==='Background')?.key,'TextControlBackgroundBrush');
 assert.equal(r.brushes.find(x=>x.property==='Foreground')?.key,'TextControlForegroundBrush');
 assert.equal(r.parameters.find(x=>x.property==='Padding')?.value,'8, 4');
 assert.equal(r.parameters.find(x=>x.property==='TemplatedControl.FontSize')?.value,'14');
 assert.equal(r.parameters.some(x=>x.property==='MinWidth'),false);
 assert.equal(r.brushes.some(x=>/Placeholder|Hint/.test(x.key)),false);
});
await test('TextBox Hover uses Focus border, not merely declared Hover brush',()=>{
 const r=resolveTextBox(parseCatalog(structuredClone(textboxFixture)),{component:'TextBox',variant:'',state:'Hover_Placeholder',theme:'Dark'});
 assert.equal(r.status,'ready');assert.equal(r.brushes.find(x=>x.property==='Background')?.key,'TextControlBackgroundHoverBrush');
 const border=r.brushes.find(x=>x.property==='BorderBrush');assert.equal(border?.key,'TextControlBorderFocusBrush');assert.equal(border?.color,'#5684DD');
});
await test('TextBox Focused, Disabled, Error resolve exact source roles in both themes',()=>{
 const catalog=parseCatalog(structuredClone(textboxFixture));
 for(const theme of ['Light','Dark'])for(const [state,suffix] of [['Focused','Focus'],['Disable','Disabled'],['Invalid','Invalid']]){
  const r=resolveTextBox(catalog,{component:'TextBox',variant:'',state,theme});assert.equal(r.status,'ready');
  assert.equal(r.brushes.find(x=>x.property==='BorderBrush')?.key,'TextControlBorder'+suffix+'Brush');
  assert.equal(r.brushes.find(x=>x.property==='Foreground')?.key,state==='Disable'?'TextControlForegroundDisabledBrush':'TextControlForegroundBrush');
 }
});
await test('TextBox missing definitions and unsupported states never fabricate results',()=>{
 const c=parseCatalog(structuredClone(textboxFixture));
 for(const override of [{state:'Loading'},{state:'Active'},{variant:'Search'},{theme:'Unknown'}])assert.equal(resolveTextBox(c,{component:'TextBox',variant:'',state:'Default',theme:'Light',...override}).status,'unmatched');
 assert.equal(resolveTextBox(catalog(),{component:'TextBox',variant:'',state:'Default',theme:'Light'}).status,'unmatched');
 const invalid=structuredClone(textboxFixture);invalid.components[1].brushes[0].key=invalid.components[1].brushes[1].key;assert.throws(()=>parseCatalog(invalid));
 const missing=parseCatalog(structuredClone(textboxFixture));missing.textbox!.style_rules=missing.textbox!.style_rules.filter(r=>r.selector_chain[1]!=='^:pointerover /template/ Border#PART_BorderElement');
 assert.equal(resolveTextBox(missing,{component:'TextBox',variant:'',state:'Hover',theme:'Light'}).status,'unmatched');
});
await test('Input Edit maps proven Focused tokens, invalid combinations retain invalid brushes',()=>{
 const catalog=parseCatalog(structuredClone(textboxFixture));
 for(const state of ['Edit','Edit_Invalid','Hover_Invalid']){
  const r=resolveComponent(catalog,{component:'TextBox',variant:'',state,theme:'Dark'});assert.equal(r.status,'ready');
  assert.equal(r.brushes.find(b=>b.property==='BorderBrush')?.key,state==='Edit'?'TextControlBorderFocusBrush':'TextControlBorderInvalidBrush');
  assert.equal(r.brushes.find(b=>b.property==='Background')?.key,state==='Edit'?'TextControlBackgroundFocusBrush':'TextControlBackgroundInvalidBrush');
 }
 assert.equal(resolveComponent(catalog,{component:'TextBox',variant:'',state:'EditBlue',theme:'Dark'}).status,'unmatched');
});
await test('Figma bridge accepts valid payload without Window source assumption',()=>{
 const message={pluginMessage:{type:'selection',selection:{status:'selected',name:'AltaIDE/ButtonPrimary',context}}};
 assert.equal(selectionMessage(message)?.context?.state,'Default');
 assert.equal(selectionMessage({pluginMessage:{type:'selection',selection:{status:'wrong'}}}),undefined);
 assert.equal(selectionMessage({pluginMessage:{type:'selection',selection:{status:'selected',context:{component:5}}}}),undefined);
});
const response=(body:unknown)=>({ok:true,json:async()=>body}) as Response;
await test('Store loads, updates changed values and retains old data on failure',async()=>{
 let value:unknown=structuredClone(fixture);let fail=false;
 const store=new CatalogStore(async()=>{if(fail)throw Error('offline');return response(value)});
 await store.update();assert.ok(store.state.catalog);const first=store.state.catalog;
 fail=true;await store.update();assert.equal(store.state.catalog,first);assert.equal(store.state.error,'Нет возможности обновить список');
 fail=false;value={};await store.update();assert.equal(store.state.catalog,first);
 value=structuredClone(fixture);(value as any).components[0].brushes[0].themes.Light.resolved_color.value='#010203';
 await store.update();assert.equal(store.state.error,undefined);
 assert.equal(resolveButton(store.state.catalog!,context).brushes[0].color,'#010203');
});
await test('Initial load failure never creates data',async()=>{
 const store=new CatalogStore(async()=>{throw Error('offline')});await store.update();assert.equal(store.state.catalog,undefined);assert.ok(store.state.error);
});
await test('Default browser fetch is called without an illegal Store receiver',async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=function(this:unknown){if(this!==undefined&&this!==globalThis)throw new TypeError('Illegal invocation');return Promise.resolve(response(structuredClone(fixture)))} as typeof fetch;
  const store=new CatalogStore();await store.update();assert.ok(store.state.catalog);assert.equal(store.state.error,undefined);
 }finally{globalThis.fetch=original}
});
await test('Timeout leaves previous catalog and allows retry',async()=>{
 const store=new CatalogStore(()=>new Promise(()=>{}),10);await store.update();assert.equal(store.state.loading,false);assert.ok(store.state.error);
});
const component=(state='Default',theme='Light')=>({type:'COMPONENT',name:'Variant=Primary, State='+state+', Theme='+theme,parent:{type:'COMPONENT_SET',name:'Button'},variantProperties:{Variant:'Primary',State:state,Theme:theme}});
await test('Selection uses component properties, empty and multi are explicit',async()=>{
 const api:any={currentPage:{selection:[]}};assert.equal((await readSelection(api)).status,'empty');
 api.currentPage.selection=[component(),component()];assert.equal((await readSelection(api)).status,'multiple');
 api.currentPage.selection=[component()];const r=await readSelection(api);assert.equal(r.status,'selected');assert.equal(r.context?.component,'Button');
 api.currentPage.selection=[{type:'TEXT',name:'label',parent:component('Hover','Dark')}];
 assert.equal((await readSelection(api)).context?.state,'Hover');
});
await test('Named TEXT properties carry theme and state without using arbitrary label text',async()=>{
 const api:any={currentPage:{selection:[{type:'INSTANCE',name:'Button',variantProperties:{Variant:'Primary'},componentProperties:{
  'Theme#1':{type:'TEXT',value:'Dark'},'State#2':{type:'TEXT',value:'Default'},'Label#3':{type:'TEXT',value:'Secondary'}
 },getMainComponentAsync:async()=>component()}]}};
 const selection=await readSelection(api);assert.equal(selection.context?.theme,'Dark');assert.equal(selection.context?.state,'Default');assert.equal(selection.context?.variant,'Primary');
});
await test('Real AltaIDE instance resolves theme through Components variable mode',async()=>{
 const instance:any={type:'INSTANCE',name:'AltaIDE/ButtonPrimary',componentProperties:{State:{type:'VARIANT',value:'Default'},Size:{type:'VARIANT',value:'Large'}},resolvedVariableModes:{components:'light',color:'palette'},getMainComponentAsync:async()=>({name:'State=Default',parent:{type:'COMPONENT_SET',name:'AltaIDE/ButtonPrimary'}})};
 const api:any={currentPage:{selection:[{type:'TEXT',name:'text',parent:instance}]},variables:{getVariableCollectionByIdAsync:async(id:string)=>({name:id==='components'?'Components':'Color',modes:[{modeId:'light',name:'Light'},{modeId:'palette',name:'Color'}]})}};
 const result=await readSelection(api);assert.equal(result.status,'selected');assert.deepEqual(result.context,context);
});
await test('Compare actual Figma paints by role and mode, skipping invisible strokes and hints', async()=>{
 const layer = (name:string, variable:string, hex:string) => ({
  name, type:'FRAME', fills:[{type:'SOLID',color:{r:0,g:0,b:0},boundVariables:{color:{id:variable}}}],
  strokes:[], visible:true, opacity:1, hex,
 });
 const api:any = {
  currentPage:{selection:[]},
  variables:{getVariableByIdAsync:async(name:string)=>({
   name,resolveForConsumer:(node:any)=>({resolvedType:'COLOR',value:{
    r:parseInt(node.hex.slice(1,3),16)/255,g:parseInt(node.hex.slice(3,5),16)/255,b:parseInt(node.hex.slice(5,7),16)/255,a:1,
   }}),
  })},
 };
 const checkbox=layer('Checkbox','Checkbox/Checked/Background/Default','#5F81FF');
 const selected={type:'COMPONENT',name:'AltaIDE/Checkbox',variantProperties:{Type:'Checked',State:'Default',Theme:'Light'},children:[checkbox]};
 api.currentPage.selection=[selected];
 const selection=await readSelection(api);
 const brushes=resolveSupported(full(),selection.context!).brushes;
 assert.equal(colorDifference(brushes.find(b=>b.property==='NormalRectangle.Background')!,selection.figmaColors),'#5F81FF');
 assert.equal(colorDifference(brushes.find(b=>b.property==='NormalRectangle.BorderBrush')!,selection.figmaColors),undefined);
 checkbox.hex='#4561DB';
 assert.equal(colorDifference(brushes[0],(await readSelection(api)).figmaColors),undefined);
 const field=layer('Field','Dropdown/Background/Disabled','#EBECEF');
 api.currentPage.selection=[{type:'COMPONENT',name:'AltaIDE/Dropdown',variantProperties:{State:'Disable',Theme:'Light'},children:[field,layer('Hint','Dropdown/Hint','#9BA4BA')]}];
 const dropdown=await readSelection(api);
 assert.deepEqual(dropdown.figmaColors,{Background:'#EBECEF'});
 assert.equal(colorDifference({property:'Background',label:'Фон',key:'any',color:'#EBECEF'},dropdown.figmaColors),undefined);
 assert.equal(colorDifference({property:'Background',label:'Фон',key:'any',color:'#F4F6F6'},dropdown.figmaColors),'#EBECEF');
});
await test('Controller auto reads selection and ignores late old results',async()=>{
 const callbacks:Record<string,Function>={};const messages:any[]=[];let release:Function=()=>{};
 const oldMain=new Promise(resolve=>{release=resolve});
 const api:any={showUI(){},ui:{postMessage:(x:any)=>messages.push(x)},currentPage:{selection:[],on(){},off(){}},on:(t:string,f:Function)=>callbacks[t]=f,off(){}};
 startThemes(api);
 api.currentPage.selection=[{type:'INSTANCE',name:'Old',componentProperties:{State:{type:'VARIANT',value:'Default'},Theme:{type:'VARIANT',value:'Light'},Variant:{type:'VARIANT',value:'Primary'}},getMainComponentAsync:()=>oldMain}];
 api.ui.onmessage({type:'ready'});
 api.currentPage.selection=[component('Pressed','Dark')];callbacks.selectionchange();
 await new Promise(r=>setTimeout(r,0));release(component());await new Promise(r=>setTimeout(r,0));
 assert.equal(messages.at(-1).selection.context.state,'Pressed');assert.equal(messages.at(-1).selection.context.theme,'Dark');
 callbacks.close();
});
await test('Dev Mode uses page nodechange and rebinds after page switch',async()=>{
 const callbacks:Record<string,Function>={};const messages:any[]=[];
 const makePage=()=>({selection:[component()],handler:undefined as Function|undefined,removed:false,on(type:string,fn:Function){assert.equal(type,'nodechange');this.handler=fn},off(type:string,fn:Function){assert.equal(fn,this.handler);this.removed=true}});
 const first=makePage(),second=makePage();
 const api:any={editorType:'dev',mode:'inspect',showUI(){},ui:{postMessage:(m:any)=>messages.push(m)},currentPage:first,on(type:string,fn:Function){assert.notEqual(type,'documentchange');callbacks[type]=fn},off(){}};
 startThemes(api);api.ui.onmessage({type:'ready'});await new Promise(r=>setTimeout(r,0));
 first.selection=[component('Hover','Dark')];first.handler!();await new Promise(r=>setTimeout(r,0));
 assert.equal(messages.at(-1).selection.context.state,'Hover');
 api.currentPage=second;callbacks.currentpagechange();await new Promise(r=>setTimeout(r,0));
 assert.equal(first.removed,true);assert.ok(second.handler);assert.equal(messages.at(-1).selection.context.state,'Default');
 callbacks.close();assert.equal(second.removed,true);
});
console.log(`${passed} AlphaTeams tests passed`);
