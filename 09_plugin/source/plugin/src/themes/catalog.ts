import type {ButtonContext,ButtonResult,Catalog,Rule,Setter,Theme,ComponentDefinition,FontResource,DirectBrush} from './types';

const record=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const fail=():never=>{throw new Error('Неподдерживаемый формат справочника')};
const brushRoles:Record<string,string>={Background:'Фон',Foreground:'Содержимое',BorderBrush:'Рамка'};
const parameterLabels:Record<string,string>={CornerRadius:'Скругление',Padding:'Отступы',BorderThickness:'Толщина рамки',FontFamily:'Шрифт',FontSize:'Размер шрифта',FontWeight:'Насыщенность',FontStyle:'Начертание',MinWidth:'Минимальная ширина',HorizontalContentAlignment:'Выравнивание',VerticalContentAlignment:'Выравнивание по вертикали'};

/** Accept only the published source schema. Never treat source text as executable code. */
export function parseCatalog(value:unknown):Catalog {
 if(!record(value)||value.schema_version!=='0.2.0'||value.library!=='Alta.Themes'||!Array.isArray(value.components))return fail();
 const dataComponents=parseDataComponents(value);
 const buttons=value.components.filter((c:unknown)=>record(c)&&c.developer_name==='Button');
 if(buttons.length!==1)return fail();
 const textboxes=value.components.filter((c:unknown)=>record(c)&&c.developer_name==='TextBox');
 if(textboxes.length>1)return fail();
 const fonts=fontResources(value.source_files);
 const parse=(raw:Record<string,any>,name:string)=>({...validateComponent(raw,name),fonts});
 const optional=(name:string)=>{const found=value.components.filter((c:unknown)=>record(c)&&c.developer_name===name);if(found.length>1)return fail();return found.length?parse(found[0],name):undefined};
 return {dataComponents,button:parse(buttons[0],'Button'),textbox:textboxes.length?parse(textboxes[0],'TextBox'):undefined,checkbox:optional('CheckBox'),radio:optional('RadioButton'),toggle:optional('ToggleButton'),combobox:optional('ComboBox')};
}

function fontResources(files:unknown):Record<string,FontResource> {
 const result:Record<string,FontResource>=Object.create(null);
 if(!Array.isArray(files))return result;
 for(const file of files){
  if(!record(file)||file.path!=='Alta.Themes/Fonts/Fonts.axaml'||typeof file.content!=='string')continue;
  for(const match of file.content.matchAll(/<FontFamily\b([^>]*)>([^<]+)<\/FontFamily>/g)){
   const key=match[1].match(/\bx:Key\s*=\s*["']([^"']+)["']/)?.[1],uri=match[2].trim();
   if(!key)continue;
   // This exact resource is verified in the bundled source and real Figma.
   // Do not infer an arbitrary font family from a changed asset directory.
   const family=key==='RubikFont'&&uri==='avares://Alta.Themes/Fonts/Rubik'?'Rubik':uri.includes('#')?uri.slice(uri.lastIndexOf('#')+1):'';
   if(family)result[key]={family,uri};
  }
 }
 return result;
}

