import {makeLetter} from '../art/letterProp.js';
// Original chapter-13 / chapter-15 endings. An isolated scene means the film can pose
// actors without modifying authoritative graph anchors, room poses or saves.
// One cached set per GameApp; cancellation never emits a completion.
import { Ida } from '../entities.js';
import { applySkin } from '../net/coop.js';
import { makePalette } from '../core/materials.js';
import { batchStaticArt } from '../art/staticBatch.js';
import { pointedFrame } from '../art/sanctuaryArchitecture.js';
export const REUNION_DURATION=6900;
export const SWAP_DURATION=5200;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
const lerp=(a,b,t)=>a+(b-a)*t;
export function reunionBeat(ms){
 const t=clamp(ms/1000,0,REUNION_DURATION/1000),walk=ease((t-.3)/1.9),embrace=ease((t-2.12)/.77),release=ease((t-4.65)/.95);
 const hold=embrace*(1-release),step=Math.sin(Math.PI*4*clamp((t-.3)/1.9));
 return {t,walk,hold,release,step,stepWeight:t>.3&&t<2.2?Math.sin(Math.PI*clamp((t-.3)/1.9)):0,
  caption:t<2.33?'穿过漫长的黑暗，终于找到了彼此。':t<4.97?'有你在，连黑夜也变得温柔。':'愿我们的星光，一直相伴。'};
}
function material(c,l,s){return makePalette(c,{top:l,lit:c,shade:s,core:s,plain:true,refined:true,side:THREE.DoubleSide,aoStrength:.05});}
function mesh(g,geo,p,x,y,z){const m=new THREE.Mesh(geo,p.material||p);m.position.set(x,y,z);g.add(m);return m;}
const block=(g,p,x,y,z,w,h,d)=>mesh(g,new THREE.BoxGeometry(w,h,d),p,x,y,z);
export class ChapterReunion {
 constructor({renderer,doc,win,sound}){Object.assign(this,{renderer,doc,win,sound,active:false,scene:null,finish:null,timer:null,startAt:0});}
 _build(){
  const s=this.scene=new THREE.Scene();s.background=new THREE.Color(0x203c46);
  // The scenery uses a palette shader, but the new wax/paper letter prop
  // has PBR materials. Without scene lights the sealed envelopes render black.
  const hemi=new THREE.HemisphereLight(0xffefcf,0x566c7b,.82),key=new THREE.DirectionalLight(0xffe2b9,.72);key.position.set(-3,6,5);s.add(hemi,key);
  this.camera=new THREE.PerspectiveCamera(38,1,.08,70);
  const set=new THREE.Group();set.name='Reunion stone shrine';s.add(set);
  const stone=material(0x6d8881,0xadbba5,0x364f56),ivory=material(0xc1ceac,0xf5e9c3,0x75958a),ink=material(0x365361,0x68848a,0x21394b),gold=material(0xc9aa71,0xffdf9b,0x8f7750);
  const light=new THREE.MeshBasicMaterial({color:0xffd998}),mint=new THREE.MeshBasicMaterial({color:0x99e5d6}),dark=new THREE.MeshBasicMaterial({color:0x18323c});
  // The dais echoes the actual sanctuary summit, with a circular.
  mesh(set,new THREE.CylinderGeometry(2.75,3.0,.40,72),ink,0,-.28,0);
  mesh(set,new THREE.CylinderGeometry(2.53,2.75,.18,72),stone,0,-.09,0);
  mesh(set,new THREE.CircleGeometry(2.36,72).rotateX(-Math.PI/2),ivory,0,.003,0);
  for(const [r,w] of [[.90,.022],[1.10,.045],[1.94,.028],[2.23,.050]]){
   mesh(set,new THREE.RingGeometry(r-w,r,64).rotateX(-Math.PI/2),r<1.2?gold:stone,0,.008,0);
  }
  // Two intertwined eight-point compass roses; purely geometric inlay.
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,r=i%2?1.95:1.73;
   const q=mesh(set,new THREE.BoxGeometry(.22,.013,.22),i%2?stone:gold,Math.cos(a)*r,.008,Math.sin(a)*r);q.rotation.y=-a+Math.PI*.25;
  }
  block(set,ink,0,1.26,-2.56,7.6,3.1,.45);
  block(set,stone,0,.03,-2.20,7.2,.20,.68);
  block(set,ivory,0,2.69,-2.32,7.3,.13,.58);
  for(const x of [-1.8,1.8]){
   block(set,stone,x,.64,-1.46,.42,1.64,.57);
   block(set,ivory,x,.16,-1.46,.65,.15,.77);
   block(set,gold,x,1.41,-1.46,.58,.17,.73);
   block(set,stone,x,1.72,-1.46,.41,.50,.57);
   for(let i=0;i<3;i++)block(set,ivory,x+(i-1)*.093,.85,-1.16,.023,1.02,.035);
   pointedFrame(set,gold,x,.19,-2.12,.76,2.15,.055,.10);
   mesh(set,new THREE.OctahedronGeometry(.14),x<0?mint:light,x,1.60,-1.46);
  }
  pointedFrame(set,ivory,0,.13,-1.59,3.78,3.34,.25,.33);
  pointedFrame(set,gold,0,.25,-1.39,3.39,3.02,.055,.07);
  // Stained stone sun disc behind the actors, assembled from actual small panes.
  mesh(set,new THREE.CircleGeometry(.64,48),dark,0,1.94,-2.29);
  mesh(set,new THREE.TorusGeometry(.67,.038,7,48),gold,0,1.94,-2.20);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,q=mesh(set,new THREE.OctahedronGeometry(.09),i%3===0?light:mint,Math.cos(a)*.48,1.94+Math.sin(a)*.48,-2.19);q.scale.set(1,1.3,.28);q.rotation.z=a;
  }
  mesh(set,new THREE.OctahedronGeometry(.20),light,0,1.94,-2.17);
  batchStaticArt(set,'Reunion sanctuary stonework');
  this.sanctumSet=set;
  const echo=this.echoSet=new THREE.Group();echo.name='Echo Moon Court';s.add(echo);echo.visible=false;
  const basalt=material(0x667293,0xa5b0c7,0x424d71),violet=material(0x8b80a1,0xbbaeca,0x635b80);
  mesh(echo,new THREE.CylinderGeometry(2.85,3,.28,64),basalt,0,-.17,0);
  mesh(echo,new THREE.CircleGeometry(2.67,64).rotateX(-Math.PI/2),ivory,0,.002,0);
  for(let k=0;k<4;k++)mesh(echo,new THREE.RingGeometry(.82+k*.52,.85+k*.52,72).rotateX(-Math.PI/2),k%2?basalt:gold,0,.012,0);
  for(let d of [-1,1]){const x=d*1.70;block(echo,violet,x,1.22,-2.05,.62,2.45,.78);block(echo,ivory,x,2.49,-2.05,.79,.17,.91);
   mesh(echo,new THREE.SphereGeometry(.42,24,14,0,Math.PI*2,0,Math.PI/2),basalt,x,2.57,-2.05);
   for(const y of [.22,1.19,2.25])block(echo,gold,x,y,-1.64,.52,.065,.03);
   mesh(echo,new THREE.OctahedronGeometry(.15),d<0?mint:light,x,1.71,-1.58);
  }
  for(let i=0;i<36;i++){const a=i*Math.PI/36,c=(i+1)*Math.PI/36,r=1.38,y=1.22,shape=new THREE.Shape();
   shape.moveTo(r*Math.cos(a),y+r*Math.sin(a));shape.lineTo((r+.22)*Math.cos(a),y+(r+.22)*Math.sin(a));shape.lineTo((r+.22)*Math.cos(c),y+(r+.22)*Math.sin(c));shape.lineTo(r*Math.cos(c),y+r*Math.sin(c));shape.closePath();mesh(echo,new THREE.ExtrudeGeometry(shape,{depth:.25,bevelEnabled:false}),i%5?ivory:gold,0,0,-1.85);}
  mesh(echo,new THREE.SphereGeometry(.94,32,20),light,0,1.95,-2.55);
  batchStaticArt(echo,'Echo moon court stonework');

  const mirror=this.mirrorSet=new THREE.Group();mirror.name='Mirror sanctum · exchange and homecoming';s.add(mirror);mirror.visible=false;
  const verdigris=material(0x6e998c,0xb9c9a8,0x3d676a),blueStone=material(0x446f76,0x83a6a1,0x294955),cream=material(0xd0c4a0,0xffeac0,0x998e75);
  mesh(mirror,new THREE.CylinderGeometry(3.1,3.35,.45,64),blueStone,0,-.29,0);
  mesh(mirror,new THREE.CylinderGeometry(2.82,3.1,.23,64),verdigris,0,-.10,0);
  mesh(mirror,new THREE.CircleGeometry(2.58,80).rotateX(-Math.PI/2),cream,0,.018,0);
  for(const [r,w] of [[.69,.028],[1.02,.025],[2.2,.055],[2.52,.024]])mesh(mirror,new THREE.RingGeometry(r-w,r+w,80).rotateX(-Math.PI/2),r<1.2?gold:blueStone,0,.027,0);
  for(let i=0;i<32;i++){let a=i*Math.PI/16,d=2.35;let q=block(mirror,i%4===0?gold:stone,Math.cos(a)*d,.031,Math.sin(a)*d,.10,.012,.045);q.rotation.y=-a;}
  for(let side of [-1,1]){
   for(let j=0;j<3;j++){const x=side*(1.77+j*.63),z=-1.5-j*.14;block(mirror,blueStone,x,.95,z,.35,1.9,.52);block(mirror,cream,x,.11,z,.53,.21,.70);block(mirror,gold,x,1.85,z,.44,.12,.62);mesh(mirror,new THREE.CylinderGeometry(.20,.26,.37,12),verdigris,x,2.10,z);}
   pointedFrame(mirror,cream,side*2.17,.1,-2.07,1.29,2.55,.13,.21);
   mesh(mirror,new THREE.OctahedronGeometry(.16),side<0?mint:light,side*1.77,1.5,-1.17);
  }
  pointedFrame(mirror,cream,0,.04,-1.68,3.14,3.35,.22,.28);pointedFrame(mirror,gold,0,.20,-1.54,2.78,2.94,.047,.07);
  mesh(mirror,new THREE.CircleGeometry(.9,72),blueStone,0,1.72,-1.95);
  mesh(mirror,new THREE.TorusGeometry(.95,.035,8,72),gold,0,1.72,-1.89);
  for(let j=0;j<24;j++){const a=j*Math.PI/12;let m=mesh(mirror,new THREE.OctahedronGeometry(.065),j%3?mint:light,Math.cos(a)*.81,1.72+Math.sin(a)*.81,-1.88);m.scale.set(.7,1,.4);m.rotation.z=a;}
  batchStaticArt(mirror,'Mirror sanctuary stonework');
  this.mirrorHoops=new THREE.Group();s.add(this.mirrorHoops);this.mirrorHoops.position.set(0,1.68,-1.48);
  for(let j=0;j<3;j++){let q=mesh(this.mirrorHoops,new THREE.TorusGeometry(.64+j*.10,.017,8,64),j%2?gold:mint,0,0,0);q.rotation.y=.4+j*.55;q.rotation.z=j*.36;}
  const grove=this.groveSet=new THREE.Group();grove.name='Root sanctuary closing shrine';s.add(grove);grove.visible=false;
  const pine=material(0x507d62,0xa6c18b,0x274a47),bark=material(0x775c46,0xc59e6d,0x463e36);
  mesh(grove,new THREE.CylinderGeometry(3.25,3.55,.32,64),blueStone,0,-.20,0);mesh(grove,new THREE.CircleGeometry(3.0,64).rotateX(-Math.PI/2),ivory,0,.002,0);
  for(let k=0;k<3;k++)mesh(grove,new THREE.RingGeometry(.76+k*.64,.79+k*.64,64).rotateX(-Math.PI/2),k%2?gold:stone,0,.014,0);
  for(const d of [-1,1]){
   for(let j=0;j<5;j++){const x=d*(1.5+j*.62),z=-2.15-j*.11;mesh(grove,new THREE.DodecahedronGeometry(1,0),blueStone,x,.6+(j%2)*.2,z,.72,1.65+(j%3)*.23,.78);}
   for(let k=0;k<3;k++){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(d*2.8,.12,-1.95+k*.32),new THREE.Vector3(d*1.95,.30,-1.35),new THREE.Vector3(d*1.54,.9+k*.2,-1.55),new THREE.Vector3(d*.68,1.95+k*.22,-1.91)]);mesh(grove,new THREE.TubeGeometry(curve,24,.075+k*.02,8),bark,0,0,0);}
   for(let j=0;j<9;j++){const x=d*(1.36+j*.16),z=-1.5+(j%3)*.17;mesh(grove,new THREE.IcosahedronGeometry(.28,1),pine,x,.09+(j%3)*.10,z,1.1,.44,.8);if(j%2===0)mesh(grove,new THREE.OctahedronGeometry(.09),d<0?mint:light,x,.35,z);}
  }
  pointedFrame(grove,stone,0,.14,-1.84,2.7,3.31,.18,.3);
  pointedFrame(grove,gold,0,.22,-1.65,2.43,3.03,.045,.07);
  mesh(grove,new THREE.OctahedronGeometry(.38),mint,0,2.18,-1.91,.8,1.44,.8);
  batchStaticArt(grove,'Root sanctuary closing shrine');
  const palace=this.palaceSet=new THREE.Group();palace.name='Palace closing letter hall';s.add(palace);palace.visible=false;
  const cobalt=material(0x567c9c,0x9fb5c5,0x334d68),rose=material(0xab8090,0xe7c2ad,0x785d7a);
  mesh(palace,new THREE.CylinderGeometry(3.35,3.5,.30,64),cobalt,0,-.17,0);
  mesh(palace,new THREE.CircleGeometry(3.08,64).rotateX(-Math.PI/2),ivory,0,.004,0);
  for(let k=0;k<3;k++)mesh(palace,new THREE.RingGeometry(.72+k*.71,.755+k*.71,64).rotateX(-Math.PI/2),k%2?cobalt:gold,0,.012,0);
  for(let d of [-1,1])for(let j=0;j<3;j++){let x=d*(1.45+j*.73);block(palace,cobalt,x,.95,-2.1,.47,1.9,.58);block(palace,gold,x,1.91,-2.1,.63,.12,.68);block(palace,rose,x,.22,-1.82,.41,.13,.73);pointedFrame(palace,ivory,x,.23,-1.80,.61,1.54,.055,.11);for(let k=0;k<4;k++)block(palace,k%2?rose:gold,x,.41+k*.27,-1.63,.36,.14,.09);}
  pointedFrame(palace,cobalt,0,.13,-1.68,2.64,3.28,.24,.32);pointedFrame(palace,gold,0,.21,-1.51,2.36,3.02,.061,.07);
  for(let k=0;k<9;k++){const a=k*Math.PI/4;let q=mesh(palace,new THREE.OctahedronGeometry(.10),light,Math.cos(a)*.7,1.78+Math.sin(a)*.7,-1.91);q.scale.set(.58,1,.55);}
  // The roof observatory silhouette follows the redesigned chapter.
  block(palace,gold,0,3.34,-1.93,4.60,.10,.40);
  const cupola=mesh(palace,new THREE.SphereGeometry(1.18,40,20,0,Math.PI*2,0,Math.PI/2),verdigris,0,3.36,-1.93);cupola.scale.set(1,.60,.55);
  for(const d of [-1,1])for(let j=0;j<4;j++){let x=d*(1.50+j*.40);mesh(palace,new THREE.CylinderGeometry(.036,.036,.42,12),cream,x,2.17,-1.75);}
  batchStaticArt(palace,'Palace closing architecture');
  const rift=this.riftSet=new THREE.Group();rift.name='Rift mineral observatory';s.add(rift);rift.visible=false;
  mesh(rift,new THREE.CylinderGeometry(3.1,3.48,.34,64),blueStone,0,-.18,0);
  mesh(rift,new THREE.CircleGeometry(2.86,64).rotateX(-Math.PI/2),stone,0,.004,0);
  for(let d of [-1,1])for(let j=0;j<6;j++){const x=d*(1.15+j*.36);mesh(rift,new THREE.IcosahedronGeometry(1,1),blueStone,x,.46,-2.25,.52,1.5+.33*Math.sin(j*2),.68);const q=mesh(rift,new THREE.OctahedronGeometry(.29),d<0?mint:light,x,.99+.21*Math.sin(j),-1.94,.59,1.7,.59);q.rotation.z=d*.24;}
  for(let j=0;j<3;j++){const q=mesh(rift,new THREE.TorusGeometry(.67+j*.11,.022,8,48),j%2?mint:gold,0,1.83,-1.87);q.rotation.set(j*.33,j*.69,.3);}
  mesh(rift,new THREE.OctahedronGeometry(.24),light,0,1.83,-1.87,.6,1.4,.6);
  batchStaticArt(rift,'Rift mineral observatory');
  this.actors=[0,1].map(role=>{
   const a=new Ida();applySkin(a,role);
   a.group.scale.setScalar(1);a.presenceRing.visible=false;a._coopBeacon.group.visible=false;
   a._celebrating=true;s.add(a.group);return a;
  });
  // Quiet star dust, one draw call. It gathers into the shared light.
  const n=72,positions=new Float32Array(n*3);this.dustPositions=positions;
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  this.dust= new THREE.Points(geo,new THREE.PointsMaterial({color:0xffe6a5,size:.023,transparent:true,opacity:.72,depthWrite:false,sizeAttenuation:true}));s.add(this.dust);
  this.star=new THREE.Group();s.add(this.star);
  const core=mesh(this.star,new THREE.OctahedronGeometry(.10),light,0,0,0);
  const hoop=mesh(this.star,new THREE.TorusGeometry(.16,.008,6,32),mint,0,0,0);hoop.rotation.y=.6;
  this.starCore=core;this.starHoop=hoop;
  this.letters=[0x66b7ad,0xcc986d].map(c=>{const g=makeLetter(0xf5dfb9,c);g.visible=false;s.add(g);return g;});
  this.relics=[mint,light].map(m=>{const r=mesh(s,new THREE.OctahedronGeometry(.12),m,0,0,0);r.visible=false;return r;});
 }
 _overlay(){
  if(this.overlay)return;
  const el=this.overlay=this.doc.createElement('section');
  el.id='chapter-reunion';el.hidden=true;el.setAttribute('role','region');el.setAttribute('aria-label','终章双人过场');
  const top=this.doc.createElement('div');top.className='reunion-heading';top.textContent='星辉相照';
  const skip=this.doc.createElement('button');skip.type='button';skip.className='reunion-skip';skip.textContent='跳过  ›';skip.setAttribute('aria-label','跳过过场并查看通关结果');skip.addEventListener('click',()=>this.skip());
  const bottom=this.caption=this.doc.createElement('p');bottom.className='reunion-caption';bottom.setAttribute('aria-live','polite');
  const progress=this.progress=this.doc.createElement('span');progress.className='reunion-time';progress.setAttribute('aria-hidden','true');
  el.append(top,skip,bottom,progress);this.doc.body.append(el);this.skipButton=skip;
 }
 start(finish,chapter=13){
  if(this.active||!this.doc?.body||typeof finish!=='function')return false;
  try{if(!this.scene)this._build();this._overlay();}
  catch(e){console.warn('Optional reunion cutscene unavailable:',e);return false;}
  this.variant=chapter===160?'mirrorSwap':chapter===16?'mirrorFinal':chapter===15?'echo':chapter===17?'grove':chapter===18?'palace':chapter===19?'rift':'sanctum';
  const mirrored=this.variant.startsWith('mirror');this.duration=this.variant==='mirrorSwap'?SWAP_DURATION:REUNION_DURATION;
  this.sanctumSet.visible=this.variant==='sanctum';this.echoSet.visible=this.variant==='echo';this.groveSet.visible=this.variant==='grove';this.palaceSet.visible=this.variant==='palace';this.riftSet.visible=this.variant==='rift';this.mirrorSet.visible=mirrored;this.mirrorHoops.visible=mirrored;
  this.scene.background.setHex(mirrored?0x416c72:this.variant==='echo'?0x555c80:this.variant==='grove'?0x355850:this.variant==='palace'?0x4f667f:this.variant==='rift'?0x294b58:0x203c46);
  this.overlay.querySelector('.reunion-heading').textContent=this.variant==='mirrorSwap'?'以你的眼睛看世界':this.variant==='mirrorFinal'?'镜中的归途':this.variant==='echo'?'彼此回声':this.variant==='grove'?'互为根脉':this.variant==='palace'?'未寄的信':this.variant==='rift'?'借你的目光':'星辉相照';
  this.skipButton.setAttribute('aria-label',this.variant==='mirrorSwap'?'跳过身份交换动画':'跳过过场并查看通关结果');
  this.active=true;this.finish=finish;this.startAt=performance.now();this.lastCaption='';
  this.doc.body.classList.add('reunion-playing');this.overlay.hidden=false;
  if(this.variant==='mirrorSwap')this.sound?.playToggle?.(true);else this.sound?.playWin?.();
  this.timer=this.win.setTimeout(()=>this.skip(),this.duration+500);
  this.sample(0);return true;
 }
 sample(ms){
  if(!this.scene)return;
  const q=reunionBeat(ms),echo=this.variant==='echo',swap=this.variant==='mirrorSwap',mirror=this.variant.startsWith('mirror'),grove=this.variant==='grove',palace=this.variant==='palace',rift=this.variant==='rift';
  if(swap){q.walk=ease((q.t-.25)/1.45);q.hold=ease((q.t-1.45)/.6)*(1-ease((q.t-3.45)/.7));q.release=ease((q.t-3.45)/.9);q.caption=q.t<1.6?'把你看到的世界，借给我片刻。':q.t<3.45?'光穿过镜面，星与灯交换了彼此的颜色。':'现在，让我走你曾经走过的路。';}
  if(this.variant==='mirrorFinal')q.caption=q.t<2.33?'我终于学会了，用你的眼睛看这一片天空。':q.t<4.97?'镜中的路不再分离，每一步都有另一束光。':'回家吧，这一次我们并肩。';
  if(rift)q.caption=q.t<2.33?'原来光从来没有消失，只是在另一双眼睛里。':q.t<4.97?'你让我看见了无法独自看见的道路。':'以后，仍然为彼此留一束光。';
  if(palace)q.caption=q.t<2.33?'那些难以说出口的话，终于抵达彼此的心里。':q.t<4.97?'有些信不需要地址，只需要一个愿意倾听的人。':'下一封信，我们一起写。';
  if(grove)q.caption=q.t<2.33?'我们各自走向黑暗，却把光留给了对方。':q.t<4.97?'从此，每一条根脉都能听见另一端的心跳。':'无论道路怎样生长，都有彼此。';
  if(echo)q.caption=q.t<2.33?'原来每一次呼唤，都曾有你在另一端。':q.t<4.97?'两束光终于相聚，夜空也听见了我们的回答。':'下一段旅程，我们仍然一起走。';
  for(let i=0;i<2;i++){
   const a=this.actors[i],d=i===0?1:-1,inner=i===0?1:-1;
   const exchanged=this.variant==='mirrorFinal'||swap&&q.t>=2.62;applySkin(a,exchanged?1-i:i);
   const dist=lerp(.84,swap?.56:palace?.42:grove?.40:echo?.36:.24,q.walk)+(swap?.22:.13)*q.release;
   a.group.position.set(-d*dist,.013,0);
   a.group.rotation.set(0,d*lerp(.44,.14,q.walk)*(1-q.release*.7),0);if(swap)a.group.rotation.y+=d*.32*q.hold;
   a.body.position.y=.014*Math.abs(q.step)*q.stepWeight;
   a.body.rotation.z=-d*.044*q.hold;
   a.headGroup.rotation.set(.015+q.hold*.035,d*.12*(1-q.walk)+d*.18*q.hold,-d*.065*q.hold);
   for(const leg of a.legs){
    const swing=leg.side*q.step*q.stepWeight;
    a.poseLeg(leg,swing*.056,Math.max(0,swing)*.034,swing*.6);
    const inward=leg.side===inner;
    leg.arm.rotation.z=inward?inner*lerp(.22,palace?.64:grove?.74:echo?1.05:1.48,q.hold):leg.side*.18;
    // The two inside arms reach behind each other's shoulder; the role
    // tools are carried in the outside hands and never intersect the hug.
    leg.arm.rotation.x=inward?lerp(0,swap?-.75:palace?-.52:grove?-.62:echo?-.40:.30,q.hold):-.16;
   }
   a.drape(q.step*.35*q.stepWeight,Math.abs(q.step)*q.stepWeight*.2,0);
   a.cape.rotation.x=.02+.03*Math.sin(q.t*2.0)+.08*q.hold;
   a.hatRig.rotation.x=-.06+.025*Math.sin(q.t*2.3);
   for(const eye of a.eyes)eye.scale.y=lerp(1,.22,q.hold*.88);
   a.shadow.material.opacity=.22;
  }
  for(let i=0;i<2;i++){const r=this.relics[i],d=i===0?-1:1,merge=ease((q.t-2.15)/1.95);r.visible=swap||(echo||grove||rift)&&merge<.995;if(swap){const cross=ease((q.t-1.78)/1.55);r.position.set(lerp(d*.68,-d*.68,cross),.88+.47*Math.sin(Math.PI*cross),.04+d*.10*Math.sin(Math.PI*cross));}else r.position.set(d*(.62*(1-merge)),.68+.70*merge,.02);r.rotation.y=q.t*(i?1:-1);r.scale.setScalar(1-.40*merge);}
  for(let i=0;i<2;i++){
   const letter=this.letters[i],d=i===0?-1:1,u=ease((q.t-1.75)/2.4);letter.visible=palace&&u<.995;
   letter.position.set(d*.56*(1-u),.63+.73*u+.13*Math.sin(Math.PI*u),.25-.14*u);
   letter.rotation.set(-.28+.50*u,d*(.42+.65*u),-d*.10);letter.scale.setScalar(.83-.45*u);
  }
  this.star.position.set(0,1.12+.30*ease((q.t-2.5)/1.8)+.11*Math.sin(q.t*1.8),-.04);
  this.star.scale.setScalar(swap?.14+.72*Math.sin(Math.PI*ease((q.t-1.5)/2.4)):.25+.75*ease((q.t-1.7)/1.1));
  if(mirror){this.mirrorHoops.rotation.y=.12*Math.sin(q.t*.65);for(let i=0;i<3;i++)this.mirrorHoops.children[i].rotation.z=q.t*(i%2?-.27:.20)+i*.36;}
  this.starCore.rotation.set(q.t*.8,q.t*1.7,.4);
  this.starHoop.rotation.set(q.t*.22,q.t*.66,.32);
  for(let i=0;i<this.dustPositions.length/3;i++){
   const ang=i*2.399+q.t*.13,r=(.22+(i%13)*.16)*(1-.34*q.hold);
   const y=.05+(i%17)/17*2.3+.14*Math.sin(q.t*.82+i);
   this.dustPositions.set([Math.cos(ang)*r,y,Math.sin(ang)*r],i*3);
  }
  this.dust.geometry.attributes.position.needsUpdate=true;
  if(q.caption!==this.lastCaption&&this.caption){this.caption.textContent=q.caption;this.lastCaption=q.caption;}
  if(this.progress)this.progress.style.transform='scaleX('+clamp(ms/(this.duration||REUNION_DURATION))+')';
 }
 render(now=performance.now()){
  if(!this.active)return false;
  const ms=now-this.startAt;if(ms>=(this.duration||REUNION_DURATION)){this.skip();return false;}
  this.sample(ms);
  const w=this.renderer.domElement.clientWidth||this.renderer.domElement.width,h=this.renderer.domElement.clientHeight||this.renderer.domElement.height;
  const aspect=Math.max(.2,w/Math.max(1,h));this.camera.aspect=aspect;
  const f=ease(ms/5500),rift=this.variant==='rift',zoom=(aspect<1.20?1.20/aspect:1)*(rift?1.19:1);
  // Keep both faces and foot contacts inside the frame during the push.
  this.camera.position.set(lerp(.28,.05,f),lerp(1.43,1.14,f)*zoom,lerp(3.7,3.30,f)*zoom);
  this.camera.lookAt(0,rift?.88:.71,-.03);this.camera.updateProjectionMatrix();
  this.renderer.render(this.scene,this.camera);return true;
 }
 skip(){if(!this.active)return false;const cb=this.finish;this.cancel();cb?.();return true;}
 cancel(){
  if(this.timer!==null)this.win.clearTimeout(this.timer);this.timer=null;
  this.active=false;this.finish=null;
  this.doc?.body?.classList.remove('reunion-playing');if(this.overlay)this.overlay.hidden=true;
 }
}
