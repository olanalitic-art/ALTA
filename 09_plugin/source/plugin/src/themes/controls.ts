import {describe,resolveComponent as resolveBasic} from './catalog';
import type {ButtonContext,ButtonResult,Catalog,ComponentDefinition,Rule,Setter,XmlNode} from './types';

type Parts=Map<string,Map<string,Setter>>;
const missing=():ButtonResult=>({status:'unmatched',brushes:[],parameters:[],message:'Соответствие не найдено'});
const same=(a:string[],b:string[])=>JSON.stringify(a)===JSON.stringify(b);
const rules=(c:ComponentDefinition,chain:string[])=>c.style_rules.filter(r=>same(r.selector_chain,chain));
function apply(parts:Parts,part:string,c:ComponentDefinition,chain:string[]):boolean {
 const found=rules(c,chain);if(!found.length)return false;
 const values=parts.get(part)||new Map<string,Setter>();parts.set(part,values);
 for(const r of found)for(const s of r.setters)values.set(s.property,s);
 return true;
}
function templatePart(c:ComponentDefinition,chain:string[],name:string):Map<string,Setter>|undefined {
 const templates=c.control_templates?.filter(t=>same(t.selector_chain,chain));if(templates?.length!==1)return;
 const found:XmlNode[]=[];
 function walk(n:XmlNode){
  if(Object.entries(n.attributes).some(([k,v])=>(k==='Name'||k.endsWith('}Name'))&&v===name))found.push(n);
  n.children?.forEach(walk);
 }
 walk(templates[0].definition);if(found.length!==1)return;
 return new Map(Object.entries(found[0].attributes).map(([property,value])=>[property,{property,value,source:templates[0].source}]));
}
function result(c:ComponentDefinition,context:ButtonContext,parts:Parts,roles:Record<string,string>,source?:string,notes:string[]=[]):ButtonResult {
 const effective=new Map(parts.get('root')||[]);
 for(const [part,setters] of parts)if(part!=='root')for(const [property,setter] of setters)effective.set(part+'.'+property,setter);
 const out=describe(c,context,effective,source,roles);
 if(out.status!=='ready')return out;
 const labels:Record<string,string>={Width:'Ширина',Height:'Высота',BorderThickness:'Толщина рамки',StrokeThickness:'Толщина линии','Canvas.Left':'Положение по X'};
 for(const [part,values] of parts)for(const [property,label] of Object.entries(labels)){
  const s=values.get(property);if(s?.value==null||s.value.startsWith('{'))continue;
  const key=part==='root'?property:part+'.'+property;
  if(!out.parameters.some(p=>p.property===key))out.parameters.push({property:key,label:part==='root'?label:part+' · '+label,value:s.value});
 }
 if(notes.length)out.notes=notes;
 return out;
}
const enabled=(context:ButtonContext)=>['Checked','Unchecked'].includes(context.checked||'')&&['Light','Dark'].includes(context.theme);
const interaction=(state:string)=>({Hovered:'Hover',Invalid:'Error',Disable:'Disabled'} as Record<string,string>)[state]||state;

export function resolveCheckBox(catalog:Catalog,context:ButtonContext):ButtonResult {
 const c=catalog.checkbox,state=interaction(context.state);
 if(!c||!enabled(context)||context.variant||!['Default','Hover','Pressed','Error','Disabled'].includes(state))return missing();
 const box=templatePart(c,['CheckBox'],'NormalRectangle'),glyph=templatePart(c,['CheckBox'],'CheckGlyph');
 if(!box||!glyph)return missing();
 const parts:Parts=new Map([['NormalRectangle',box],['CheckGlyph',glyph]]);
 if(!apply(parts,'CheckGlyph',c,['CheckBox','^ /template/ Path']))return missing();
 const suffix:Record<string,string>={Hover:'^:pointerover /template/ Border#NormalRectangle',Pressed:'^:pressed /template/ Border#NormalRectangle',Error:'^.Error /template/ Border#NormalRectangle',Disabled:'^:disabled /template/ Border#NormalRectangle'};
 if(state!=='Default'&&!apply(parts,'NormalRectangle',c,['CheckBox',suffix[state]]))return missing();
 const checked=context.checked==='Checked';
 if(checked){
  if(!apply(parts,'NormalRectangle',c,['CheckBox','^:checked','^ /template/ Border#NormalRectangle']))return missing();
  if(state!=='Default'&&!apply(parts,'NormalRectangle',c,['CheckBox','^:checked',suffix[state]]))return missing();
  if(state==='Disabled'&&!apply(parts,'CheckGlyph',c,['CheckBox','^:checked','^:disabled /template/ Path#CheckGlyph']))return missing();
 }
 const roles:Record<string,string>={'NormalRectangle.Background':'Фон','NormalRectangle.BorderBrush':'Рамка'};
 if(checked)roles['CheckGlyph.Stroke']='Галочка · линия';
 const notes=checked?['В исходном шаблоне CheckGlyph имеет Opacity=0 и не содержит Data; включение галочки требует проверки Avalonia.']:[];
 return result(c,context,parts,roles,rules(c,['CheckBox'])[0]?.source?.url,notes);
}

