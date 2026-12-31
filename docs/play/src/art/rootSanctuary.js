// Original subterranean biome: coherent rock basin, mossy ruins, living roots,
// pools, faceted crystals, fern banks and drifting pollen; all non-pickable.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
export function buildRootSanctuary(b,p){
 const grp=new THREE.Group();grp.name='Root Sanctuary Architecture';grp.userData.pickDisabled=true;grp.userData.noFrame=true;b.group.add(grp);
 const pal=(c,t,s)=>makePalette(c,{lit:c,top:t,shade:s,core:s,plain:true,refined:true,organic:.94});
 const rock=pal(0x3e5358,0x75827a,0x253d45),moss=pal(0x3e725c,0x719e65,0x274c48),bark=pal(0x705849,0xb09261,0x423b37),fern=pal(0x73aa73,0xb8d68f,0x357753),amber=new THREE.MeshBasicMaterial({color:0xf9dc8b}),mint=new THREE.MeshBasicMaterial({color:0x92f2d4});
 const add=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{let q=new THREE.Mesh(geo,m.material||m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);grp.add(q);return q;};
 const box=(m,x,y,z,w,h,d)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const tube=(m,points,r)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),16,r,7,false),m,0,0,0);
 // Sculpted outcrops: continuous, reproducible multi-frequency erosion,
 // not the original repeating dodecahedra. Normals stay smooth across seams.
 const rockShapes=Array.from({length:4},(_,seed)=>{
   const g=new THREE.IcosahedronGeometry(1,4),a=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
     const warp=1+.115*Math.sin(x*6+z*3+seed)*Math.cos(y*4-seed)+.06*Math.sin(y*17+x*8+seed)*Math.cos(z*12)+.045*Math.sin(y*36+z*6);
     a.setXYZ(i,x*warp,y*warp,z*warp);
     const v=new THREE.Vector3(x+.14*Math.cos(x*6+z*3+seed),y+.15*Math.cos(y*18+x*8),z+.10*Math.sin(z*12)).normalize();
     n.setXYZ(i,v.x,v.y,v.z);
   }
   return g;
 });
 const ledge=(m,x,y,z,sx,sy,sz,seed)=>{const q=add(rockShapes[seed%4],m,x,y,z,sx,sy,sz);q.rotation.y=seed*.69;return q;};
 // Curved pinnate fern meshes, with each leaf emerging along a bent rachis.
 const frond=(x,y,z,a,size)=>{
   const pos=[],nor=[],v=(t,w)=>{let reach=size*.72*t,yy=y+size*(.9*t-.62*t*t);return [x+Math.cos(a)*reach+Math.sin(a)*w,yy,z+Math.sin(a)*reach-Math.cos(a)*w];};
   for(let i=1;i<8;i++){const t=i/9,span=size*.20*Math.sin(Math.PI*t)*(.95-.3*t);
     for(const d of [-1,1]){const r=v(t,0),tip=v(t+.11,d*span),b=v(t+.10,0);pos.push(...r,...tip,...b,...b,...tip,...r);}
   }
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();add(g,fern,0,0,0);
   tube(fern,[v(0,0),v(.3,0),v(.65,0),v(1,0)],.011*size);
 };
 // One basin reaches beyond all traversable galleries, not disconnected islands.
 // Terrain extends through the whole visible cave. The basin is no longer
 // a circular pedestal: sculpt wet sand and rocky shelves into one heightfield.
 const floorGeo=new THREE.PlaneGeometry(100,100,144,144).rotateX(-Math.PI/2),coordsFloor=floorGeo.attributes.position;
 for(let i=0;i<coordsFloor.count;i++){
  const x=coordsFloor.getX(i),z=coordsFloor.getZ(i),edge=THREE.MathUtils.smoothstep(Math.max(Math.abs(x)-5.8,Math.abs(z+.2)-6),0,6);
  const ripple=.30*Math.sin(x*.79+Math.sin(z*.53))+.21*Math.cos(z*.95-x*.63)+.08*Math.sin(x*3.6+z*2.1);
  coordsFloor.setY(i,-1.53+edge*ripple);
 }
 floorGeo.computeVertexNormals();
 const bank=new THREE.Mesh(floorGeo,new THREE.ShaderMaterial({vertexShader:'varying vec3 w;varying vec3 n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 w;varying vec3 n;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}void main(){vec2 p=w.xz;float a=noise(p*.7),grain=noise(p*35.);float vein=pow(max(0.,1.-abs(sin(p.x*6.+p.y*3.5+7.*noise(p*1.3)))),35.);float shade=.75+.18*a+.14*grain+.12*dot(normalize(vec3(.5,1.,.4)),n);float d=smoothstep(4.,15.,length(p));vec3 c=mix(vec3(.26,.34,.27),vec3(.12,.21,.22),a);c=c*shade-vein*.035;gl_FragColor=vec4(mix(c,vec3(.05,.11,.13),d*.78),1.);}'}));bank.userData.noFrame=true;bank.userData.pickDisabled=true;b.group.add(bank);
 // Natural foreground scree covers the exposed block foundation, but never
 // touches any playable stone top. The far edge grows into the cave wall.
 for(let i=0;i<22;i++){
  const x=-5.9+i*.56,z=5.76+.28*Math.sin(i*2.1);
  ledge(rock,x,-1.20,z,.50+.13*Math.sin(i),.47+.10*Math.cos(i*1.7),.75,i);
  if(i%3===0){ledge(moss,x,-.77,z+.10,.44,.065,.48,i+1);for(let j=0;j<3;j++)frond(x,-.69,z+.1,j*2.1+i,.35);}
 }
 for(let i=0;i<26;i++){
  const d=i%2?1:-1,z=-5.8+(i%13)*1.01,x=d*(7.6+.6*Math.sin(i*1.2));
  ledge(rock,x,-1.10,z,1.0+.24*Math.cos(i),.60+.20*Math.sin(i),.85,i);
 }
 for(const d of [-1,1])for(let i=0;i<11;i++){
  const z=-6.8+i*1.15,x=d*(6.9+.45*Math.sin(i*1.7)),h=1.0+2.65*Math.pow(Math.max(0,1-(z+5.0)/9),1.2);
  ledge(rock,x,-1.35+h*.36,z,1.16+(i%4)*.13,h*(.86+.18*Math.sin(i*1.7)),1.14,i);
  for(let k=0;k<3;k++){let yy=-.9+h*(.25+k*.26);ledge(rock,x-d*.34,yy,z+(k-1)*.15,1.08,.19+.11*h,1.06,i+k);}
  for(let k=0;k<4;k++)ledge(moss,x-d*(.25+.14*Math.cos(k*2.4)),-.12+h*.58+.06*Math.sin(k),z+.42*Math.sin(k*2.4),.29,.085,.37,i+k);
 }
 for(let i=0;i<12;i++){let x=-6.6+i*1.2,h=3.6+.65*Math.sin(i*2.1);
  ledge(rock,x,-1.00+h*.48,-7.12,.88,h*.72,1.18,i);
  ledge(rock,x+.25,h*.77,-7.45,1.05,.85,1.06,i+1);
  ledge(rock,x,h-1.24,-6.60,.31,.86+(i%3)*.24,.40,i);
 }
 // Far wall and layered roof silhouette continue behind the cutaway.
 const distant=pal(0x304951,0x566e70,0x1b303c);
 for(let i=0;i<11;i++){const x=-7.8+i*1.55;
   ledge(distant,x,1.75+.68*Math.sin(i*2.3),-8.75,1.72,3.7+.70*Math.sin(i),1.9,i);
 }
 // Receding dark arches and trailing vines, clear of the playable courtyard.
 for(const d of [-1,1])for(let j=0;j<5;j++){
  const x=d*(3.6+j*.88),z=-8.1-j*.32;
  ledge(distant,x,2.8+j*.30,z,1.15,2.4,1.3,j);
  const pts=[];for(let k=0;k<6;k++)pts.push([x+.13*Math.sin(k*1.8+j),4.6+j*.20-k*.34,z+.50+.12*Math.cos(k)]);
  tube(bark,pts,.046);
  for(let k=1;k<6;k++){const q=add(new THREE.SphereGeometry(.10,7,5),fern,pts[k][0]+.12*Math.sin(k),pts[k][1],pts[k][2],1.35,.55,.36);q.rotation.z=.5*Math.cos(k);}
 }
 // Root ribs and carved portal arch: leave the courtyard face and walking
 // surfaces open to the camera.
 for(const side of [-1,1]){
  for(let j=0;j<4;j++){const z=-5.1+j*2.05;
   tube(bark,[[side*6.65,-.75,z],[side*6.2,.35,z+.08],[side*6.0,1.35,z-.18],[side*5.72,2.1,z-.3],[side*5.8,2.6,z-.65],[side*5.5,2.9,z-.85]],.115+(j%2)*.04);
   tube(bark,[[side*6.1,.95,z-.13],[side*5.78,1.4,z+.02],[side*5.32,1.74,z+.31],[side*5.16,1.98,z+.59]],.057);
   tube(bark,[[side*6.35,-.52,z],[side*5.82,-.15,z+.35],[side*5.28,-.04,z+.46]],.13);
  }
  for(let j=0;j<16;j++){
   const x=side*(5.85+.30*Math.sin(j*2.4)),z=-5.75+j*.66;
   for(let k=0;k<4;k++)frond(x,.04,z,k*1.57+j,.48+.13*Math.sin(j+k));
   if(j%4===0){add(new THREE.CylinderGeometry(.055,.08,.33,7),bark,x,.02,z);add(new THREE.SphereGeometry(.21,12,6,0,Math.PI*2,0,Math.PI/2),j%8?amber:mint,x,.20,z,1,.63,1);}
  }
 }
 // Three-dimensional, ribbed ruin with turquoise inlay and crystal skylight.
 for(const x of [-1.35,1.35]){
  box(p.stone,x,.25,-6.28,.74,.50,.75);box(p.ivory,x,1.12,-6.28,.39,1.4,.48);
  box(p.gold,x,1.89,-6.28,.66,.15,.67);
 }
 for(let i=0;i<28;i++){const a=(i+.5)*Math.PI/28,q=box(i%5?p.ivory:p.gold,1.30*Math.cos(a),1.87+1.30*Math.sin(a),-6.28,.18,.26,.48);q.rotation.z=a-Math.PI/2;}
 // two smaller carved side shrines on alcove edges, away from walkable centres.
 for(const x of [-4,4]){
  for(const z of [-3.55,-2.55]){box(p.stone,x+(x<0?-.48:.48),.73,z,.31,1.35,.31);box(p.gold,x+(x<0?-.48:.48),1.48,z,.46,.11,.46);}
  box(p.ivory,x+(x<0?-.48:.48),1.61,-3.05,.50,.16,1.51);
  for(let k=0;k<4;k++)add(new THREE.OctahedronGeometry(.15+k*.015),x<0?mint:amber,x+(x<0?-.7:.7),.43+k*.17,-4.15+(k%2)*.17,.72,1.7,.72);
 }
 // Water pools lie in the two channels; translucent glints are animated
 // separately from the merged architecture.
 const water=new THREE.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',fragmentShader:'varying vec3 v;uniform float time;void main(){float a=sin(v.z*5.+sin(v.x*2.4)+time*.7);float b=sin(v.x*8.+v.z*2.2+sin(v.z*3.-time*.55));float m=pow(1.-abs(a+b*.65)/1.65,7.);float depth=.88+.12*sin(v.z*.8);gl_FragColor=vec4((.085+.14*m)*depth,(.23+.20*m)*depth,(.25+.17*m)*depth,1.);}',side:THREE.DoubleSide});
 for(const x of [-2.45,2.45]){let q=new THREE.Mesh(new THREE.PlaneGeometry(1.7,8.8).rotateX(-Math.PI/2),water);q.position.set(x,-.73,-.8);q.userData.pickDisabled=true;q.userData.noFrame=true;b.group.add(q);}
 // Tiny motes: one draw call, no full-screen post-processing.
 const coords=[];for(let i=0;i<60;i++)coords.push(5.9*Math.sin(i*2.4),.55+(i%13)*.22,-6.2+(i%17)*.72);
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
 const motes=new THREE.Points(pg,new THREE.PointsMaterial({color:0xe2ffbe,size:.037,transparent:true,opacity:.54,depthWrite:false}));motes.userData.noFrame=true;motes.userData.pickDisabled=true;b.group.add(motes);
 b.animators.push(t=>{water.uniforms.time.value=t;motes.position.y=.12*Math.sin(t*.33);motes.position.x=.12*Math.sin(t*.15);});
 // Mineral ledges, cracked stone and tiny vegetation groups.
 const sand=pal(0x7a8f80,0x9aaf8b,0x4b6863),dark=pal(0x2e464b,0x4f6562,0x20353d),cream=pal(0xc7c6a0,0xece3c0,0x74928a);
 for(const d of [-1,1])for(let i=0;i<21;i++){
   const z=-6.1+i*.57,x=d*(5.37+.18*Math.sin(i*2.7));let q=add(new THREE.IcosahedronGeometry(.37,0),i%4?moss:rock,x,-.52+(i%3)*.10,z,.9,.52,1.38);q.rotation.y=i*.39;
   for(let k=0;k<3;k++){const a=i*2.399+k*2.1,xx=x+.19*Math.cos(a),zz=z+.18*Math.sin(a);
     const leaf=add(new THREE.SphereGeometry(.12,7,5),fern,xx,.07+(i%3)*.07,zz,.88,1.55,.31);leaf.rotation.z=.7*Math.sin(a);leaf.rotation.y=a;}
   if(i%3===0){add(new THREE.CylinderGeometry(.027,.045,.21,6),bark,x,.18,z);const q=add(new THREE.SphereGeometry(.13,9,5,0,Math.PI*2,0,Math.PI/2),i%2?amber:mint,x,.29,z,1,.48,1);q.rotation.z=.16;}
 }
 // Decorative central engraved avenue and a circular arrival mosaic.
 const inlay=new THREE.MeshBasicMaterial({color:0x9b936c,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
 const inlayLight=new THREE.MeshBasicMaterial({color:0xf4de9e,transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide});
 for(let i=0;i<7;i++){const z=-3+i*.89;let q=box(inlay,0,.013,z,.33,.009,.33);q.rotation.y=Math.PI/4;box(inlayLight,0,.018,z,.09,.009,.09).rotation.y=Math.PI/4;}
 for(const x of [-1.36,1.36])for(let j=0;j<7;j++){box(inlay,x,.013,-3+j*.89,.035,.009,.62);}
 for(let k=0;k<3;k++)add(new THREE.RingGeometry(.52+k*.25,.55+k*.25,56).rotateX(-Math.PI/2),k%2?inlayLight:inlay,0,.021,4.15);
 for(let k=0;k<12;k++){let a=k*Math.PI/6,q=box(inlayLight,1.02*Math.cos(a),.025,4.15+1.02*Math.sin(a),.12,.011,.038);q.rotation.y=-a;}
 // Carved central shrine plinth behind the gate, fitted into the cave wall.
 for(const x of [-1.35,1.35]){for(let k=0;k<4;k++)box(p.gold,x,.54+k*.27,-6.0,.43,.027,.028);box(p.ivory,x,.38,-6.29,.87,.14,.82);}
 for(let k=0;k<9;k++){const a=(k+.5)*Math.PI/9;let q=box(p.gold,1.52*Math.cos(a),1.87+1.52*Math.sin(a),-6.26,.22,.07,.55);q.rotation.z=a-Math.PI/2;}
 // Warm diffuse light from a crack overhead, baked into translucent light
 // fans instead of expensive volumetric postprocessing.
 const beamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{},vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 uv0;void main(){float s=sin(3.14159*uv0.x);gl_FragColor=vec4(.95,.84,.54,.14*pow(max(0.,s),1.6)*sin(3.14159*uv0.y));}'});
 for(let j=0;j<3;j++){let q=new THREE.Mesh(new THREE.PlaneGeometry(.7+j*.23,5.2),beamMat);q.position.set(-.55+j*.51,3.8,-5.6);q.rotation.z=-.20+j*.10;q.rotation.y=.35;b.group.add(q);q.userData.noFrame=true;q.userData.pickDisabled=true;}
 // Soft, sparse shallow fog over the channels (does not obscure steps).
 const fogMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 uv0;uniform float t;void main(){float v=sin(3.14159*uv0.x)*sin(3.14159*uv0.y);gl_FragColor=vec4(.59,.79,.68,.15*v*(.71+.29*sin(uv0.y*11.+t*.36)));}'});
 for(const x of [-2.45,2.45]){let q=new THREE.Mesh(new THREE.PlaneGeometry(1.62,7.5).rotateX(-Math.PI/2),fogMat);q.position.set(x,-.28,-.62);q.userData.noFrame=true;q.userData.pickDisabled=true;b.group.add(q);}
 b.animators.push(t=>{fogMat.uniforms.t.value=t;});
 grp.userData.artStats=batchStaticArt(grp,'Root sanctuary cave and ruin');
 return grp;
}
