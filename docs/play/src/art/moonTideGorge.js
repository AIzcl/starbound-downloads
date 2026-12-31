// Original river gorge diorama. Broad, connected irregular bed and eroded
// strata surround the traversable terraces; no gameplay geometry is hidden
// inside decorative rocks. All pebbles, ferns and trees are authored meshes.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
import {water,waterfallRibbon} from '../core/props.js';

export function buildMoonTideGorge(b,p){
 const root=new THREE.Group();root.name='MoonTideLandscape';root.userData.pickDisabled=true;b.group.add(root);
 const terrain=new THREE.Group();terrain.name='Sculpted gorge';root.add(terrain);
 let seed=731927;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pal=(c,t,l,s,k,o=.5)=>makePalette(c,{top:t,lit:l,shade:s,core:k,organic:o,plain:true,refined:true,side:THREE.DoubleSide,aoBase:-4,aoHeight:6,aoStrength:.20});
 const basalt=pal(0x394e57,0x82928c,0x536e72,0x354e60,0x243846,.85);
 const shale=pal(0x506b70,0x98aca3,0x78918d,0x4a666c,0x31464f,.8);
 const lichen=pal(0x587c6c,0xb2cc8a,0x7eaa8a,0x4b6e68,0x304b4b,.9);
 const soil=pal(0x576c61,0x91aa87,0x6f886d,0x405e5c,0x2a4244,1);
 const pine=pal(0x3b676b,0x94b391,0x58988c,0x31676c,0x23444f,.65);
 const olive=pal(0x729674,0xc3d6a2,0x91b48b,0x577b70,0x3a514b,.75);
 const bark=pal(0x706456,0xb5a68a,0x896f60,0x665344,0x493f40,.7);
 const pale=pal(0x8ab1b7,0xb7e6df,0x71aaa8,0x4d7b89,0x334f6c,.35);
 const coral=pal(0xb7968b,0xffdbb3,0xe6b397,0xa2767f,0x785c70,.2);
 const light=new THREE.MeshBasicMaterial({color:0x9ce9dd}),blue=new THREE.MeshBasicMaterial({color:0x98b9fc}),amber=new THREE.MeshBasicMaterial({color:0xffdf91});
 const rockGeo=new THREE.DodecahedronGeometry(1,0),ico=new THREE.IcosahedronGeometry(1,1),leafGeo=new THREE.IcosahedronGeometry(1,0),oct=new THREE.OctahedronGeometry(1),box=new THREE.BoxGeometry(1,1,1),cone=new THREE.CylinderGeometry(.42,1,1,9);
 const M=(gp,g,p,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(g,p.material||p);m.position.set(x,y,z);m.scale.set(sx,sy,sz);gp.add(m);return m;};
 const B=(gp,p,x,y,z,w,h,d)=>M(gp,box,p,x,y,z,w,h,d);
 function rock(gp,p,x,y,z,sx,sy,sz){const m=M(gp,rockGeo,p,x,y,z,sx,sy,sz);m.rotation.set((rnd()-.5)*.18,rnd()*6.28,(rnd()-.5)*.18);return m;}
 function branch(gp,p,a,c,r1,r2=r1*.52){
  const av=new THREE.Vector3(...a),cv=new THREE.Vector3(...c),d=cv.clone().sub(av),mid=av.clone().addScaledVector(d,.5);
  const g=new THREE.CylinderGeometry(r2,r1,d.length(),7),m=M(gp,g,p,mid.x,mid.y,mid.z);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;
 }
 // Sculpted terrain apron with a deep continuous river trough. Shape points
 // form a low, irregular fragment of landscape with no rectangular base.
 const outer=[[-7.1,-6.4],[-5.8,-7.6],[-3.5,-8.1],[-1.1,-8.0],[2.0,-7.75],[4.9,-7.0],[6.4,-6.0],[7.1,-3.8],[7.15,-1.1],[7.45,1.8],[6.65,4.4],[5.5,6.75],[3.1,7.45],[.7,7.6],[-2.2,7.4],[-5.0,6.7],[-6.5,5.1],[-7.3,2.9],[-7.05,.2],[-7.35,-3.3]];
 function polygon(points,y,h,p,bevel=.14){
  const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,steps:1});geo.rotateX(-Math.PI/2);
  return M(terrain,geo,p,0,y,0);
 }
 polygon(outer,-3.4,1.0,basalt,.13);
 polygon([[-7.0,2.44],[-5.1,2.44],[-4.15,2.65],[-2.8,2.52],[-1.6,2.54],[1.5,2.52],[2.8,2.48],[4.9,2.55],[6.7,2.35],[6.25,4.8],[5.1,6.5],[2.4,7.03],[-2.3,7],[-4.9,6.4],[-6.1,4.8]],-2.34,1.65,shale,.18);
 polygon([[-7,-2.45],[-5.1,-2.45],[-3.7,-2.6],[-1.7,-2.55],[2.4,-2.55],[4.9,-2.5],[6.6,-2.5],[6.45,-5.6],[4.35,-6.7],[1.5,-7.6],[-2.5,-7.7],[-5.5,-6.9],[-6.7,-5.8]],-2.36,1.66,shale,.16);
 // Eroded edges, alternating shale and moss bands at the two shorelines.
 for(let i=0;i<22;i++){
  const x=-6.45+i*.6;
  for(const sign of [-1,1]){
   if(Math.abs(x)<.95||Math.abs(x-3)<.78)continue;
   const z=sign*(2.47+.13*Math.sin(i*1.8));
   rock(terrain,i%3?basalt:shale,x,-1.10,z,.43+.19*rnd(),.54+.17*rnd(),.43+.18*rnd());
   rock(terrain,lichen,x,-.48,z+sign*.12,.44,.11,.36);
   if(i%3===0)rock(terrain,shale,x,-.29,z+sign*.26,.28,.15,.25);
  }
 }
 // Irregular enclosing cliffs form a distant U. Tall formations are only
 // behind the route, never along the front/right camera sightline.
 for(let i=0;i<13;i++){
  const x=-6.65+i*1.00,z=-6.92-.35*Math.sin(i*1.1);
  let h=2.95+1.35*Math.sin(i*.75+.1)**2;
  if(Math.abs(x)<2.65)continue;
  rock(terrain,i%2?shale:basalt,x,.4+h*.36,z,.79+.22*rnd(),h*.69,.9+.22*rnd());
  for(let j=0;j<3;j++)rock(terrain,j===2?lichen:shale,x+.14*Math.sin(j*2),.18+j*h*.31,z+.18,.96-j*.18,.21+.08*rnd(),.82-j*.11);
 }
 for(let i=0;i<6;i++){
  const z=-5.8+i*1.07,x=-6.34+.21*Math.sin(i*1.8),h=3.1+1.2*Math.sin(i*1.1)**2;
  rock(terrain,i%2?basalt:shale,x,h*.31,z,.92,h*.63,.80);
  rock(terrain,lichen,x+.13,h*.62,z+.14,.68,.22,.75);
 }
 // Natural buttresses fill lower flanks under the stone steps, softly
 // alternating rock shapes and fern-covered ledges.
 for(const x of [-2.45,2.45]){
  rock(terrain,basalt,x,.12,-5.75,.91,.80,.95);
  rock(terrain,shale,x,.55,-6.45,.80,.67,.66);
  rock(terrain,lichen,x,1.04,-6.45,.64,.14,.62);
 }
 function fern(x,y,z,s=1){
  for(let k=0;k<6;k++){
   const a=k*1.047+rnd()*.42,dir=[Math.cos(a),Math.sin(a)],h=.25*s+.16*rnd()*s,len=.21*s+.19*rnd()*s;
   branch(terrain,olive,[x,y,z],[x+dir[0]*len,y+h,z+dir[1]*len],.014*s,.008*s);
   for(let j=0;j<3;j++){const u=(j+1)/3,px=x+dir[0]*len*u,pz=z+dir[1]*len*u,py=y+h*u;const leaf=M(terrain,leafGeo,k%2?olive:lichen,px,py,pz,.10*s*(1-u*.5),.035*s,.06*s);leaf.rotation.y=a;}
  }
 }
 function gem(x,y,z,s=1){
  for(let i=0;i<5;i++){
   const a=i*2.399,h=(.24+.26*rnd())*s,r=(.095+.045*rnd())*s;
   const g=M(terrain,oct,i%3===0?blue:light,x+.18*s*Math.cos(a),y+h*.45,z+.18*s*Math.sin(a),r,h,r);g.rotation.set(.22*Math.sin(a),a,.20*Math.cos(a));
   rock(terrain,pale,x+.16*s*Math.cos(a),y-.01,z+.16*s*Math.sin(a),.18*s,.08*s,.20*s);
  }
 }
 function tree(x,y,z,s=1){
  const t=new THREE.Group();t.name='Willow';terrain.add(t);
  const a=[x,y,z],c=[x-.08*s,y+1.1*s,z+.04*s];branch(t,bark,a,c,.12*s,.07*s);
  for(let k=0;k<5;k++){
   const a=k*2.399,h=(1.12+.52*rnd())*s,r=(.48+.22*rnd())*s,tx=x+Math.cos(a)*r,tz=z+Math.sin(a)*r;
   branch(t,bark,[x-.03*s,y+(.64+k*.08)*s,z],[tx,y+h,tz],.06*s,.018*s);
   for(let j=0;j<4;j++){
    const aa=j*Math.PI/2+a,rad=.34*s+.10*rnd()*s;
    const m=M(t,ico,j%2?pine:olive,tx+Math.cos(aa)*.25*s,y+h+.10*s+(.12*rnd())*s,tz+Math.sin(aa)*.25*s,rad,rad*.70,rad);m.rotation.y=rnd()*6.28;
   }
   for(let j=0;j<3;j++){let xx=tx+(.08+j*.12)*s,zz=tz+.12*s;branch(t,lichen,[xx,y+h+.03*s,zz],[xx+.07*s,y+h-.28*s-.05*j*s,zz+.08*s],.018*s,.008*s);}
  }
 }
 for(const [x,y,z,s] of [[-5.5,-.38,5.05,1.08],[-4.9,-.35,3.68,.73],[5.5,-.38,5.55,.93],[-4.9,-.39,-4.25,.88],[5.3,-.38,-4.62,.96],[4.8,1.0,-6.05,.68],[-3.8,.78,-6.13,.62]])tree(x,y,z,s);
 for(let i=0;i<54;i++){
  const sign=i%2===0?-1:1, x=(i%4<2?-1:1)*(4.3+rnd()*1.75),z=sign*(3.0+rnd()*2.8);
  const y=-.36+.04*rnd();
  if(i%4===0)gem(x,y,z,.7+rnd()*.55);else fern(x,y,z,.6+rnd()*.65);
  if(i%3===0)rock(terrain,soil,x,y-.08,z,.21+rnd()*.26,.12,.20+rnd()*.18);
 }
 // Architectural ruin accents: ascending terrace parapets, carved lantern
 // plinths and two half-arches on either side of the destination.
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const x=side*1.27,z=-5.03-j*.60,y=j*.47+.10;
  B(terrain,p.ink,x,y,z,.25,.33,.69);B(terrain,p.gold,x,y+.18,z,.28,.05,.70);
 }
 for(const x of [-1.68,1.68]){
  B(terrain,p.rose,x,2.07,-7.0,.72,.14,.72);B(terrain,p.ivory,x,2.91,-7.0,.42,1.58,.42);
  B(terrain,p.gold,x,3.73,-7.0,.66,.13,.62);
  for(let k=0;k<2;k++)B(terrain,p.rose,x,2.27+k*1.30,-7.0,.55,.09,.55);
 }
 // Decorative arch crown behind the altar, shaped as a series of voussoirs.
 for(let k=0;k<16;k++){
  let a=Math.PI*(k+.5)/16;const m=B(terrain,k%3===0?p.gold:p.ivory,1.68*Math.cos(a),3.74+1.12*Math.sin(a),-7.0,.37,.27,.56);m.rotation.z=a+Math.PI/2;
 }
 // Brass lamps with shaded glass, and a readable crescent inlay at the goal.
 function lantern(x,y,z){
  B(terrain,p.rose,x,y+.14,z,.48,.28,.48);branch(terrain,p.gold,[x,y+.28,z],[x,y+.89,z],.045,.045);
  M(terrain,oct,amber,x,y+.89,z,.14,.23,.14);B(terrain,p.ink,x,y+1.14,z,.26,.08,.26);
 }
 lantern(-3.8,0,5.62);lantern(3.7,0,5.6);lantern(-3.7,0,-4.66);lantern(3.7,0,-4.59);
 for(const x of [-1.0,1.0])lantern(x,2,-6.75);
 terrain.userData.artStats=batchStaticArt(terrain,'Moon gorge rock and foliage');
 for(const m of terrain.children){m.userData.noFrame=false;m.userData.stonework=true;}
 // Bound the river to the gorge, with a rear waterfall and animated pale
 // current marks. There is no enormous ocean under this inland chapter.
 const stream=water({size:9,deep:0x17636a,shallow:0x91d7c6,opacity:1});
 stream.scale.set(1.49,1,.59);stream.position.set(0,-.70,0);stream.userData.noFrame=true;root.add(stream);
 // A low sill and spillway close the river section at the downstream mouth.
 const spill=waterfallRibbon({height:1.53,width:4.47,color:0x78beba,foam:0xbde5da});
 spill.position.set(6.69,-.695,0);spill.rotation.y=Math.PI/2;
 spill.userData.noFrame=true;spill.userData.waterfall.ripple.visible=false;root.add(spill);
 const basin=M(root,new THREE.PlaneGeometry(.51,4.44).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x629a9b}),6.93,-2.22,0);basin.userData.noFrame=true;
 const cascade=waterfallRibbon({height:2.85,width:1.34,color:0x8dcfca,foam:0xecfff3});
 cascade.position.set(-6.15,2.45,-.1);cascade.rotation.y=Math.PI/2;root.add(cascade);cascade.userData.noFrame=true;
 const current=new THREE.Group();current.name='River glints';current.userData.noFrame=true;root.add(current);
 const foamMat=new THREE.MeshBasicMaterial({color:0xc5efe2,transparent:true,opacity:.22,depthWrite:false});
 for(let i=0;i<32;i++){
  const g=new THREE.Mesh(new THREE.PlaneGeometry(.25+rnd()*.5,.026).rotateX(-Math.PI/2),foamMat);
  g.position.set(-6.5+rnd()*13,-.681,-2.1+rnd()*4.2);g.userData.originX=g.position.x;current.add(g);
 }
 b.animators.push(t=>{for(const m of current.children)m.position.x=((m.userData.originX+6.5+t*.21)%13+13)%13-6.5;});
 return root;
}