export function resolveRadioButton(catalog:Catalog,context:ButtonContext):ButtonResult {
 const c=catalog.radio,raw=interaction(context.state),state=raw==='Active'?'Default':raw;
 if(!c||!enabled(context)||context.variant||!['Default','Hover','Focused','Disabled'].includes(state))return missing();
 const parts:Parts=new Map();
 for(const name of ['InnerEllipse','ExtraEllipse','CheckEllipse']){const p=templatePart(c,['RadioButton'],name);if(!p)return missing();parts.set(name,p)}
 if(!apply(parts,'InnerEllipse',c,['RadioButton','^ /template/ Ellipse#InnerEllipse']))return missing();
 const suffix:Record<string,string>={Hover:'^:pointerover /template/ Ellipse#InnerEllipse',Focused:'^:focus /template/ Ellipse#InnerEllipse',Disabled:'^:disabled /template/ Ellipse#InnerEllipse'};
 if(state!=='Default'&&!apply(parts,'InnerEllipse',c,['RadioButton',suffix[state]]))return missing();
 const checked=context.checked==='Checked';
 if(checked){
  if(!apply(parts,'CheckEllipse',c,['RadioButton','^:checked','^ /template/ Ellipse#CheckEllipse'])||!apply(parts,'InnerEllipse',c,['RadioButton','^:checked','^ /template/ Ellipse#InnerEllipse']))return missing();
  if(state!=='Default'&&!apply(parts,'InnerEllipse',c,['RadioButton','^:checked',suffix[state]]))return missing();
  if(state==='Focused'&&!apply(parts,'ExtraEllipse',c,['RadioButton','^:checked','^:focus /template/ Ellipse#ExtraEllipse']))return missing();
  if(state==='Disabled'&&!apply(parts,'CheckEllipse',c,['RadioButton','^:checked','^:disabled /template/ Ellipse#CheckEllipse']))return missing();
 }
 const roles:Record<string,string>={'InnerEllipse.Fill':'Фон круга'};
 if(Number(parts.get('InnerEllipse')?.get('StrokeThickness')?.value)!==0)roles['InnerEllipse.Stroke']='Рамка круга';
 if(checked)roles['CheckEllipse.Fill']='Внутренняя точка';
 if(checked&&state==='Focused')roles['ExtraEllipse.Stroke']='Внешнее кольцо фокуса';
 const notes=checked&&state==='Hover'?['В исходнике Hover ссылается на CheckGlyph, которого нет в шаблоне RadioButton. Показана кисть существующего CheckEllipse; спорное правило не применяется.']:[];
 return result(c,context,parts,roles,rules(c,['RadioButton'])[0]?.source?.url,notes);
}

export function resolveToggleButton(catalog:Catalog,context:ButtonContext):ButtonResult {
 const c=catalog.toggle,state=['Active','Default'].includes(context.state)?'Default':interaction(context.state);
 if(!c||!enabled(context)||!['SlideSwitch','Primary'].includes(context.variant))return missing();
 const parts:Parts=new Map([['root',new Map()]]);
 if(!apply(parts,'root',c,['ToggleButton'])||!apply(parts,'root',c,['ToggleButton.'+context.variant]))return missing();
 if(context.variant==='Primary'){
  if(!['Default','Hover','Pressed','Disabled'].includes(state))return missing();
  const selectors:Record<string,string>={Hover:'^:pointerover /template/ ContentPresenter',Pressed:'^:pressed /template/ ContentPresenter',Disabled:'^:disabled /template/ ContentPresenter'};
  if(state!=='Default'&&!apply(parts,'root',c,['ToggleButton.Primary',selectors[state]]))return missing();
  return result(c,context,parts,{Background:'Фон',Foreground:'Содержимое'},rules(c,['ToggleButton.Primary'])[0]?.source?.url);
 }
 if(!['Default','Disabled'].includes(state))return missing();
 const knob=templatePart(c,['ToggleButton.SlideSwitch'],'Knob');if(!knob)return missing();parts.set('Knob',knob);
 if(!apply(parts,'Knob',c,['ToggleButton.SlideSwitch','^ Border#Knob']))return missing();
 if(state==='Disabled'&&!apply(parts,'root',c,['ToggleButton.SlideSwitch','^:disabled']))return missing();
 if(context.checked==='Checked'){
  if(!apply(parts,'root',c,['ToggleButton.SlideSwitch','^:checked'])||!apply(parts,'Knob',c,['ToggleButton.SlideSwitch','^:checked','^ Border#Knob']))return missing();
  if(state==='Disabled'&&!apply(parts,'root',c,['ToggleButton.SlideSwitch','^:checked','^:disabled']))return missing();
 }
 return result(c,context,parts,{Background:'Дорожка · фон','Knob.Background':'Кружок · фон','Knob.BorderBrush':'Кружок · рамка'},rules(c,['ToggleButton.SlideSwitch'])[0]?.source?.url,['Правило Knob в исходнике записано без /template/. Показаны его точные кисти; применение к шаблону требует проверки Avalonia.']);
}

export function resolveSupported(catalog:Catalog,context:ButtonContext):ButtonResult {
 if(context.component==='CheckBox')return resolveCheckBox(catalog,context);
 if(context.component==='RadioButton')return resolveRadioButton(catalog,context);
 if(context.component==='ToggleButton')return resolveToggleButton(catalog,context);
 return resolveBasic(catalog,context);
}
