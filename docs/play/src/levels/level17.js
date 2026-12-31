import { buildRootSanctuary } from '../art/rootSanctuary.js';
import { groveNodes,groveCan } from './grovePuzzle.js';
import { goalAltar } from '../core/props.js';
import { sound } from '../audio.js';
export const level17={id:17,title:'第十七章 · 根脉星庭',subtitle:'The Rootbound Sanctuary',description:'两条古老的根脉通向彼此。你可以先寻找自己的种子，也可以先走进旅伴为你打开的回廊。',hint:'两人分别探索两翼：星旅伴点亮西根，灯旅伴点亮东根，互相打开对方的水道；两枚露珠都可自由先后取得。四枚符印亮起后一起前往中央月门。',interior:true,theme:{masonry:'stone',refined:true,shadow:0x254450,skyTop:'#355c60',skyBottom:'#91ab85',accent:'#cde8ad',haze:'#658b85',hazeAmount:.22,breeze:.22},ambientFreq:116.54,ambientMode:'dorian',
 build(b){
 const pal=(n,t,l,s,k)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k}),p={stone:pal('rootstone',0x9caa88,0x648377,0x405e5c,0x314d51),ivory:pal('rootivory',0xe6dbb1,0xb7b68c,0x739080,0x536c63),gold:pal('rootgold',0xf6d38b,0xc0a368,0x907953,0x716349),teal:pal('rootteal',0xafe5bc,0x72b395,0x508275,0x355c60)};
 const g=b.graph;g.autoLink=false;const t=b.terrain({name:'Root sanctuary ground and terraces',palette:'rootivory',baseY:-1.5});
 let bits=0,coop=false;const open=d=>!!(bits&(d<0?2:1));
 const map=new Map(),key=(x,y,z)=>[x,y,z].join(','),cell=(x,y,z,id=key(x,y,z),palette='rootivory')=>{t.cell(x,y,z,{id,palette});map.set(key(x,y,z),id);return id;};
 for(let x=-5;x<=5;x++)for(let z=3;z<=5;z++)cell(x,0,z,x===0&&z===5?'start':key(x,0,z));
 for(let d of [-1,1]){
  for(let z=0;z<=2;z++)cell(d*4,0,z,z===0?(d<0?'root_w':'root_e'):key(d*4,0,z),z===0?(d<0?'rootteal':'rootgold'):'rootivory');
  // Side gallery climbs a real stair, and the next bridge is controlled from
  // the opposite wing. Roots and dew can be acquired in different orders.
  cell(d*4,0,-1,'grove_foot_'+d);const s=t.stairs(d*4,1,-2,'z+',1,{id:'grove_stair_'+d,palette:'rootivory'});
  cell(d*4,1,-3,d<0?'dew_w':'dew_e',d<0?'rootteal':'rootgold');
  cell(d*4,1,-4,'grove_ledge_'+d);
  cell(d*3,1,-4,'grove_ledge_inner_'+d);
  g.rule(['grove_foot_'+d,s[0]],()=>open(d));
  g.chain([s[0],d<0?'dew_w':'dew_e','grove_ledge_'+d,'grove_ledge_inner_'+d]);
 }
 for(let z=-5;z<=2;z++)for(let x=-1;x<=1;x++)cell(x,0,z,x===0&&z===-5?'goal':key(x,0,z),z<=-4?'rootgold':'rootstone');
 for(const [k,id] of map){const [x,y,z]=k.split(',').map(Number);if(y!==0)continue;for(const [dx,dz] of [[1,0],[0,1]]){const other=map.get(key(x+dx,y,z+dz));if(other){if(z===-4&&dz===1||z===-5&&dx===1||z===-5&&dz===1)g.rule([id,other],()=>bits===15);else g.link(id,other);}}}
 // The two raised galleries reconnect through opposite-side return ramps
 // only when the sanctuary is fully awakened; normal walk back is always safe.
 for(const d of [-1,1]){const s=t.stairs(d*2,1,-4,'x'+(d<0?'+':'-'),1,{id:'grove_return_'+d,palette:'rootstone'});g.rule(['grove_ledge_inner_'+d,s[0]],()=>bits===15);g.rule([s[0],key(d,0,-4)],()=>bits===15);}
 const art=buildRootSanctuary(b,p),meshes=[],gates=[];
 const mesh=(host,geo,m,x,y,z)=>{let o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);host.add(o);return o;};
 const box=(host,m,x,y,z,w,h,d)=>mesh(host,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 for(const [id,r] of Object.entries(groveNodes)){
  const pos=g.pos(id),col=new THREE.MeshBasicMaterial({color:r.seat?0xffcea0:0x9fffe2}),shell=new THREE.Group();shell.position.copy(pos);b.group.add(shell);
  mesh(shell,new THREE.RingGeometry(.27,.40,40).rotateX(-Math.PI/2),col,0,.03,0);
  box(shell,p.stone,r.seat?.42:-.42,.18,-.40,.24,.36,.24);
  const gem=mesh(shell,new THREE.OctahedronGeometry(.18),col,r.seat?.42:-.42,.52,-.40),ring=mesh(shell,new THREE.TorusGeometry(.24,.018,6,32),p.gold,r.seat?.42:-.42,.52,-.40);meshes.push({r,gem,ring});
 }
 for(const [x,z,need] of [[-4,-1.51,2],[4,-1.51,1],[0,-4.53,15]]){
  const group=new THREE.Group();group.position.set(x,0,z);b.group.add(group);
  for(let i=-2;i<=2;i++)box(group,p.teal,i*.16,.48,0,.10,.96,.16);
  box(group,p.gold,0,1.0,0,.86,.14,.22);gates.push({group,need});
 }
 const goal=goalAltar({gem:0xc3efba,pal:p.gold,halo:0xf7dc9b});b.decor(goal,{x:0,y:0,z:-5,w:.8,h:1.8,d:.8,name:'root sanctuary moon gate',soft:true});
 const refresh=()=>g.refresh();
 function set(n){if(!Number.isInteger(n)||n<0||n>15||n===bits)return false;bits=n;refresh();return true;}
 b.animators.push(time=>{for(const {r,gem,ring} of meshes){const on=!!(bits&r.bit);gem.rotation.y=time*.6;gem.scale.setScalar(on?1.35:1);ring.rotation.y=.3*Math.sin(time);gem.material.color.setHex(on?0xf9e8ad:r.seat?0xffcea0:0x9fffe2);}
  for(const gate of gates){const open=(bits&gate.need)===gate.need,goalY=open?-.95:0;gate.group.position.y+=(goalY-gate.group.position.y)*.12;gate.group.visible=gate.group.position.y>-.93;}
 });
 return {startNodeId:'start',goalNodeId:'goal',rotatable:false,frame:{floorY:-1.5,padding:1.16,sceneryMargin:1.12,headroom:1.55},setGroveCoop(active,state){coop=active;if(active)set(state.bits);},groveState:()=>({mode:coop?'coop':'solo',bits}),groveCanUse:(node,seat)=>groveCan(bits,seat,node,!coop),useSoloGrove(node){if(coop||!groveCan(bits,0,node,true))return false;set(bits|groveNodes[node].bit);sound.playToggle(true);return true;},puzzleState:()=>[bits]};
 }};
