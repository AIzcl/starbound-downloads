// An original carved rock sanctuary: continuous bedrock, a leaded rose
// window, terraced plinths and a moving spring. No nodes or pick surfaces.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
const TAU=Math.PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function mesh(g,geo,p,x=0,y=0,z=0){const m=new THREE.Mesh(geo,p.material||p);m.position.set(x,y,z);g.add(m);return m;}
const box=(g,p,x,y,z,w,h,d)=>mesh(g,new THREE.BoxGeometry(w,h,d),p,x,y,z);
const ring=(g,p,x,y,z,r,t=.035)=>mesh(g,new THREE.TorusGeometry(r,t,6,64),p,x,y,z);
function spline(g,p,pts,r=.033){return mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(12,pts.length*3),r,6,false),p);}
// Reusable full-depth pointed-arch moulding instead of a painted doorway.
export function pointedFrame(g,p,x,y,z,w,h,thick=.15,depth=.24){
 const pts=[[-w/2,0],[-w/2,h*.56]];
 for(let i=0;i<=18;i++){
   const a=i/18*Math.PI*.5;
   pts.push([-w/2*Math.cos(a),h*.56+(h*.44)*Math.sin(a)]);
 }
 for(let i=1;i<=18;i++){
   const a=i/18*Math.PI*.5;
   pts.push([w/2*Math.sin(a),h*.56+(h*.44)*Math.cos(a)]);
 }
 pts.push([w/2,0]);
 // Profile thickness and depth are authored geometry, not a texture.
 const geom=new THREE.BufferGeometry(),pos=[],indices=[];
 for(let i=0;i<pts.length;i++){
   const [px,py]=pts[i],q=pts[Math.max(0,i-1)],r=pts[Math.min(pts.length-1,i+1)],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy)||1;
   const nx=-dy/l*thick/2,ny=dx/l*thick/2;
   pos.push(px+nx,py+ny,depth/2,px-nx,py-ny,depth/2,px-nx,py-ny,-depth/2,px+nx,py+ny,-depth/2);
 }
 for(let i=0;i<pts.length-1;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4,c=a+4,d=b+4;indices.push(a,b,c,b,d,c);}
 indices.push(0,2,1,0,3,2);const n=pos.length/3-4;indices.push(n,n+1,n+2,n,n+2,n+3);
 geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.setIndex(indices);geom.computeVertexNormals();return mesh(g,geom,p,x,y,z);
}
function reliefRosette(g,x,y,z,r,p){
 const lead=p.gold;
 mesh(g,new THREE.CircleGeometry(r+.12,64),p.ink,x,y,z-.037);
 ring(g,p.ivory,x,y,z,r+.11,.073);ring(g,lead,x,y,z+.052,r,.026);
 const glass=[new THREE.MeshBasicMaterial({color:0x79c5b6}),new THREE.MeshBasicMaterial({color:0x36989f}),new THREE.MeshBasicMaterial({color:0xeac180}),new THREE.MeshBasicMaterial({color:0x7493ba})];
 for(let i=0;i<12;i++){
   const a=i*TAU/12,da=.215;
   const pt=(rr,phi)=>[x+rr*Math.cos(phi),y+rr*Math.sin(phi),z+.012];
   const verts=[...pt(r*.16,a),...pt(r*.72,a-da),...pt(r*.92,a),...pt(r*.72,a+da)];
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals();mesh(g,geom,glass[i%4]);
   const p0=pt(r*.13,a),p1=pt(r*.72,a-da),p2=pt(r*.93,a),p3=pt(r*.72,a+da);
   spline(g,lead,[p0,p1,p2,p3,p0],.019);
 }
 mesh(g,new THREE.CircleGeometry(r*.15,24),glass[2],x,y,z+.065);
 ring(g,p.ivory,x,y,z+.085,r*.19,.027);
}
// Rear stone screen: a broad integrated wall, not individual platforms.
export function buildSanctuaryArchitecture(b,p,outer){
 const detail=new THREE.Group();detail.name='Sanctuary architectural relief';outer.add(detail);detail.userData.noFrame=true;
 const sandstone=makePalette(0x607f79,{top:0xadbd9e,lit:0x769a91,shade:0x40636a,core:0x2b4b55,plain:true,refined:true,side:THREE.DoubleSide,aoBase:-1,aoHeight:6,aoStrength:.16});
 const recess=makePalette(0x244c56,{top:0x50747b,lit:0x355b64,shade:0x203e4b,core:0x142839,plain:true,side:THREE.DoubleSide});
 // Main screen sits behind the goal, climbing naturally into the rear rock.
 const z=-9.37;
 box(detail,sandstone,0,2.1,z,7.8,6.1,.69);
 box(detail,p.ink,0,-.61,z+.14,8.6,.35,1.02);
 box(detail,p.stone,0,-.32,z+.15,8.25,.25,.96);
 box(detail,p.ivory,0,4.99,z+.14,8.17,.15,1.02);
 box(detail,p.gold,0,5.15,z+.14,8.36,.10,1.06);
 box(detail,sandstone,0,5.35,z+.07,6.28,.35,.83);
 box(detail,p.ivory,0,5.58,z+.07,6.52,.13,.91);
 // Maroon/teal recesses and actual layered stone arch mouldings.
 for(const x of [-2.85,2.85]){
   box(detail,recess,x,2.02,z+.37,1.38,3.95,.08);
   pointedFrame(detail,p.ivory,x,.12,z+.48,1.48,4.01,.19,.27);
   pointedFrame(detail,p.gold,x,.16,z+.63,1.17,3.70,.046,.07);
   for(let j=0;j<3;j++){
     const yy=1.06+j*.58;
     const q=mesh(detail,new THREE.OctahedronGeometry(.13),j===1?p.gold:p.silver,x,yy,z+.52);q.scale.y=1.22;
     spline(detail,p.stone,[[x-.37,yy-.16,z+.48],[x,yy+.19,z+.54],[x+.37,yy-.16,z+.48]],.022);
   }
   // recessed fluting and columns side by side
   for(const off of [-.9,.9]){
     box(detail,p.stone,x+off,.98,z+.42,.29,2.42,.46);
     box(detail,p.ivory,x+off,2.24,z+.46,.43,.17,.51);
     box(detail,p.ink,x+off,-.22,z+.44,.43,.22,.55);
     for(let i=0;i<3;i++)box(detail,p.gold,x+off+(i-1)*.07,1.00,z+.66,.025,1.86,.02);
   }
 }
 box(detail,recess,0,2.92,z+.36,3.23,4.02,.055);
 pointedFrame(detail,p.ivory,0,.63,z+.49,3.38,4.24,.24,.30);
 pointedFrame(detail,p.gold,0,.75,z+.665,3.00,3.86,.05,.07);
 reliefRosette(detail,0,3.52,z+.68,1.16,p);
 // Foundation terraces connect the screen into the ground at either flank.
 for(const side of [-1,1]){
   for(let k=0;k<4;k++){
     const x=side*(4.15+.28*k);
     box(detail,[p.stone,p.ivory,sandstone,p.stone][k],x,-.42+k*.20,z+.54,.78,.44+.40*k,1.34- k*.18);
   }
   for(let k=0;k<4;k++){
     box(detail,p.stone,side*(3.93+.12*k),2.0+k*.52,z+.12,.26,.32,1.06);
   }
 }
 // Inlaid stone edge details and a low circular lit mineral basin.
 // The basin is off-route and has no tap-able nodes.
 const basinX=-5.7,basinZ=-5.4,waterY=-.31;
 mesh(detail,new THREE.CylinderGeometry(.86,1.04,.26,36),p.stone,basinX,waterY-.20,basinZ);
 mesh(detail,new THREE.CylinderGeometry(.77,.82,.11,36),p.ink,basinX,waterY-.07,basinZ);
 const springRing=mesh(detail,new THREE.TorusGeometry(.83,.06,7,40).rotateX(-Math.PI/2),p.ivory,basinX,waterY+.01,basinZ);
 mesh(detail,new THREE.CircleGeometry(.75,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x3b888f}),basinX,waterY+.002,basinZ);
 // A stone spring head built into the side wall.
 box(detail,p.stone,basinX,2.85,basinZ-.16,1.12,.46,.70);
 box(detail,p.ivory,basinX,3.08,basinZ-.15,1.24,.12,.78);
 box(detail,p.ink,basinX,2.67,basinZ+.19,.7,.19,.19);
 detail.userData.stats=batchStaticArt(detail,'Carved stone sanctuary detail');
 // Animated translucent mineral-water curtain with tapered width and
 // deterministic vertical streaks. One mesh, no video or texture downloads.
 const stream=new THREE.Group();stream.name='Living mineral spring';stream.userData.noFrame=true;outer.add(stream);
 const waterMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
 uniforms:{t:{value:0}},vertexShader:`
 varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 uniform float t; varying vec2 vUv;
 void main(){
  float u=vUv.x,v=vUv.y;
  float edge=smoothstep(0.0,.17,u)*smoothstep(0.0,.17,1.0-u);
  float stripe=.5+.5*sin(u*78.+sin(v*6.+t*1.4)*1.5);
  float rush=.5+.5*sin(v*36.+t*8.+u*12.);
  float wave=pow(max(0.,stripe),2.)*(.45+.55*rush);
  vec3 col=mix(vec3(.14,.54,.59),vec3(.76,.96,.92),.30+.67*wave);
  gl_FragColor=vec4(col,edge*(.31+.43*wave));
 }`});
 const sheet=mesh(stream,new THREE.PlaneGeometry(.67,3.01,1,1),waterMat,basinX,1.19,basinZ+.265);sheet.rotation.y=.38;
 const sheet2=mesh(stream,new THREE.PlaneGeometry(.49,2.98),waterMat,basinX+.11,1.18,basinZ+.34);sheet2.rotation.y=-.42;sheet2.userData.decorQualityTier=3;
 const rippleMat=new THREE.MeshBasicMaterial({color:0xc7f2d8,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide});
 const ripples=[];
 for(let i=0;i<3;i++){const q=mesh(stream,new THREE.RingGeometry(.22,.245,36).rotateX(-Math.PI/2),rippleMat.clone(),basinX,waterY+.024+i*.002,basinZ+.16);if(i===2)q.userData.decorQualityTier=2;ripples.push(q);}
 b.animators.push(t=>{waterMat.uniforms.t.value=t;for(let i=0;i<ripples.length;i++){const u=(t*.49+i/3)%1;const q=ripples[i];q.scale.setScalar(.35+u*2.3);q.material.opacity=.46*(1-u);}});
 return {detail,stream};
}
// Rounded, irregular strata. The faces are deliberately triangulated and
// shaded consistently; one continuous surface fills the entire cutaway.
export function buildStrata(host,material,side='back'){
 const pos=[],ix=[],rows=8,cols=29,h=[-2.0,-.42,1.05,2.48,4.12,5.63,7.45,9.5];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const span=i/(cols-1),a=span*34-17;
   const ridge=.68*Math.sin(i*.82+j*.51)+.27*Math.sin(i*2.13+j*.19)+.28*Math.sin(j*1.7);
   const y=h[j]+.20*Math.sin(i*.94+j*.67);
   if(side==='back')pos.push(a,y,-12.0+ridge+Math.max(0,2-j)*.36);
   else pos.push(-8.5+ridge+Math.max(0,2-j)*.32,y,a);
 }
 for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
   const a=j*cols+i,b=a+1,c=a+cols,d=c+1;
   if(side==='back')ix.push(a,b,c,b,d,c);else ix.push(a,c,b,b,c,d);
 }
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();
 return mesh(host,g,material);
}
