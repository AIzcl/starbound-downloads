import {buildSunglowRift,riftSymbol} from '../art/sunglowRift.js';
import {goalAltar} from '../core/props.js';
import {sound} from '../audio.js';
import {riftSpec,riftInitial,riftCan,riftNode,bit,RIFT_MAIN,RIFT_RELICS} from './riftPuzzle.js';
const signs=[{sx:1,sz:1},{sx:-1,sz:1},{sx:-1,sz:-1},{sx:1,sz:-1}];
export const riftSeams=[[0,0,'rift_edge_0','rift_rune_0_0'],[0,3,'rift_edge_0','rift_rune_0_3'],[1,1,'rift_edge_1','rift_rune_1_1'],[1,2,'rift_edge_1','rift_rune_1_2']];
export const level19={
 id:19,title:'第十九章 · 沉光裂谷',subtitle:'The Rift of Shared Light',description:'在沉没的天文矿洞里，两台互为对方目光的棱镜守护着断裂的石阶。各自找到光镜，交错校准，沿不同高差的石廊重逢。',
 hint:'在各自光镜上按 F 读取对方的目标，再用 F / 反向旋转令对方视角对齐。走过自己的断口并确认石印；双方可并行探索。正确印记锁定视角和回程路。收集两片矿晶可开启隐藏星室。',
 interior:true,theme:{masonry:'star',refined:true,shadow:0x193641,skyTop:'#162837',skyBottom:'#365463',accent:'#d9b883',haze:'#416c76',hazeAmount:.21,breeze:.14},ambientFreq:103.83,ambientMode:'mystic',
 build(b){
 const pal=(n,t,l,s,k,organic=0)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k,organic});
 const p={basalt:pal('riftbase',0x7d8881,0x4c696e,0x304852,0x1d333d,.8),ivory:pal('riftstone',0xdaceac,0x9c9986,0x6e7b78,0x53636a),copper:pal('riftcopper',0xe3b879,0xb08765,0x705a55,0x504647),teal:pal('riftteal',0x8dd7ce,0x4f9999,0x346773,0x244653),dark:pal('riftdark',0x687882,0x3e4e60,0x26394c,0x1e3240)};
 let coop=false,seat=0,state=riftInitial(),view=0,soloSeat=0;const soloTargets=[3,1],g=b.graph;g.autoLink=false;
 const low=b.terrain({name:'Excavated lower galleries',palette:'riftstone',baseY:-1.25});
 const high=b.terrain({name:'Carved elevated causeways',palette:'riftstone',grounded:false});
 const posMap=new Map(),key=(x,y,z)=>[x,y,z].join(','),at=(x,y,z)=>posMap.get(key(x,y,z));
 const cell=(x,y,z,id=key(x,y,z),palette='riftstone')=>{
  if(at(x,y,z))return at(x,y,z);
  (y===0?low:high).cell(x,y,z,{id,palette});posMap.set(key(x,y,z),id);return id;
 };
 const chain=coords=>{const nodes=coords.map(a=>cell(...a));g.chain(nodes);return nodes;};
 // Entire arrival alcove is connected; the west route runs along a low
 // curved watercourse while the east path climbs immediately.
 for(let x=-3;x<=4;x++)for(let z=4;z<=5;z++)cell(x,0,z,x===0&&z===5?'start':key(x,0,z));
 for(let x=-3;x<=4;x++)for(let z=4;z<=5;z++)for(const [dx,dz] of [[1,0],[0,1]])if(at(x+dx,0,z+dz))g.link(at(x,0,z),at(x+dx,0,z+dz));
 chain([[-3,0,4],[-4,0,4],[-4,0,3,'rift_dial_0','riftteal'],[-4,0,2],[-4,0,1],[-4,0,0,'rift_edge_0','riftteal']]);
 const es=high.stairs(5,1,5,'x-',1,{id:'rift_east_stair',steps:5,palette:'riftstone'})[0];
 g.chain([at(4,0,5),es,...chain([[6,1,5],[6,1,4],[6,1,3,'rift_dial_1','riftcopper'],[6,1,2],[6,1,1,'rift_edge_1','riftcopper']])]);
 // Candidate positions differ by exactly 2*(sx,1,sz) plus one cardinal
 // step, so the connection is genuinely screen-adjacent in its valid view.
 cell(-3,2,2,'rift_rune_0_0','riftteal');cell(-3,2,-2,'rift_rune_0_3','riftteal');
 cell(3,3,3,'rift_rune_1_1','riftcopper');cell(3,3,-1,'rift_rune_1_2','riftcopper');
 for(const [i,v,edge,rune] of riftSeams){
  // Keep the validated projection traversable when revisiting. Other seats
  // cannot use the optical join on their own path; remote gait has its own view.
  g.rule([edge,rune],()=> (coop?seat===i:soloSeat===i)&&view===v&&(state.bits&bit(1-i,'read'))!==0);
 }
 // Each candidate has a physical exit on the correct, confirmed branch.
 // The unconfirmed projection can always be returned to when the guide
 // restores its angle. No irreversible locks before confirmation.
 for(const [v,z] of [[0,2],[3,-2]]){
  const entry=cell(-4,2,z,'west_egress_'+v,'riftstone');
  g.rule(['rift_rune_0_'+v,entry],()=>state.selected[0]===v);
  g.chain([entry,cell(-5,2,z)]);
 }
 chain(Array.from({length:7},(_,j)=>[-5,2,2-j,j===5?'rift_relic_0':key(-5,2,2-j),j===5?'riftteal':'riftstone']));
 const ws=high.stairs(-5,3,-5,'z+',1,{id:'rift_west_stair',steps:5})[0];g.chain([at(-5,2,-4),ws,cell(-5,3,-6)]);
 for(const [v,z] of [[1,3],[2,-1]]){
  const entry=cell(4,3,z,'east_egress_'+v);
  g.rule(['rift_rune_1_'+v,entry],()=>state.selected[1]===v);
 }
 chain(Array.from({length:10},(_,j)=>[4,3,3-j,j===7?'rift_relic_1':key(4,3,3-j),j===7?'riftcopper':'riftstone']));
 const west=chain([[-5,3,-6],[-4,3,-6],[-3,3,-6]]);
 const east=chain([[4,3,-6],[3,3,-6],[2,3,-6]]);
 const centre=chain([[-2,3,-6],[-1,3,-6],[0,3,-6],[1,3,-6]]);
 g.rule([west.at(-1),centre[0]],()=> (state.bits&RIFT_MAIN)===RIFT_MAIN);
 g.rule([east.at(-1),centre.at(-1)],()=> (state.bits&RIFT_MAIN)===RIFT_MAIN);
 // Ordinary recovery stairs unlock for each validated branch. They give
 // both players a physical ascent from the start even after reconnect.
 const ret=high.stairs(-6,2,1,'z+',2,{id:'rift_return_w',steps:5}) ;
 chain([[-4,0,4],[-5,0,4],[-6,0,4],[-6,0,3]]);g.rule([at(-6,0,3),ret[1]],()=>!!(state.bits&bit(0,'cross')));
 g.chain([ret[0],cell(-6,2,0),at(-5,2,0)]);
 const er=high.stairs(6,3,-1,'z+',2,{id:'rift_return_e',steps:5});
 g.rule(['rift_edge_1',er[1]],()=>!!(state.bits&bit(1,'cross')));
 g.chain([er[0],cell(6,3,-2),cell(5,3,-2),at(4,3,-2)]);
 // Optional star chamber is physically behind the summit arch.
 const hidden=chain([[2,3,-7],[2,3,-8],[1,3,-8,'rift_memory_0','riftteal']]);
 g.link(hidden[1],cell(3,3,-8,'rift_memory_1','riftcopper'));
 g.rule([at(2,3,-6),hidden[0]],()=> (state.bits&(RIFT_MAIN|RIFT_RELICS))===(RIFT_MAIN|RIFT_RELICS));
 const summit=high.stairs(-1,4,-7,'z+',1,{id:'rift_summit',steps:5})[0];g.chain([at(-1,3,-6),summit,cell(-1,4,-8,'goal','riftcopper')]);
 const art=buildSunglowRift(b,p);
 const iconMat=[new THREE.MeshBasicMaterial({color:0x92e8e2}),new THREE.MeshBasicMaterial({color:0xffcf93})],tokens=[],dials=[],gateList=[];
 const mesh=(root,geo,mat,x,y,z)=>{const q=new THREE.Mesh(geo,mat.material||mat);q.position.set(x,y,z);root.add(q);return q;};
 const box=(root,m,x,y,z,w,h,d)=>mesh(root,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 for(let i=0;i<2;i++)for(const id of [riftSpec[i].dial,riftSpec[i].edge,...Object.values(riftSpec[i].options),'rift_relic_'+i,'rift_memory_'+i]){
  const point=g.pos(id),root=new THREE.Group();root.position.copy(point);root.userData.pickDisabled=true;b.group.add(root);
  const mat=iconMat[i].clone();mesh(root,new THREE.RingGeometry(.31,.39,40).rotateX(-Math.PI/2),mat,0,.03,0);
  const info=riftNode(id);
  if(info?.kind==='dial'){
   const q=new THREE.Group();q.position.set(i?-.37:.37,.34,-.38);root.add(q);box(root,p.dark,q.position.x,.12,-.38,.33,.24,.38);
   mesh(q,new THREE.TorusGeometry(.26,.028,9,40),p.copper,0,.15,0);mesh(q,new THREE.OctahedronGeometry(.16),mat,0,.15,0);dials.push({q,i});
  }else if(info?.kind==='cross'){riftSymbol(root,riftSpec[i].labels[info.v],mat,0,.044,0,.20);}
  else if(info){const gem=mesh(root,new THREE.OctahedronGeometry(.14),mat,.32,.24,-.33);tokens.push({gem,mat,info});}
 }
 function gate(x,y,z,mask,turn=false){const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=turn?Math.PI/2:0;q.userData.pickDisabled=true;b.group.add(q);for(let k=-2;k<=2;k++)box(q,p.copper,k*.16,.46,0,.075,.92,.075);box(q,p.dark,0,.96,0,.88,.12,.17);gateList.push({q,y,mask});}
 gate(-2.5,3,-6,RIFT_MAIN,true);gate(1.5,3,-6,RIFT_MAIN,true);gate(2,3,-6.5,RIFT_MAIN|RIFT_RELICS);
 const goal=goalAltar({gem:0xffdeb3,pal:p.copper,halo:0x94e5d9});b.decor(goal,{x:-1,y:4,z:-8,w:.8,h:1.8,d:.8,name:'Sunglow rift star gate',soft:true});
 const refresh=()=>g.refresh();
 function set(s){const changed=state.bits!==s.bits||state.views.some((v,i)=>v!==s.views[i])||state.selected.some((v,i)=>v!==s.selected[i]);state=s;if(changed)refresh();}
 b.animators.push(t=>{for(const {q,i} of dials){q.rotation.y=state.views[1-i]*Math.PI/2+.12*Math.sin(t*1.1);q.children[1].rotation.y=t*.7;}for(const {gem,mat,info} of tokens){const on=state.bits&bit(info.seat,info.kind);gem.visible=!on;gem.rotation.y=t*.7;gem.position.y=.24+.035*Math.sin(t*2+info.seat);mat.opacity=on?.45:1;}for(const {q,y,mask} of gateList){const open=(state.bits&mask)===mask;q.position.y+=(y-(open?1.18:0)-q.position.y)*.13;q.visible=q.position.y>y-1.14;}});
 function solo(node,action='use'){
  const n=riftNode(node);if(coop||!n||!riftCan(state,node,0,action,true))return false;
  const i=n.seat,j=1-i,s={...state,views:state.views.slice(),selected:state.selected.slice(),counts:state.counts.slice(),rev:state.rev+1};s.counts[i]++;
  if(n.kind==='dial'){if(!(s.bits&bit(i,'read')))s.bits|=bit(i,'read');else {s.views[j]=soloTargets[j];soloSeat=j;}}
  else if(n.kind==='cross'){if(n.v!==soloTargets[i]){sound.playDenied?.();return false;}s.bits|=bit(i,'cross');s.selected[i]=n.v;}
  else s.bits|=bit(i,n.kind);
  set(s);sound.playToggle(true);return true;
 }
 return {startNodeId:'start',goalNodeId:'goal',rotatable:false,independentViews:true,frame:{floorY:-1.4,padding:1.11,sceneryMargin:1.13,headroom:1.75},
  setRiftCoop(active,s,localSeat=0){if(active){const flip=coop!==active||seat!==localSeat;coop=true;seat=localSeat;set(s);if(flip)refresh();}else if(coop){coop=false;soloSeat=0;set(riftInitial());refresh();}},
  setRiftView(v){if(view!==v){view=v;refresh();}},riftDesiredView:i=>state.views[coop?i:soloSeat],riftViewSigns:i=>signs[state.views[i]]||signs[0],
  riftState:()=>({...state,mode:coop?'coop':'solo',view,soloSeat,soloTargets:coop?null:soloTargets}),riftCanUse:(node,i,action='use')=>riftCan(state,node,i,action,!coop),useSoloRift:solo,puzzleState:()=>[state.bits,state.views.slice(),state.selected.slice(),view]};
 }};
