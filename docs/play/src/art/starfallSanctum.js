// Original enclosed geological sanctuary. The scenery is not a floating
// island: a wide continuous cave interior extends beyond the playable frame.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
import {water} from '../core/props.js';
import {buildSanctuaryArchitecture,buildStrata} from './sanctuaryArchitecture.js';

export function buildStarfallSanctum(b,p){
 const outer=new THREE.Group();outer.name='Starfall cavern environment';outer.userData.noFrame=true;outer.userData.pickDisabled=true;b.group.add(outer);
 const terrain=new THREE.Group();terrain.name='Continuous cave walls';outer.add(terrain);
 const TAU=Math.PI*2;
 let seed=3247168;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pal=(a,t,l,s,k)=>makePalette(a,{top:t,lit:l,shade:s,core:k,organic:.9,plain:true,refined:true,side:THREE.DoubleSide,aoBase:-4,aoHeight:7,aoStrength:.25});
 const dark=pal(0x152d37,0x3a565d,0x243e48,0x162b38,0x0b1726);
 const stone=pal(0x244652,0x5b7c7b,0x3d5c65,0x253b4a,0x142d3d);
 const moss=pal(0x3e655a,0x82ab81,0x567c66,0x284c48,0x183733);
 const lichen=pal(0x3f736b,0x7db69a,0x548e7e,0x365c69,0x1a3f44);
 const amber=new THREE.MeshBasicMaterial({color:0xffe4a3});
 const blue=new THREE.MeshBasicMaterial({color:0x82e5de});const blueShadow=new THREE.MeshBasicMaterial({color:0x4fa6ad});const violet=new THREE.MeshBasicMaterial({color:0xa1a4e0});
 const gemGold=pal(0xdbaf6c,0xfff5be,0xffdd89,0xc58f56,0x826744),gemTeal=pal(0x61b7bb,0xcaffef,0x87e6db,0x399ba6,0x265b79),gemViolet=pal(0x8a8dc2,0xe1d9fa,0xb5b8e7,0x7977b7,0x56517d);
 const rockGeo=new THREE.DodecahedronGeometry(1,0),oct=new THREE.OctahedronGeometry(1),box=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(.2,1,1,7);
 function mesh(host,geo,p,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,p.material||p);m.position.set(x,y,z);m.scale.set(sx,sy,sz);host.add(m);return m;}
 const block=(h,p,x,y,z,w,H,d)=>mesh(h,box,p,x,y,z,w,H,d);
 function rock(p,x,y,z,sx,sy,sz){let m=mesh(terrain,rockGeo,p,x,y,z,sx,sy,sz);m.rotation.set((rnd()-.5)*.35,rnd()*6.28,(rnd()-.5)*.36);return m;}
 function slab(points,y,depth,p){
  const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:true,bevelThickness:.12,bevelSize:.13,bevelSegments:1});g.rotateX(-Math.PI/2);return mesh(terrain,g,p,0,y,0);
 }
 // Full-screen underground bedrock. Broad low silhouette extends outside
 // camera, while playable galleries sit above an actual excavated basin.
 block(terrain,dark,0,-3.65,0,55,1.6,54);
 slab([[-16,8],[-12,2],[-9,1],[-6.3,2.6],[-4.9,2.9],[-1.4,2.7],[2,2.7],[5.2,2.5],[7.2,1.5],[12,2.5],[16,8],[15,18],[-16,18]],-2.8,2.05,stone);
 slab([[-16,-19],[16,-19],[15,-5.6],[8,-3.8],[6,-2.6],[4.9,-1.9],[2,-1.9],[1.0,-2.5],[-1,-2.5],[-2,-1.9],[-4.8,-1.9],[-6.4,-2.6],[-12,-2.6]],-2.8,2.05,stone);
 // Irregular walls and vaulted buttresses extend up out of frame rather than
 // being displayed as an isolated diorama. Tall rocks stay behind walk paths.
 buildStrata(terrain,dark,'back');buildStrata(terrain,stone,'left');
 for(let j=0;j<13;j++){
  const x=-12.8+j*2.1,z=-11.6-.35*Math.sin(j*1.3),h=4.1+2.8*Math.sin(j*.83)**2;
  rock(j%3===0?stone:dark,x,h*.44,z,.83+rnd()*.5,h*.65,1.4+rnd()*.5);
  const hanger=mesh(terrain,cyl,dark,x+.4,7.4+rnd()*1.1,z+.9,.45,1.9+rnd()*2.0,.53);hanger.rotation.z=Math.PI;
 }
 for(let i=0;i<10;i++){
  const z=-7+i*1.88,x=-8.1-.42*Math.sin(i*.7),h=3.2+2.7*rnd();
  rock(i%2?stone:dark,x,h*.39,z,.83+rnd()*.47,h*.64,1.16+rnd()*.45);
  rock(lichen,x+.72,-.25,z,1.22,.23,1.34);
 }
 // Stratified mineral shelves and rubble, break the evenly repeated wall.
 for(let j=0;j<24;j++){
  const zz=-8.8+j*.63,x=-7.1-.3*Math.sin(j*.9),sx=.70+rnd()*.5;
  rock(j%4?stone:moss,x,-.25+rnd()*.27,zz,sx,.22+rnd()*.19,.61+rnd()*.21);
 }
 // Keep foreground rocks low; avoid hiding interaction targets.
 for(let i=0;i<16;i++){
  const x=6.1+rnd()*5,z=-5.2+rnd()*11;
  rock(i%2?dark:stone,x,-.75,z,.6+rnd()*.8,.48+rnd()*.65,.55+rnd()*.85);
  rock(moss,x,-.30,z,.55,.15,.6);
 }
 for(let i=0;i<38;i++){
  const x=-6.2+rnd()*12.4,side=i%2?1:-1,z=side*(2.05+rnd()*.40);
  if(Math.abs(x-4)<.85||Math.abs(x+4)<.85)continue;
  rock(i%3?stone:moss,x,-.72,z,.46+rnd()*.25,.44+rnd()*.25,.30+rnd()*.25);
 }
 // Mineral formations: hand-shaped faceted clusters, with alternating
 // refractive-looking facets and root rocks. No expensive light per crystal.
 function cluster(x,y,z,s,kind){
  const color=kind===1?gemGold:kind===2?gemViolet:gemTeal;
  for(let i=0;i<5+(kind===1?2:0);i++){
   const a=i*2.399,r=(.1+.19*rnd())*s,h=(.36+.65*rnd())*s;
   const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,rr=(.10+.08*rnd())*s;
   const q=mesh(terrain,oct,i%4===0?(kind===1?amber:kind===2?violet:blueShadow):color,px,y+h*.56,pz,rr,h,rr);
   q.rotation.set(.19*Math.sin(a),a,.23*Math.cos(a));
  }
  rock(stone,x,y-.12,z,.43*s,.16*s,.38*s);
 }
 const clusters=[[-5.65,-.45,3.7,1.1,0],[-5.7,-.4,-2.7,1.23,0],[-5.3,-.35,5.3,.88,2],[-5.9,-.45,-4.6,.9,1],[-2.2,-.64,2.05,.86,0],[1.6,-.60,2.17,.82,0],[5.45,-.43,3.6,.86,1],[5.4,-.47,-2.45,1.35,1],[5.55,-.48,-4.65,1.12,2],[-2.65,-.38,-5.1,1.1,0],[2.7,-.38,-5.1,1.1,1],[-6.4,1.4,-6.65,1.4,0],[5.7,.6,-7.3,1.6,1],[6.8,-.5,5.4,.92,0]];
 for(const c of clusters)cluster(...c);
 // Low foreground terraces scatter weathered stone, moss and leaf
 // clusters across the excavated floor. All stay below tile height.
 for(let i=0;i<45;i++){
   const x=-7.3+rnd()*14.6,z=6.3+rnd()*4.2,s=.22+rnd()*.46;
   if(i%3===0)rock(stone,x,-.70,z,s*1.65,.15,s);
   rock(i%3===0?moss:lichen,x+.18,-.66,z,s,.12,s*.72);
   if(i%5===0)for(let j=0;j<5;j++){const a=j*1.256;const q=mesh(terrain,oct,lichen,x+Math.cos(a)*.14,-.49,z+Math.sin(a)*.14,.05,.12+rnd()*.09,.075);q.rotation.z=.28*Math.sin(a);}
 }
 // Floor micro detailing and bioluminescent ferns at paths' outer edges.
 for(let i=0;i<130;i++){
  const x=(i%2?-1:1)*(5.2+rnd()*1.9),z=-5.6+rnd()*11.6,sz=.10+rnd()*.15,y=-.42;
  rock(i%4?moss:lichen,x,y,z,sz*1.3,.07,sz);
  if(i%4===0){for(let k=0;k<5;k++){const a=k*1.26;const q=mesh(terrain,oct,lichen,x+Math.cos(a)*.11,y+.17,z+Math.sin(a)*.11,.05,.19,.075);q.rotation.set(.4*Math.sin(a),a,.4*Math.cos(a));}}
  if(i%11===0)cluster(x,y,z,.34,0);
 }
 // Asymmetric fern fronds add silhouettes to the rocky terraces.
 for(let i=0;i<15;i++){
  const s=i%2?-1:1,x=s*(5.55+rnd()*1.08),z=-5.4+rnd()*10.7;
  for(let j=0;j<5;j++){
   const a=j*TAU/5+i*.7,sz=.16+rnd()*.14;
   for(let k=1;k<5;k++){
    const rr=k*.083,h=.14+Math.sin(k/5*Math.PI)*.20;
    const q=mesh(terrain,oct,j%2?moss:lichen,x+Math.cos(a)*rr,-.42+h,z+Math.sin(a)*rr,.07,sz*.56,.11);
    q.rotation.y=-a;q.rotation.z=.56*Math.sin(a);
   }
  }
 }
 // Ancient circular carved sanctuary at far end. Layered semi-circular
 // stone voussoirs and tapered sides; open front keeps goal accessible.
 const shrine=new THREE.Group();shrine.name='Carved sanctuary arch';b.group.add(shrine);
 for(const side of [-1,1]){
  const x=side*2.1,z=-7.52;
  // Grounded pier foundation under both jambs, with tapered stone courses.
  block(shrine,p.stone,x,.50,z,1.18,2.36,1.30);
  block(shrine,p.ink,x,-.46,z,1.54,.38,1.54);
  block(shrine,p.ivory,x,1.57,z,1.31,.19,1.42);
  for(let k=0;k<3;k++)block(shrine,p.gold,x,-.12+k*.51,z+.66,.98,.052,.045);
  block(shrine,p.gold,x,1.83,z,1.08,.25,1.07);
  block(shrine,p.stone,x,3.0,z,.78,2.12,.80);
  for(let k=0;k<4;k++)block(shrine,p.ivory,x,2.12+k*.53,z-.47,.72,.075,.075);
  block(shrine,p.gold,x,4.11,z,1.04,.21,.95);
 }
 for(let i=0;i<19;i++){
  const a=Math.PI*(i+.5)/19,x=2.1*Math.cos(a),y=4.20+1.82*Math.sin(a);
  const q=block(shrine,i%5===0?p.gold:p.ivory,x,y,-7.52,.49,.36,.86);q.rotation.z=a+Math.PI/2;
 }
 const archStats=batchStaticArt(shrine,'Sanctuary carved arch');shrine.userData.artStats=archStats;for(const m of shrine.children){m.userData.noFrame=false;m.userData.stonework=true;}
 // Small secondary carved ribs and glowing stone motifs on walls.
 for(const x of [-4.9,4.9]){
  for(let k=0;k<3;k++){
   const q=mesh(terrain,new THREE.TorusGeometry(.46+k*.16,.028,5,30),k===0?amber:blue,x,1.0,-5.9);q.rotation.x=0;
  }
  block(terrain,p.ink,x,-.40,-5.8,.94,.73,.97);block(terrain,p.stone,x,-.05,-5.8,.81,.20,.88);block(terrain,p.gold,x,.12,-5.8,.75,.13,.75);
 }
 terrain.userData.artStats=batchStaticArt(terrain,'Batched cavern sculptures');
 const architecture=buildSanctuaryArchitecture(b,p,outer);
 // Low dark lagoon and luminous current, with a separate layer of tiny dust.
 const basin=water({size:9,deep:0x173b4d,shallow:0x388e92,opacity:1});basin.scale.set(1.65,1,.48);basin.position.set(0,-1.40,0);basin.material.uniforms.uSeaStyle.value=1;basin.material.uniforms.uRiverDetail.value=1;basin.userData.noFrame=true;outer.add(basin);
 const glints=new THREE.Group();glints.name='Mineral dust and light shafts';outer.add(glints);
 const count=85,base=[],positions=new Float32Array(count*3),phase=[];
 for(let i=0;i<count;i++){base.push(-6+rnd()*12,.2+rnd()*3.8,-7+rnd()*12);phase.push(rnd()*7);}
 positions.set(base);
 const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
 const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xd0f8df,size:.043,transparent:true,opacity:.45,depthWrite:false,sizeAttenuation:true}));dust.name='Batched drifting mineral dust';dust.userData.decorQualityTier=2;glints.add(dust);
 const shaftMaterial=new THREE.MeshBasicMaterial({color:0xfce9ae,transparent:true,opacity:.048,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
 for(let i=0;i<3;i++){
  const q=mesh(glints,new THREE.CylinderGeometry(.08+(i*.06),.7+i*.23,5,18,1,true),shaftMaterial,0,4.9,-6.1,1,1,1);q.rotation.z=-.15;if(i>0)q.userData.decorQualityTier=i===1?2:3;
 }
 b.animators.push(t=>{for(let i=0;i<count;i++){positions[i*3]=base[i*3]+Math.sin(t*.22+phase[i])*.10;positions[i*3+1]=base[i*3+1]+Math.sin(t*.37+phase[i])*.21;}dustGeo.attributes.position.needsUpdate=true;});
 return {outer,terrain,glints,architecture};
}
