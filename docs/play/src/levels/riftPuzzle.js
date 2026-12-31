// Two independent optical routes. Targets are transmitted only to the other
// seat; neither player's private snapshot contains their own solution.
export const riftSpec=Object.freeze([
 Object.freeze({dial:'rift_dial_0',edge:'rift_edge_0',options:{0:'rift_rune_0_0',3:'rift_rune_0_3'},labels:{0:'月环',3:'羽叶'}}),
 Object.freeze({dial:'rift_dial_1',edge:'rift_edge_1',options:{1:'rift_rune_1_1',2:'rift_rune_1_2'},labels:{1:'羽叶',2:'月环'}})
]);
export const RIFT_MAIN=15,RIFT_RELICS=48,RIFT_SECRET=240;
export const bit=(seat,kind)=>1<<(seat+({read:0,cross:2,relic:4,memory:6}[kind]));
export const riftInitial=()=>({epoch:0,rev:0,bits:0,views:[1,3],selected:[-1,-1],counts:[0,0],clue:null});
export const riftValid=s=>!!(s&&Number.isSafeInteger(s.epoch)&&s.epoch>=0&&Number.isSafeInteger(s.rev)&&s.rev>=0&&Number.isInteger(s.bits)&&s.bits>=0&&s.bits<=255&&Array.isArray(s.views)&&s.views.length===2&&s.views.every(v=>Number.isInteger(v)&&v>=0&&v<=3)&&Array.isArray(s.selected)&&s.selected.length===2&&s.selected.every((v,i)=>v===-1||Object.hasOwn(riftSpec[i].options,v))&&s.selected.every((v,i)=>(v!==-1)===!!(s.bits&bit(i,'cross')))&&Array.isArray(s.counts)&&s.counts.length===2&&s.counts.every(v=>Number.isSafeInteger(v)&&v>=0)&&(s.clue===null||Number.isInteger(s.clue)&&s.clue>=0&&s.clue<=3));
export function riftNode(node){
 for(let i=0;i<2;i++){
  const r=riftSpec[i];
  if(node===r.dial)return {seat:i,kind:'dial'};
  for(const [v,id] of Object.entries(r.options))if(node===id)return {seat:i,kind:'cross',v:Number(v)};
  if(node==='rift_relic_'+i)return {seat:i,kind:'relic'};
  if(node==='rift_memory_'+i)return {seat:i,kind:'memory'};
 }
 return null;
}
export function riftCan(s,node,seat,action='use',solo=false){
 const n=riftNode(node);if(!n||!solo&&n.seat!==seat)return false;const i=n.seat,j=1-i;
 if(n.kind==='dial'){
  if(!(s.bits&bit(i,'read')))return action==='use';
  return !(s.bits&bit(j,'cross'))&&['use','left'].includes(action);
 }
 if(action!=='use')return false;
 if(n.kind==='cross')return !!(s.bits&bit(j,'read'))&&!(s.bits&bit(i,'cross'))&&s.views[i]===n.v;
 if(n.kind==='relic')return !!(s.bits&bit(i,'cross'))&&!(s.bits&bit(i,'relic'));
 return (s.bits&(RIFT_MAIN|RIFT_RELICS))===(RIFT_MAIN|RIFT_RELICS)&&!(s.bits&bit(i,'memory'));
}
