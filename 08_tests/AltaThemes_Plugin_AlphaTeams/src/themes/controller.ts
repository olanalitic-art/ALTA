import {readSelection} from './selection';
import type {ThemesMessage} from './types';

export function startThemes(api:PluginAPI) {
 api.showUI(__html__,{width:440,height:760,title:'ALTA Style Inspector · AlphaTeams',themeColors:false});
 let request=0,closed=false;
 const send=(message:ThemesMessage)=>{if(!closed)api.ui.postMessage(message)};
 const refresh=async()=>{
  const id=++request;
  send({type:'selection',selection:{status:'loading'}});
  try{
   const selection=await readSelection(api);
   if(!closed&&id===request)send({type:'selection',selection});
  }catch{
   if(!closed&&id===request)send({type:'selection',selection:{status:'error',message:'Не удалось прочитать выбранный компонент'}});
  }
 };
 const changed=()=>{void refresh()};
 let page=api.currentPage;
 const watchPage=()=>{try{page.on('nodechange',changed)}catch(error){console.warn('[AlphaTeams] Page change listener unavailable',error)}};
 watchPage();
 const pageChanged=()=>{
  try{page.off('nodechange',changed)}catch{/* Page may no longer be accessible. */}
  page=api.currentPage;
  watchPage();
  changed();
 };
 api.ui.onmessage=(msg:unknown)=>{if(msg&&typeof msg==='object'&&(msg as {type?:string}).type==='ready')changed()};
 api.on('selectionchange',changed);api.on('currentpagechange',pageChanged);
 api.on('close',()=>{
  closed=true;++request;
  api.off('selectionchange',changed);api.off('currentpagechange',pageChanged);page.off('nodechange',changed);
 });
}
