import assert from 'node:assert/strict';
import {inspectSelection,discoverSources,distance} from '../src/inspector/read';
import {startInspector} from '../src/inspector/controller';
let tests=0;function ok(name:string){tests++;console.log('PASS '+name)}
const mixed=Symbol('mixed');
function fixture(){
 const cols:any={semantic:{id:'semantic',key:'semantic-key',name:'Components',remote:false,modes:[{name:'Dark',modeId:'sd'},{name:'Light',modeId:'sl'}],variableIds:['semanticColor'],defaultModeId:'sd'},palette:{id:'palette',key:'palette-key',name:'Color',remote:false,modes:[{name:'Light',modeId:'pl'},{name:'Dark',modeId:'pd'}],variableIds:['paletteColor'],defaultModeId:'pl'}};
 const vars:any={semanticColor:{id:'semanticColor',name:'Operators/BG',resolvedType:'COLOR',remote:false,variableCollectionId:'semantic',valuesByMode:{sd:{type:'VARIABLE_ALIAS',id:'paletteColor'},sl:{type:'VARIABLE_ALIAS',id:'paletteColor'}}},paletteColor:{id:'paletteColor',name:'Gray/Surface',resolvedType:'COLOR',remote:false,variableCollectionId:'palette',valuesByMode:{pd:{r:.1,g:.2,b:.3},pl:{r:.9,g:.8,b:.7}}}};
 const fill={type:'SOLID',color:{r:.1,g:.2,b:.3},boundVariables:{color:{type:'VARIABLE_ALIAS',id:'semanticColor'}}};
 const node:any={id:'n1',name:'Test',type:'FRAME',visible:true,fills:[fill],strokes:[{...fill}],strokeWeight:1,cornerRadius:0,layoutMode:'NONE',children:[],resolvedVariableModes:{semantic:'sd',palette:'pd'}};
 const api:any={mixed,currentPage:{id:'page',selection:[node]},variables:{getVariableByIdAsync:async(id:string)=>vars[id]||null,getVariableCollectionByIdAsync:async(id:string)=>cols[id]||null,getLocalVariablesAsync:async()=>Object.values(vars)},teamLibrary:{getAvailableLibraryVariableCollectionsAsync:async()=>[{name:'Components',key:'semantic-key',libraryName:'ALTA'}]},getStyleByIdAsync:async()=>null,getLocalPaintStylesAsync:async()=>[],getLocalTextStylesAsync:async()=>[]};
 return {cols,vars,node,api};
}
{
 const f=fixture();const before=JSON.stringify([f.node,f.vars,f.cols]);const result=await inspectSelection(f.api,'local');
 const fill=result.rows.find(r=>r.label==='Фон')!;assert.equal(fill.dark?.hex,'#1A334D');assert.equal(fill.light?.hex,'#E6CCB3');assert.equal(fill.dark?.name,'Gray/Surface');assert(result.rows.some(r=>r.label==='Обводка'));assert(result.rows.some(r=>r.label==='Скругление'&&r.plain==='0 px'));assert.equal(JSON.stringify([f.node,f.vars,f.cols]),before);ok('different collection mode IDs, reversed order, fill/stroke, zero and unchanged inputs');
}
{
 const f=fixture();f.vars.paletteColor.valuesByMode.pd={type:'VARIABLE_ALIAS',id:'semanticColor'};const r=await inspectSelection(f.api,'library:nonexistent');assert.equal(r.rows[0].dark?.name,'Источник недоступен');ok('alias cycle terminates without invented color');
}
{
 const f=fixture();f.cols.palette.modes=[{name:'Ocean',modeId:'pd'},{name:'Sand',modeId:'pl'}];const r=await inspectSelection(f.api,'library:nonexistent');assert.equal(r.rows[0].dark?.name,'Режим не сопоставлен');assert.equal(r.rows[0].light?.name,'Режим не сопоставлен');ok('unmapped multi-mode collection has no first-mode fallback');
}
{
 const f=fixture();f.api.variables.getVariableByIdAsync=async()=>null;const r=await inspectSelection(f.api,'local');assert.equal(r.rows[0].dark?.name,'Источник недоступен');ok('inaccessible variable stays explicit');
}
{
 const f=fixture();f.api.currentPage.selection=[];assert.equal((await inspectSelection(f.api,'local')).status,'empty');f.api.currentPage.selection=[f.node,f.node];assert.equal((await inspectSelection(f.api,'local')).status,'multiple');ok('empty and multiple selection are not success reports');
}
{
 const f=fixture();f.node.fills=[{type:'SOLID',color:{r:.1,g:.2,b:.3}},{type:'SOLID',color:{r:.9,g:.8,b:.7}}];f.node.strokes=[];f.node.resolvedVariableModes={};const before=JSON.stringify(f.node);const r=await inspectSelection(f.api,'local');const rows=r.rows.filter(r=>r.label.startsWith('Фон'));assert.equal(rows.length,2);assert(rows[0].dark?.warning);assert.equal(rows[0].dark?.actual,'#1A334D');assert.equal(JSON.stringify(f.node),before);ok('multiple raw fills and labelled candidate preserve actual HEX and original paint');
}
{
 const f=fixture();f.node.fills=[{type:'SOLID',color:{r:.1,g:.2,b:.3}}];f.node.strokes=[];f.vars.second={...f.vars.paletteColor,id:'second',name:'Different/Semantics'};const r=await inspectSelection(f.api,'local');assert.equal(r.rows[0].dark?.warning,undefined);assert(r.rows[0].note?.includes('Несколько'));ok('equal-color different semantic candidates are not silently selected');
}
{
 const f=fixture();const forbid=()=>{throw Error('Mutation forbidden')};f.api.variables.importVariableByKeyAsync=forbid;f.api.variables.setBoundVariableForPaint=forbid;f.api.createEllipse=forbid;f.api.createFrame=forbid;for(const v of Object.values(f.vars) as any[]){v.setValueForMode=forbid;v.remove=forbid;Object.freeze(v.valuesByMode);Object.freeze(v)}Object.freeze(f.node);
 const r=await inspectSelection(f.api,'local');assert(r.rows.length);const sources=await discoverSources(f.api);assert.equal(sources.length,2);ok('getters-only operation with mutators forbidden');
}
function controllerFixture(){
 const f=fixture();const messages:any[]=[],events:any={};f.api.ui={postMessage:(m:any)=>messages.push(m)};f.api.showUI=()=>{};f.api.on=(n:string,fn:any)=>events[n]=fn;f.api.off=()=>{};f.api.root={name:'Document'};f.api.clientStorage={getAsync:async()=>undefined,setAsync:async()=>{}};
 (globalThis as any).__html__='';startInspector(f.api);
 return {...f,messages,events,state:()=>messages.filter(m=>m.type==='state').at(-1)?.state};
}
const settle=()=>new Promise(r=>setTimeout(r,20));
{
 const f=controllerFixture();let reads=0;const original=f.api.variables.getVariableByIdAsync;f.api.variables.getVariableByIdAsync=async(id:string)=>{reads++;return original(id)};
 await settle();f.api.ui.onmessage({type:'ready'});assert.equal(f.state().status,'pending');assert.equal(reads,0);
 f.api.ui.onmessage({type:'scan'});f.api.ui.onmessage({type:'scan'});assert.equal(f.state().status,'loading');await settle();assert.equal(f.state().status,'ready');const readCount=reads;
 f.api.ui.onmessage({type:'scan'});await settle();assert.equal(reads,readCount);
 f.events.selectionchange();assert.equal(f.state().status,'pending');assert.equal(f.state().data,undefined);await settle();assert.equal(reads,readCount);
 f.api.ui.onmessage({type:'set-source',id:'local'});await settle();assert.equal(f.state().status,'pending');assert.equal(reads,readCount);
 f.api.ui.onmessage({type:'scan'});await settle();assert.equal(f.state().status,'ready');f.events.documentchange();assert.equal(f.state().status,'pending');assert.equal(f.state().data,undefined);
 f.events.close();ok('manual Scan only; loading/ready blocks duplicate reads; selection/source/document changes invalidate without reading');
}
{
 const f=controllerFixture();await settle();let release:any;const original=f.api.variables.getVariableByIdAsync;let block=true;f.api.variables.getVariableByIdAsync=async(id:string)=>{if(block){block=false;await new Promise(r=>release=r)}return original(id)};
 f.api.ui.onmessage({type:'scan'});await settle();assert(release);f.api.currentPage.selection=[];f.events.selectionchange();assert.equal(f.state().status,'empty');release();await settle();assert.equal(f.state().status,'empty');assert(!f.messages.some(m=>m.type==='state'&&m.state.status==='ready'));
 f.api.currentPage.selection=[f.node,f.node];f.events.selectionchange();f.api.ui.onmessage({type:'scan'});assert.equal(f.state().status,'multiple');f.events.close();ok('stale manual Scan cannot replace empty/multiple selection');
}
{
 const f=controllerFixture();await settle();const fills=f.node.fills;Object.defineProperty(f.node,'fills',{get(){throw Error('unreadable')},configurable:true});f.api.ui.onmessage({type:'scan'});await settle();assert.equal(f.state().status,'error');
 Object.defineProperty(f.node,'fills',{value:fills,writable:true,configurable:true});f.api.ui.onmessage({type:'scan'});await settle();assert.equal(f.state().status,'ready');f.events.close();ok('failed Scan is retryable');
}
{
 const f=controllerFixture();await settle();let release:any;const original=f.api.variables.getVariableByIdAsync;let block=true;f.api.variables.getVariableByIdAsync=async(id:string)=>{if(block){block=false;await new Promise(r=>release=r)}return original(id)};
 f.api.ui.onmessage({type:'scan'});await settle();f.api.ui.onmessage({type:'set-source',id:'local'});assert.equal(f.state().status,'pending');release();await settle();assert.equal(f.state().status,'pending');f.events.close();ok('source change cancels in-flight Scan result');
}
{
 const f=fixture();f.node.fills=[{type:'SOLID',color:{r:.1,g:.2,b:.3},opacity:.5}];f.node.fillStyleId='style';f.node.strokes=[];f.api.getStyleByIdAsync=async()=>({type:'PAINT',name:'AltaIDE/Dark/Gray/11',paints:f.node.fills});const r=await inspectSelection(f.api,'local');assert.equal(r.rows[0].dark?.value,'#1A334D80');assert.equal(r.rows[0].light?.name,'Нет данных');ok('theme-specific paint style is not fabricated in opposite theme; alpha preserved');
}
assert.equal(distance('#00000080','#000000'),Infinity);
assert.equal(distance('#000000','#010203'),6);ok('color distance bounded deterministically');
console.log('TOTAL '+tests+' checks passed');
