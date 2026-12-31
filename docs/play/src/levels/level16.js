import {buildMirrorRavine} from '../art/mirrorRavine.js';
import {goalAltar} from '../core/props.js';
import {mirrorRounds} from './mirrorPuzzle.js';
import {sound} from '../audio.js';
// Phase is authoritative in multiplayer; camera view is per CLIENT. The three
// seam displacements are k*(sx,1,sz) + a single horizontal unit, not teleport
// links with arbitrary screen positions. Recovery staircases are separate.
export const mirrorSpec=Object.freeze({initialViews:[3,0],targets:[['lens_a','a_edge'],['b_edge','lens_b'],['swap_a','swap_b'],['c_edge','lens_c'],['summit_control','east_base'],[null,null]],alignViews:[1,0,3],seams:[['a_edge','a_far',1],['b_edge','b_far',0],['c_edge','c_far',3]]});
const signs=[{sx:1,sz:1},{sx:-1,sz:1},{sx:-1,sz:-1},{sx:1,sz:-1}];
export const level16={
 id:16,title:'第十六章 · 镜渊回廊',subtitle:'The Ravine of Two Reflections',description:'每个人都能看见另一人看不见的道路。让旅伴转动镜面，在高处交换身份，再重新学会并肩。',
 hint:'镜盘守护者看见目标石印，探路者在不同观察角度看见候选石印。沟通后共同选择匹配的道路。双方确认双生镜后交换角色，最后一起登上月门。',interior:true,
 theme:{masonry:'star',refined:true,shadow:0x345b70,skyTop:'#7295a2',skyBottom:'#ecdfbb',accent:'#e5eab6',haze:'#a7c5b9',hazeAmount:.26,breeze:.28},ambientFreq:138.59,ambientMode:'dorian',
 build(b){
 const pal=(n,t,l,s,k)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k});const p={stone:pal('stone',0xb6c3a9,0x879f91,0x64857c,0x4d6c68),ivory:pal('ivory',0xffedc9,0xd6c5a7,0x9eb5b2,0x657d83),gold:pal('gold',0xffdca1,0xd9b47a,0xa89169,0x8a735b),teal:pal('teal',0xbbede0,0x75bbb1,0x558f8b,0x48716f)};
 let mode=false,stage=0,mask=0,views=[3,0],view=3,soloView=3,chosen=[1,0,3],localSeat=0;
 const g=b.graph;g.autoLink=false;const t=b.terrain({name:'Continuous terraced ravine route',palette:'ivory',baseY:-2.1});
 const cells=new Map(),key=(x,y,z)=>[x,y,z].join(','),at=(x,y,z)=>cells.get(key(x,y,z)),cell=(x,y,z,id=key(x,y,z),palette='ivory')=>{t.cell(x,y,z,{id,palette});cells.set(key(x,y,z),id);return id;};
 for(let x=-5;x<=5;x++)for(let z=3;z<=5;z++)if(Math.abs(x)<5||z===3||z===4)cell(x,0,z,x===0&&z===5?'start':key(x,0,z));
 for(let z=0;z<=2;z++)for(let x=-1;x<=1;x++)cell(x,0,z,key(x,0,z),'stone');
 for(let d of [-1,1])for(let z=-1;z<=2;z++)cell(4*d,0,z,z===-1?(d<0?'b_edge':'a_edge'):z===0&&d<0?'lens_a':key(4*d,0,z),z===-1?'teal':'ivory');
 for(const [k,id] of cells){let [x,y,z]=k.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1]]){const n=at(x+dx,y,z+dz);if(n)g.link(id,n);}}
 for(let d of [-1,1]){const x=d*2;cell(x,2,2,d<0?'b_far':'a_far','teal');cell(x,2,1,d<0?'west_mid':'lens_b',d<0?'ivory':'gold');cell(x,2,0,d<0?'swap_a':'swap_b','gold');cell(x,2,-1,d<0?'c_edge':'east_base','teal');if(d>0){cell(3,2,-1,'lens_c','teal');g.link('east_base','lens_c');}
  g.rule([d<0?'b_far':'a_far',d<0?'west_mid':'lens_b'],()=>!mode||stage>=(d<0?2:1));g.chain([d<0?'west_mid':'lens_b',d<0?'swap_a':'swap_b',d<0?'c_edge':'east_base']);
 }

 const viewMatch=n=>view===n;
 g.rule(['a_edge','a_far'],()=>(mode||stage>=1)&&viewMatch(1));g.rule(['b_edge','b_far'],()=>(mode&&stage>=1||stage>=2)&&viewMatch(0));
 g.rule(['c_edge','c_far'],()=>(mode&&stage>=3||stage>=4)&&viewMatch(3));
 // Walkable outer recovery stairs open AFTER the identity swap. Solo training
 // permits the east return earlier without bypassing the west illusion seam.
 const gateGroups=[];
 const mesh=(h,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);h.add(o);return o;},box=(h,m,x,y,z,w,H,d)=>mesh(h,new THREE.BoxGeometry(w,H,d),m,x,y,z);
 const gate=(x,y,z)=>{const h=new THREE.Group();h.name='Mirror stair lock';h.position.set(x,y,z);b.group.add(h);for(let i=-1;i<=1;i++)box(h,p.gold,i*.3,.37,0,.06,.74,.13);box(h,p.ivory,0,.76,0,.88,.08,.16);gateGroups.push(h);return h;};
 for(const d of [-1,1]){
  const i=d<0?0:1,st=t.stairs(d*5,2,1,'z+',2,{id:'mirror_return_'+i,palette:'stone'});g.rule([at(d*5,0,3),st[1]],()=>stage>=3||!mode&&stage>=2&&d>0);gate(d*5,0,2.5);
  const top=cell(d*5,2,0,'mirror_return_top_'+i,'stone'),a=cell(d*4,2,0,'mirror_return_a_'+i,'stone'),n=cell(d*3,2,0,'mirror_return_b_'+i,'stone');g.chain([st[0],top,a,n,d<0?'swap_a':'swap_b']);
 }
 // Summit stair physically joins the east terrace to the high shrine, opened
 // by the new Lantern's final action; the final altar cannot be reached early.
 const stair=t.stairs(2,4,-3,'z+',2,{id:'summit_stair',palette:'ivory'});g.rule(['east_base',stair[1]],()=>stage>=5);gate(2,2,-1.5);
 cell(1,4,-3,'c_far','teal');cell(1,4,-4,'summit_control','gold');cell(0,4,-4,'goal','gold');
 g.link(stair[0],'c_far');g.rule(['c_far','summit_control'],()=>!mode||stage>=4);g.rule(['summit_control','goal'],()=>stage>=5);gate(.5,4,-4);
 // Six additional real landings with hinged exit slabs. The path graph
 // remains closed until both a matching seal and a completed hinge motion.
 const folds=[];
 const alt=[
 [0,0,'a_rune_0',[6,2,2],[6,2,1],[[6,2,0]],'mirror_return_top_1'],
 [0,2,'a_rune_2',[2,2,-4],[3,2,-4],[[3,2,-3],[3,2,-2]],'lens_c'],
 [1,1,'b_rune_1',[-6,2,2],[-6,2,1],[[-6,2,0]],'mirror_return_top_0'],
 [1,3,'b_rune_3',[-2,2,-4],[-3,2,-4],[[-3,2,-3],[-3,2,-2],[-3,2,-1]],'c_edge'],
 [2,0,'c_rune_0',[0,4,2],[0,4,1],[[0,5,0,'z+'],[0,5,-1],[0,5,-2,'z-'],[0,4,-3]],'c_far'],
 [2,2,'c_rune_2',[-4,4,-4],[-4,4,-3],[[-3,4,-3],[-2,4,-3],[-1,4,-3],[0,4,-3]],'c_far']
 ];
 const elevated=(x,y,z,id,palette='ivory')=>{const k=key(x,y,z);if(cells.has(k))return cells.get(k);t.cell(x,y,z,{id,palette,full:false});cells.set(k,id);return id;};
 for(const [i,v,id,loc,hinge,path,end] of alt){
   elevated(...loc,id,'teal');const r=mirrorRounds[i],min=r.stage+1;
   g.rule([r.edge,id],()=>mode&&stage>=r.stage&&viewMatch(v));
   const foldId=id+'_fold',tile=b.wallTile(...hinge,new THREE.Vector3(0,1,0),{id:foldId,pal:p.stone,inlayPal:p.gold});
   const dx=hinge[0]-loc[0],dz=hinge[2]-loc[2],f={i,v,id,tile,angle:Math.PI/2,ready:false,axis:dx?'z':'x',sign:dx||-dz,min};
   const pose=()=>{const a=f.angle,c=Math.cos(a);tile.object.rotation[f.axis]=a*f.sign;tile.object.position.set(hinge[0]+dx*(c-1)*.5,hinge[1]+Math.sin(a)*.5,hinge[2]+dz*(c-1)*.5);};f.pose=pose;pose();folds.push(f);
   const route=path.map(([x,y,z,dir],j)=>dir?t.stairs(x,y,z,dir,1,{id:id+'_up_'+j,palette:'ivory'})[0]:elevated(x,y,z,id+'_path_'+j));
   g.rule([id,foldId],()=>f.ready);g.rule([foldId,route[0]],()=>f.ready);g.chain([...route,end]);
 }
 let lastFoldTime=null;
 b.animators.push(time=>{const dt=lastFoldTime===null?0:Math.min(.1,Math.max(0,time-lastFoldTime));lastFoldTime=time;
  for(const f of folds){const opening=mode&&stage>=f.min&&chosen[f.i]===f.v,target=opening?0:Math.PI/2;f.angle+=Math.sign(target-f.angle)*Math.min(Math.abs(target-f.angle),dt*2.9);f.pose();const rd=opening&&f.angle<.035;if(f.ready!==rd){f.ready=rd;g.refresh();}}
 });
 buildMirrorRavine(b,p);

 const blue=new THREE.MeshBasicMaterial({color:0x83e8db}),amber=new THREE.MeshBasicMaterial({color:0xffd593});
 const dialObjects=[];
 for(const [id,x,y,z,m] of [['lens_a',-4,0,0,blue],['lens_b',2,2,1,amber],['swap_a',-2,2,0,amber],['swap_b',2,2,0,blue],['lens_c',3,2,-1,blue],['summit_control',1,4,-4,amber]]){
  mesh(b.group,new THREE.RingGeometry(.30,.4,48).rotateX(-Math.PI/2),m,x,y+.018,z);
  // Side-mounted small reflective crystal, leave actual walking tile clear.
  const gp=new THREE.Group();gp.position.set(x,y,z);b.group.add(gp);const side=x<0?-1:1;
  box(gp,p.stone,side*.46,.13,-.35,.24,.26,.30);let jewel=mesh(gp,new THREE.OctahedronGeometry(.15),m,side*.46,.55,-.35);const hoop=mesh(gp,new THREE.TorusGeometry(.21,.022,8,36),p.gold,side*.46,.55,-.35);dialObjects.push({id,jewel,hoop});
 }
 const seamGlyphs=[];
 for(const [a,c,v] of mirrorSpec.seams){for(const id of [a,c]){const pos=g.pos(id);let q=mesh(b.group,new THREE.RingGeometry(.32,.37,40).rotateX(-Math.PI/2),blue,pos.x,pos.y+.024,pos.z);q.material=blue.clone();seamGlyphs.push({q,id,v});}}
 const altar=goalAltar({gem:0xffe6ae,pal:p.gold,halo:0xa8e7d8});b.decor(altar,{x:0,y:4,z:-4,w:.8,h:1.7,d:.8,name:'moonlit mirror gate',soft:true});
 const runeMarks=[];
 for(let i=0;i<mirrorRounds.length;i++){const round=mirrorRounds[i];for(const [sv,id] of Object.entries(round.options)){const v=Number(sv),pos=g.pos(id),symbol=round.symbols[v],grp=new THREE.Group();grp.position.copy(pos);grp.position.y+=.039;b.group.add(grp);
   const mat=new THREE.MeshBasicMaterial({color:0xcfe7c6,side:THREE.DoubleSide,depthWrite:false});
   if(symbol==='月牙'){const shape=new THREE.Shape();shape.absarc(0,0,.24,-Math.PI*.75,Math.PI*.75,false);shape.absarc(.12,0,.24,Math.PI*.75,-Math.PI*.75,true);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat);m.rotation.x=-Math.PI/2;grp.add(m);}
   else {const m=new THREE.Mesh(new THREE.RingGeometry(.16,.25,symbol==='三角'?3:4),mat);m.rotation.x=-Math.PI/2;grp.add(m);}
   runeMarks.push({i,v,grp,mat});
 }}
 function refresh(){gateGroups[0].visible=stage<3;gateGroups[1].visible=stage<3&&(mode||stage<2);gateGroups[2].visible=stage<5;gateGroups[3].visible=stage<5;for(const {q,v} of seamGlyphs){let min=v===1?1:v===0?2:4;q.material.color.setHex((mode?stage>=min-1:stage>=min)&&view===v?0x8ff5d5:0xceba8f);q.visible=mode?stage>=min-1:stage>=min;}
 for(const m of runeMarks){const r=mirrorRounds[m.i];m.grp.visible=mode&&stage>=r.stage&&localSeat===r.explorer&&view===m.v;m.mat.color.setHex(stage>r.stage&&chosen[m.i]===m.v?0xffdfa0:0xbdebe2);}
 for(const f of folds){if(!(mode&&stage>=f.min&&chosen[f.i]===f.v))f.ready=false;}g.refresh();}
 function set(s,m,v,target=chosen,seat=localSeat){if(!Number.isInteger(s)||s<0||s>5||!Number.isInteger(m)||m<0||m>3||!Array.isArray(v)||v.length!==2||v.some(x=>!Number.isInteger(x)||x<0||x>3))return false;if(stage===s&&mask===m&&views[0]===v[0]&&views[1]===v[1]&&chosen.every((x,i)=>x===target[i])&&seat===localSeat)return true;stage=s;mask=m;views=v.slice();chosen=target.slice();localSeat=seat;refresh();return true;}
 const targets=()=>mirrorSpec.targets[stage];
 const canUse=(node,seat=0)=>{if(stage>=5)return false;if(!mode)return stage===2?node===(mask===0?'swap_a':'swap_b'):node===['lens_a','lens_b',null,'lens_c','summit_control'][stage];
  const r=mirrorRounds.find(x=>x.stage===stage);if(r)return seat===r.guide?node===r.dial:seat===r.explorer&&node===r.options[view];return seat===0&&stage===4&&node==='summit_control'||stage===2&&node===['swap_a','swap_b'][seat];};
 function solo(node){if(mode||!canUse(node))return false;
  if(stage===0){soloView=1;set(1,0,[3,1]);}
  else if(stage===1){soloView=0;set(2,0,[0,1]);}
  else if(stage===2&&mask===0){set(2,1,[0,1]);}
  else if(stage===2){soloView=1;set(3,0,[1,0]);}
  else if(stage===3){soloView=3;set(4,0,[3,0]);}
  else set(5,0,[3,0]);
  sound.playToggle(true);return true;}
 b.animators.push(time=>{for(const {id,jewel,hoop} of dialObjects){jewel.rotation.y=time*.68;jewel.position.y=.55+Math.sin(time*1.8)*.035;hoop.rotation.y=time*.37+(id==='lens_c'?1.2:0);}});
 refresh();
 return {startNodeId:'start',goalNodeId:'goal',rotatable:false,independentViews:true,frame:{floorY:-2.1,padding:1.08,sceneryMargin:1.12,headroom:2.75},
 setMirrorCoop(active,s=0,m=0,v=[3,0],target=[1,0,3],seat=0){if(mode===active&&(!active||stage===s&&mask===m&&views.every((x,i)=>x===v[i])&&chosen.every((x,i)=>x===target[i])&&seat===localSeat))return;mode=active;if(active){set(s,m,v,target,seat);refresh();}else {soloView=view<0?0:view;mask=0;refresh();}},
 setMirrorView(v){if(view!==v){view=v;refresh();}},mirrorDesiredView:seat=>mode?views[seat]:soloView,mirrorViewSigns:seat=>signs[views[seat]]||signs[0],
 mirrorCanUse:canUse,useSoloMirror:solo,mirrorState:()=>({mode:mode?'coop':'solo',stage,mask,views:views.slice(),view,chosen:chosen.slice(),folds:folds.map(f=>({id:f.id,ready:f.ready,angle:f.angle})),roles:stage>=3?[1,0]:[0,1],next:targets(),soloView}),puzzleState:()=>[stage,mask,views.slice(),view]};
 }};
