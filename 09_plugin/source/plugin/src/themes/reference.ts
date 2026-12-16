import type {Catalog,ComponentDefinition,Theme} from './types';
export function definitionFor(catalog:Catalog|undefined,component?:string):ComponentDefinition|undefined {
 if(!catalog)return;
 switch(component){case 'Button':return catalog.button;case 'TextBox':return catalog.textbox;case 'CheckBox':return catalog.checkbox;case 'RadioButton':return catalog.radio;case 'ToggleButton':return catalog.toggle;case 'ComboBox':return catalog.combobox;default:return undefined}
}
export function brushReference(component:ComponentDefinition,theme:string,currentKeys:Set<string>){
 return component.brushes.map(brush=>{
  const definition=brush.themes[theme as Theme];
  const declared=brush.usage_status==='declared_family_key_without_reference_in_component_source';
  const preview=brush.usage_status==='preview_only_in_component_source';
  const status=preview?'Только Design Preview':declared?'Объявлена; применение в компоненте не найдено':currentKeys.has(brush.key)?'Используется в текущем результате':'Есть ссылки в исходнике; другой контекст или состояние';
  return {key:brush.key,status,type:definition?.resource_type,color:definition?.resolved_color?.status==='resolved'?definition.resolved_color.value:undefined,expression:definition?.color_expression,opacity:definition?.opacity_expression};
 });
}
