import React,{useEffect,useMemo,useState} from 'react';
import {CatalogStore} from '../themes/store';
import {findDataComponent, resolveDataComponent} from '../themes/catalog';
import {resolveSupported} from '../themes/controls';
import {styles} from '../themes/styles';
import type {Selection} from '../themes/types';
import {selectionMessage} from '../themes/messages';
import {definitionFor,brushReference} from '../themes/reference';
import type {CatalogState} from '../themes/store';

const store=new CatalogStore();
const send=(message:object)=>parent.postMessage({pluginMessage:message},'*');
const safeSource=(value?:string)=>{
 try {const url=new URL(value||'');return url.protocol==='https:'&&url.hostname==='rnd.owen.ru'?url.href:undefined;}catch{return undefined}
};
function swatch(value?:string):string|undefined {
 if(!value)return undefined;
 if(/^#[\da-f]{8}$/i.test(value))return '#'+value.slice(3)+value.slice(1,3);
 return /^(#[\da-f]{6}|#[\da-f]{3}|[a-z]+)$/i.test(value)?value:undefined;
}
function CopyIcon(){return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8" height="9" rx="1" stroke="currentColor"/><path d="M10 3V2H2v9h1" stroke="currentColor"/></svg>}

export function App(){
 const[selection,setSelection]=useState<Selection>({status:'loading'});
 const[catalogState,setCatalog]=useState<CatalogState>(store.state);
 const[feedback,setFeedback]=useState('');
 useEffect(()=>{
  const unsubscribe=store.subscribe(setCatalog);
  const handler=(event:MessageEvent)=>{
   const value=selectionMessage(event.data);
   if(value){console.info('[AlphaTeams] Selection bridge',{sourceIsParent:event.source===parent,status:value.status});setSelection(value);setFeedback('')}
  };
  window.addEventListener('message',handler);send({type:'ready'});void store.update();
  return()=>{unsubscribe();window.removeEventListener('message',handler)};
 },[]);
 const selectedContext=selection.context;
 const dataComponent=findDataComponent(catalogState.catalog,selectedContext);
 const context=dataComponent&&selectedContext?{...selectedContext,component:dataComponent.name}:selectedContext;
 const result=useMemo(()=>catalogState.catalog&&(selection.status==='selected'||dataComponent)&&context?(dataComponent?resolveDataComponent(dataComponent,context):resolveSupported(catalogState.catalog,context)):undefined,[catalogState.catalog,selection]);
 const ready=result?.status==='ready';
 const dropdownIcon = dataComponent?.name === 'ComboBox'
  ? context?.state.toLowerCase() === 'loading' ? 'Спиннер' : 'Стрелка раскрытия'
  : undefined;
 const source=safeSource(result?.source);
 let empty='Выберите поддерживаемый компонент в Figma';
 if(selection.status==='multiple')empty='Выберите один компонент';
 else if(selection.status==='loading')empty='Читаем выбранный компонент…';
 else if(selection.status==='unsupported'&&!dataComponent)empty='Соответствие не найдено';
 else if(selection.status==='error')empty=selection.message||'Не удалось прочитать выбранный компонент';
 else if(!catalogState.catalog)empty=catalogState.loading?'Загружаем справочник…':'Справочник недоступен';
 else if((selection.status==='selected'||dataComponent)&&!ready)empty=dataComponent?'Соответствие не подтверждено':'Соответствие не найдено';
 const missing=context?[...(['Button','ToggleButton'].includes(context.component)?[[context.variant,'вариант']]:[]),...(['CheckBox','RadioButton','ToggleButton'].includes(context.component)?[[context.checked,'выбор']]:[]),[context.state,'состояние'],[context.theme,'тема']].filter(([v])=>!v).map(([,label])=>label):[];
 const catalog=catalogState.catalog;
 const definition=dataComponent?.definition??definitionFor(catalog,context?.component);
 const references=definition?brushReference(definition,context?.theme||'',new Set(result?.brushes.map(b=>b.key)||[])):[];
 const font=result?.parameters.find(p=>p.property.endsWith('FontFamily'));
 const fontSize=result?.parameters.find(p=>p.property.endsWith('FontSize'));
 const loadedComponents=catalog?['Button',...(catalog.textbox?['TextBox']:[]),...(catalog.checkbox?['CheckBox']:[]),...(catalog.radio?['RadioButton']:[]),...(catalog.toggle?['ToggleButton']:[]),...(catalog.dataComponents??[]).map(component=>component.name)]:[];
 const loadedBrushes=catalog?new Set([catalog.button,catalog.textbox,catalog.checkbox,catalog.radio,catalog.toggle,...(catalog.dataComponents??[]).map(component=>component.definition)].flatMap(c=>c?.brushes.map(b=>b.key)||[])).size:0;
 async function copy(key:string){
  try{await navigator.clipboard.writeText(key);setFeedback('Имя кисти скопировано')}
  catch{setFeedback('Не удалось скопировать. Выделите имя кисти и используйте команду копирования.')}
 }
 return <main id="alphateams-button-preview"><style>{styles}</style><div className="at-stage"><article className="at-plugin" aria-label="ALTA Style Inspector AlphaTeams">
  <section className="at-source" aria-label="Источник кистей"><p className="at-source-label">Библиотека разработчиков</p><div className="at-source-row"><span className="at-source-name">Alta.Themes</span><button type="button" className="at-update" disabled={catalogState.loading} onClick={()=>{setFeedback('');void store.update()}}>{catalogState.loading?'Обновление…':'Update'}</button></div><p className="at-data-status" role="status">{catalogState.loading?'Загрузка справочника с GitHub…':catalogState.catalog?(catalogState.error?'Используется ранее загруженный справочник':'Справочник загружен · '+loadedComponents.join(', ')+' · '+loadedBrushes+' кистей'):'Справочник не загружен'}{catalogState.updatedAt&&!catalogState.loading&&<span> · {new Date(catalogState.updatedAt).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</span>}</p></section>
  {catalogState.error&&<p className="at-alert" role="alert">{catalogState.error}{catalogState.catalog?'. Показаны ранее загруженные данные.':'. Данные ещё не загружены.'}{catalogState.detail&&<> {catalogState.detail}</>}</p>}
  <section className="at-selection" aria-label="Выбранный компонент">
   <div className="at-selection-row"><div className="at-selection-heading"><p className="at-selection-type">Выбранный компонент</p><h2>{context?.component?(context.component+(context.variant?' / '+context.variant:'')):selection.name||(selection.status==='loading'?'Читаем выделение…':'Элемент не выбран')}</h2></div><div className="at-theme-badges" aria-label="Тема выбранного компонента">{['Light','Dark'].map(theme=><span key={theme} className="at-theme-value" aria-current={context?.theme===theme?'true':undefined}>{theme==='Light'?'☀':'☾'} {theme}</span>)}</div></div>
   <div className="at-context"><span>Состояние <b>{context?.state||'—'}</b></span>{context?.checked&&<span>Выбор <b>{context.checked}</b></span>}</div>
  </section>
  <div className="at-content" style={{colorScheme:context?.theme==='Dark'?'dark':'light'}} aria-live="polite" aria-busy={selection.status==='loading'||catalogState.loading}>
   {ready&&result?<><div className="at-section-head"><h3>Кисти Alta.Themes</h3><span className="at-count">{result.brushes.length}</span></div>
    {result.notes?.map(note=><p className="at-source-note" key={note}>{note}</p>)}
    {result.brushes.map(brush=><section key={brush.property} className="at-brush" aria-label={'Кисть: '+brush.label}>
     <div className="at-role"><span className="at-role-name">{brush.label}</span><span className="at-property">{brush.property}</span></div>
     <div className="at-key-row"><code className="at-key">{brush.key}</code><button type="button" className="at-copy" onClick={()=>void copy(brush.key)} aria-label={'Копировать '+brush.key}><CopyIcon/></button></div>
     <div className="at-color">{swatch(brush.color)&&<span className="at-swatch" style={{background:swatch(brush.color)}}/>}<span>{brush.color||'Цвет не разрешён'}</span>{brush.palette&&<><span aria-hidden="true">·</span><span>{brush.palette}</span></>}{brush.opacity&&<span>Непрозрачность: {brush.opacity}</span>}</div>
     {dataComponent?.name==='ComboBox'&&context?.state.toLowerCase()==='disable'&&context.theme==='Light'
      &&brush.property==='Background'&&brush.key==='TextControlBackgroundDisabledBrush'
      &&brush.color?.toUpperCase()==='#F4F6F6'&&<p className="at-brush-warning">Цвет фона отличается от макета. В Figma #EBECEF, в Alta.Themes {brush.color}.</p>}
    </section>)}
    {dropdownIcon&&<section className="at-brush" aria-label={dropdownIcon}>
     <div className="at-role"><span className="at-role-name">{dropdownIcon}</span></div>
     <p className="at-source-note">Соответствие не найдено</p>
    </section>}
    {font&&<p className="at-font-summary">Шрифт: <strong>{font.value}</strong>{fontSize&&<> · {fontSize.value}</>}</p>}
    {!!result.parameters.length&&<details className="at-parameters"><summary><span>Параметры компонента</span><span aria-hidden="true">⌄</span></summary><dl className="at-parameter-list">{result.parameters.map(p=><div className="at-parameter" key={p.property}><dt>{p.label} · <code>{p.property}</code></dt><dd title={[p.expression,p.uri].filter(Boolean).join('\n')}>{p.value}{p.resource&&<small className="at-resource-name">{p.resource}</small>}</dd></div>)}</dl></details>}
   </>:<div className="at-empty"><p>{empty}</p>{selection.status==='selected'&&!!missing.length&&<p>В свойствах Figma не определены: {missing.join(', ')}.</p>}</div>}
   {!!references.length&&<details className="at-parameters at-reference"><summary><span>Все кисти компонента · {references.length}</span><span aria-hidden="true">⌄</span></summary><p className="at-source-note">Полный справочник, включая другие состояния и неподтверждённые объявления. Это не список кистей текущего состояния.</p>{references.map(b=><section className="at-reference-brush" key={b.key}><code className="at-key">{b.key}</code><p>{b.status}</p><p>{b.type||'Тема не определена'}{b.color?' · '+b.color:''}</p>{b.expression&&<p className="at-reference-expression">Color: {b.expression}</p>}{b.opacity&&<p>Opacity: {b.opacity}</p>}</section>)}</details>}
   <p className="at-feedback" role="status">{feedback}</p>
  </div>
  <footer className="at-footer"><span>Только просмотр</span>{source&&<a href={source} target="_blank" rel="noopener noreferrer">Исходник компонента ↗</a>}</footer>
 </article></div></main>;
}
