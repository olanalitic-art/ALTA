export type Theme = 'Light' | 'Dark';
export interface ButtonContext { component:string; variant:string; state:string; theme:string;checked?:string; names?:string[] }
export interface Selection {
 status:'empty'|'multiple'|'loading'|'selected'|'unsupported'|'error';
 name?:string; context?:ButtonContext; message?:string;
 figmaColors?:Record<string,string>;
}
export interface Source { url?:string; file?:string; line?:number }
export interface Setter { property:string; value:string|null; source?:Source }
export interface Rule { selector_chain:string[]; setters:Setter[]; source?:Source;control_theme_context?:string[] }
export interface BrushTheme {
 resource_type:string; color_expression?:string|null; opacity_expression?:string|null;
 resolved_color?:{status:string;value?:string;chain?:string[]};
}
export interface Brush {key:string; themes:Partial<Record<Theme,BrushTheme>>;usage_status?:string}
export interface FontResource {family:string;uri:string;expression?:string}
export interface XmlNode {tag:string;attributes:Record<string,string>;children?:XmlNode[]}
export interface ComponentDefinition {style_rules:Rule[];brushes:Brush[];fonts?:Record<string,FontResource>;contextual_style_rules_from_other_repository_files?:Rule[];control_templates?:{selector_chain:string[];definition:XmlNode;source?:Source}[]}
export interface DirectBrush {property:string; brush:Brush}
export interface DataComponent { name:string; figmaNames:string[]; states:Record<string,string[][]>; directStates:Record<string,DirectBrush[]>; definition:ComponentDefinition }
export interface Catalog { dataComponents?:DataComponent[]; button:ComponentDefinition;textbox?:ComponentDefinition;checkbox?:ComponentDefinition;radio?:ComponentDefinition;toggle?:ComponentDefinition; combobox?:ComponentDefinition }
export interface BrushRow {property:string;label:string;key:string;color?:string;palette?:string;opacity?:string;source?:string}
export interface ParameterRow {property:string;label:string;value:string;resource?:string;expression?:string;uri?:string}
export interface ButtonResult {status:'ready'|'unmatched';brushes:BrushRow[];parameters:ParameterRow[];message?:string;source?:string;notes?:string[]}
export type ThemesMessage = {type:'selection';selection:Selection};