function validateComponent(button:Record<string,any>,name:string):ComponentDefinition {
 if(!Array.isArray(button.style_rules)||!button.style_rules.length||!Array.isArray(button.brushes)||!button.brushes.length)return fail();
 const selectors=new Set<string>(),chains=new Set<string>();
 for(const r of button.style_rules){
  if(!record(r)||!Array.isArray(r.selector_chain)||!r.selector_chain.length||!r.selector_chain.every((x:unknown)=>typeof x==='string')||!Array.isArray(r.setters))return fail();
  const chain=JSON.stringify(r.selector_chain);chains.add(chain);
  const key=JSON.stringify([r.selector_chain,r.source?.file,r.source?.line]);if(selectors.has(key))return fail();selectors.add(key);
  const properties=new Set<string>();
  for(const s of r.setters){
   if(!record(s)||typeof s.property!=='string'||!(s.value===null||typeof s.value==='string')||properties.has(s.property))return fail();
   properties.add(s.property);
  }
 }
 if(!chains.has(JSON.stringify([name])))return fail();
 if(button.control_templates!==undefined){
  if(!Array.isArray(button.control_templates))return fail();
  let count=0;
  const validXml=(n:unknown,depth=0):boolean=>{
   if(depth>40||++count>5000||!record(n)||typeof n.tag!=='string'||!record(n.attributes)||!Object.values(n.attributes).every(v=>typeof v==='string'))return false;
   return n.children===undefined||(Array.isArray(n.children)&&n.children.every(v=>validXml(v,depth+1)));
  };
  for(const t of button.control_templates)if(!record(t)||!Array.isArray(t.selector_chain)||!t.selector_chain.every((v:unknown)=>typeof v==='string')||!validXml(t.definition))return fail();
 }
 if(button.contextual_style_rules_from_other_repository_files!==undefined){
  if(!Array.isArray(button.contextual_style_rules_from_other_repository_files))return fail();
  for(const r of button.contextual_style_rules_from_other_repository_files){
   if(!record(r)||!Array.isArray(r.selector_chain)||!r.selector_chain.every((v:unknown)=>typeof v==='string')||!Array.isArray(r.setters))return fail();
   if(r.control_theme_context!==undefined&&(!Array.isArray(r.control_theme_context)||!r.control_theme_context.every((v:unknown)=>typeof v==='string')))return fail();
   for(const s of r.setters)if(!record(s)||typeof s.property!=='string'||!(typeof s.value==='string'||s.value===null))return fail();
  }
 }
 const keys=new Set<string>();
 for(const b of button.brushes){
  if(!record(b)||typeof b.key!=='string'||keys.has(b.key)||!record(b.themes))return fail();keys.add(b.key);
  if(b.usage_status!==undefined&&typeof b.usage_status!=='string')return fail();
  for(const theme of ['Light','Dark']){
   const t=b.themes[theme];
   if(t!==undefined&&(!record(t)||typeof t.resource_type!=='string'))return fail();
   if(t?.resolved_color!==undefined&&(!record(t.resolved_color)||typeof t.resolved_color.status!=='string'||(t.resolved_color.value!==undefined&&typeof t.resolved_color.value!=='string')||(t.resolved_color.chain!==undefined&&(!Array.isArray(t.resolved_color.chain)||!t.resolved_color.chain.every((v:unknown)=>typeof v==='string')))))return fail();
   for(const field of ['color_expression','opacity_expression'])if(t?.[field]!==undefined&&t[field]!==null&&typeof t[field]!=='string')return fail();
  }
 }
 return button as unknown as ComponentDefinition;
}

const unmatched=():ButtonResult=>({status:'unmatched',brushes:[],parameters:[],message:'Соответствие не найдено'});
const stateSelectors:Record<string,string>={Hover:'^:pointerover /template/ ContentPresenter',Pressed:'^:pressed /template/ ContentPresenter',Disabled:'^:disabled /template/ ContentPresenter'};

/** Deliberately narrow Button resolver: base → class → explicit state override.
 * Not an Avalonia cascade engine; contextual/combined selectors are not guessed.
 */
export function resolveButton(catalog:Catalog,context:ButtonContext):ButtonResult {
 if(context.component!=='Button'||!['Primary','Secondary','dialog'].includes(context.variant)||!['Default',...Object.keys(stateSelectors)].includes(context.state)||!['Light','Dark'].includes(context.theme))return unmatched();
 const rules=catalog.button.style_rules;
 const find=(chain:string[]):Rule|undefined=>rules.find(r=>JSON.stringify(r.selector_chain)===JSON.stringify(chain));
 const base=find(['Button']),variant=find(['Button.'+context.variant]);
 if(!base||!variant)return unmatched();
 const state=context.state==='Default'?undefined:find(['Button.'+context.variant,stateSelectors[context.state]]);
 if(context.state!=='Default'&&!state)return unmatched();
 const effective=new Map<string,Setter>();
 for(const r of [base,variant,state])for(const s of r?.setters||[])effective.set(s.property,s);
 return describe(catalog.button,context,effective,variant.source?.url);
}

