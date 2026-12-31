// Original grounded observatory: carved basalt, brass ribs, luminous pool.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
export function buildEchoObservatory(b,p){
 const root=new THREE.Group();root.name='Echo Observatory Architecture';root.userData.noFrame=true;root.userData.pickDisabled=true;b.group.add(root);
 const mat=(c,t,s)=>makePalette(c,{lit:c,top:t,shade:s,core:s,plain:true,refined:true});
 const glow=c=>new THREE.MeshBasicMaterial({color:c});
 const slate=mat(0x555e7f,0x7d85a6,0x474e71),violet=mat(0x837b9f,0xb1a6c1,0x655e84),brass=mat(0xc9ab72,0xf8dca0,0x9d8271),mist=mat(0x979db8,0xb7bfd1,0x7f86a5),water=mat(0x557f94,0x709daf,0x456d83),foam=glow(0x9ecdd1),moon=glow(0xffe4b0),ink=mat(0x394660,0x586680,0x303b55);
 const mesh=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o;};
 const box=(m,x,y,z,w,h,d)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const cylinder=(m,x,y,z,r,h,n=32)=>mesh(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
 const ring=(m,x,y,z,r,w)=>mesh(new THREE.TorusGeometry(r,w,8,72),m,x,y,z);
 box(slate,0,-2.03,.1,11.8,.40,12.9);box(violet,0,-1.77,.2,11.65,.24,12.7);box(water,0,-1.53,0,10.4,.04,10.6);
 box(slate,0,-1.19,4.2,10.6,1.7,3.3);
 // Solid terraced perimeter, carved parapets and rear axis.
 for(const side of [-1,1]){
  box(slate,side*5.05,-.48,-.1,1.25,2.05,12.1);
  box(violet,side*5.32,.79,-.1,.55,.48,12);
  box(p.ivory,side*5.32,1.05,-.1,.67,.13,12.1);
  for(let j=0;j<11;j++){const z=-5.05+j*1.0;box(brass,side*5.32,1.13,z,.18,.13,.18);box(ink,side*4.76,-.45,z,.04,.70,.55);}
  // Recessed elevator towers face inward, away from the playable cars.
  const x=side*4.62,z=.05;
  box(violet,x,1.6,z,.50,3.65,1.9);box(p.ivory,x,3.46,z,.67,.24,2.11);
  for(const dz of [-.60,.60]){box(slate,x+side*.12,1.81,z+dz,.74,3.43,.13);box(brass,x-side*.27,2.55,z+dz,.07,.29,.13);}
  for(const y of [.65,1.76,2.87])box(brass,x, y,z,.59,.045,1.9);
  box(slate,x,3.69,z,.84,.27,2.24);
  for(const dz of [-.83,.83]){box(brass,x-side*.31,1.70,z+dz,.065,3.4,.07);box(p.ivory,x,1.69,z+dz,.62,3.58,.19);}
  const dome=mesh(new THREE.SphereGeometry(.68,24,16,0,Math.PI*2,0,Math.PI/2),p.teal,x,3.82,z,1,.72,1.55);
  cylinder(brass,x,4.44,z,.09,.30);mesh(new THREE.OctahedronGeometry(.14),moon,x,4.65,z);
  // Ornamental light wells and low shrubs, off gameplay routes.
  for(const zz of [-4.8,3.5]){cylinder(p.ivory,side*5.08,1.17,zz,.36,.22,12);cylinder(slate,side*5.08,1.32,zz,.29,.10,12);for(let k=0;k<7;k++){let a=k*2.399;mesh(new THREE.IcosahedronGeometry(.22+(k%3)*.035,1),k%2?p.teal:mist,side*5.08+.17*Math.cos(a),1.53+.10*(k%3),zz+.18*Math.sin(a),1,1.30,1);}}
 }
 // Broad, contiguous backwall and great lunar aperture. The arch is a true
 // geometric opening, not a painted doorway; lower routes are not obscured.
 box(slate,0,-.18,-5.68,10.9,2.05,1.0);
 // Back pillars support the actual gem instruments instead of floating props.
 for(const d of [-1,1]){
   box(violet,d*3,-.31,-4.14,.77,2.60,.82);
   box(p.ivory,d*3,.96,-4.14,.87,.14,.92);
   for(const x of [d*3-.28,d*3+.28])box(brass,x,.15,-3.716,.045,1.22,.025);
   for(let j=0;j<7;j++){let z=-4.8+j*1.5;box(p.ivory,d*5.65,-.04,z,.055,.19,.49);box(brass,d*5.68,.12,z,.045,.08,.12);}
 }
 // Entrance's engraved stone apron facing the camera.
 for(let j=0;j<13;j++){let x=-4.65+j*.78;box(violet,x,-.53,5.89,.54,.62,.05);box(brass,x,-.17,5.926,.32,.045,.027);}
 // Continuous reflective bands sit on the reservoir floor.
 for(let j=0;j<6;j++){let z=-2.8+j*.95;box(foam,-.34,-1.497,z,.85,.006,.022);box(foam,.58,-1.497,z+.18,.30,.005,.012);}
box(violet,0,.92,-5.68,10.9,.24,1.05);
 const r=1.25,base=2.03,z=-5.65;
 for(let k=0;k<32;k++){let a=k*Math.PI/32,c=(k+1)*Math.PI/32,s=new THREE.Shape();s.moveTo(r*Math.cos(a),base+r*Math.sin(a));s.lineTo((r+.38)*Math.cos(a),base+(r+.38)*Math.sin(a));s.lineTo((r+.38)*Math.cos(c),base+(r+.38)*Math.sin(c));s.lineTo(r*Math.cos(c),base+r*Math.sin(c));s.closePath();mesh(new THREE.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelSize:.024,bevelThickness:.022,bevelSegments:1,steps:1}),k%4===0?brass:p.ivory,0,0,z-.27);}
 for(let d of [-1,1]){box(p.ivory,d*1.44,1.52,z,.38,1.10,.61);box(brass,d*1.44,1.06,z,.58,.18,.86);box(violet,d*2.79,2.09,z,2.20,2.14,.61);box(p.ivory,d*2.79,3.23,z,2.34,.14,.73);
  for(let q=0;q<3;q++){let x=d*(2.20+.55*q);box(ink,x,2.17,z+.32,.25,1.15,.025);mesh(new THREE.CircleGeometry(.125,24),ink,x,2.74,z+.34);ring(brass,x,2.95,z+.36,.11,.015);}
 }
 mesh(new THREE.SphereGeometry(.80,32,24),moon,0,2.60,-6.05);ring(brass,0,2.60,-5.99,1.03,.035);
 for(let j=0;j<7;j++){let x=-4.8+1.6*j,zz=-6.05,h=.68+(j%3)*.24;box(slate,x,-.6,zz,1.4,h,.65);}
 for(let j=0;j<90;j++){const x=Math.sin(j*12.421)*4.45,z=Math.cos(j*5.923)*4.65;if(z<2.7)box(foam,x,-1.49,z,.06+(j%5)*.026,.005,.010);}
 // Fine celestial inlay on the entrance apron.
 for(let i=0;i<36;i++){let a=i*Math.PI/18;const o=box(brass,1.11*Math.cos(a),.018,4.08+1.11*Math.sin(a),i%3?.066:.13,.016,.025);o.rotation.y=-a;}
 root.userData.artStats=batchStaticArt(root,'Echo basalt masonry / brass / light');return root;
}
