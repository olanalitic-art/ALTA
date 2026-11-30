export type Theme = 'dark' | 'light';
export interface Source { id: string; label: string; local?: boolean; count?: number }
export interface Value { name: string; value: string; hex?: string; warning?: string; actual?: string; source?: string }
export interface PropertyRow { id: string; label: string; layers: string[]; dark?: Value; light?: Value; plain?: string; note?: string }
export interface Inspection { status: 'ready' | 'empty' | 'multiple'; name?: string; nodeType?: string; rows: PropertyRow[]; notes: string[]; sourceEmpty?: boolean }
export interface InspectorState { status:'empty'|'multiple'|'pending'|'loading'|'ready'|'error'; name?:string; nodeType?:string; data?:Inspection; error?:string }
export type InspectorMessage = {type:'sources'; sources:Source[]; selected:string; note?:string} | {type:'state'; state:InspectorState};
