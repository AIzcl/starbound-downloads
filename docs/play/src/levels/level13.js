// Chapter 13: two asymmetric routes in one cavern. The lamp ignites the
// west bridge, the star activates the east route, then the lamp opens the
// shared summit path; same puzzle has a viable one-player route.
import {buildStarfallSanctum} from '../art/starfallSanctum.js';
import {Elevator} from '../mechanisms.js';
import {goalAltar} from '../core/props.js';
import {sound} from '../audio.js';
export const level13={
 id:13,title:'第十三章 · 星辉洞窟',subtitle:'The Sanctuary of Borrowed Light',
 hint:'灯旅伴先到南侧金环，按 F 点亮西桥。星旅伴跨过西桥，到青环按 F 转动棱镜，点亮东桥。灯旅伴跨过东桥，在北侧金环按 F 解开封印。单人依次完成三个机关。',
 description:'在深邃的星辉洞窟中，两位旅伴将光引向彼此的道路，最终在古老圣殿汇合。',interior:true,
 theme:{masonry:'sandstone',refined:true,shadow:0x1d3047,skyTop:'#122638',skyBottom:'#416b66',accent:'#ffe3a3',haze:'#35596a',hazeAmount:.18,breeze:.35},
 ambientFreq:110,ambientMode:'mystic',
 build(b,ctx){
  const pal=(n,t,l,s,k)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k});
  const p={stone:pal('stone',0x889d93,0x607b79,0x405965,0x233c4d),ivory:pal('ivory',0xc7d0ac,0xa5b49a,0x6a8783,0x38565e),
   gold:pal('gold',0xffe1a0,0xc9a367,0x8a7757,0x4b5657),silver:pal('silver',0xa8d8d4,0x76aaa9,0x4c8188,0x305767),ink:pal('ink',0x4e7480,0x3b5666,0x243b50,0x142839)};
  const graph=b.graph;graph.autoLink=false;
  const ground=b.terrain({name:'sunken sanctuary walkways',palette:'stone',baseY:-1.35});
  const map=new Map(),known={'0,5':'start','3,4':'lantern_pad','-4,2':'west_south','4,2':'east_south','-4,-2':'west_north','4,-2':'east_north','-3,-3':'prism_pad','3,-3':'seal_pad','-2,-3':'west_gate','2,-3':'east_gate','0,-4':'stair_base'};
  function cell(x,z,region){
   const id=known[x+','+z]||('hall_'+(x<0?'w':'e')+Math.abs(x)+'_'+(z<0?'n':'s')+Math.abs(z));
   ground.cell(x,0,z,{id,palette:id==='lantern_pad'||id==='seal_pad'?'gold':id==='prism_pad'?'silver':Math.abs(x)===4?'stone':'ivory'});
   map.set(x+','+z,{id,region});
  }
  for(let z=4;z<=5;z++)for(let x=-4;x<=4;x++)cell(x,z,'entry');
  for(let z=2;z<=3;z++)for(const x of [-4,4])cell(x,z,'entry');
  for(let z=-4;z<=-2;z++)for(let x=-4;x<=-2;x++)if(!(z===-4&&x===-4))cell(x,z,'west');
  for(let z=-4;z<=-2;z++)for(let x=2;x<=4;x++)if(!(z===-4&&x===4))cell(x,z,'east');
  for(let x=-1;x<=1;x++)cell(x,-3,'center');cell(0,-4,'center');
  for(const [key,v] of map){const [x,z]=key.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1]]){const n=map.get((x+dx)+','+(z+dz));if(n&&n.region===v.region)graph.link(v.id,n.id);}}
  const mid=ground.stairs(0,2,-6,'z+',2,{id:'sanctum_stair',palette:'ivory'});
  for(let x=-1;x<=1;x++)ground.cell(x,2,-7,{id:x===0?'goal':'crown_'+(x<0?'w':'e'),palette:x===0?'gold':'ivory'});
  graph.link('goal','crown_w');graph.link('goal','crown_e');graph.link(mid[0],'goal');
  buildStarfallSanctum(b,p);
  const box=(host,p,w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),p.material||p);m.position.set(x,y,z);host.add(m);return m;};
  const mesh=(host,geometry,p,x,y,z)=>{const m=new THREE.Mesh(geometry,p.material||p);m.position.set(x,y,z);host.add(m);return m;};
  const west=new Elevator({builder:b,id:'sanctum_west',position:new THREE.Vector3(-4,-1.82,0),positions:[-1.82,0],axis:'y',handle:false,noRiderMove:true}).attach();
  const east=new Elevator({builder:b,id:'sanctum_east',position:new THREE.Vector3(4,-1.82,0),positions:[-1.82,0],axis:'y',handle:false,noRiderMove:true}).attach();
  const cyan=new THREE.MeshBasicMaterial({color:0x9df7e9}),amber=new THREE.MeshBasicMaterial({color:0xffd587});
  for(const [lift,name,mat] of [[west,'west',cyan],[east,'east',amber]]){
   lift.automatic=true;const ids=[];
   for(let z=-1;z<=1;z++){const id='light_'+name+'_'+z;ids.push(id);lift.addTile(0,0,z,id,p.stone,{thickness:.38,w:.97,d:.98,controlOnly:true});
    const ring=mesh(lift.group,new THREE.RingGeometry(.28,.36,6).rotateX(-Math.PI/2),mat,0,.013,z);
    for(const x of [-.48,.48])box(lift.group,p.gold,.055,.075,.96,x,-.015,z);
   }
   graph.chain(ids);lift.updateNodes();
   const ready=()=>lift.index===1&&!lift.inTransit;
   graph.rule([name+'_south',ids[2]],ready);graph.rule([name+'_north',ids[0]],ready);
  }
  const gate=new THREE.Group();gate.name='Sanctum central seals';b.group.add(gate);
  // Two raised translucent seals at the central exits (not walk nodes).
  const sealMat=new THREE.MeshBasicMaterial({color:0x74a7c2,transparent:true,opacity:.66,side:THREE.DoubleSide,depthWrite:false});
  for(const x of [-1.50,1.50]){
   box(gate,p.ink,.23,1.12,.86,x,.55,-3);box(gate,p.gold,.31,.09,.91,x,1.14,-3);
   const q=mesh(gate,new THREE.PlaneGeometry(.87,1.04),sealMat,x,.57,-3);q.rotation.y=Math.PI/2;
   for(let i=0;i<3;i++)box(gate,cyan,.035,.04,.78,x,.24+i*.29,-3);
  }
  let stage=0,mode=false,roomStage=0,gateOpen=false;
  const setStage=(next,fx=true,timing=null)=>{
   if(!Number.isInteger(next)||next<stage||next>3)return false;
   if(stage===next)return true;
   const timed=timing&&next===stage+1?timing:{};
   if(next>=1&&west.index===0)west.step(1,next===1?timed:{});
   if(next>=2&&east.index===0)east.step(1,next===2?timed:{});
   if(next>=3&&!gateOpen){gateOpen=true;new TWEEN.Tween(gate.position).to({y:-1.26},timed.duration??520).easing(TWEEN.Easing.Cubic.InOut).onComplete(()=>{gate.visible=false;graph.refresh()}).start(timed.startTime);}
   stage=next;graph.refresh();if(fx)sound.playToggle(true);return true;
  };
  const centerReady=()=>gateOpen&&!gate.visible;
  graph.rule(['west_gate','hall_w1_n3'],centerReady);graph.rule(['east_gate','hall_e1_n3'],centerReady);graph.rule(['stair_base',mid[1]],centerReady);
  const stations=new THREE.Group();stations.name='Three light instruments';b.group.add(stations);
  const activeGems=[];
  for(const [id,x,z,col,idx] of [['lantern_pad',3,4,amber,1],['prism_pad',-3,-3,cyan,2],['seal_pad',3,-3,amber,3]]){
   const loc=graph.pos(id);const ring=mesh(stations,new THREE.RingGeometry(.31,.41,40).rotateX(-Math.PI/2),col,loc.x,.018,loc.z);
   const gp=new THREE.Group();gp.position.set(x,0,z+(id==='lantern_pad'?-1.15:-1.35));stations.add(gp);
   box(gp,p.ink,.62,.19,.62,0,.095,0);box(gp,p.stone,.35,.61,.35,0,.40,0);box(gp,p.gold,.58,.12,.55,0,.76,0);
   const orb=mesh(gp,new THREE.OctahedronGeometry(.25),col,0,1.04,0),cradle=mesh(gp,new THREE.TorusGeometry(.34,.034,7,30),p.gold,0,1.04,0);cradle.rotation.y=Math.PI/2;
   const glow=mesh(gp,new THREE.SphereGeometry(.34,12,10),new THREE.MeshBasicMaterial({color:col.color,transparent:true,opacity:.065,depthWrite:false,blending:THREE.AdditiveBlending}),0,1.04,0);
   activeGems.push({orb,cradle,glow,idx});
  }
  // Decorative lanes trace light from corresponding control to bridge.
  const beamMat=[new THREE.MeshBasicMaterial({color:0x84e8dc,opacity:.19,transparent:true,depthWrite:false}),new THREE.MeshBasicMaterial({color:0xffd285,opacity:.19,transparent:true,depthWrite:false})];
  const beams=new THREE.Group();beams.name='Active prism light traces';b.group.add(beams);beams.userData.noFrame=true;
  function line(from,to,mat){const a=new THREE.Vector3(...from),z=new THREE.Vector3(...to),d=z.clone().sub(a),q=new THREE.Mesh(new THREE.CylinderGeometry(.029,.08,d.length(),8),mat);q.position.copy(a).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());beams.add(q);return q;}
  const traceW=line([3,1.02,2.85],[-4,.17,1],beamMat[0]),traceE=line([-3,1.02,-4.35],[4,.17,-1],beamMat[1]);traceW.visible=traceE.visible=false;
  b.animators.push(t=>{for(const q of activeGems){q.orb.rotation.y=t*.58;q.orb.position.y=1.04+Math.sin(t*1.4+q.idx)*.045;q.cradle.rotation.z=t*.15;q.glow.material.opacity=stage>=q.idx?.15:.034;}traceW.visible=stage>=1;traceE.visible=stage>=2;});
  b.decor(goalAltar({gem:0xffe8a9,pal:p.gold,halo:0xc6f6dd}),{x:0,y:2,z:-7,w:.8,h:1.75,d:.8,name:'ancient sanctuary star',soft:true});
  const pads=['lantern_pad','prism_pad','seal_pad'];
  return {startNodeId:'start',goalNodeId:'goal',rotatable:false,frame:{floorY:-1.8,padding:1.13,sceneryMargin:1.04,headroom:1.45},
    setSanctumCoop(active,checkpoint,timing=null){mode=active;roomStage=active?checkpoint:0;if(active&&checkpoint>stage)setStage(checkpoint,false,timing);},
    useSoloLight(node){return !mode&&stage<3&&pads[stage]===node&&setStage(stage+1,true);},
    sanctumState:()=>({mode:mode?'coop':'solo',stage,roomStage,west:west.index===1&&!west.inTransit,east:east.index===1&&!east.inTransit,open:centerReady(),next:pads[stage]||null}),
    puzzleState:()=>[stage,centerReady()]
  };
 }
};
