import {PATTERNS} from './renderer.js?v=24p1';
// One catalogue for the training top and windbreaker. Football keeps its full catalogue.
export const JACKET_PATTERNS=Object.freeze(PATTERNS.filter(p=>!p.kitOnly&&!['none','fade-lines'].includes(p.id)));
export function isJacketPattern(id){return JACKET_PATTERNS.some(p=>p.id===id);}
export function jacketPatternAsset(id,{preview=false,extra=false}={}){
  if(!isJacketPattern(id))throw new Error('Unknown jacket pattern');
  return 'assets/training/'+(preview?'preview/':'')+'patterns/'+id+(extra?'-extra':'')+'.png?v=23w1';
}
