export const mirrorRounds=Object.freeze([
 {stage:0,guide:0,explorer:1,dial:'lens_a',edge:'a_edge',options:{0:'a_rune_0',1:'a_far',2:'a_rune_2'},symbols:{0:'月牙',1:'菱星',2:'三角'}},
 {stage:1,guide:1,explorer:0,dial:'lens_b',edge:'b_edge',options:{0:'b_far',1:'b_rune_1',3:'b_rune_3'},symbols:{0:'三角',1:'月牙',3:'菱星'}},
 {stage:3,guide:1,explorer:0,dial:'lens_c',edge:'c_edge',options:{0:'c_rune_0',2:'c_rune_2',3:'c_far'},symbols:{0:'菱星',2:'三角',3:'月牙'}}
]);
export const mirrorInitial=()=>({stage:0,mask:0,views:[3,0],epoch:0,targets:[1,0,3],counts:[0,0],rev:0});
export const validMirrorPuzzle=s=>s&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=5&&Number.isInteger(s.mask)&&s.mask>=0&&s.mask<=3&&Number.isInteger(s.epoch)&&s.epoch>=0&&Array.isArray(s.views)&&s.views.length===2&&s.views.every(v=>Number.isInteger(v)&&v>=0&&v<4)&&Array.isArray(s.targets)&&s.targets.length===3&&s.targets.every((v,i)=>Object.hasOwn(mirrorRounds[i].options,v))&&Array.isArray(s.counts)&&s.counts.length===2&&s.counts.every(v=>Number.isSafeInteger(v)&&v>=0)&&Number.isSafeInteger(s.rev)&&s.rev>=0;
