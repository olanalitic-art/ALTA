import { bounded, discoverSources, inspectSelection } from './read';
import type { InspectorMessage, InspectorState, Source } from './types';
export function startInspector(api:PluginAPI){
 api.showUI(__html__,{width:440,height:760,title:'ALTA Style Inspector AlphaTeams v0.1.0',themeColors:true});
 let selected='',sources:Source[]=[],request=0,closed=false;
 let state:InspectorState={status:'empty'};
 const key='alta-inspector-alphateams-source:'+(api.fileKey||api.root.name);
 const send=(msg:InspectorMessage)=>{if(!closed)api.ui.postMessage(msg)};
 const publish=()=>send({type:'state',state});
 const sourceMessage=()=>send({type:'sources',sources,selected,note:!sources.some(s=>!s.local)?'Подключённые библиотеки не обнаружены или недоступны. Привязки выделения читаются напрямую.':undefined});
 const invalidate=()=>{
  ++request;const nodes=api.currentPage.selection;
  state=nodes.length===1?{status:'pending',name:nodes[0].name,nodeType:nodes[0].type}: {status:nodes.length?'multiple':'empty'};
  publish();
 };
 const scan=async()=>{
  if(closed||!sources.length||!['pending','error'].includes(state.status))return;
  if(api.currentPage.selection.length!==1){invalidate();return;}
  const id=++request;state={...state,status:'loading',error:undefined};publish();
  try{
   const data=await inspectSelection(api,selected);
   if(id!==request||closed)return;
   if(data.status!=='ready'){invalidate();return;}
   state={status:'ready',name:data.name,nodeType:data.nodeType,data};publish();
  }catch{
   if(id!==request||closed)return;
   state={...state,status:'error',error:'Не удалось прочитать выделение. Нажмите Scan ещё раз.'};publish();
  }
 };
 api.ui.onmessage=(msg)=>{
  if(msg?.type==='set-source'&&sources.some(s=>s.id===msg.id)&&selected!==msg.id){
   selected=msg.id;sourceMessage();invalidate();void api.clientStorage.setAsync(key,selected).catch(()=>{});
  }
  if(msg?.type==='ready'){if(sources.length)sourceMessage();invalidate();}
  if(msg?.type==='scan')void scan();
 };
 api.on('selectionchange',invalidate);api.on('currentpagechange',invalidate);api.on('documentchange',invalidate);
 api.on('close',()=>{closed=true;++request;api.off('selectionchange',invalidate);api.off('currentpagechange',invalidate);api.off('documentchange',invalidate)});
 void(async()=>{
  sources=await discoverSources(api);
  const prior=await bounded(api.clientStorage.getAsync(key),undefined,1000);
  if(closed)return;
  selected=sources.some(s=>s.id===prior)?prior!:sources.find(s=>!s.local)?.id||'local';
  sourceMessage();invalidate();
 })();
}
