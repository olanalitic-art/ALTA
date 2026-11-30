import type {Selection} from './types';
/** Figma bridges messages into the iframe; a browser Window identity is not part
 * of its documented message contract. Validate the data envelope instead. */
export function selectionMessage(data:unknown):Selection|undefined {
 if(!data||typeof data!=='object')return;
 const message=(data as {pluginMessage?:unknown}).pluginMessage;
 if(!message||typeof message!=='object'||(message as {type?:string}).type!=='selection')return;
 const selection=(message as {selection?:Selection}).selection;
 if(!selection||!['empty','multiple','loading','selected','unsupported','error'].includes(selection.status))return;
 if(selection.name!==undefined&&typeof selection.name!=='string')return;
 if(selection.message!==undefined&&typeof selection.message!=='string')return;
 if(selection.context&&(!['component','variant','state','theme'].every(k=>typeof (selection.context as unknown as Record<string,unknown>)[k]==='string')))return;
 if(selection.context?.checked!==undefined&&typeof selection.context.checked!=='string')return;
 if(selection.status==='selected'&&!selection.context)return;
 return selection;
}
