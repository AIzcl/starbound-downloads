// Original palace landscape: continuous ground, a winding water garden,
// layered undergrowth and hand-shaped trees. Scenery is never a walk target.
import {batchStaticArt} from './staticBatch.js';
const P=Math.PI;
export function buildPalaceGrounds(root){
 const host=new THREE.Group();host.name='Palace - river gardens';host.userData.noFrame=true;host.userData.pickDisabled=true;root.add(host);
 const details=new THREE.Group();details.name='Garden fine foliage';details.userData.noFrame=true;details.userData.pickDisabled=true;details.userData.decorQualityTier=2;host.add(details);
 const opaque=new THREE.Group();opaque.name='River garden architecture';host.add(opaque);
 const mat=(color,roughness=.92)=>new THREE.MeshStandardMaterial({color,roughness});
 const stone=mat(0xb3b9a0),stoneLit=mat(0xc9c5af),bank=mat(0x5a766b),bark=mat(0x65594e),leaf=[0x4f7a6c,0x688d78,0x83a58b,0xa7b99a].map(c=>mat(c)),flower=[mat(0xe2c7bc),mat(0xf5dcb6),mat(0xcdacab)],dark=mat(0x456959);
 function mesh(group,geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);group.add(o);return o;}
 const box=(g,m,x,y,z,w,h,d)=>mesh(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
 // Unlimited connected ground, not a disconnected platform. The shader
 // breaks up flat color with broad pigment and fine grain, kept subtle.
 const groundMat=new THREE.ShaderMaterial({uniforms:{base:{value:new THREE.Color(0x65867d)},tint:{value:new THREE.Color(0xa7bcb1)}},vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`varying vec3 w;uniform vec3 base,tint;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),f.x),f.y);}void main(){vec2 p=w.xz;float soft=n(p*.16);float detail=n(p*1.9)*.14+n(p*19.)*.035;float fade=smoothstep(10.,30.,length(p));vec3 c=mix(base,tint,.20+soft*.26+fade*.19);c*=.95+detail*.24;vec2 v=abs(p-vec2(0.,.06));float a=max(v.x-7.6,v.y-6.9);c*=.73+.27*smoothstep(0.,1.8,a);gl_FragColor=vec4(c,1.);}`});
 const ground=mesh(host,new THREE.PlaneGeometry(100,100).rotateX(-P/2),groundMat,0,-.94,0);ground.userData.noFrame=true;
 // The forecourt is a broad rounded rectangle, physically contiguous
 // with the palace plinth. It is deliberately unmarked as walkable.
 const curve=(width,depth,r)=>{
  const s=new THREE.Shape(),x=width/2,z=depth/2;
  s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);return s;
 };
 const paved=mesh(opaque,new THREE.ShapeGeometry(curve(18.4,16.6,1.45),32).rotateX(-P/2),stone,0,-.901,.10);
 mesh(opaque,new THREE.ShapeGeometry(curve(17.55,15.75,1.24),28).rotateX(-P/2),stoneLit,0,-.89,.10);
 // A shallow foundation skirt with contact shadows and stone joints.
 for(const dir of [-1,1]){
  for(let i=0;i<14;i++){const x=(i-6.5)*1.12;box(opaque,stone,x,-.85,dir*7.76,.94,.08,.12);}
  for(let i=0;i<12;i++){const z=(i-5.5)*1.12;box(opaque,stone,dir*8.43,-.85,z,.12,.08,.94);}
 }
 // The reflecting river is a sinuous strip at the outer north and west
 // boundaries. Mesh geometry provides continuous banks, not stacked tiles.
 function ribbon(path,width,offset=0){
  const pos=[],uv=[],idx=[];const pts=path.getPoints(72);
  for(let i=0;i<pts.length;i++){
   const t=i/(pts.length-1),p=pts[i],d=path.getTangent(t).normalize(),n=new THREE.Vector3(-d.z,0,d.x);
   for(const q of [-1,1]){const v=p.clone().addScaledVector(n,offset+q*width/2);pos.push(v.x,v.y,v.z);uv.push(t,q>0?1:0);}
   if(i){const j=i*2;idx.push(j-2,j-1,j,j,j-1,j+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const waterPath=new THREE.CatmullRomCurve3([[-25,-.85,9],[-17,-.85,4],[-12,-.85,-2],[-11,-.85,-10],[-6,-.85,-13],[4,-.85,-12],[13,-.85,-10],[25,-.85,-14]].map(a=>new THREE.Vector3(...a)));
 const riverBank=mesh(opaque,ribbon(waterPath,3.52),bank,0,-.02,0);riverBank.material.side=THREE.DoubleSide;
 const waterMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{time:{value:0},base:{value:new THREE.Color(0x365f65)}},vertexShader:`varying vec3 w;varying vec2 uvv;void main(){uvv=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`varying vec3 w;varying vec2 uvv;uniform vec3 base;uniform float time;void main(){float a=sin(w.x*4.+w.z*1.4+time*.56+sin(w.z*1.1)*2.);float b=sin(w.z*6.-w.x*1.3-time*.39+sin(w.x*.7)*2.);float ripple=pow(max(0.,a*.65+b*.35),14.);float shore=pow(abs(uvv.y-.5)*2.,7.);vec3 c=base+vec3(.065,.11,.085)*(a*.13+.4)+ripple*vec3(.035,.051,.045)+shore*.065;gl_FragColor=vec4(c,1.);}`});
 const water=mesh(host,ribbon(waterPath,2.95),waterMat,0,0,0);water.userData.noFrame=true;
 const bankSamples=waterPath.getPoints(100);
 function clearWater(x,z,r){
  let near=bankSamples[0],best=Infinity;
  for(const p of bankSamples){let d=(p.x-x)**2+(p.z-z)**2;if(d<best){best=d;near=p;}}
  if(best<(1.75+r)**2){const dx=x-near.x,dz=z-near.z,q=Math.max(.01,Math.hypot(dx,dz));x=near.x+dx/q*(1.9+r);z=near.z+dz/q*(1.9+r);}
  return [x,z];
 }
 // Sculpted foliage: tapered branching trunks, irregular overlapping
 // ovoid crowns, fine sprigs and petal clusters. All use deterministic seed.
 function branch(group,a,b,r1,r2,m=bark){const mid=a.clone().add(b).multiplyScalar(.5),v=b.clone().sub(a),obj=mesh(group,new THREE.CylinderGeometry(r2,r1,v.length(),7),m,...mid.toArray());obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return obj;}
 function tree(x,z,s,key){
  [x,z]=clearWater(x,z,.35*s);
  const y=-.89;const trunkTop=new THREE.Vector3(x,y+1.43*s,z),trunkBase=new THREE.Vector3(x,y,z);
  branch(opaque,trunkBase,trunkTop,.10*s,.043*s);
  for(let j=0;j<5;j++){
   const a=j*2.399+key*.47,rr=(.31+hash(j,key)*.25)*s;
   const end=new THREE.Vector3(x+Math.cos(a)*rr,y+(1.1+hash(key,j)*.64)*s,z+Math.sin(a)*rr);
   branch(opaque,new THREE.Vector3(x,y+(0.62+j*.12)*s,z),end,.047*s,.014*s);
   const crown=mesh(opaque,new THREE.IcosahedronGeometry(.47*s,1),leaf[(j+key)%leaf.length],...end.toArray());crown.scale.set(.96,1.35,.88);crown.rotation.y=a;
   if(j%2===0){const top=mesh(details,new THREE.IcosahedronGeometry(.29*s,1),leaf[(j+key+1)%4],end.x+.18*Math.cos(a)*s,end.y+.24*s,end.z+.18*Math.sin(a)*s);top.scale.set(.9,1.14,.9);}
  }
  const top=mesh(opaque,new THREE.IcosahedronGeometry(.55*s,2),leaf[key%4],x,y+1.92*s,z);top.scale.set(.84,1.24,.90);
  const shadow=mesh(opaque,new THREE.CircleGeometry(.59*s,24).rotateX(-P/2),bank,x,-.888,z);shadow.scale.set(1,.8,1.15);
 }
 // Keep all tall foliage behind the playable volume relative to the
 // fixed (+X,+Z) camera; foreground stays deliberately low.
 [[-9.6,-7.2,1.02],[-8.8,-4.6,.88],[-9.4,-1.1,.77],[-7.7,-9.4,1.03],[-3.9,-9.4,.85],[.2,-9.2,.86],[4.4,-9.1,.80],[8.2,-8.65,.72],[-12.7,-6.4,.86],[-14.0,1.7,.72]].forEach(([x,z,s],i)=>tree(x,z,s,i));
 function shrub(x,z,r,key){
  [x,z]=clearWater(x,z,r*.7);
  const q=mesh(opaque,new THREE.IcosahedronGeometry(r,1),leaf[key%4],x,-.86+r*.42,z);q.scale.set(1.2,.7,.9);
  for(let j=0;j<4;j++){const a=j*P/2+key;const o=mesh(details,new THREE.IcosahedronGeometry(r*.43,1),leaf[(key+j+1)%4],x+Math.cos(a)*r*.65,-.83+r*.45,z+Math.sin(a)*r*.55);o.scale.set(1,.76,1);if(j%2===0)mesh(details,new THREE.IcosahedronGeometry(.045+r*.07,1),flower[(j+key)%3],o.position.x,o.position.y+r*.4,o.position.z);}
 }
 for(let i=0;i<58;i++){let a=i*2.399,x,z;if(i<20){x=-8.95-hash(i,2)*1.0;z=-6.3+12.7*hash(i,3);}else if(i<42){x=-8.5+17*hash(i,9);z=-8.25-hash(i,1)*.70;}else{x=8.8+hash(i,7)*.58;z=-6.5+12.5*hash(i,6);}
  shrub(x,z,.18+hash(i,8)*.24,i);
 }
 // Reeds and groundcover follow the actual river rather than a rectangular grid.
 for(let i=0;i<47;i++){
  const t=.14+i*.015,n=waterPath.getPoint(t),d=waterPath.getTangent(t).normalize(),side=i%2?1:-1;
  const x=n.x-d.z*side*1.97,z=n.z+d.x*side*1.97;
  // Clusters are fine garnish at waterline, with low silhouette.
  for(let j=0;j<3;j++){const a=j*2.1+i,hh=.16+hash(i,j)*.16;const q=mesh(details,new THREE.ConeGeometry(.033,hh,5),leaf[(i+j)%4],x+.08*Math.cos(a),-.89+hh*.5,z+.08*Math.sin(a));q.rotation.z=Math.sin(a)*.33;q.rotation.x=Math.cos(a)*.24;}
 }
 // Low stone seats and flower beds reinforce continuous terrace edges.
 for(const d of [-1,1]){
  for(const z of [-5.9,4.8]){const x=d*8.75;box(opaque,stone,x,-.66,z,.50,.20,1.03);box(opaque,stoneLit,x,-.50,z,.58,.115,1.12);for(let i=0;i<3;i++)shrub(x,z+(i-1)*.28,.16,i+6);}
 }
 const main=batchStaticArt(opaque,'Terrace and garden');
 const fine=batchStaticArt(details,'Garden foliage');
 return {stats:{originalMeshes:main.originalMeshes+fine.originalMeshes,batches:main.batches+fine.batches,triangles:main.triangles+fine.triangles},update(t){waterMat.uniforms.time.value=t;}};
}
