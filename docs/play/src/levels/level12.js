// New paired ferry and bridge puzzle on an irregular river gorge.
import {buildMoonTideGorge} from '../art/moonTideGorge.js';
import {Ferry,Elevator} from '../mechanisms.js';
import {goalAltar} from '../core/props.js';
import {sound} from '../audio.js';
export const level12={
 id:12,title:'第十二章 · 月潮峡谷',subtitle:'The River of Two Moons',
 hint:'星旅伴站在青色绞盘，灯旅伴登上渡台；星旅伴按 F 牵引渡台，灯旅伴抵达对岸金环后按 F 升起石桥。单人可在渡台及两岸船码头用 F 呼叫渡台。',
 description:'横越月潮河谷，以绞盘送同伴渡河，再从对岸升起石桥，沿山阶汇合。',interior:true,
 theme:{masonry:'sandstone',refined:true,shadow:0x214454,skyTop:'#476b80',skyBottom:'#d6d8b3',accent:'#ffe1a4',haze:'#9bbcb7',hazeAmount:.16,breeze:.55},
 ambientFreq:146.83,ambientMode:'celestial',
 build(b,ctx){
  const pal=(n,t,l,s,k)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k});
  const p={stone:pal('stone',0xdfd9b3,0xb5b69b,0x7a9385,0x526b6e),ivory:pal('ivory',0xf9eace,0xd8d1ac,0x9da38b,0x677a72),
   rose:pal('rose',0xd4ab82,0xb48e72,0x8a6f66,0x635959),ink:pal('ink',0x62989b,0x487a81,0x345b6c,0x294354),
   gold:pal('gold',0xffe69e,0xd8b65e,0xa7844c,0x735b43),silver:pal('silver',0xc4e9de,0x83c3c1,0x528f94,0x326875)};
  const g=b.graph;g.autoLink=false;
  const ground=b.terrain({name:'gorge paved terraces',palette:'stone',baseY:-1.8});
  const map=new Map();
  const known={'0,6':'start','-3,4':'winch','0,3':'near_dock','3,3':'near_bridge','0,-3':'far_dock','-3,-4':'far_beacon','3,-3':'far_bridge','0,-4':'stair_base'};
  const isStation=id=>['winch','far_beacon'].includes(id);
  for(const [z0,z1] of [[3,6],[-4,-3]])for(let z=z0;z<=z1;z++)for(let x=-4;x<=4;x++){
   if(Math.abs(x)===4&&(z===6||z===-4))continue;
   const id=known[x+','+z]||('bank_'+(x<0?'w':'e')+Math.abs(x)+'_'+(z<0?'n':'s')+Math.abs(z));
   ground.cell(x,0,z,{id,palette:id==='winch'?'silver':id==='far_beacon'?'gold':Math.abs(x)===4?'stone':'ivory'});map.set(x+','+z,id);
  }
  for(const [key,id] of map){const [x,z]=key.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1]]){const nb=map.get((x+dx)+','+(z+dz));if(nb)g.link(id,nb);}}
  // Carved mountain steps rise by two levels toward the cliff arch.
  const mid=ground.stairs(0,2,-6,'z+',2,{id:'cliff_stair',palette:'ivory'}); // high to low
  for(let x=-1;x<=1;x++){ground.cell(x,2,-7,{id:x===0?'goal':'summit_'+(x<0?'w':'e'),palette:x===0?'gold':'ivory'});}
  g.link('goal','summit_w');g.link('goal','summit_e');g.link(mid[0],'goal');
  buildMoonTideGorge(b,p);
  const mesh=(host,geo,p,x,y,z)=>{const m=new THREE.Mesh(geo,p.material||p);m.position.set(x,y,z);host.add(m);return m;};
  const box=(host,p,w,h,d,x,y,z)=>mesh(host,new THREE.BoxGeometry(w,h,d),p,x,y,z);
  const ferry=new Ferry({builder:b,id:'cavern_ferry',position:new THREE.Vector3(0,0,2),
   stations:[new THREE.Vector3(0,0,2),new THREE.Vector3(0,0,-2)]}).attach();
  // Single wide ferry deck, pickable for walking only. Its side rails remain
  // outside the central walk square and move with the deck.
  ferry.addTile(0,0,0,'ferry_raft',p.ivory,{thickness:.30,controlOnly:true,w:.95,d:.95});
  box(ferry.group,p.ink,1.30,.24,1.22,0,-.33,0);
  for(const x of [-.61,.61]){
   box(ferry.group,p.gold,.10,.08,1.18,x,-.02,0);
   for(const z of [-.48,.48])box(ferry.group,p.rose,.08,.40,.08,x,.17,z);
   box(ferry.group,p.ink,.07,.055,1.09,x,.36,0);
  }
  box(ferry.group,p.gold,.48,.10,.10,0,-.12,.62);box(ferry.group,p.gold,.48,.10,.10,0,-.12,-.62);
  ferry.step=function(){if(this.locked||this.inTransit)return;this.goTo(this.index===0?1:0,1150);};
  ferry.updateNodes();
  g.rule(['near_dock','ferry_raft'],()=>ferry.index===0&&!ferry.inTransit);
  g.rule(['ferry_raft','far_dock'],()=>ferry.index===1&&!ferry.inTransit);
  // Separate stone causeway emerges out of the water when the far beacon is
  // fixed. Automatic lift has no draggable handle and remains open thereafter.
  const span=new Elevator({builder:b,id:'cavern_span',position:new THREE.Vector3(3,-1.27,0),positions:[-1.27,0],axis:'y',handle:false,noRiderMove:true}).attach();
  span.automatic=true;
  const bridgeIds=[];
  for(let z=-2;z<=2;z++){const id='tide_span_'+(z<0?'n':'s')+Math.abs(z);bridgeIds.push(id);span.addTile(0,0,z,id,p.stone,{thickness:.43,w:.96,d:.96});}
  for(let z=-2;z<=2;z++)for(const x of [-.51,.51])box(span.group,p.gold,.07,.055,.89,x,-.03,z);
  g.chain(bridgeIds);span.updateNodes();
  let mode=false,roomComplete=false,soloComplete=false,raised=false;
  const opened=()=>raised&&!span.inTransit&&span.index===1;
  g.rule(['far_bridge',bridgeIds[0]],opened);g.rule(['near_bridge',bridgeIds.at(-1)],opened);
  g.rule(['stair_base',mid[1]],opened);
  const raise=(cue=true)=>{
   if(raised)return;raised=true;span.step(1);g.refresh();
   if(cue){sound.playToggle(true);ctx.spawnPulse?.(g.pos('far_beacon'),0xffda91,{radius:.85,duration:1250});}
  };
  // Visible machinery at the two skill pads: cable winch and a brass capstan.
  const machines=new THREE.Group();machines.name='TideWinchAndBeacon';b.group.add(machines);
  const winch=new THREE.Group();winch.position.set(-3,0,3.2);machines.add(winch);
  box(winch,p.ink,.85,.12,.65,0,.06,0);
  for(const x of [-.32,.32])box(winch,p.rose,.16,.70,.44,x,.42,0);
  const drum=mesh(winch,new THREE.CylinderGeometry(.24,.24,.68,16),p.gold,0,.48,0);drum.rotation.z=Math.PI/2;
  for(const x of [-.26,-.16,-.06,.04,.14,.24]){const coil=mesh(winch,new THREE.TorusGeometry(.25,.028,5,18),p.ink,x,.48,0);coil.rotation.y=Math.PI/2;}
  const wheel=mesh(winch,new THREE.TorusGeometry(.30,.045,6,24),p.gold,.43,.48,0);wheel.rotation.y=Math.PI/2;
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const q=box(winch,p.ink,.07,.51,.036,.45,.48,0);q.rotation.x=a;}
  const beacon=new THREE.Group();beacon.position.set(-3,0,-4.72);machines.add(beacon);
  box(beacon,p.rose,.65,.23,.65,0,.115,0);box(beacon,p.ink,.33,.76,.33,0,.61,0);box(beacon,p.gold,.55,.12,.55,0,1.0,0);
  const gem=mesh(beacon,new THREE.OctahedronGeometry(.20),new THREE.MeshBasicMaterial({color:0xffd68a}),0,1.28,0);
  // Permanent readable inlays on stations for both solo and co-op.
  for(const [id,col] of [['winch',0x8de7e6],['far_beacon',0xffd184]]){
   const q=g.pos(id);const pad=new THREE.Mesh(new THREE.RingGeometry(.31,.42,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));pad.position.copy(q);pad.position.y+=.018;machines.add(pad);
  }
  b.animators.push(t=>{gem.rotation.y=t*.54;gem.position.y=1.28+Math.sin(t*1.4)*.06;if(ferry.inTransit){drum.rotation.x=t*3;wheel.rotation.x=t*3;}});
  b.decor(goalAltar({gem:0xffd78b,pal:p.gold,halo:0xffeacd}),{x:0,y:2,z:-7,w:.8,h:1.75,d:.8,name:'tide shrine',soft:true});
  return{
   startNodeId:'start',goalNodeId:'goal',rotatable:false,frame:{floorY:-3.65,padding:1.14,sceneryMargin:1.09,headroom:.18},
   onEnterNode(id){if(id==='far_beacon'&&!mode&&!raised){soloComplete=true;raise();}},
   setCavernCoop(active,done){if(mode===active&&roomComplete===done)return;mode=active;roomComplete=done;if(done)raise(false);},
   useSoloFerry(node){if(mode||!['near_dock','far_dock','ferry_raft','winch'].includes(node)||ferry.inTransit)return false;ferry.step(1);return true;},
   useSoloBeacon(node){if(mode||node!=='far_beacon'||raised)return false;soloComplete=true;raise();return true;},
   puzzleState:()=>[ferry.index,opened()],
   cavernState:()=>({mode:mode?'coop':'solo',ferry:ferry.index,raised,open:opened(),roomComplete,soloComplete})
  };
 }
};
