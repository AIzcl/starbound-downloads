// Original tailored travelling clothes and two role tools. No anatomy or
// collision anchors change: tabards sample the same animated cloth field,
// and the held objects belong to the existing animated arm rigs.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
const palette=(base,top,lit,shade,core)=>makePalette(base,{top,lit,shade,core,refined:true,plain:true,aoStrength:.02,side:THREE.DoubleSide});
const night=palette(0x193853,0x4c6980,0x2c5670,0x1e3b57,0x112638);
const sea=palette(0x347c84,0x8ec9c0,0x55a6a4,0x2a687a,0x20485c);
const silver=palette(0xb4d8d1,0xf4fff2,0xe0f0dc,0x8fb8b4,0x65909a);
const clay=palette(0xa95240,0xf09d71,0xd17750,0x8c4538,0x613335);
const bronze=palette(0xc28b48,0xffdf9d,0xe6b46f,0x9b672f,0x6a4325);
const leather=palette(0x4e3c35,0x98705b,0x775244,0x503c39,0x30292c);
const midnightHair=palette(0x2b3844,0x536979,0x394e62,0x26354b,0x222833);
const auburnHair=palette(0x784638,0xbd7955,0x9a5b46,0x663d33,0x442c2b);
const blueHairTrim=palette(0x354b5d,0x6b8693,0x536c7d,0x364b61,0x25384b);
const redHairTrim=palette(0x8c5039,0xc5855d,0xa5674c,0x714232,0x503126);
const lanternGlass=new THREE.MeshBasicMaterial({color:0xffdc92});
const compassGlass=new THREE.MeshBasicMaterial({color:0x92f4ec});
const mesh=(root,geo,material,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,material.material||material);m.position.set(x,y,z);root.add(m);return m;};
function ring(root,rx,ry,z,r,mat,x=0,y=0){
 const path=new THREE.CurvePath();
 const v=i=>new THREE.Vector3(x+rx*Math.cos(i*Math.PI/12),y+ry*Math.sin(i*Math.PI/12),z);
 for(let i=0;i<24;i++)path.add(new THREE.LineCurve3(v(i),v(i+1)));
 return mesh(root,new THREE.TubeGeometry(path,24,r,6,true),mat);
}
function tube(root,coords,r,mat){return mesh(root,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p))),Math.max(8,coords.length*2),r,6,false),mat);}
// A full cap has an asymmetric forehead fringe, plus hair along the outer
// cheek. It also looks intentional in the hat-toss celebration.
function hair(root,mat,trim,role){
 const edge=phi=>{
   const f=Math.max(0,Math.cos(phi)),fringe=1.07+.14*Math.sin(phi*2.8+(role?1.3:-.7))+.055*Math.cos(phi*5+role);
   return fringe*f*f+1.67*(1-f*f)+.16*Math.max(0,-Math.cos(phi));
 };
 function point(phi,t,rad=0){
   const theta=edge(phi)*t,r=Math.sin(theta);
   return [( .157+rad)*r*Math.sin(phi),.115+(.151+rad)*Math.cos(theta),.004+(.162+rad)*r*Math.cos(phi)];
 }
 const verts=[],ix=[],sides=48,rows=13;
 for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++)verts.push(...point(i/sides*Math.PI*2,j/rows));
 for(let j=0;j<rows;j++)for(let i=0;i<sides;i++){const k=j*(sides+1)+i;ix.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals();mesh(root,g,mat);
 // Fine curved sculpt lines are geometry rather than decal textures.
 for(const phi of role?[-.53,-.29,.04,.35]:[-.43,-.10,.16,.48]){
   const pts=Array.from({length:9},(_,i)=>{const t=.31+i*.073;return point(phi-(role?-.2:.25)*(1-t),t,.0018)});
   tube(root,pts,.0014,trim);
 }
 // Friendly brow arcs. Fine enough not to overwhelm the eye.
 for(const side of [-1,1]){
   const pts=Array.from({length:7},(_,i)=>{const x=side*.052+(i/6-.5)*.032,y=.151+.005*Math.sin(i*Math.PI/6);const z=.004+.158*Math.sqrt(Math.max(0,1-(x/.153)**2-((y-.115)/.147)**2))+.003;return [x,y,z];});
   tube(root,pts,.0030,mat);
 }
 return batchStaticArt(root,'Sculpted hair & brow');
}
const profile=[[-.135,.194],[-.113,.203],[-.057,.196],[.01,.167],[.077,.133],[.132,.106]];
function radius(y){for(let i=1;i<profile.length;i++)if(y<=profile[i][0]){const [a,r]=profile[i-1],[b,s]=profile[i];return r+(s-r)*THREE.MathUtils.clamp((y-a)/(b-a),0,1);}return .106;}
function clothPoint(phi,y,extra){
 const t=THREE.MathUtils.clamp((y+.135)/.27,0,1),r=radius(y)+.009*Math.sin(phi*8)*Math.sin(Math.PI*t)**1.7+extra;
 return [Math.sin(phi)*r,y,Math.cos(phi)*r];
}
function clothMesh(root,mat,evalPoint,cols=8,rows=14){
 const p=[],ix=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)p.push(...evalPoint(i/cols,j/rows));
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*(cols+1)+i;ix.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const m=mesh(root,g,mat);m.name='Animated woven tabard';const position=g.attributes.position;position.setUsage(THREE.DynamicDrawUsage);
 return {position,rest:position.array.slice(),offset:0,geometry:g,mesh:m};
}
function tabard(root,role,output){
 const fabric=[];
 // Star has two overlapping tapered navigator panels; Lantern has one
 // sun-shaped apron with a split copper ribbon across the shoulders.
 const panels=role?[{center:0,half:.67}]:[{center:-.32,half:.30},{center:.32,half:.30}];
 for(const {center,half} of panels){
   const point=(u,v,extra=.005)=>{
     const t=Math.sin(Math.PI*v),y=.123-.225*v+(role?.016:.023)*v**4*Math.abs(u*2-1);
     const width=half*(1+.25*t-.26*v*v);
     return clothPoint(center+(u*2-1)*width,y,extra);
   };
   fabric.push(clothMesh(root,role?clay:night,(u,v)=>point(u,v)));
   // Piping is another animated layer sampled from the exact same panel.
   for(const edge of [.025,.94])fabric.push(clothMesh(root,role?bronze:silver,(u,v)=>point(edge+.035*u,v,.011),2,12));
   fabric.push(clothMesh(root,role?bronze:sea,(u,v)=>point(.08+.84*u,.89+.045*v,.012),8,2));
   // Diamond-shaped embroidery at the panel's lower half.
   const em=(u,v)=>{
     const vv=.59+.18*v,ww=(1-Math.abs(v*2-1))*.16;
     return point(.5+(u*2-1)*ww,vv,.013);
   };
   fabric.push(clothMesh(root,role?bronze:silver,em,4,8));
 }
 // Keep a single indexed, deformable mesh per visible material rather than
 // a draw call for every border and embroidered patch.
 const buckets=new Map();
 for(const el of fabric){
   const bucket=buckets.get(el.mesh.material)||[];buckets.set(el.mesh.material,bucket);bucket.push(el);
 }
 for(const [mat,pieces] of buckets){
   const ps=[],indices=[];let at=0;
   for(const el of pieces){
     ps.push(...el.position.array);
     for(const i of el.geometry.index.array)indices.push(i+at);
     at+=el.position.count;root.remove(el.mesh);el.geometry.dispose();
   }
   const geo=new THREE.BufferGeometry(),pos=new THREE.Float32BufferAttribute(ps,3);pos.setUsage(THREE.DynamicDrawUsage);
   geo.setAttribute('position',pos);geo.setIndex(indices);geo.computeVertexNormals();
   const m=mesh(root,geo,mat);m.name='Batched animated embroidered cloth';
   for(let i=0;i<pos.array.length;i++)if(Object.is(pos.array[i],-0))pos.array[i]=0;
   output.push({position:pos,rest:pos.array.slice(),offset:0,geometry:geo});
 }

}
function compass(g){
 // Closed brass/silver housing, dark bezel, glass, four marked bearings.
 const h=new THREE.Group();h.position.set(-.070,-.203,.057);h.rotation.y=-.32;h.rotation.x=.17;g.add(h);
 mesh(h,new THREE.CylinderGeometry(.055,.055,.018,16).rotateX(Math.PI/2),silver);
 mesh(h,new THREE.CircleGeometry(.045,24),night,0,0,.010);
 ring(h,.047,.047,.013,.005,bronze);
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4,mark=mesh(h,new THREE.BoxGeometry(.006,.011,.004),silver,.036*Math.sin(a),.036*Math.cos(a),.014);mark.rotation.z=-a;
 }
 const needle=new THREE.Shape();needle.moveTo(0,.035);needle.lineTo(-.011,0);needle.lineTo(0,-.030);needle.lineTo(.011,0);needle.closePath();
 const n=mesh(h,new THREE.ShapeGeometry(needle),compassGlass,0,0,.016);n.rotation.z=.47;
 mesh(h,new THREE.SphereGeometry(.007,10,6),bronze,0,0,.019);
 // A short wrist strap visibly connects the navigator tool to the sleeve.
 tube(g,[[-.036,-.16,.026],[-.062,-.175,.039],[-.07,-.188,.058]],.012,leather);
 return batchStaticArt(g,'Star handheld compass');
}
function lantern(g){
 const h=new THREE.Group();h.position.set(.100,-.245,.054);g.add(h);
 // Oval hook leads from glove to open hexagonal gallery.
 ring(h,.025,.033,0,.0045,bronze,0,.066);
 tube(g,[[.022,-.190,.019],[.057,-.180,.042],[.095,-.177,.053]],.009,leather);
 mesh(h,new THREE.CylinderGeometry(.045,.047,.017,6),bronze,0,-.061,0);
 mesh(h,new THREE.CylinderGeometry(.055,.043,.012,6),leather,0,-.072,0);
 mesh(h,new THREE.CylinderGeometry(.031,.037,.073,6),lanternGlass,0,-.013,0);
 mesh(h,new THREE.CylinderGeometry(.052,.044,.017,6),bronze,0,.032,0);
 for(let i=0;i<6;i++){
   const a=i*Math.PI/3;let x=Math.cos(a),z=Math.sin(a);
   tube(h,[[x*.042,-.061,z*.042],[x*.047,-.016,z*.047],[x*.045,.031,z*.045]],.0045,bronze);
 }
 mesh(h,new THREE.ConeGeometry(.049,.047,6),bronze,0,.056,0);
 mesh(h,new THREE.SphereGeometry(.013,10,8),bronze,0,.081,0);
 return batchStaticArt(g,'Lantern hand lantern');
}
export function buildTravellerDetails({headGroup,skirt,legs,fabric}){
 const starHair=new THREE.Group(),lampHair=new THREE.Group(),
   starCloth=new THREE.Group(),lampCloth=new THREE.Group(),
   starGear=new THREE.Group(),lampGear=new THREE.Group();
 headGroup.add(starHair,lampHair);skirt.add(starCloth,lampCloth);
 legs[0].arm.add(starGear);legs[1].arm.add(lampGear);
 const stats={starHair:hair(starHair,midnightHair,blueHairTrim,0),lampHair:hair(lampHair,auburnHair,redHairTrim,1),starGear:compass(starGear),lampGear:lantern(lampGear)};
 tabard(starCloth,0,fabric);tabard(lampCloth,1,fabric);
 function setRole(role){const first=role!==1;for(const g of [starHair,starCloth,starGear])g.visible=first;for(const g of [lampHair,lampCloth,lampGear])g.visible=!first;}
 setRole(0);
 return {setRole,starHair,lampHair,starCloth,lampCloth,starGear,lampGear,stats};
}
