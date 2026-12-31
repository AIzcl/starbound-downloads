// A single sunken Renaissance-fantasy courtyard, not floating blocks.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
export function buildMeridianCourt(b,p){
 const root=new THREE.Group();root.name='Meridian Court Architecture';root.userData.noFrame=true;root.userData.pickDisabled=true;b.group.add(root);
 const pal=(c,t,s)=>makePalette(c,{lit:c,top:t,shade:s,core:s,plain:true,refined:true});
 const foliage=pal(0x6a9d8b,0xb3cda1,0x477d77),leaves=pal(0x91bc8a,0xd0daa7,0x608f78),rose=pal(0xc58d89,0xf1c1aa,0xa77d95),roof=pal(0x6299a1,0x9ec9c5,0x4a778f),dark=pal(0x627180,0x99a8b2,0x495971),water=new THREE.MeshBasicMaterial({color:0x559ba1}),shine=new THREE.MeshBasicMaterial({color:0xa5ccc3});
 const box=(m,x,y,z,w,h,d)=>{let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m.material||m);o.position.set(x,y,z);root.add(o);return o;};
 const mesh=(g,m,x,y,z,sx=1,sy=1,sz=1)=>{let o=new THREE.Mesh(g,m.material||m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o;};
 const cyl=(m,x,y,z,r,h)=>mesh(new THREE.CylinderGeometry(r,r,h,32),m,x,y,z);
 const ring=(m,x,y,z,r,w)=>mesh(new THREE.RingGeometry(r-w,r,64).rotateX(-Math.PI/2),m,x,y,z);
 box(p.stone,0,-2.25,-1,36,1.05,34);box(rose,0,-1.52,-1,15,.45,17);
 box(water,0,-.95,-.5,9.1,.025,7.7);
 box(p.stone,-5.35,-.58,-.7,1.8,1.16,12.2);box(p.stone,5.35,-.58,-1,1.8,1.16,13);
 box(p.stone,0,-.58,5.9,13,1.16,1.14);box(p.stone,0,-.58,-5.6,8.1,1.16,2);
 box(p.stone,-2.5,-.56,-7.6,6.6,1.1,2.4);
 cyl(p.stone,0,-.78,0,1.55,.32);cyl(rose,0,-.56,0,1.47,.13);ring(p.gold,0,-.48,0,1.44,.08);ring(p.teal,0,-.477,0,1.23,.033);
 for(let i=0;i<24;i++){const a=i*Math.PI/12,m=box(p.gold,1.34*Math.cos(a),-.46,1.34*Math.sin(a),i%2?.07:.15,.024,.025);m.rotation.y=-a;}
 let seed=14371;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<80;i++){const x=-4.4+rand()*8.8,z=-3.8+rand()*6.4;if(Math.hypot(x,z)>1.7)box(shine,x,-.93,z,.12+rand()*.33,.006,.013);}
 function arch(x,y,z,w,h){const r=w/2,base=h-r;for(let k=0;k<14;k++){let a=k*Math.PI/14,c=(k+1)*Math.PI/14,s=new THREE.Shape();s.moveTo(r*Math.cos(a),base+r*Math.sin(a));s.lineTo((r+.17)*Math.cos(a),base+(r+.17)*Math.sin(a));s.lineTo((r+.17)*Math.cos(c),base+(r+.17)*Math.sin(c));s.lineTo(r*Math.cos(c),base+r*Math.sin(c));s.closePath();mesh(new THREE.ExtrudeGeometry(s,{depth:.28,bevelEnabled:false}),k%4?p.ivory:p.gold,x,y,z-.13);}for(const d of [-1,1]){box(p.ivory,x+d*(r+.08),y+base/2,z,.19,base,.28);box(p.gold,x+d*(r+.08),y+.1,z,.29,.20,.40);}}
 box(rose,-.55,1.31,-8.65,11.9,2.62,.40);box(p.ivory,-.55,2.72,-8.65,12.2,.20,.66);box(roof,-.55,2.88,-8.65,12.4,.14,.72);
 for(let x=-5.5;x<=.8;x+=1.55){arch(x,0,-8.36,1.1,1.93);box(dark,x,.88,-8.52,.78,1.48,.04);box(p.gold,x,2.37,-8.39,.29,.31,.10);}
 box(rose,-4.2,1.88,-7.08,2.24,3.76,2.12);for(const x of [-1,1])for(const z of [-.96,.96])box(p.ivory,-4.2+x,1.89,-7.08+z,.19,3.78,.20);
 box(p.ivory,-4.2,3.78,-7.08,2.55,.21,2.46);box(roof,-4.2,3.96,-7.08,2.62,.18,2.54);
 mesh(new THREE.SphereGeometry(1.28,24,14,0,Math.PI*2,0,Math.PI/2),roof,-4.2,4.05,-7.08,1,.70,1);cyl(p.gold,-4.2,5.05,-7.08,.12,.44);mesh(new THREE.OctahedronGeometry(.17),p.gold,-4.2,5.34,-7.08);
 let cz=-5.99;mesh(new THREE.CircleGeometry(.70,48),p.ivory,-4.2,2.91,cz);mesh(new THREE.RingGeometry(.61,.69,48),p.gold,-4.2,2.91,cz+.014);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,o=box(dark,-4.2+.54*Math.sin(a),2.91+.54*Math.cos(a),cz+.04,.035,i%3?.064:.11,.03);o.rotation.z=-a;}
 let hand=box(p.teal,-4.1,3.02,cz+.05,.044,.37,.03);hand.rotation.z=-.72;box(p.gold,-4.37,2.91,cz+.06,.36,.05,.03);arch(-4.2,0,-5.92,.95,1.70);
 box(rose,3.65,.43,-7.45,3.1,2.6,2.42);box(p.ivory,3.65,1.8,-7.45,3.22,.20,2.55);box(rose,4.72,.36,-5.65,.55,2.3,3.1);
 for(let i=0;i<13;i++){const z=-5.8+i*.91;box(rose,-6.23,.36,z,.23,.72,.92);box(p.ivory,-6.23,.79,z,.34,.14,.95);if(i%2===0)box(p.gold,-6.23,.94,z,.41,.18,.41);}
 for(let i=0;i<9;i++){const z=-6.1+i*1.35;box(p.stone,6.23,.21,z,.2,.42,1.36);box(p.ivory,6.23,.47,z,.3,.1,1.36);}
 function tree(x,z,s){box(rose,x,.13,z,.96*s,.26,1.1*s);box(p.ivory,x,.28,z,1.03*s,.08,1.15*s);cyl(p.gold,x,.82*s+.28,z,.066*s,1.08*s);for(let k=0;k<5;k++){const a=k*2.399;mesh(new THREE.IcosahedronGeometry(.53*s,1),k%2?foliage:leaves,x+.31*s*Math.cos(a),1.27*s+.34+rand()*.26,z+.32*s*Math.sin(a),1,.9,1);}mesh(new THREE.IcosahedronGeometry(.52*s,1),leaves,x,1.83*s+.3,z,1,.94,1);}
 tree(-5.28,3.16,1.02);tree(-5.25,-2.5,.94);tree(5.52,-4.4,.87);tree(-2.27,-6.15,.9);
 for(const [x,z] of [[-5.4,5.8],[5.4,5.8],[-5.45,.1],[5.52,-1.65],[-.6,-5.4]]){box(rose,x,.08,z,1.04,.16,1.42);box(foliage,x,.21,z,.87,.16,1.24);for(let i=0;i<15;i++){let a=x+(rand()-.5)*.72,c=z+(rand()-.5)*1.1;mesh(new THREE.IcosahedronGeometry(.13+rand()*.07,0),i%2?leaves:foliage,a,.28,c,1,.65,1);if(i%4===0)mesh(new THREE.OctahedronGeometry(.055),p.gold,a,.41,c);}}
 for(let x=-3.9;x<4.0;x+=.37){box(p.gold,x,.014,5.76,.18,.018,.042);box(p.teal,x,.014,6.03,.18,.018,.042);}
 for(const x of [2.28,3.05,3.82,4.60]){box(p.ivory,x,2.19,-8.56,.19,.38,.18);box(p.gold,x,2.43,-8.56,.23,.10,.24);}
 root.userData.artStats=batchStaticArt(root,'Meridian architectural stonework');return root;
}
