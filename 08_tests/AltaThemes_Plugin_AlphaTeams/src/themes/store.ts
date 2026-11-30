import {parseCatalog} from './catalog';
import type {Catalog} from './types';
export const CATALOG_URL='https://raw.githubusercontent.com/olanalitic-art/ALTA/main/08_tests/AltaThemes_TestBrush/alta-themes.five-components.source-verified.json';
export interface CatalogState {catalog?:Catalog;loading:boolean;error?:string;updatedAt?:number;detail?:string}

/** Session memory only. Failed refreshes never discard a last successful catalog. */
export class CatalogStore {
 state:CatalogState={loading:false};
 private listeners=new Set<(state:CatalogState)=>void>();
 private request=0;
 constructor(private fetcher:typeof fetch=(input,init)=>fetch(input,init),private timeout=15000){}
 subscribe(fn:(state:CatalogState)=>void){this.listeners.add(fn);return ()=>{this.listeners.delete(fn)}}
 private publish(state:CatalogState){this.state=state;this.listeners.forEach(fn=>fn(state))}
 async update():Promise<void>{
  if(this.state.loading)return;
  const id=++this.request,previous=this.state.catalog,updatedAt=this.state.updatedAt,controller=new AbortController();
  this.publish({catalog:previous,loading:true,updatedAt});
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
   const operation=(async()=>{
    // Unique URL also bypasses intermediate caches when Update is clicked.
    const response=await this.fetcher(CATALOG_URL+'?refresh='+Date.now()+'-'+id,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw new Error('HTTP '+response.status);
    return parseCatalog(await response.json());
   })();
   const timeout=new Promise<never>((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('Timeout'))},this.timeout)});
   const catalog=await Promise.race([operation,timeout]);
   if(id===this.request)this.publish({catalog,loading:false,updatedAt:Date.now()});
  }catch(error){
   const message=error instanceof Error?error.message:'';
   console.warn('[AlphaTeams] Catalog load failed',message);
   const detail=message==='Timeout'?'GitHub не ответил за 15 секунд.':message.startsWith('HTTP ')?'GitHub вернул ошибку '+message+'.':message==='Неподдерживаемый формат справочника'?'Полученные данные имеют неподдерживаемый формат.':'Не удалось соединиться с GitHub.';
   if(id===this.request)this.publish({catalog:previous,loading:false,updatedAt,error:'Нет возможности обновить список',detail});
  }finally{if(timer!==undefined)clearTimeout(timer)}
 }
}