export function describe(component:ComponentDefinition,context:ButtonContext,effective:Map<string,Setter>,source?:string,roles:Record<string,string>=brushRoles):ButtonResult {
 const result:ButtonResult={status:'ready',brushes:[],parameters:[],source};
 for(const [property,label] of Object.entries(roles)){
  const s=effective.get(property);if(!s)continue;
  const key=s.value?.match(/^\{(?:DynamicResource|StaticResource)\s+([^{}\s]+)\}$/)?.[1];
  if(!key)return unmatched();
  const brush=component.brushes.find(b=>b.key===key),definition=brush?.themes[context.theme as Theme];
  if(!definition)return unmatched();
  const color=definition.resolved_color?.status==='resolved'?definition.resolved_color.value:undefined;
  result.brushes.push({property,label,key,color,palette:definition.resolved_color?.chain?.join(' → ')||definition.color_expression||undefined,opacity:definition.opacity_expression||undefined,source:s.source?.url});
 }
 for(const [property,label] of Object.entries(parameterLabels)){
  const setter=effective.get(property)||effective.get('TemplatedControl.'+property);
  if(setter?.value!=null){
   const resource=property==='FontFamily'?setter.value.match(/^\{(?:DynamicResource|StaticResource)\s+([^{}\s]+)\}$/)?.[1]:undefined;
   const font=resource?component.fonts?.[resource]:undefined;
   result.parameters.push({property:setter.property,label,value:font?.family||setter.value,...(font?{resource,expression:setter.value,uri:font.uri}:{})});
  }
 }
 return result.brushes.length?result:unmatched();
}

const textBoxStates:Record<string,string[]>={
 Default:[],
 Hover:['^:pointerover','^:pointerover /template/ Border#PART_BorderElement'],
 Focused:['^:focus','^:focus /template/ Border#PART_BorderElement'],
 Disabled:['^:disabled','^:disabled /template/ Border#PART_BorderElement'],
 Error:['^.Error'],
 ErrorHover:['^.Error','^:pointerover','^:pointerover /template/ Border#PART_BorderElement','^.Error:pointerover /template/ Border#PART_BorderElement'],
 ErrorFocused:['^.Error','^:focus','^:focus /template/ Border#PART_BorderElement','^.Error:focus /template/ Border#PART_BorderElement']
};
// Explicit appearance mappings from the existing AltaIDE/Input family.
// Placeholder/Filled describe content, not extra applied Alta.Themes brushes.
const inputStates:Record<string,string>={Default_Placeholder:'Default',Default_Filled:'Default',Hover_Placeholder:'Hover',Invalid:'Error',Disable:'Disabled',Edit:'Focused',Hover_Invalid:'ErrorHover',Edit_Invalid:'ErrorFocused'};

export function resolveTextBox(catalog:Catalog,context:ButtonContext):ButtonResult {
 const component=catalog.textbox;
 const state=Object.prototype.hasOwnProperty.call(inputStates,context.state)?inputStates[context.state]:context.state;
 if(!component||context.component!=='TextBox'||!['','Default'].includes(context.variant)||!Object.prototype.hasOwnProperty.call(textBoxStates,state)||!['Light','Dark'].includes(context.theme))return unmatched();
 const find=(chain:string[])=>component.style_rules.find(r=>JSON.stringify(r.selector_chain)===JSON.stringify(chain));
 const base=find(['TextBox']);if(!base)return unmatched();
 const effective=new Map<string,Setter>();
 // Only the exact shared typography selector applies to standalone TextBox.
 // EditableBlock and other owner/template contexts are deliberately excluded.
 const typography=component.contextual_style_rules_from_other_repository_files?.filter(r=>JSON.stringify(r.selector_chain)==='["TextBlock, TextBox, AutoCompleteBox"]'&&!r.control_theme_context?.length)||[];
 if(typography.length>1)return unmatched();
 for(const r of [...typography,base])for(const s of r.setters)effective.set(s.property,s);
 for(const selector of textBoxStates[state]){
  const rule=find(['TextBox',selector]);if(!rule)return unmatched();
  for(const s of rule.setters)effective.set(s.property,s);
 }
 return describe(component,context,effective,base.source?.url,{Background:'Фон поля',Foreground:'Основной текст',BorderBrush:'Рамка'});
}

export function resolveComponent(catalog:Catalog,context:ButtonContext):ButtonResult {
 return context.component==='TextBox'?resolveTextBox(catalog,context):resolveButton(catalog,context);
}


