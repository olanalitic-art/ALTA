import type { Inspection, PropertyRow, Source, Theme, Value } from './types';
export type ReadAPI = Pick<PluginAPI, 'variables' | 'teamLibrary' | 'getStyleByIdAsync' | 'currentPage' | 'mixed' | 'getLocalPaintStylesAsync' | 'getLocalTextStylesAsync'>;
const themeOf = (name: string): Theme | undefined => /dark|т[её]мн/i.test(name) ? 'dark' : /light|светл/i.test(name) ? 'light' : undefined;
const round = (n:number) => String(Math.round(n*100)/100);
export async function bounded<T>(promise:Promise<T>,fallback:T,ms=5000):Promise<T>{let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([promise,new Promise<T>(resolve=>{timer=setTimeout(()=>resolve(fallback),ms)})]);}catch{return fallback}finally{if(timer)clearTimeout(timer)}}
export function colorHex(c: RGB | RGBA): string { return '#'+[c.r,c.g,c.b].map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('').toUpperCase()+('a' in c && c.a<1?Math.round(c.a*255).toString(16).padStart(2,'0').toUpperCase():''); }
function scalar(v:VariableValue):string { if(typeof v==='object'&&'r' in v)return colorHex(v);return String(v); }
export async function discoverSources(api:ReadAPI):Promise<Source[]> {
 const [libs, vars, paints, texts] = await Promise.all([
  bounded(api.teamLibrary.getAvailableLibraryVariableCollectionsAsync(),[]), bounded(api.variables.getLocalVariablesAsync(),[]),
  bounded(api.getLocalPaintStylesAsync(),[]), bounded(api.getLocalTextStylesAsync(),[])]);
 return [...libs.map(c=>({id:'library:'+c.key,label:c.libraryName+' / '+c.name})),{id:'local',label:'Локальные данные',local:true,count:vars.filter(v=>!v.remote).length+paints.length+texts.length}];
}
export async function inspectSelection(api:ReadAPI, source:string):Promise<Inspection> {
 const selection=api.currentPage.selection;
 if(!selection.length)return {status:'empty',rows:[],notes:[]};
 if(selection.length!==1)return {status:'multiple',rows:[],notes:[]};
 const root=selection[0], notes=new Set<string>(), rows:PropertyRow[]=[];
 const vars=new Map<string,Promise<Variable|null>>(), collections=new Map<string,Promise<VariableCollection|null>>(), styles=new Map<string,Promise<BaseStyle|null>>();
 const seenVars=new Map<string,Variable>();
 const variable=(id:string)=>{if(!vars.has(id))vars.set(id,api.variables.getVariableByIdAsync(id).catch(()=>null));return vars.get(id)!};
 const collection=(id:string)=>{if(!collections.has(id))collections.set(id,api.variables.getVariableCollectionByIdAsync(id).catch(()=>null));return collections.get(id)!};
 const style=(id:string)=>{if(!styles.has(id))styles.set(id,api.getStyleByIdAsync(id).catch(()=>null));return styles.get(id)!};
 async function resolve(id:string, theme:Theme, visited=new Set<string>()):Promise<Value> {
  if(visited.has(id)||visited.size>=24)return {name:'Источник недоступен',value:'Цикл или слишком длинная цепочка'};
  visited.add(id);const v=await variable(id);
  if(!v)return {name:'Источник недоступен',value:'Переменная недоступна'};
  seenVars.set(v.id,v);const c=await collection(v.variableCollectionId);
  if(!c)return {name:'Источник недоступен',value:'Коллекция недоступна'};
  const explicitNameTheme=/^(dark|light|т[её]мн[^/]*|светл[^/]*)\//i.test(v.name)?themeOf(v.name.split('/')[0]):undefined;
  if(explicitNameTheme&&explicitNameTheme!==theme)return {name:'Нет данных',value:'Для этой темы нет привязки'};
  let mode=c.modes.find(m=>themeOf(m.name)===theme);
  if(!mode&&c.modes.length===1&&!themeOf(c.modes[0].name))mode=c.modes[0];
  if(!mode)return {name:'Режим не сопоставлен',value:'Нет режима '+(theme==='dark'?'Dark':'Light')};
  const raw=v.valuesByMode[mode.modeId];
  if(raw===undefined)return {name:'Нет данных',value:'Значение режима недоступно'};
  if(typeof raw==='object'&&'type' in raw&&raw.type==='VARIABLE_ALIAS')return resolve(raw.id,theme,visited);
  const val=scalar(raw);return {name:v.name,value:val,hex:typeof raw==='object'&&'r' in raw?val:undefined,source:c.name};
 }
 function push(node:SceneNode,label:string,plain?:string,dark?:Value,light?:Value,note?:string){rows.push({id:node.id+':'+rows.length,label,layers:[node.name],plain,dark,light,note});}
 const rawRows:Array<{row:PropertyRow;node:SceneNode;hex:string;role:string;index:number;target:'fills'|'strokes'}>=[];
 async function paints(node:SceneNode,target:'fills'|'strokes'){
  const n=node as SceneNode & {fills?:ReadonlyArray<Paint>|symbol;strokes?:ReadonlyArray<Paint>|symbol;fillStyleId?:string|symbol;strokeStyleId?:string|symbol};
  const values=n[target];if(values===undefined)return;
  const label=target==='strokes'?'Обводка':node.type==='TEXT'?'Цвет текста':'Фон';
  if(values===api.mixed||!Array.isArray(values)){push(node,label,'Смешанные значения');return;}
  const sid=target==='fills'?n.fillStyleId:n.strokeStyleId;let paintStyle:PaintStyle|undefined;
  if(typeof sid==='string'&&sid){const s=await style(sid);if(s?.type==='PAINT')paintStyle=s;}
  for(let i=0;i<values.length;i++){
   const p=values[i];if(p.visible===false)continue;const title=label+(values.length>1?' '+(i+1):'');
   if(p.type!=='SOLID'){push(node,title,p.type==='IMAGE'?'Изображение':p.type.startsWith('GRADIENT')?'Градиент':p.type);continue;}
   const stylePaint=paintStyle?.paints[i];
   const alias=p.boundVariables?.color||(stylePaint?.type==='SOLID'?stylePaint.boundVariables?.color:undefined);
   if(alias){const [d,l]=await Promise.all([resolve(alias.id,'dark'),resolve(alias.id,'light')]);push(node,title,undefined,d,l,p.opacity!==undefined&&p.opacity!==1?'Прозрачность заливки: '+round(p.opacity*100)+'%':undefined);}
   else {
    const hex=colorHex({...p.color,a:p.opacity??1});const name=paintStyle?.name||'Прямой цвет';
    const namedTheme=paintStyle?themeOf(paintStyle.name):undefined;
    const unavailable={name:'Нет данных',value:'Для этой темы нет привязки'};
    push(node,title,undefined,namedTheme==='light'?unavailable:{name,value:hex,hex},namedTheme==='dark'?unavailable:{name,value:hex,hex},paintStyle?'Стиль: '+paintStyle.name:'Без привязки к стилю');
    if(!paintStyle)rawRows.push({row:rows[rows.length-1],node,hex,role:label,index:i,target});
   }
  }
 }
 async function numeric(node:SceneNode,field:string,label:string){
  const n=node as any,v=n[field];if(v===undefined)return;if(v===api.mixed){push(node,label,'Смешанные значения');return;}
  if(typeof v!=='number')return;const a=n.boundVariables?.[field];
  if(a?.id){const[d,l]=await Promise.all([resolve(a.id,'dark'),resolve(a.id,'light')]);push(node,label,undefined,d,l);}else push(node,label,round(v)+' px');
 }
 let count=0;const stack:SceneNode[]=[root];
 while(stack.length){const node=stack.shift()!;if(++count>500){notes.add('Показаны первые 500 слоёв. Выберите часть компонента для полного просмотра.');break;}
  if(!node.visible)continue;
  await paints(node,'fills');await paints(node,'strokes');
  if('strokeWeight' in node&&'strokes' in node&&node.strokes.length)await numeric(node,'strokeWeight','Толщина обводки');
  if('cornerRadius' in node){if(node.cornerRadius===api.mixed){for(const[f,l]of [['topLeftRadius','Скругление сверху слева'],['topRightRadius','Скругление сверху справа'],['bottomLeftRadius','Скругление снизу слева'],['bottomRightRadius','Скругление снизу справа']])await numeric(node,f,l);}else await numeric(node,'cornerRadius','Скругление');}
  if('layoutMode' in node&&node.layoutMode!=='NONE')for(const[f,l]of [['paddingLeft','Отступ слева'],['paddingRight','Отступ справа'],['paddingTop','Отступ сверху'],['paddingBottom','Отступ снизу'],['itemSpacing','Промежуток элементов']])await numeric(node,f,l);
  if(node.type==='TEXT'){
   const mixed=node.fontName===api.mixed||node.fontSize===api.mixed||node.lineHeight===api.mixed;
   if(mixed)push(node,'Типографика','Смешанные значения');
   else {const f=node.fontName as FontName,lh=node.lineHeight as LineHeight;push(node,'Типографика',f.family+' · '+f.style+' · '+String(node.fontSize)+' px'+(lh.unit==='AUTO'?' · строка Auto':' · строка '+lh.value+(lh.unit==='PERCENT'?'%':' px')));}
   if(typeof node.textStyleId==='string'&&node.textStyleId){const t=await style(node.textStyleId);push(node,'Текстовый стиль',t?.name||'Источник недоступен');}
  }
  if('children' in node)stack.push(...node.children);
 }
 // Read palette candidates only through getters. Never import unbound remote variables to obtain values.
 let locals:Variable[]=[];try{locals=await api.variables.getLocalVariablesAsync('COLOR')}catch{notes.add('Часть локальных переменных недоступна.');}
 const candidates=new Map<string,Variable>();for(const v of locals)if(!v.remote&&source==='local')candidates.set(v.id,v);
 for(const v of seenVars.values()){
  const c=await collection(v.variableCollectionId);if(!c)continue;
  if(source==='local'?v.remote:source!=='library:'+c.key)continue;
  for(const id of c.variableIds.slice(0,1600)){const x=await variable(id);if(x?.resolvedType==='COLOR')candidates.set(x.id,x);}
 }
 const palette:Array<{v:Variable;theme:Theme;val:Value}>=[];
 for(const v of candidates.values())for(const theme of ['dark','light'] as Theme[]){const val=await resolve(v.id,theme);if(val.hex)palette.push({v,theme,val});}
 for(const raw of rawRows){
  let current:Theme|undefined;
  for(const[cid,mid]of Object.entries(raw.node.resolvedVariableModes||{})){const c=await collection(cid);const t=themeOf(c?.modes.find(m=>m.modeId===mid)?.name||'');if(t){current=t;break;}}
  // An instance's matching original part is stronger evidence than proximity.
  let original:SceneNode|undefined;
  if(root.type==='INSTANCE')try{const main=await root.getMainComponentAsync();if(main){const path:number[]=[];let n:BaseNode=raw.node;while(n.id!==root.id&&n.parent&&'children' in n.parent){path.unshift(n.parent.children.indexOf(n as any));n=n.parent;}let m:any=main;for(const index of path)m=m?.children?.[index];if(m?.type===raw.node.type)original=m;}}catch{/* template can be unavailable */}
  const op=(original as any)?.[raw.target]?.[raw.index];const alias=op?.boundVariables?.color;
  for(const theme of ['dark','light'] as Theme[]){
   if(current&&theme!==current)continue;
   let chosen:Value|undefined;
   if(alias?.id){const val=await resolve(alias.id,theme);if(val.hex)chosen=val;}
   if(!chosen){
    const scores=palette.filter(p=>p.theme===theme).map(p=>({val:p.val,d:distance(raw.hex,p.val.hex!)})).filter(p=>p.d<=12).sort((a,b)=>a.d-b.d);
    if(scores.length){const best=scores[0];const equal=scores.filter(s=>s.d===best.d);const names=new Set(equal.map(s=>s.val.name));if(names.size===1)chosen=best.val;else if(best.d<=12)raw.row.note='Несколько близких стилей · на уточнение';}
   }
   if(chosen)raw.row[theme]={...chosen,warning:'Предположение по исходному компоненту или близкому цвету доступной палитры. Привязка не подтверждена.',actual:raw.hex};
  }
 }
 const dedup=new Map<string,PropertyRow>();for(const row of rows){const key=JSON.stringify([row.label,row.plain,row.dark,row.light,row.note]);const prev=dedup.get(key);if(prev){if(!prev.layers.includes(row.layers[0]))prev.layers.push(row.layers[0]);}else dedup.set(key,row);}
 const localStyles=source==='local'?await Promise.all([api.getLocalPaintStylesAsync().catch(()=>[]),api.getLocalTextStylesAsync().catch(()=>[])]):[[],[]];
 const sourceEmpty=source==='local'&&!locals.some(v=>!v.remote)&&!localStyles.some(list=>list.length);
 return {status:'ready',name:root.name,nodeType:root.type,rows:[...dedup.values()],notes:[...notes],sourceEmpty};
}
export function distance(a:string,b:string):number {if(a.length!==b.length || (a.length===9 && a.slice(7).toUpperCase()!==b.slice(7).toUpperCase()))return Infinity;const aa=a.slice(1,7),bb=b.slice(1,7);if(!/^[a-f\d]{6}$/i.test(aa+'' )||!/^[a-f\d]{6}$/i.test(bb))return Infinity;return [0,2,4].reduce((n,i)=>n+Math.abs(parseInt(aa.slice(i,i+2),16)-parseInt(bb.slice(i,i+2),16)),0);}
