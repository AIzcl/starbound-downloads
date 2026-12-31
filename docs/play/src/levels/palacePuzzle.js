export const glyphNames=['月环','菱星','三叶'];
export const palaceMainMask=63|1024|2048, palaceSecretMask=1023, palaceAllMask=4095;
export const fusionGlyph=(a,b)=>(a+b)%3;
export const palaceNodes={};
for(let s=0;s<2;s++){
 palaceNodes['desk_'+s]={seat:s,bit:1<<s,need:0,kind:'desk'};
 for(let stage=0;stage<2;stage++)for(let glyph=0;glyph<3;glyph++)palaceNodes['seal_'+s+'_'+stage+'_'+glyph]={seat:s,bit:1<<(2+2*stage+s),need:stage?1<<(2+s):1<<(1-s),kind:'seal',stage,glyph};
 for(let glyph=0;glyph<3;glyph++)palaceNodes['proof_'+s+'_'+glyph]={seat:s,bit:1<<(10+s),need:63,kind:'proof',glyph};
 palaceNodes['relic_'+s]={seat:s,bit:1<<(6+s),need:1<<(4+s),kind:'relic'};
 palaceNodes['memory_'+s]={seat:s,bit:1<<(8+s),need:255,kind:'memory'};
}
Object.freeze(palaceNodes);
export const palaceInitial=()=>({epoch:0,bits:0,rev:0,counts:[0,0],clue:null,fragment:null});
export const validPalace=s=>s&&Number.isSafeInteger(s.epoch)&&s.epoch>=0&&Number.isSafeInteger(s.rev)&&s.rev>=0&&Number.isInteger(s.bits)&&s.bits>=0&&s.bits<=palaceAllMask&&Array.isArray(s.counts)&&s.counts.length===2&&s.counts.every(n=>Number.isSafeInteger(n)&&n>=0)&&(s.fragment===null||Number.isInteger(s.fragment)&&s.fragment>=0&&s.fragment<3)&&(s.clue===null||Array.isArray(s.clue)&&s.clue.length===2&&s.clue.every(x=>Number.isInteger(x)&&x>=0&&x<3));
export const palaceCan=(bits,seat,node,solo=false)=>{const n=palaceNodes[node];return !!n&&(solo||n.seat===seat)&&!(bits&n.bit)&&(bits&n.need)===n.need;};

// Construct a message only from the current player's already-received clues.
 // Selecting Send is explicit; the solver never reads the other seat's state.
export function palaceShareMessage(state,seat){
 if(!validPalace(state)||![0,1].includes(seat))return null;
 const parts=[];
 if(state.clue)parts.push((seat===0?'东翼':'西翼')+'铭文：'+state.clue.map(x=>glyphNames[x]).join(' → '));
 if(state.fragment!==null)parts.push('我的星数：'+state.fragment);
 return parts.length?'【密信】'+parts.join('；'):null;
}
