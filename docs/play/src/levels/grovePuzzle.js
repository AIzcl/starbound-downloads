export const groveNodes=Object.freeze({root_w:{seat:0,bit:1,need:0},root_e:{seat:1,bit:2,need:0},dew_w:{seat:0,bit:4,need:2},dew_e:{seat:1,bit:8,need:1}});
export const groveInitial=()=>({bits:0,epoch:0,rev:0,counts:[0,0]});
export const validGrove=s=>s&&Number.isInteger(s.bits)&&s.bits>=0&&s.bits<=15&&Number.isSafeInteger(s.epoch)&&s.epoch>=0&&Number.isSafeInteger(s.rev)&&s.rev>=0&&Array.isArray(s.counts)&&s.counts.length===2&&s.counts.every(n=>Number.isSafeInteger(n)&&n>=0);
export const groveCan=(bits,seat,node,solo=false)=>{const r=groveNodes[node];return !!r&&(solo||r.seat===seat)&&!(bits&r.bit)&&(bits&r.need)===r.need;};
