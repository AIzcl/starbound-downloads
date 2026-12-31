// Original multi-level mountain sanctuary: layered rock, connected terraces,
// carved double arch, water basin and animated spring. Decor has no walk nodes.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
export function buildMirrorRavine(b,p){
 const root=new THREE.Group();root.name='Mirror Ravine Architecture';root.userData.noFrame=true;root.userData.pickDisabled=true;b.group.add(root);
 const pal=(c,t,s,organic=0)=>makePalette(c,{lit:c,top:t,shade:s,core:s,plain:true,refined:true,organic});
 const cliff=pal(0x6b827c,0xa8b59b,0x405e69,.9),slate=pal(0x47676e,0x748f89,0x36545e),sand=pal(0xa4ae94,0xd4d8b6,0x788e7d),jade=pal(0x5d9d86,0xb8d39d,0x376e69,.6),leaf=pal(0x83ad8a,0xd0dfa1,0x4a8274,.5),gold=pal(0xc0a16b,0xf2d9a0,0x9a866b),dark=pal(0x3b6168,0x7b9b9a,0x35555f),water=pal(0x679fa0,0x98c6bb,0x537e84);
 const cyan=new THREE.MeshBasicMaterial({color:0xade9db}),amber=new THREE.MeshBasicMaterial({color:0xffe1a0}),ripple=new THREE.MeshBasicMaterial({color:0xcce7ce});
 const mesh=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o;};
 const box=(m,x,y,z,w,h,d)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z),cyl=(m,x,y,z,r,h,n=12)=>mesh(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
 const stone=(x,y,z,r,h,n=7)=>{const o=mesh(new THREE.CylinderGeometry(r*.79,r,h,n),cliff,x,y,z);o.rotation.y=x*.73+z*.44;return o;};
 // Connected bedrock, irregular terraced perimeter and water at bottom.
 // Submerged foundation only; the water extends beyond the camera, so this
 // reads as a ravine within a landscape, not a floating polygon.
 mesh(new THREE.CylinderGeometry(6.44,7.02,.40,10),cliff,0,-2.46,.2,1,1,1.08);
 // Water shader is intentionally broad, low contrast. Distance colour blends
 // to mist and ripples are analytic (no downloaded textures).
 const basinUniforms={uTime:{value:0}};
 const basinMat=new THREE.ShaderMaterial({uniforms:basinUniforms,vertexShader:`
 varying vec3 vWorld;
 void main(){vWorld=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.0);}`,
 fragmentShader:`
 uniform float uTime; varying vec3 vWorld;
 void main(){vec2 p=vWorld.xz;float r=length(p);
 float warp=sin(p.x*.33+p.y*.19)*1.6+sin(p.x*.81-p.y*.27)*.35;
 float w=sin(p.y*2.9+p.x*.48+warp+uTime*.58)+.28*sin(p.y*5.8-p.x*.2-uTime*.35);
 float ripple=smoothstep(.65,1.16,w)*.034*(.64+.36*sin(p.x*.79+p.y*.31));
 float fade=smoothstep(4.,25.,r);
 vec3 c=mix(vec3(.30,.49,.51),vec3(.63,.74,.69),fade);
 c+=vec3(.8,1.,.91)*ripple*(1.-fade);
 gl_FragColor=vec4(c,1.0);
 }`,side:THREE.DoubleSide});
 const basin=new THREE.Mesh(new THREE.PlaneGeometry(100,100).rotateX(-Math.PI/2),basinMat);basin.position.y=-2.205;basin.userData.noFrame=true;basin.userData.pickDisabled=true;b.group.add(basin);
 b.animators.push(t=>basinUniforms.uTime.value=t);
 const contactMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`
 varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`
 varying vec2 vUv;void main(){float r=length((vUv-.5)*2.);gl_FragColor=vec4(.16,.29,.31,pow(max(0.,1.-r),1.4)*.34);}`});
 const contacts=new THREE.Group();contacts.name='Soft contact reflections';contacts.userData.noFrame=true;contacts.userData.pickDisabled=true;b.group.add(contacts);
 for(const [x,z,w,d] of [[0,1,13,12],[-5.7,1,3.5,9.8],[5.7,1,3.5,9.8],[.9,-4,4.2,3.9]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),contactMat);q.position.set(x,-2.192,z);contacts.add(q);}

 // Continuous banks frame the waterways on both sides. Mesh each as a
 // connected triangulated shoreline with a submerged first row, a shelf,
 // then a low hazy rise. No foreground bank can rise above the walking floor.
 const distant=pal(0x94b1ac,0xbccbb3,0x82aaa3,.45);distant.material.side=THREE.DoubleSide;
 for(let d of [-1,1]){
  const verts=[],ix=[],rows=4,n=39;
  for(let j=0;j<n;j++){const z=-30+j*1.6;
   const edge=11.1+1.8*Math.sin(j*.47+d)+.75*Math.sin(j*1.8+d*.3);
   for(let r=0;r<rows;r++){verts.push(d*(edge+r*(2.5+r*.9)),-2.37+r*.29+(r>0?.19*Math.sin(j*1.13+r):0),z+(r===0?.17*Math.sin(j*2.3):0));}
  }
  for(let j=0;j<n-1;j++)for(let r=0;r<rows-1;r++){const a=j*rows+r,c=a+rows;ix.push(a,c,a+1,a+1,c,c+1);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,distant,0,0,0);
  // Keep remote banks continuous: no detached polygonal rocks in open water.
 }
 // Low irregular outcrops rather than the previous rectangular courtyard.
 for(let side of [-1,1]){
  for(let j=0;j<10;j++){const z=-5.4+j*1.15,x=side*(5.88+.35*Math.sin(j*1.93)),h=1.25+(j%4)*.25;stone(x,-2.12+h*.5,z,.72+(j%3)*.12,h,5+j%3);if(j%3===0)stone(x-side*.27,-1.96+h*.60,z+.22,.48,h*.7,5);}
  for(let j=0;j<3;j++){const z=-5.5+j*.76,x=side*(4.2+j*.38);stone(x,-.88,z,.65,2.62+j*.33,6);stone(x,-1.63,z+.22,.89,.84,7);}
  // Solid buttresses carry the high side terraces; carved trim follows slopes.
  box(slate,side*2.0,-.66,.66,.83,2.70,3.12);box(cliff,side*2.0,.70,.66,1.08,.18,3.34);
  for(let k=0;k<3;k++){const z=-.44+k*1.08;box(sand,side*2.52,-.06,z,.09,1.18,.38);box(gold,side*2.58,.51,z,.08,.07,.29);}
 }
 // A continuous upper shrine pier grows straight out of the basin, supporting summit.
 box(slate,1.0,.82,-4.19,2.14,6.05,1.08);box(cliff,1.0,3.68,-4.19,2.39,.24,1.2);
 for(let x=-.02;x<=2.04;x+=.52){box(sand,x,2.75,-4.77,.29,1.51,.06);box(gold,x,3.51,-4.81,.32,.08,.09);}
 // Arched frame, actual opening, layered bronze rings and stepped column capitals.
 function arch(x,y,z,r,width,depth){const rise=.80;for(let d of [-1,1]){box(p.ivory,x+d*(r+width*.5),y+rise*.5,z,width,rise,depth);box(gold,x+d*(r+width*.5),y+.07,z,width+.19,.14,depth+.18);}
  for(let i=0;i<28;i++){let a=i*Math.PI/28,c=(i+1)*Math.PI/28,s=new THREE.Shape();s.moveTo(r*Math.cos(a),rise+r*Math.sin(a));s.lineTo((r+width)*Math.cos(a),rise+(r+width)*Math.sin(a));s.lineTo((r+width)*Math.cos(c),rise+(r+width)*Math.sin(c));s.lineTo(r*Math.cos(c),rise+r*Math.sin(c));s.closePath();mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:1,steps:1}),i%4? p.ivory:gold,x,y,z-depth*.5);}
 }
 arch(.98,4,-4.95,1.06,.27,.32);arch(.98,4,-5.14,1.30,.13,.17);
 mesh(new THREE.TorusGeometry(.68,.035,8,64),gold,.98,5.30,-5.0);
 mesh(new THREE.CircleGeometry(.59,64),cyan,.98,5.30,-5.14);
 // Decorative vertical columns, plants and small lanterns on rock margins.
 for(let side of [-1,1])for(let j=0;j<4;j++){
  const x=side*(5.60+(j%2)*.28),z=-2.7+j*2.12,y=-.82-(j%2)*.2;
  cyl(dark,x,y-.20,z,.34,.34,9);cyl(sand,x,y,z,.37,.13,10);
  for(let k=0;k<6;k++){const a=k*2.399;mesh(new THREE.IcosahedronGeometry(.20+(k%3)*.06,1),k%2?leaf:jade,x+.23*Math.cos(a),y+.20+(k%3)*.11,z+.22*Math.sin(a),.85,1.52,.85);}
  if(j%2===0){box(gold,x,y+.77,z,.14,.45,.14);mesh(new THREE.OctahedronGeometry(.14),amber,x,y+1.0,z);}
 }
 // Natural rock shoulders with layered moss and uneven foliage, deliberately
 // kept on the outer margins of the walkable architecture.
 for(let d of [-1,1])for(let j=0;j<9;j++){
  const x=d*(5.7+.29*Math.sin(j*1.51)),z=-5.1+j*1.13,h=1.25+(j%4)*.25;
  const m=mesh(new THREE.DodecahedronGeometry(.48+(j%3)*.08,0),j%2?jade:leaf,x,-2.12+h+.03,z,.78,.19,.68);m.rotation.y=j*1.3;
  if(j%3===1){for(let i=0;i<5;i++){let a=i*2.4+j;mesh(new THREE.IcosahedronGeometry(.10+(i%2)*.067,0),i%2?jade:leaf,x+.35*Math.cos(a),-2.12+h+.14,z+.33*Math.sin(a),.65,1.38,.65);}}
 }
 // Open-sided lower courtyard and high arcaded galleries.
 const ivory=p.ivory,edge=pal(0xc9c1a4,0xffeabd,0x91aba1,.08),deep=pal(0x44666e,0x89ad9e,0x2b4d5c,.12);
 function pier(x,z,height,base=0){box(deep,x,base+height*.5,z,.34,height,.34);
   box(edge,x,base+.075,z,.49,.15,.49);box(gold,x,base+.20,z,.42,.075,.42);
   box(edge,x,base+height-.09,z,.53,.18,.53);box(gold,x,base+height-.23,z,.41,.09,.41);
   for(let j=0;j<3;j++)box(sand,x-.176,base+.39+j*.42,z,.025,.27,.10);
 }
 function vault(x,z,lo,r,axis=0){for(let i=0;i<20;i++){const a=i*Math.PI/20,c=(i+1)*Math.PI/20,shape=new THREE.Shape();
   shape.moveTo(r*Math.cos(a),r*Math.sin(a));shape.lineTo((r+.13)*Math.cos(a),(r+.13)*Math.sin(a));shape.lineTo((r+.13)*Math.cos(c),(r+.13)*Math.sin(c));shape.lineTo(r*Math.cos(c),r*Math.sin(c));shape.closePath();
   const m=mesh(new THREE.ExtrudeGeometry(shape,{depth:.20,bevelEnabled:true,bevelThickness:.009,bevelSize:.012,bevelSegments:1,steps:1}),i%5===0?gold:edge,x,lo,z);m.rotation.y=axis;}
 }
 for(const sx of [-1,1]){
   for(const z of [-2.48,-.47,1.53])pier(sx*.64,z,3.58,.02);
   for(const z of [-1.475,.53])vault(sx*.64,z,2.55,.97,Math.PI/2);
   box(edge,sx*.58,3.81,-.48,.20,.16,4.15);box(gold,sx*.59,3.94,-.48,.075,.035,4.09);
   for(let j=0;j<9;j++){const z=-2.36+j*.47;const m=box(j%2?edge:gold,sx*.70,3.62,z,.035,.10,.18);m.rotation.x=j%2?-.3:.3;}
 }
 for(let i=0;i<32;i++){let a=i*Math.PI/16,rr=i%2?.76:.84;const m=box(i%4?jade:gold,rr*Math.cos(a),.023,1+rr*Math.sin(a),i%2?.07:.15,.012,.030);m.rotation.y=-a;}
 for(let d of [-1,1])for(let z=0;z<3;z++){box(gold,d*1.38,.020,z,.055,.013,.86);box(edge,d*1.46,.017,z,.075,.012,.87);}
 for(let d of [-1,1]){
   for(const z of [-3.75,-2.58])pier(d*3.55,z,2.0,-.02);
   vault(d*3.55,-3.16,1.05,.49,Math.PI/2);box(edge,d*3.56,1.88,-3.16,.54,.17,1.8);
   for(let j=0;j<6;j++){const z=-4.28+j*.30;box(j%2?cliff:gold,d*3.84,1.66,z,.045,.12,.14);}
 }
 for(const z of [-4.72,-3.66])for(let j=0;j<12;j++){let x=.03+j*.16;const m=box(j%3?edge:gold,x,3.37,z,.11,.09,.037);m.rotation.z=(j%2?1:-1)*Math.PI/4;}
 for(let d of [-1,1])for(let j=0;j<8;j++){const x=d*(6.42+.15*Math.sin(j)),z=-4.9+j*1.28,y=-1.45+(j%3)*.14;box(gold,x,y,z,.045,.44,.045);
   for(let k=0;k<5;k++){const a=k*2.4+j;const o=mesh(new THREE.IcosahedronGeometry(.14+(k%2)*.055,1),k%3?leaf:jade,x+Math.cos(a)*.18,y+.18+k*.035,z+Math.sin(a)*.18,.66,.42,1.18);o.rotation.y=a;o.rotation.z=.4*Math.sin(a);}
 }
 // Structural supports below the alternate landings. These are not graph
 // tiles: the folded slabs still make the ONLY connection across the gap.
 for(const [x,z,y] of [[6,2,2],[-6,2,2],[2,-4,2],[-2,-4,2],[-4,-4,4]]){
   const h=y+2.12;box(deep,x,-2.12+h*.5,z,.66,h,.66);
   box(edge,x,y-.20,z,.90,.30,.90);box(gold,x,y-.39,z,.74,.09,.74);
   for(let j=0;j<Math.round(h/.9);j++){
    const yy=-1.73+j*.90;if(yy<y-.43){box(sand,x,yy,z-.34,.38,.60,.035);box(edge,x,yy+.26,z-.37,.44,.06,.06);}
   }
 }
 // The central rising stair is a canopy over the open lower courtyard.
 // Supports stay away from the middle of the playable corridor.
 for(const x of [-.58,.58]){
  pier(x,2.34,3.88,.04);
  box(edge,x,3.77,1.98,.27,.20,.83);
  for(const z of [1.28,-.05,-1.39]){box(gold,x,3.65,z,.14,.12,.31);}
 }
 // Carved piers form a gallery under the upper western approach.
 for(const x of [-3.55,-1.55]){pier(x,-3.58,3.96,.01);}
 vault(-2.55,-3.58,2.86,.82);box(edge,-2.55,3.82,-3.63,2.52,.18,.37);
 // Double capitals on the outer side of the new landings visually anchor
 // the vertical leaf to the structure without filling the optical seam.
 for(const [x,z,y] of [[6,1.48,2],[-6,1.48,2],[2.48,-4,2],[-2.48,-4,2],[0,1.48,4],[-4,-3.48,4]]){
  const axis=Math.abs(x)===2.48;const bar=box(gold,x,y+.015,z,axis?.11:.67,.09,axis?.67:.11);
  for(const d of [-1,1]){const xx=x+(axis?0:d*.32),zz=z+(axis?d*.32:0);cyl(edge,xx,y+.10,zz,.09,.16,8);}
 }
 // on the shrine's outer face, placed
 // away from optical seam landing points. Water motion kept separate from batch.
 for(let k=0;k<10;k++){let z=-4.7+k*.75;box(ripple,.04,-2.135,z,.45,.009,.028);box(ripple,-.45,-2.135,z+.24,.20,.009,.015);}
 // Entrance mosaic and bearing markings.
 for(let j=0;j<36;j++){const a=j*Math.PI/18,r=1.0,part=box(gold,r*Math.cos(a),.018,4.12+r*Math.sin(a),j%3?.06:.115,.015,.019);part.rotation.y=-a;}
 root.userData.artStats=batchStaticArt(root,'Mirror ravine stone and planted terraces');
 const flow=new THREE.Group();flow.name='Ravine spring and drifting mist';flow.userData.noFrame=true;flow.userData.pickDisabled=true;b.group.add(flow);
 const wm=new THREE.MeshBasicMaterial({color:0x99e7d7,transparent:true,opacity:.58,depthWrite:false,side:THREE.DoubleSide});
 const strip=new THREE.Mesh(new THREE.PlaneGeometry(.68,5.38),wm);strip.position.set(1.9,.63,-4.79);flow.add(strip);
 const lineMat=new THREE.MeshBasicMaterial({color:0xf2ffff,transparent:true,opacity:.48,depthWrite:false});const streams=[];
 for(let i=0;i<19;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.019+.009*(i%3),.30+(i%4)*.14),lineMat);q.position.set(1.62+(i%11)*.053,0,-4.78);q.userData.seed=i/19;streams.push(q);flow.add(q);}
 const fogMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTime:{value:0}},vertexShader:`
 varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;void main(){float r=length((vUv-.5)*2.);float a=pow(max(0.,1.-r),1.8)*.25;gl_FragColor=vec4(.78,.90,.84,a*(.87+.13*sin(uTime*.5)));}`});const mists=[];
 for(let i=0;i<12;i++){let q=new THREE.Mesh(new THREE.CircleGeometry(.65+(i%3)*.25,32),fogMat);q.rotation.x=-Math.PI/2;q.position.set(.65+Math.cos(i*2.4)*.8,-1.99+(i%3)*.06,-4.4+Math.sin(i*2.4)*.5);flow.add(q);mists.push(q);}
 b.animators.push(time=>{fogMat.uniforms.uTime.value=time;streams.forEach((q,i)=>{q.position.y=3.21-5.16*((q.userData.seed+time*.34)%1);q.scale.y=.8+.18*Math.sin(time*2+i);});mists.forEach((q,i)=>{q.position.x=.65+Math.cos(i*2.4+time*.13)*(.7+.12*Math.sin(time+i));q.scale.setScalar(.85+.18*Math.sin(time*.65+i));});});
 return root;
}