function parseDataComponents(catalog: Record<string, any>): import('./types').DataComponent[] {
 const entries = catalog.data_component_mappings;
 if (entries === undefined) return [];
 if (!Array.isArray(entries)) return fail();
 const names = new Set<string>();
 const components = new Set<string>();
 return entries.map(mapping => {
  if (!record(mapping) || typeof mapping.name !== 'string' || !Array.isArray(mapping.figma_names)
      || !mapping.figma_names.length || !record(mapping.states) || components.has(mapping.name)) return fail();
  components.add(mapping.name);
  for (const name of mapping.figma_names) {
   if (typeof name !== 'string' || !name.trim() || names.has(name.trim().toLowerCase())) return fail();
   names.add(name.trim().toLowerCase());
  }
  const matches = catalog.components.filter((component: any) => component?.developer_name === mapping.name);
  if (matches.length !== 1) return fail();
  const definition = validateComponent(matches[0], mapping.name);
  const states = Object.create(null);
  for (const [state, chains] of Object.entries(mapping.states)) {
   if (!Array.isArray(chains) || !chains.length) return fail();
   for (const chain of chains) {
    if (!Array.isArray(chain) || !chain.length || !chain.every(value => typeof value === 'string')
        || definition.style_rules.filter(rule => JSON.stringify(rule.selector_chain) === JSON.stringify(chain)).length !== 1) return fail();
   }
   states[state.toLowerCase()] = chains;
  }
  const directStates: Record<string, DirectBrush[]> = Object.create(null);
  const direct = mapping.direct_states;
  if (direct !== undefined && !record(direct)) return fail();
  for (const [state, bindings] of Object.entries(direct ?? {})) {
   const key = state.toLowerCase();
   if (!state.trim() || states[key] || directStates[key] || !Array.isArray(bindings) || !bindings.length) return fail();
   const properties = new Set<string>();
   directStates[key] = bindings.map(binding => {
    if (!record(binding) || (typeof binding.property !== 'string' || !Object.prototype.hasOwnProperty.call(brushRoles, binding.property))
        || properties.has(binding.property) || typeof binding.brush_key !== 'string'
        || typeof binding.resource_component !== 'string') return fail();
    const owners = catalog.components.filter((component: any) => component?.developer_name === binding.resource_component);
    if (owners.length !== 1) return fail();
    const brush = validateComponent(owners[0], binding.resource_component).brushes.find(brush => brush.key === binding.brush_key);
    if (!brush?.themes.Light || !brush.themes.Dark) return fail();
    properties.add(binding.property);
    return {property:binding.property, brush};
   });
  }
  if (!Object.keys(states).length && !Object.keys(directStates).length) return fail();
  return {name:mapping.name, figmaNames:mapping.figma_names.map((name:string) => name.trim().toLowerCase()), states, directStates, definition};
 });
}

export function findDataComponent(catalog: Catalog | undefined, context: ButtonContext | undefined) {
 if (!context || context.component) return undefined;
 const matches = catalog?.dataComponents?.filter(component =>
  context.names?.some(name => component.figmaNames.includes(name.trim().toLowerCase())));
 return matches?.length === 1 ? matches[0] : undefined;
}

export function resolveDataComponent(component: import('./types').DataComponent, context: ButtonContext): ButtonResult {
 if (!['Light', 'Dark'].includes(context.theme)) return unmatched();
 const state = context.state.toLowerCase();
 const effective = new Map<string, Setter>();
 const direct = component.directStates[state];
 if (direct) {
  for (const {property, brush} of direct) {
   effective.set(property, {property, value:`{DynamicResource ${brush.key}}`});
  }
  const result = describe({...component.definition, brushes:direct.map(binding => binding.brush)}, context, effective);
  if (result.status === 'ready') {
   const assignment = result.brushes.length === 1
    ? 'назначение кисти в Alta.Themes не было задано. Его внесли вручную в справочник плагина.'
    : 'назначения кистей в Alta.Themes не были заданы. Их внесли вручную в справочник плагина.';
   result.notes = [`Для состояния ${context.state} компонента ${component.name} ${assignment}`];
  }
  return result;
 }
 const chains = component.states[state];
 if (!chains) return unmatched();
 let source: string | undefined;
 for (const chain of chains) {
  const rule = component.definition.style_rules.find(rule => JSON.stringify(rule.selector_chain) === JSON.stringify(chain));
  if (!rule) return unmatched();
  source ??= rule.source?.url;
  for (const setter of rule.setters) effective.set(setter.property, setter);
 }
 const result = describe(component.definition, context, effective, source, {
  Background: 'Фон', BorderBrush: 'Рамка', Foreground: 'Текст · свойство Foreground',
 });
 return result;
}
