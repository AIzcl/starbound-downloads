import {buildMeridianCourt} from '../art/meridianCourt.js';
import {Rotator,Elevator} from '../mechanisms.js';
import {goalAltar} from '../core/props.js';
import {sound} from '../audio.js';
export const level14={
 id:14,title:'第十四章 · 晨钟回廊',subtitle:'The Meridian Court',description:'双人专属协作：一人守住日晷，另一人乘桥渡水；两把钥匙同时点亮才能开启晨钟星门。',
 hint:'灯旅伴在日晷中心按 F 就位，星旅伴去青环按 F 转桥。灯旅伴在北岸金铃按 F 升起东桥，然后回南岸，两人经东桥登高台，各自在对应星钥按 F。单人训练模式可依次操作。',interior:true,
 theme:{masonry:'sandstone',refined:true,shadow:0x555b7a,skyTop:'#8fbec5',skyBottom:'#f1d5ad',accent:'#ffe0a1',haze:'#d5d7c8',hazeAmount:.10,breeze:.3},ambientFreq:174,ambientMode:'lydian',
 build(b){
 const pal=(n,t,l,s,k)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k});
 const p={stone:pal('stone',0xe3cfb0,0xc6a785,0xa38688,0x856f81),ivory:pal('ivory',0xffebcf,0xe7c9aa,0xc6a1a3,0x987d94),gold:pal('gold',0xffe4a3,0xd8a35d,0xa57e62,0x80677a),teal:pal('teal',0xa4ddd2,0x68a7aa,0x527f91,0x426075)};
 const g=b.graph;g.autoLink=false;const t=b.terrain({name:'Court pavement',palette:'ivory',baseY:-1.15}),map=new Map(),known={'0,5':'start','-3,1':'west_lever','-2,0':'west_dock','0,2':'south_dock','0,-2':'north_dock','0,-3':'bell_pad','4,2':'east_south','4,-2':'east_north','4,-4':'stair_base'};
 function cell(x,z,r){let k=x+','+z,id=known[k]||'court_'+x+'_'+z;t.cell(x,0,z,{id,palette:id==='west_lever'?'teal':id==='bell_pad'?'gold':'ivory'});map.set(k,{id,r});}
 for(let z=3;z<=5;z++)for(let x=-4;x<=4;x++)cell(x,z,0);
 for(let z=0;z<=2;z++)for(let x=-4;x<=-2;x++)cell(x,z,0);
 cell(0,2,0);cell(4,2,0);
 for(let z=-4;z<=-2;z++)for(let x=-2;x<=1;x++)cell(x,z,1);
 for(let z=-4;z<=-2;z++)cell(4,z,2);
 for(const [key,v] of map){const [x,z]=key.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1]]){let n=map.get((x+dx)+','+(z+dz));if(n&&n.r===v.r)g.link(v.id,n.id);}}
 buildMeridianCourt(b,p);
 const dial=new Rotator({builder:b,id:'meridian_dial',position:new THREE.Vector3(0,0,0),steps:4,automatic:true,dial:false}).attach();
 const lift=new Elevator({builder:b,id:'meridian_east',position:new THREE.Vector3(4,-1.35,0),positions:[-1.35,0],axis:'y',handle:false,noRiderMove:true}).attach();lift.automatic=true;
 const amber=new THREE.MeshBasicMaterial({color:0xffcf75}),cyan=new THREE.MeshBasicMaterial({color:0x62d7cf});
 const mesh=(h,geo,m,x,y,z)=>{let o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);h.add(o);return o;},box=(h,m,x,y,z,w,H,d)=>mesh(h,new THREE.BoxGeometry(w,H,d),m,x,y,z);
 for(let x=-1;x<=1;x++){dial.addTile(x,0,0,['dial_w','dial_c','dial_e'][x+1],p.ivory,{thickness:.32,w:.98,d:.94,controlOnly:true});for(const z of [-.48,.48])box(dial.group,p.gold,x,-.04,z,.98,.12,.059);}
 mesh(dial.group,new THREE.CylinderGeometry(.48,.54,.42,32),p.gold,0,-.36,0);mesh(dial.group,new THREE.RingGeometry(.31,.4,48).rotateX(-Math.PI/2),amber,0,.018,0);
 for(let z=-1;z<=1;z++){lift.addTile(0,0,z,'east_bridge_'+z,p.teal,{thickness:.35,w:.98,d:.98,controlOnly:true});for(const x of [-.44,.44])box(lift.group,p.gold,x,.025,z,.065,.08,.98);}
 dial.updateNodes();lift.updateNodes();let mode=false,stage=0,mask=0,gateOpen=false;
 const aligned=()=>dial.stepIndex===1&&!dial.inTransit,raised=()=>lift.index===1&&!lift.inTransit,seated=()=>stage===0&&!!(mask&2);
 for(const pair of [['dial_w','dial_c'],['dial_c','dial_e']])g.rule(pair,()=>!dial.inTransit&&!seated());
 g.rule(['west_dock','dial_w'],()=>stage===0&&!dial.inTransit&&!seated());g.rule(['north_dock','dial_e'],aligned);g.rule(['south_dock','dial_w'],aligned);
 g.chain(['east_bridge_-1','east_bridge_0','east_bridge_1']);g.rule(['east_south','east_bridge_1'],raised);g.rule(['east_north','east_bridge_-1'],raised);
 const stairs=t.stairs(4,2,-6,'z+',2,{id:'meridian_stair',palette:'ivory'});g.rule(['stair_base',stairs[1]],raised);
 for(let x=2;x<=4;x++)t.cell(x,2,-7,{id:x===2?'sun_pad':x===3?'gallery':'moon_pad',palette:x===2?'teal':x===4?'gold':'ivory'});
 t.cell(3,2,-8,{id:'goal',palette:'gold'});g.link(stairs[0],'moon_pad');g.link('moon_pad','gallery');g.link('gallery','sun_pad');
 const gate=new THREE.Group();gate.name='Meridian double-key gate';b.group.add(gate);for(let x=-.42;x<=.43;x+=.21){box(gate,p.gold,3+x,2.59,-7.5,.07,1.2,.12);mesh(gate,new THREE.OctahedronGeometry(.09),p.gold,3+x,3.22,-7.5);}
 box(gate,p.teal,3,2.25,-7.5,.99,.1,.13);box(gate,p.teal,3,3.09,-7.5,.99,.1,.13);const open=()=>gateOpen&&!gate.visible;g.rule(['gallery','goal'],open);
 const gems=[];for(const [id,x,y,z,dx,dz,m] of [['west_lever',-3,0,1,-1.25,0,cyan],['bell_pad',0,0,-3,-1.25,-1,amber],['sun_pad',2,2,-7,-.80,-.05,cyan],['moon_pad',4,2,-7,.8,-.05,amber]]){
  mesh(b.group,new THREE.RingGeometry(.34,.40,40).rotateX(-Math.PI/2),m,x,y+.018,z);const gp=new THREE.Group();gp.position.set(x+dx,y,z+dz);b.group.add(gp);box(gp,p.gold,0,.12,0,.6,.24,.6);mesh(gp,new THREE.CylinderGeometry(.25,.29,.53,8),p.ivory,0,.49,0);gem(gp,m,id);
 }
 function gem(gp,m,id){const o=mesh(gp,new THREE.OctahedronGeometry(.22),m,0,1.02,0);mesh(gp,new THREE.TorusGeometry(.31,.026,8,30),p.gold,0,1.02,0);gems.push({o,id});}
 b.animators.push(t=>{for(const {o,id} of gems){o.rotation.y=t*.72;o.position.y=1.03+Math.sin(t*1.8)*.035;o.scale.setScalar(id==='sun_pad'&&mask&1||id==='moon_pad'&&mask&2?1.25:1);}});
 b.decor(goalAltar({gem:0xffe1a0,pal:p.gold,halo:0x9fefe0}),{x:3,y:2,z:-8,w:.8,h:1.70,d:.8,name:'morning star',soft:true});
 function set(next,bits,fx=true,timing=null){if(!Number.isInteger(next)||next<stage||next>3||!Number.isInteger(bits)||bits<0||bits>3)return false;if(stage===next){if(mask!==bits){mask=bits;g.refresh();}return true;}const timed=timing&&next===stage+1?timing:{};if(next>=1&&dial.stepIndex===0)dial.step(1,next===1?timed:{});if(next>=2&&lift.index===0)lift.step(1,next===2?timed:{});if(next>=3&&!gateOpen){gateOpen=true;new TWEEN.Tween(gate.position).to({y:-1.55},timed.duration??650).easing(TWEEN.Easing.Cubic.InOut).onComplete(()=>{gate.visible=false;g.refresh();}).start(timed.startTime);}stage=next;mask=bits;g.refresh();if(fx)sound.playToggle(true);return true;}
 const nextFor=role=>stage===0?mode?(role===0?'west_lever':'dial_c'):'dial_c':stage===1?'bell_pad':stage===2?(mode?(role===0?'sun_pad':'moon_pad'):(mask&1?'moon_pad':'sun_pad')):null;
 function canUse(node,role=0){return stage<3&&node===nextFor(role)&&(stage===0?(!mode||role===1||!!(mask&2)):stage===1?aligned()&&(!mode||role===1):raised()&&!(mask&(mode?1<<role:node==='sun_pad'?1:2)));}
 return {startNodeId:'start',goalNodeId:'goal',rotatable:false,frame:{floorY:-1.3,padding:1.10,sceneryMargin:1.12,headroom:3.05},
 setMeridianCoop(active,checkpoint=0,bits=0,timing=null){if(mode&&!active&&stage===0){mask=0;g.refresh();}mode=active;if(active)set(checkpoint,bits,false,timing);},
 useSoloMeridian(node){if(mode||!canUse(node))return false;if(stage<2)return set(stage+1,0);const bits=mask|(node==='sun_pad'?1:2);return set(bits===3?3:2,bits);},
 meridianState:()=>({mode:mode?'coop':'solo',stage,mask,aligned:aligned(),raised:raised(),open:open(),nextStar:nextFor(0),nextLamp:nextFor(1)}),meridianCanUse:canUse,puzzleState:()=>[stage,mask,aligned(),raised(),open()]};
 }};
