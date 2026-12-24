import type {ButtonContext,Selection} from './types';
import {readFigmaColors} from './figma-colors';

const norm=(s:string)=>s.trim().toLowerCase();
const fields={variant:['variant','type','appearance','style','вариант','тип','оформление'],state:['state','состояние'],theme:['theme','тема']};
function field(properties:Record<string,string>,aliases:string[]):string {
 const values=Object.entries(properties).filter(([k])=>aliases.includes(norm(k.split('#')[0]))).map(([,v])=>v.trim());
 const unique=[...new Set(values)];return unique.length===1?unique[0]:'';
}
function canonical(value:string,options:string[]):string {return options.find(x=>norm(x)===norm(value))||value;}
export function contextFromProperties(names:string[],properties:Record<string,string>):ButtonContext {
 const tokens=names.flatMap(name=>name.split(/[\/,]/).map(norm));
 const families:Record<string,string>={buttonprimary:'Primary',buttonsecondary:'Secondary'};
 const family=(t:string)=>Object.prototype.hasOwnProperty.call(families,t)?families[t]:undefined;
 const namedVariants=[...new Set(tokens.map(family).filter(Boolean))];
 const explicitVariant=canonical(field(properties,fields.variant),['Primary','Secondary','dialog','SlideSwitch']);
 const namedVariant=namedVariants.length===1?(namedVariants[0]||''):'';
 const hasVariantProperty=Object.keys(properties).some(k=>fields.variant.includes(norm(k.split('#')[0])));
 const variant=hasVariantProperty?(namedVariant&&explicitVariant!==namedVariant?'':explicitVariant):namedVariant;
 const button=tokens.some(t=>['button','buttons','кнопка'].includes(t)||!!family(t));
 const textbox=tokens.some(t=>['input','textbox','поле ввода'].includes(t));
 const namesByType:Record<string,string[]>={CheckBox:['checkbox'],RadioButton:['radio','radiobutton'],ToggleButton:['toggle','togglebutton']};
 const matches=[...(button?['Button']:[]),...(textbox?['TextBox']:[]),...Object.entries(namesByType).filter(([,aliases])=>tokens.some(t=>aliases.includes(t))).map(([name])=>name)];
 const component=matches.length===1?matches[0]:'';
 const selection=field(properties,component==='CheckBox'?['type','checked','ischecked']:component==='RadioButton'?['selected','checked','ischecked']:['checked','ischecked']);
 const values:Record<string,string>={true:'Checked',false:'Unchecked',on:'Checked',off:'Unchecked',checked:'Checked',unchecked:'Unchecked',indeterminate:'Indeterminate'};
 const checked=Object.prototype.hasOwnProperty.call(values,norm(selection))?values[norm(selection)]:selection;
 return {
  component,
  variant:['CheckBox','RadioButton'].includes(component)?'':component==='ToggleButton'?(hasVariantProperty?explicitVariant:tokens.includes('toggle')?'SlideSwitch':''):variant,
  state:canonical(field(properties,fields.state),['Default','Active','Hover','Hovered','Pressed','Disabled','Focused','Error','Default_Placeholder','Default_Filled','Hover_Placeholder','Invalid','Disable','Edit','EditBlue','Hover_Invalid','Edit_Invalid']),
  theme:canonical(field(properties,fields.theme),['Light','Dark']),
  ...(['CheckBox','RadioButton','ToggleButton'].includes(component)?{checked}:{}),
 };
}

export async function readSelection(api:PluginAPI):Promise<Selection> {
 const nodes=api.currentPage.selection;
 if(!nodes.length)return {status:'empty'};
 if(nodes.length!==1)return {status:'multiple'};
 let node:BaseNode|null=nodes[0];
 // Only component/instance ancestry; detached rectangles never masquerade as Buttons.
 while(node&&node.type!=='INSTANCE'&&node.type!=='COMPONENT'&&node.type!=='COMPONENT_SET')node=node.parent;
 if(!node||node.type==='COMPONENT_SET')return {status:'unsupported',name:nodes[0].name};
 const selected=node;
 const main=selected.type==='INSTANCE'?await selected.getMainComponentAsync():selected;
 const names=[selected.name,main?.name||'',main?.parent?.type==='COMPONENT_SET'?main.parent.name:''];
 const properties:Record<string,string>={};
 const variants=selected.type==='INSTANCE'||selected.type==='COMPONENT'?selected.variantProperties:null;
 if(variants)Object.assign(properties,variants);
 if(selected.type==='INSTANCE')for(const [key,p]of Object.entries(selected.componentProperties)){
  if((p.type==='VARIANT'||p.type==='TEXT')&&typeof p.value==='string')properties[key]=p.value;
  if(p.type==='BOOLEAN'&&typeof p.value==='boolean')properties[key]=String(p.value);
 }
 const context=contextFromProperties(names,properties);
 if(!context.component) context.names=names;
 if('resolvedVariableModes' in selected&&api.variables){
  const modes=await Promise.all(Object.entries(selected.resolvedVariableModes).map(async([id,modeId])=>{
   try{
    const collection=await api.variables.getVariableCollectionByIdAsync(id);
    const theme=canonical(collection?.modes.find(m=>m.modeId===modeId)?.name||'',['Light','Dark']);
    return ['Light','Dark'].includes(theme)?{collection:collection?.name,theme}:undefined;
   }catch{return undefined}
  }));
  // AltaIDE DS exposes its component theme through the Components collection.
  const componentModes=modes.filter(m=>m?.collection==='Components');
  // Actual Components mode wins over stale Theme variants in the library.
  // Other collections only supply a fallback when Theme is absent.
  const candidates=componentModes.length?componentModes:context.theme?[]:modes.filter(Boolean);
  const themes=[...new Set(candidates.map(m=>m!.theme))];
  if(themes.length===1)context.theme=themes[0];
  else if(componentModes.length)context.theme='';
 }
 const figmaColors=await readFigmaColors(api,selected,context);
 return {status:context.component?'selected':'unsupported',name:selected.name,context,figmaColors};
}
