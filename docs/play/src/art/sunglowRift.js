// Original sculpted mineral geology: continuous bedrock, striated terraces,
// rib supports and luminous subterranean water. Static opaque art is batched.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
export function riftSymbol(root,label,mat,x,y,z,r){
 if(label==='月环'){const q=new THREE.Mesh(new THREE.TorusGeometry(r,.012,5,40).rotateX(-Math.PI/2),mat);q.position.set(x,y,z);root.add(q);return;}
 const pts=[[-r,0],[0,r*.75],[r,0],[0,-r*.75],[-r,0],[0,0],[0,r*.75]];
 const icon=new THREE.Group();root.add(icon);
 for(let i=1;i<pts.length;i++){const a=new THREE.Vector3(x+pts[i-1][0],y,z+pts[i-1][1]),b=new THREE.Vector3(x+pts[i][0],y,z+pts[i][1]),d=b.clone().sub(a);const q=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,d.length(),5),mat);q.position.copy(a.clone().add(b).multiplyScalar(.5));q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());icon.add(q);}
 batchStaticArt(icon,'Rift leaf glyph');
}
export function buildSunglowRift(b,p){
 const grp=new THREE.Group();grp.name='Sunglow Rift Geology';grp.userData.pickDisabled=true;grp.userData.noFrame=true;b.group.add(grp);
 const pal=(c,t,s)=>makePalette(c,{top:t,lit:c,shade:s,core:s,refined:true,organic:.84});
 const slate=pal(0x42636b,0x839390,0x203541),strata=pal(0x706e66,0xa8a487,0x384a4b),lichen=pal(0x529094,0x97bfac,0x254f5a),shine=new THREE.MeshBasicMaterial({color:0xf9c678}),ice=pal(0x71bcb9,0xc2e8d0,0x3b747a);
 const add=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const q=new THREE.Mesh(geo,m.material||m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);grp.add(q);return q};
 const box=(m,x,y,z,w,h,d)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 function crystalCluster(x,y,z,s,k=0){
  const q=new THREE.Group();q.position.set(x,y,z);q.userData.decorQualityTier=2;grp.add(q);
  for(let i=0;i<3;i++){
   const a=k*1.7+i*2.094,r=.11*s*(1+i*.23),h=.44*s*(1+(k+i)%3*.24);
   const c=new THREE.Mesh(new THREE.ConeGeometry(r*.72,r,5),ice.material);c.position.set(Math.cos(a)*r*1.7,h*.5,Math.sin(a)*r*1.7);c.rotation.z=Math.sin(a)*.24;c.rotation.x=Math.cos(a)*.18;q.add(c);
  }
  const halo=new THREE.Mesh(new THREE.RingGeometry(.12*s,.23*s,12).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x9ee8d1,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));halo.position.y=.018; q.add(halo);
 }
 const geo=Array.from({length:5},(_,seed)=>{const g=new THREE.SphereGeometry(1,20,12),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),s=1+.10*Math.sin(x*6+z*4+seed)*Math.cos(y*8)+.028*Math.sin(y*25+z*8+seed);a.setXYZ(i,x*s,y*s,z*s);}g.computeVertexNormals();return g});
 function rock(x,y,z,sx,sy,sz,k,m=slate){const q=add(geo[k%5],m,x,y,z,sx,sy,sz);q.rotation.y=Math.max(sx,sz)>2*Math.min(sx,sz)?0:k*1.73;return q}
 const river=z=>.65+1.17*Math.sin((z+1)*.39);
 const floor=new THREE.PlaneGeometry(100,100,128,128).rotateX(-Math.PI/2),pa=floor.attributes.position;
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),d=Math.abs(x-river(z));const bx=Math.abs(x),ridge=Math.exp(-Math.pow((bx-8.7)/1.8,2))*((x<0?.85:1.1)+.35*Math.sin(z*.71)+.19*Math.cos(z*1.6));
 const bank=.19*Math.sin(x*.76+z*.56)*Math.cos(z*.69)+.08*Math.cos(x*3.1+z*1.5);
 pa.setY(i,-1.66-.48*Math.exp(-d*d*.73)+bank+ridge);}floor.computeVertexNormals();
 const mat=new THREE.ShaderMaterial({vertexShader:'varying vec3 w;varying vec3 n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 w;varying vec3 n; float h(vec2 v){return fract(sin(dot(v,vec2(123.4,76.9)))*43758.545);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}void main(){vec2 p=w.xz;float v=ns(p*.79),str=pow(abs(sin(p.x*2.+p.y*3.+v*8.)),26.);vec3 c=mix(vec3(.14,.22,.26),vec3(.31,.37,.36),v);c*=.78+.15*ns(p*29.)+.20*dot(n,normalize(vec3(.6,1.,.3)));c+=str*.012;gl_FragColor=vec4(mix(c,vec3(.075,.14,.19),smoothstep(8.,22.,length(p))),1.);}'});
 const ground=new THREE.Mesh(floor,mat);ground.userData.noFrame=true;ground.userData.pickDisabled=true;b.group.add(ground);
 const water=new THREE.PlaneGeometry(2.5,100,10,160).rotateX(-Math.PI/2),w=water.attributes.position;
 for(let i=0;i<w.count;i++){const z=w.getZ(i);w.setX(i,w.getX(i)*(1+.14*Math.sin(z*.87))+river(z));w.setY(i,-1.79);}
 water.computeVertexNormals();const wm=new THREE.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float time;varying vec3 w;void main(){float a=sin(w.z*8.+sin(w.x*6.)+time*.7)*sin(w.x*11.-time*.4);float b=pow(max(a,0.),8.);float edge=abs(w.x-.65-1.17*sin((w.z+1.)*.39));vec3 c=mix(vec3(.065,.24,.28),vec3(.22,.46,.43),.4+b*.35);c+=b*.07;c=mix(c,vec3(.36,.58,.52),smoothstep(.91,1.43,edge)*.52);gl_FragColor=vec4(c,1.);}'});
 const pool=new THREE.Mesh(water,wm);pool.userData.noFrame=true;pool.userData.pickDisabled=true;b.group.add(pool);b.animators.push(t=>wm.uniforms.time.value=t);
 // A continuous sloping trench, irregular mineral bands, soft layered rocks.
 for(let i=0;i<30;i++){const z=-9.6+i*.69;for(const d of [-1,1]){const x=river(z)+d*(1.42+.22*Math.sin(i*2.4));rock(x,-1.47,z,.53+.13*Math.sin(i),.33,.56,i);if(i%4===0)rock(x,-1.12,z,.36,.11,.44,i+1,strata);}}
 // Long asymmetric outcrops: one continuous bedrock shoulder on
 // each side, rather than a row of freestanding boulders.
 for(const [d,z0,len] of [[-1,-2.2,6.5],[1,-1.2,8.1]]){
   rock(d*8.7,-1.15,z0,1.65,.62,len,3,slate);
   rock(d*8.9,-.90,z0-.3,1.44,.19,len*.91,2,strata);
   rock(d*9.6,-.44,z0-.6,1.20,.49,len*.81,4,slate);
   for(let j=0;j<8;j++){const z=z0-len*.8+j*len*.23;rock(d*(8.0+.25*Math.sin(j)), -.64,z,.78,.20,1.35,j,strata);}
 }
 // Broad terraced rock shelves hug the upper routes; the lower western
 // route stays open beside them, and narrow stairs remain unobstructed.
 for(const [x,y,z,sx,sy,sz,k] of [[-5.18,-.12,-1.3,.76,1.75,3.6,2],[-5.33,.77,-2.9,.71,.77,2.1,3],[-5.15,.53,-5.2,.86,1.65,1.75,4],[4.40,.31,-.9,.81,1.94,4.0,1],[4.37,1.30,-2.5,.74,1.17,2.8,2],[4.42,1.16,2.3,.73,1.21,1.25,0],[-.45,.58,-6.35,3.2,1.86,.84,3],[-.82,1.63,-6.8,2.7,.93,.90,2]]){
   rock(x,y,z,sx,sy,sz,k,slate);
   rock(x,y+sy*.65,z,sx*1.03,.17,sz*.93,k+1,strata);
 }
 // Ancient miner ribs in the cliff, with recessed blue stone and bronze
 // lintels. These are ornamental and sit below all playable surfaces.
 for(const [x,y,z,angle] of [[-5.45,.10,-1.1,Math.PI/2],[-5.45,.10,-3.2,Math.PI/2],[4.98,.52,-.3,-Math.PI/2],[4.98,.52,-2.7,-Math.PI/2],[-1.5,.35,-5.92,0],[.55,.35,-5.92,0]]){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=angle;grp.add(q);
  const m=(geo,mat,a,yy,c)=>{const o=new THREE.Mesh(geo,mat.material||mat);o.position.set(a,yy,c);q.add(o);return o};
  m(new THREE.BoxGeometry(.65,1.13,.11),p.dark,0,.52,0);
  for(const side of [-1,1]){m(new THREE.BoxGeometry(.09,1.05,.16),p.copper,side*.36,.49,.05);m(new THREE.BoxGeometry(.15,.10,.18),p.copper,side*.36,.04,.05);}
  for(let k=0;k<12;k++){const a=(k+.5)*Math.PI/12,o=m(new THREE.BoxGeometry(.10,.15,.16),p.copper,.36*Math.cos(a),.99+.36*Math.sin(a),.05);o.rotation.z=a-Math.PI/2;}
  m(new THREE.OctahedronGeometry(.073),shine,0,.70,.096);
 }
 // Tapered natural rock piers support the galleries; narrow enough not
 // to intercept a camera ray to the walkable floor.
 for(const [x,y,z] of [[-5,2,1],[-5,2,-3],[-5,3,-6],[-3,2,2],[-3,2,-2],[4,3,3],[4,3,-1],[4,3,-5],[3,3,3],[3,3,-1],[-2,3,-6],[1,3,-6],[-1,4,-8],[2,3,-8],[6,1,4],[6,1,1]]){
  const h=y+1.55;rock(x,-1.55+h*.46,z,.60,h*.48,.60,Math.round(x+z+30));for(let j=0;j<4;j++)rock(x,-1.34+h*j/4,z,.69-j*.075,.09,.67-j*.07,j,strata);
 }
 // Narrow stepped bronze cornices support the summit and join stone strata.
 for(let x=-4;x<=3;x++){box(p.copper,x,2.71,-6,.98,.12,.99);box(p.dark,x,2.59,-6,.88,.13,.91);}
 for(let i=0;i<14;i++){const z=-8.9+i*1.02,d=i%2?1:-1,x=d*(7.05+.2*Math.sin(i));const h=.45+(i%3)*.18;
  for(let k=0;k<4;k++){const q=add(new THREE.CylinderGeometry(.025,.12,h*(.7+.13*k),5),k===0?shine:ice,x+.25*Math.cos(k*2.1),-1.25+h*.25,z+.22*Math.sin(k*2.1));q.rotation.z=.23*Math.cos(k*2.1);}
  rock(x,-1.49,z,.5,.17,.45,i,lichen);
 }
 for(const [x,y,z] of [[-4,0,3],[-4,0,0],[6,1,3],[6,1,1],[-5,2,-4],[4,3,-4],[-3,3,-6],[2,3,-6]]){
  const side=x<0?-1:1;box(p.dark,x+side*.40,y+.12,z+.33,.13,.24,.15);add(new THREE.OctahedronGeometry(.10),shine,x+side*.40,y+.28,z+.33,.83,1.4,.83);
 }
 // Small mineral gardens soften the hard cliff breaks and provide a clear
 // visual rhythm along the two independent routes without entering them.
 for(const [x,y,z,s,k] of [[-7.15,-1.25,-5.8,.72,1],[-7.32,-1.08,-2.2,.58,2],[-7.04,-1.22,1.6,.66,3],[7.18,-1.24,-4.7,.70,4],[7.26,-1.08,-1.1,.54,5],[7.08,-1.20,2.1,.62,6],[-2.1,.05,-7.4,.48,7],[2.8,.08,-7.1,.55,8]]) crystalCluster(x,y,z,s,k);
 const glowPositions=[];
 for(let i=0;i<28;i++){const z=-9.1+i*.67,d=i%2?1:-1;glowPositions.push(river(z)+d*(1.22+.12*Math.sin(i)), -1.26+.08*Math.sin(i*1.7), z+.12*Math.cos(i*2.1));}
 const glowGeo=new THREE.BufferGeometry();glowGeo.setAttribute('position',new THREE.Float32BufferAttribute(glowPositions,3));
 const glowMat=new THREE.PointsMaterial({color:0xb7f1d7,size:.075,transparent:true,opacity:.52,depthWrite:false,sizeAttenuation:true});
 const glowPoints=new THREE.Points(glowGeo,glowMat);glowPoints.userData.decorQualityTier=2;grp.add(glowPoints);
 b.animators.push(t=>{glowMat.opacity=.43+.15*(.5+.5*Math.sin(t*.8));glowPoints.rotation.y=.004*Math.sin(t*.2);});
 grp.userData.artStats=batchStaticArt(grp,'Sunglow Rift mineral detail');return grp;
}
