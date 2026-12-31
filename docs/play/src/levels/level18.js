import {batchStaticArt} from '../art/staticBatch.js';
import {makeLetter} from '../art/letterProp.js';
import {palaceGlyph} from '../art/letterPalace.js';
import {buildPalaceInterior} from '../art/palaceInterior.js';
import {palaceNodes,palaceCan,palaceInitial,palaceMainMask,fusionGlyph} from './palacePuzzle.js';
import {goalAltar} from '../core/props.js';
import {sound} from '../audio.js';
export const level18={id:18,title:'第十八章 · 无寄之宫',subtitle:'Palace of Unsent Letters',description:'一座三层的旧王宫，收藏着无法送达的信。穿过柱廊和双翼信室，借旅伴的密语登上回廊，再把两人的星数合为一个答案。',hint:'分别查阅信台，相互交换铭文顺序；登上各自的阶梯寻找第二枚印记。边厅遗物可开启地下藏书室。最后在顶层合计两人的星数并取除以三的余数。楼层随当前角色自动剖开。',interior:true,theme:{masonry:'stone',refined:true,shadow:0x304357,skyTop:'#446879',skyBottom:'#b0b8b1',accent:'#f3d6a1',haze:'#8092a4',hazeAmount:.16,breeze:.12},ambientFreq:130.81,ambientMode:'lydian',
 build(b,ctx){
 const pal=(n,t,l,s,k)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k}),p={ivory:pal('letterivory',0xf6ead5,0xc4b199,0x998488,0x685e71),blue:pal('letterblue',0xa1c2bb,0x598888,0x3e656c,0x2a5058),gold:pal('lettergold',0xf7dfa0,0xc6a16f,0x8f6c58,0x665c5b),rose:pal('letterrose',0xecc1a8,0xb77f83,0x77596b,0x634a63)};
 let coop=false,s=palaceInitial(),targets=[[1,0],[2,1]];
 const g=b.graph;g.autoLink=false;
 const layers=[0,1,2].map(i=>{let q=new THREE.Group();q.name=['Arrival and archive','Scriptorium and grand gallery','Roof observatory'][i];b.group.add(q);return q;});
 const nodeLayer=new Map(),lookup=new Map(),slabs=[],stairs=[],pickGeo=new THREE.BoxGeometry(.96,.18,.96),pickMat=new THREE.MeshBasicMaterial({visible:false});
 const key=(f,x,z)=>f+':'+x+','+z;
 function cell(f,x,z,id=key(f,x,z)){
  const k=key(f,x,z);if(lookup.has(k))throw Error('Overlapping palace cell '+k);
  lookup.set(k,id);g.addNode(id,new THREE.Vector3(x,3*f,z));nodeLayer.set(id,f);
  const hit=new THREE.Mesh(pickGeo,pickMat);hit.position.set(x,3*f-.09,z);hit.visible=false;hit.userData={tileId:id,walkable:true};layers[f].add(hit);b.pickers.push({object:hit,kind:'tile',ref:hit,act:0});return id;
 }
 function at(f,x,z){const id=lookup.get(key(f,x,z));if(!id)throw Error('Missing palace cell '+key(f,x,z));return id;}
 function room(f,x0,x1,z0,z1,ids={},style='ivory'){
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)cell(f,x,z,ids[x+','+z]||key(f,x,z));
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){if(x<x1)g.link(at(f,x,z),at(f,x+1,z));if(z<z1)g.link(at(f,x,z),at(f,x,z+1));}
  slabs.push({f,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0+1,d:z1-z0+1,style});
 }
 const gates=[];
 function link(a,c,mask=0){if(mask){g.rule([a,c],()=> (s.bits&mask)===mask);const x=g.pos(a),z=g.pos(c);gates.push({pos:x.clone().lerp(z,.5),angle:Math.abs(x.x-z.x)>.4?Math.PI/2:0,mask,f:Math.floor(Math.min(x.y,z.y)/3)});}else g.link(a,c);}
 function flight(f,x,topZ,dir,id,bottom,top,mask=0){
  // Stair terrain is physically supported by masonry; the graph uses true
  // per-tread footfall data. The staircase is visible from the story below.
  const terrain=b.terrain({name:id,palette:'letterivory',grounded:false,parent:layers[f]});
  const steps=terrain.stairs(x,(f+1)*3,topZ,dir,3,{id,steps:5,palette:'letterivory'});
  for(const n of steps)nodeLayer.set(n,f);
  link(bottom,steps[2],mask);link(steps[0],top);
  stairs.push({f,x,topZ,dir});
 }
 room(0,-2,2,4,6,{'0,6':'start'},'lobby');
 for(const seat of [0,1]){
  const d=seat?1:-1,x=d*5;
  room(0,x-1,x+1,4,6,{[x+',5']:'desk_'+seat},seat?'rose':'teal');
  room(0,d*3,d*3,5,5,{},'ivory');
  link(at(0,d*2,5),at(0,d*3,5));link(at(0,d*3,5),at(0,d*4,5));
  room(0,x,x,3,3,{[x+',3']:'wing_entry_'+seat},'ivory');
  link(at(0,x,4),'wing_entry_'+seat);
  const seal={};for(let i=0;i<3;i++)seal[(x+(i-1)*d)+',0']='seal_'+seat+'_0_'+i;
  room(0,x-1,x+1,0,2,seal,seat?'rose':'teal');
  link('wing_entry_'+seat,at(0,x,2),1<<(1-seat));
  const second={[x+',-4']:'wing_inner_'+seat};for(let i=0;i<3;i++)second[(x+(i-1)*d)+',-6']='seal_'+seat+'_1_'+i;
  room(1,x-1,x+1,-6,-4,second,seat?'rose':'teal');
  flight(0,x,-3,'z+','letter_stair_'+seat,'seal_'+seat+'_0_1','wing_inner_'+seat,1<<(2+seat));
  room(1,x+d*2,x+d*2,-5,-5,{[(x+d*2)+',-5']:'relic_'+seat},seat?'rose':'teal');
  link(at(1,x+d,-5),'relic_'+seat,1<<(4+seat));
 }
 room(0,0,0,3,3,{'0,3':'main_entry'},'ivory');link('main_entry',at(0,0,4));
 room(0,-2,2,-3,2,{'0,-3':'audience_center'},'audience');link('main_entry',at(0,0,2),63);
 for(const x of [-1,1]){
  room(0,x,x,-4,-4,{[x+',-4']:'secret_pass_'+x},'ivory');link(at(0,x,-3),'secret_pass_'+x);
 }
 room(0,-2,2,-6,-5,{'-1,-6':'memory_0','1,-6':'memory_1'},'archive');
 for(const x of [-1,1])link('secret_pass_'+x,at(0,x,-5),255);
 // Second-story salon, stacked exactly over the archive and rear audience hall.
 room(1,-3,3,-6,-4,{},'gallery');
 for(const seat of [0,1]){
  const d=seat?1:-1;link(at(1,d*4,-5),at(1,d*3,-5),63);
  // Third floor library: the two proofs open opposite doors into one roof court.
  const ids={[(d*3)+',0']:'proof_entry_'+seat};
  for(let i=0;i<3;i++)ids[(d*(2+i))+',2']='proof_'+seat+'_'+i;
  room(2,d<0?-4:2,d<0?-2:4,0,2,ids,seat?'rose':'teal');
  flight(1,d*3,-1,'z-','sky_stair_'+seat,at(1,d*3,-4),'proof_entry_'+seat);
  room(2,d*2,d*2,3,3,{[(d*2)+',3']:'proof_exit_'+seat},'ivory');
  link(at(2,d*2,2),'proof_exit_'+seat,palaceMainMask);
 }
 room(2,-1,1,3,4,{'0,4':'goal'},'observatory');
 for(const d of [-1,1])link('proof_exit_'+(d>0?1:0),at(2,d,3));
 const art=buildPalaceInterior(b,layers,slabs,stairs);
 const tokens=[],gateMeshes=[];
 const part=(host,geo,m,x,y,z)=>{let o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);host.add(o);return o;};
 for(const [id,n] of Object.entries(palaceNodes)){
  const pos=g.pos(id),c=new THREE.MeshBasicMaterial({color:n.seat?0xf7d29b:0x98e6df}),q=new THREE.Group();q.position.copy(pos);q.userData.pickDisabled=true;layers[nodeLayer.get(id)].add(q);
  const staticToken=new THREE.Group();q.add(staticToken);
  part(staticToken,new THREE.RingGeometry(.29,.36,40).rotateX(-Math.PI/2),c,0,.035,0);
  let o=part(q,new THREE.OctahedronGeometry(['seal','proof'].includes(n.kind)?.085:.17),c,.30,.24,.30);tokens.push({n,o,c});
  if(n.kind==='seal'||n.kind==='proof')palaceGlyph(staticToken,n.glyph,c,0,.043,0,.23,true);
  if(n.kind==='desk'){part(staticToken,new THREE.BoxGeometry(.61,.29,.37),p.blue,0,.145,.36);part(staticToken,new THREE.BoxGeometry(.56,.065,.37),p.ivory,0,.32,.36);const letter=makeLetter(0xeed6b0,n.seat?0xcb8461:0x52a99f);letter.position.set(0,.38,.36);letter.rotation.x=-Math.PI/2;letter.scale.setScalar(.78);staticToken.add(letter);}
  batchStaticArt(staticToken,'Palace token inlay');
 }
 for(const {pos,angle,mask,f} of gates){
  const q=new THREE.Group();q.position.copy(pos);q.rotation.y=angle;q.userData.pickDisabled=true;layers[f].add(q);
  for(let k=-2;k<=2;k++)part(q,new THREE.CylinderGeometry(.033,.033,1.23,8),p.gold,k*.17,.61,0);
  for(const y of [.12,.83,1.22])part(q,new THREE.BoxGeometry(.88,.08,.10),p.blue,0,y,0);
  batchStaticArt(q,'Palace gate lattice');gateMeshes.push({q,mask,height:pos.y});
 }
 const altar=goalAltar({gem:0xffdba7,pal:p.gold,halo:0xb6e1ff});altar.position.set(0,6,4);altar.userData.pickDisabled=true;layers[2].add(altar);
 const frame={floorY:-.90,padding:1.13,sceneryMargin:1.05,headroom:1.45};
 let focus=ctx?.localTile?0:2;
 function showFloor(f,reframe=false){
  f=Math.max(0,Math.min(2,f));const changed=focus!==f;focus=f;frame.floorY=f===0?-.90:3*f-1.70;
  for(let i=0;i<3;i++)layers[i].visible=i<=f;
  if(changed&&reframe)ctx?.reframe(frame,600);
 }
 showFloor(focus);
 function visibleTarget(target,from){
  const targetFloor=nodeLayer.get(target)??0;
  if(targetFloor===focus)return target;
  const path=g.findPath(from,target);if(!path)return target;
  if(targetFloor<focus){const down=path.slice(1).find(id=>(nodeLayer.get(id)??0)<focus);return down||target;}
  let last=from;for(const id of path.slice(1)){if((nodeLayer.get(id)??0)>focus)break;last=id;}
  // When standing on the last tread, the upcoming floor becomes visible;
  // this fallback is only necessary during the frame before cutaway update.
  return last===from?target:last;
 }
 b.animators.push(time=>{
  const id=ctx?.localTile?.(),next=ctx?.localNextTile?.();if(id&&g.has(id)){
   const floor=nodeLayer.get(id)??0, y=g.pos(id).y;
   const following=next&&g.has(next)?nodeLayer.get(next)??floor:floor;
   // Reveal the landing on the highest tread, so a click can reach upstairs.
   showFloor(Math.max(floor,following,Math.min(2,Math.floor((y+.65)/3))),true);
  }
  for(const {n,o,c} of tokens){o.rotation.y=time*.8;o.position.y=.24+.04*Math.sin(time*2+n.bit);const on=!!(s.bits&n.bit);c.color.setHex(on?0xffefbb:n.seat?0xf7d29b:0x98e6df);o.scale.setScalar(on?1.18:1);}
  for(const {q,mask,height} of gateMeshes){const y=height+((s.bits&mask)===mask?-1.42:0);q.position.y+=(y-q.position.y)*.13;q.visible=q.position.y>height-1.36;}
  art.update(time);
 });
 function set(state){if(state.bits!==s.bits){s=state;g.refresh();}else s=state;}
 return {startNodeId:'start',goalNodeId:'goal',rotatable:false,frame,palaceVisibleTarget:visibleTarget,palaceCutawayState:()=>({focus,visible:layers.map(l=>l.visible)}),palaceFloorOf:id=>nodeLayer.get(id),palaceLayoutDescriptor:()=>({version:2,storyHeight:3,slabs:slabs.map(v=>({...v})),stairs:stairs.map(v=>({...v})),gates:gates.map(v=>({position:v.pos.toArray(),angle:v.angle,mask:v.mask,floor:v.f}))}),setPalaceCoop(active,state){if(!active&&coop){coop=false;set(palaceInitial());}else if(active){coop=true;set(state);}},palaceState:()=>({...s,mode:coop?'coop':'solo',soloTargets:coop?null:targets,soloFragments:coop?null:[1,2]}),palaceCanUse:(node,seat)=>palaceCan(s.bits,seat,node,!coop),useSoloPalace(node){const n=palaceNodes[node];if(coop||!palaceCan(s.bits,0,node,true)||(n.kind==='seal'&&targets[n.seat][n.stage]!==n.glyph||n.kind==='proof'&&fusionGlyph(1,2)!==n.glyph)){sound.playDenied?.();return false;}let counts=s.counts.slice();counts[n.seat]++;set({...s,bits:s.bits|n.bit,rev:s.rev+1,counts});sound.playToggle(true);return true;},puzzleState:()=>[s.bits]};
 }};
