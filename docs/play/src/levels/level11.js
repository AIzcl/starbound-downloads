// An original ground-level puzzle inside a cutaway library. Two independent
// reading stations release the bronze shutter; the atlas bridge must align
// over a recessed instrument before either visitor can reach the observatory.
import { buildStarArchive } from '../art/starArchive.js';
import { Rotator } from '../mechanisms.js';
import { goalAltar } from '../core/props.js';
import { sound } from '../audio.js';

export const level11={
 id:11,title:'第十一章 · 星图藏书馆',subtitle:'The Atlas of Two Lights',
 hint:'单人依次踏上左右圆环；双人到对应圆环，星旅伴先按 F，灯旅伴再按 F。铜门开启后点击星盘旋钮，连通前后石岸。',
 description:'分赴左右星图，合力开启铜门；转动星盘桥，走到藏书馆最深处。单人依次踏上青色与金色圆环。',
 theme:{masonry:'sandstone',refined:true,shadow:0x263c4e,skyTop:'#576e86',skyBottom:'#d5bda1',accent:'#f3ce80',haze:'#c8b7a6',hazeAmount:.12,breeze:.32},
 ambientFreq:130.81,ambientMode:'celestial',interior:true,
 build(b,ctx){
  const pal=(name,top,lit,shade,core)=>b.pal(name,lit,{top,lit,shade,core});
  const p={
   stone:pal('stone',0xf6e4c7,0xd1b691,0x9d806d,0x665249),
   ivory:pal('ivory',0xffefd6,0xe6d5bb,0xb3a18b,0x655b54),
   rose:pal('rose',0xddae8b,0xbb896e,0x99614f,0x634c47),
   wood:pal('wood',0xbc855d,0x84554d,0x63383e,0x422934),
   ink:pal('ink',0x537c88,0x35576b,0x243e52,0x1b293a),
   teal:pal('teal',0x91beb1,0x639b98,0x497b80,0x2f4e5d),
   gold:pal('gold',0xffe19e,0xcfaa62,0xa47842,0x735138),
   silver:pal('silver',0xcbe6df,0x8cbcbc,0x527b83,0x345362)
  };
  const g=b.graph;g.autoLink=false;
  const floor=b.terrain({name:'continuous archive floor',palette:'stone',baseY:-1});
  const cells=new Map();
  const define=(x,z,id,palette='ivory')=>cells.set(x+','+z,{id,palette});
  define(0,4,'start');define(0,3,'foyer');define(0,2,'crossing');
  for(let x=-4;x<=4;x++)if(x!==0)define(x,2,Math.abs(x)===4?(x<0?'star_desk':'lamp_desk'):'wing_'+(x<0?'w':'e')+Math.abs(x),Math.abs(x)===4?(x<0?'silver':'gold'):'ivory');
  define(0,1,'map_s');define(0,0,'map_n');define(0,-1,'shutter','gold');define(0,-2,'south_landing');
  define(0,-6,'goal','gold');
  // Open reading floor: players may walk around one another, rather than
  // being forced into an invisible single-file line. Furniture footprints
  // stay off the graph; the only route to the rear is through the gate.
  for(let x=-4;x<=4;x++)for(let z=1;z<=4;z++){
    if(cells.has(x+','+z)||Math.abs(x)===4&&z!==2)continue;
    define(x,z,'foyer_'+(x<0?'w':'e')+Math.abs(x)+'_'+z,'ivory');
  }
  // Readable pale stone walk inlays surrounded by furniture and sandstone
  // flooring, with a single real opening for the instrument's bridge.
  for(let x=-5;x<=5;x++)for(let z=-6;z<=4;z++){
   if(Math.abs(x)<=1&&z>=-5&&z<=-3)continue;
   const c=cells.get(x+','+z);
   floor.cell(x,0,z,{id:c?.id,walkable:!!c,palette:c?.palette||(z<-1?'teal':'stone')});
  }
  for(const [key,c] of cells){
   const [x,z]=key.split(',').map(Number);if(z<0)continue;
   for(const [dx,dz] of [[1,0],[0,1]]){
    const n=cells.get((x+dx)+','+(z+dz));if(n)g.link(c.id,n.id);
   }
  }
  g.link('shutter','south_landing');
  buildStarArchive(b,p);
  const gate=new THREE.Group();gate.name='ArchiveGate';gate.position.set(0,0,-.52);b.group.add(gate);
  const mesh=(host,geo,p,x,y,z)=>{const m=new THREE.Mesh(geo,p.material);m.position.set(x,y,z);host.add(m);return m;};
  const box=(host,p,w,h,d,x,y,z)=>mesh(host,new THREE.BoxGeometry(w,h,d),p,x,y,z);
  // Low wings make the two shelves feel like rooms; center portal has moving
  // lattice shutters which physically slide into matching bronze jambs.
  for(const side of [-1,1]){
   box(gate,p.rose,3.14,.70,.26,side*2.85,.35,0);
   box(gate,p.gold,3.18,.075,.32,side*2.85,.73,0);
   box(gate,p.rose,.34,1.72,.43,side*.78,.86,0);
   box(gate,p.gold,.43,.11,.53,side*.78,1.69,0);
  }
  const doors=[];
  for(const side of [-1,1]){
   const leaf=new THREE.Group();leaf.position.x=side*.31;gate.add(leaf);doors.push(leaf);
   box(leaf,p.wood,.60,.11,.13,0,.06,0);box(leaf,p.gold,.60,.08,.14,0,1.31,0);
   for(let k=0;k<4;k++)box(leaf,p.gold,.043,1.24,.073,(k-1.5)*.15,.69,0);
   for(const y of [.40,.88])box(leaf,p.wood,.59,.045,.11,0,y,0);
  }
  // A lit keystone floats above the arch even in the cutaway.
  const crown=mesh(gate,new THREE.OctahedronGeometry(.17),p.gold,0,1.73,0);
  let solo=new Set(),coopMode=false,roomComplete=false,open=false,gateMotion=null;
  const desired=()=>coopMode?roomComplete:solo.size===2;
  g.rule(['map_n','shutter'],()=>open);
  const refresh=(animate=true)=>{
   const next=desired();if(next===open)return;
   open=next;g.refresh();
   if(gateMotion)gateMotion.stop();
   const target=next?1.18:.31;
   if(animate){
    const v={x:Math.abs(doors[1].position.x)};
    gateMotion=new TWEEN.Tween(v).to({x:target},560).easing(TWEEN.Easing.Cubic.InOut)
     .onUpdate(()=>doors.forEach((m,i)=>m.position.x=(i?1:-1)*v.x)).start();
    if(next){sound.playToggle(true);ctx.spawnPulse?.(g.pos('shutter'),0xffe09c,{radius:.68,duration:1000});}
   }else doors.forEach((m,i)=>m.position.x=(i?1:-1)*target);
  };
  // The bridge rotates above a sunken floor rather than floating in the sky.
  const rotor=new Rotator({builder:b,id:'atlas_bridge',position:new THREE.Vector3(0,0,-4),axis:'y',steps:4,
   initialStep:0,dial:true,dialPos:new THREE.Vector3(.42,-.28,.42),dialColor:0x35576b,trimColor:0xffd78a,noRiderMove:true}).attach();
  for(const [i,id] of [[-1,'atlas_w'],[0,'atlas_c'],[1,'atlas_e']])rotor.addTile(i,0,0,id,i===0?p.gold:p.ivory,{thickness:.27});
  g.chain(['atlas_w','atlas_c','atlas_e']);
  rotor.updateNodes();
  const joins=(id,target)=>()=>!rotor.inTransit&&g.pos(id).distanceTo(g.pos(target))<1.08;
  for(const id of ['atlas_w','atlas_e']){
   g.rule(['south_landing',id],joins(id,'south_landing'));
   g.rule([id,'goal'],joins(id,'goal'));
  }
  // Distinct central instrument and moving bronze crossbrace.
  box(rotor.group,p.ink,2.87,.19,.68,0,-.26,0);
  box(rotor.group,p.gold,2.82,.045,.042,0,-.12,.37);
  box(rotor.group,p.gold,2.82,.045,.042,0,-.12,-.37);
  const alt=goalAltar({gem:0xffd888,pal:p.gold,halo:0xffeac3});
  b.decor(alt,{x:0,y:0,z:-6,w:.8,h:1.8,d:.8,name:'archive goal',soft:true});
  b.animators.push(t=>{crown.rotation.y=t*.32;crown.position.y=1.73+Math.sin(t*1.3)*.055;});
  return{
   startNodeId:'start',goalNodeId:'goal',rotatable:false,frame:{floorY:-1.25,padding:1.16,sceneryMargin:1.13,headroom:.28},
   onEnterNode(id){if(!coopMode&&['star_desk','lamp_desk'].includes(id)&&!solo.has(id)){solo.add(id);sound.playToggle(true);ctx.spawnPulse?.(g.pos(id),id==='star_desk'?0xa4e4ec:0xffd58c,{radius:.70,duration:880});refresh();}},
   setArchiveCoop(active,done){if(coopMode===active&&roomComplete===done)return;
    // If an already successful pair separates, leave a safe solo exit.
    if(coopMode&&!active&&roomComplete){solo.add('star_desk');solo.add('lamp_desk');}
    coopMode=active;roomComplete=done;refresh();},
   puzzleState:()=>[open,rotor.stepIndex%2===1],
   archiveState:()=>({mode:coopMode?'coop':'solo',solo:[...solo],open,roomComplete,step:rotor.stepIndex}),
   destroy(){gateMotion?.stop();}
  };
 }
};
