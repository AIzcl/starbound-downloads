// Distinct original Traveller costumes; use the existing animated hat rig
// and torso/cape hierarchy (including the victory hat toss and stair gait).
import { makePalette } from '../core/materials.js';
import { batchStaticArt } from './staticBatch.js';

const palette=(base,top,lit,shade,core)=>makePalette(base,{top,lit,shade,core,plain:true,refined:true,aoStrength:.035,side:THREE.DoubleSide});
const indigo=palette(0x275c75,0x6ea9b4,0x407b94,0x234a64,0x19374d);
const teal=palette(0x419c9c,0x94d8c7,0x5ab2ae,0x347c84,0x225668);
const russet=palette(0xb45d42,0xefb48f,0xd68360,0x9e4c3b,0x6c3a34);
const amber=palette(0xe4ac6c,0xffe5b2,0xf0c484,0xc59155,0x926e45);
const ivory=palette(0xece9dc,0xfff7df,0xf6eddb,0xc7bca9,0x9b8d81);
const gold=palette(0xd9b36c,0xffe8b3,0xebc680,0xb78948,0x896832);
const silver=palette(0xaed5d8,0xe3f7e7,0xb8e6e1,0x76a6b3,0x4d7890);
const brightStar=new THREE.MeshBasicMaterial({color:0xc6f2e8});
const brightLantern=new THREE.MeshBasicMaterial({color:0xffd688});

const v=(x,y,z)=>new THREE.Vector3(x,y,z);
function mesh(parent,geo,pal,x=0,y=0,z=0){
  const m=new THREE.Mesh(geo,pal.material||pal);m.position.set(x,y,z);parent.add(m);return m;
}
function tube(parent,points,r,pal,closed=false){
  const cv=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>v(x,y,z)),closed);
  return mesh(parent,new THREE.TubeGeometry(cv,Math.max(8,points.length*3),r,6,closed),pal);
}
function ellipse(parent,x,y,z,rx,ry,r,pal,phase=0){
  const pts=[];for(let i=0;i<28;i++){const a=phase+i*Math.PI*2/28;pts.push([x+rx*Math.cos(a),y+ry*Math.sin(a),z]);}
  return tube(parent,pts,r,pal,true);
}
function star(parent,x,y,z,size,pal){
  const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=size*(i%2?.41:1);i?shape.lineTo(rr*Math.cos(a),rr*Math.sin(a)):shape.moveTo(rr*Math.cos(a),rr*Math.sin(a));}
  shape.closePath();
  return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth:.009,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),pal,x,y,z);
}
function gem(parent,x,y,z,r,pal){
  return mesh(parent,new THREE.OctahedronGeometry(r),pal,x,y,z);
}
function knob(parent,x,y,z,r,pal){
  return mesh(parent,new THREE.SphereGeometry(r,12,8),pal,x,y,z);
}
// Sculpted hood with an actual open face, soft normals and a rounded welt.
function hood(g,pal,lining,rx,ry,rz,cut=2.22,dy=.025){
  const geo=new THREE.SphereGeometry(1,32,22,0,2*Math.PI,0,cut);geo.rotateX(-Math.PI/2);geo.scale(rx,ry,rz);
  mesh(g,geo,pal,0,dy,-.018);
  const sz=-Math.cos(cut)*rz-.018,ringR=Math.sin(cut);
  ellipse(g,0,dy,sz+.001,rx*ringR,ry*ringR,.010,lining);
}
function tassel(g,x,y,z,c,tip){
  tube(g,[[x,y,z],[x+.012,y-.04,z-.005],[x-.004,y-.085,z-.009]],.006,c);
  const o=mesh(g,new THREE.ConeGeometry(.019,.05,8),tip,x-.004,y-.105,z-.009);o.rotation.x=Math.PI;
  knob(g,x-.004,y-.081,z-.009,.013,c);
}
export function buildTravellerCostume({hatRig,body,cape}){
  const starHat=new THREE.Group(), lanternHat=new THREE.Group();
  hatRig.add(starHat,lanternHat);
  // Star: deep blue-green navigator's hood, crescent diadem, a flowing
  // asymmetric fabric fin and tiny silver stitchwork.
  hood(starHat,indigo,teal,.187,.193,.185,2.24,.026);
  // A woven trailing crest: tapered, smooth, broad near the crown and
  // swept backwards. Unlike a round tube it reads as folded fabric.
  const crest=new THREE.BufferGeometry(),pos=[],indices=[];
  const ribbon=(t,s)=>{const x=.035+.057*Math.sin(t*2.15),y=.185+.14*Math.sin(t*2.22),z=-.09-.165*t;const w=.053*Math.sin(Math.PI*(.13+.87*t))*(1-.28*t);return [x+s*w,y+.020*(1-s*s),z+.020*s*Math.sin(t*2.2)];};
  for(let i=0;i<=16;i++)for(let j=0;j<=6;j++)pos.push(...ribbon(i/16,j/3-1));
  for(let i=0;i<16;i++)for(let j=0;j<6;j++){const k=i*7+j;indices.push(k,k+1,k+7,k+1,k+8,k+7);}
  crest.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));crest.setIndex(indices);crest.computeVertexNormals();
  mesh(starHat,crest,teal);
  tube(starHat,Array.from({length:13},(_,i)=>ribbon(i/12,0)),.0045,silver);
  // The crescent has a taper and sits above the open face, not over the eyes.
  const swoop=[];for(let i=0;i<=13;i++){let a=Math.PI*.15+i*(Math.PI*.70/13);swoop.push([Math.cos(a)*.134,.050+Math.sin(a)*.145,.102]);}
  tube(starHat,swoop,.009,gold);
  star(starHat,0,.186,.112,.043,brightStar);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)knob(starHat,side*(.121+.008*i),.105-.028*i,.103-.012*i,.006,silver);
    tassel(starHat,side*.171,.037,-.017,teal,silver);
  }
  // Lantern: a terracotta travelling bonnet with a softly pointed crown,
  // brass sun medallion, stitched ivory opening and two amber ear tassels.
  hood(lanternHat,russet,ivory,.196,.176,.192,2.20,.019);
  const crownGeo=new THREE.LatheGeometry([[0,0],[.11,0],[.105,.035],[.087,.066],[.058,.098],[.025,.125],[0,.138]].map(([x,y])=>new THREE.Vector2(x,y)),28);
  const crown=mesh(lanternHat,crownGeo,amber,0,.156,-.055);crown.scale.z=.76;
  knob(lanternHat,0,.295,-.055,.019,gold);
  ellipse(lanternHat,0,.141,.117,.041,.041,.008,gold);
  gem(lanternHat,0,.141,.124,.037,brightLantern);
  for(let i=0;i<7;i++){
    let a=Math.PI*.20+i*Math.PI*.1;
    const p=knob(lanternHat,Math.cos(a)*.147,.023+Math.sin(a)*.150,.101,.008,amber);p.scale.y=1.1;
  }
  for(const side of [-1,1])tassel(lanternHat,side*.175,.025,-.023,gold,amber);
  // Role-specific brass equipment is part of the original character model.
  const starBelt=new THREE.Group(),lanternBelt=new THREE.Group();body.add(starBelt,lanternBelt);
  const beltGeo=new THREE.CylinderGeometry(.113,.122,.032,28);
  mesh(starBelt,beltGeo,indigo,0,.425,0);mesh(lanternBelt,beltGeo,russet,0,.425,0);
  const buckle=mesh(starBelt,new THREE.BoxGeometry(.047,.036,.016),silver,0,.425,.119);buckle.rotation.z=Math.PI/4;
  gem(starBelt,0,.425,.133,.016,brightStar);
  const satchel=mesh(starBelt,new THREE.BoxGeometry(.095,.111,.052),teal,-.13,.36,.03);satchel.rotation.z=-.2;
  const book=mesh(starBelt,new THREE.BoxGeometry(.072,.013,.055),gold,-.13,.411,.03);book.rotation.z=-.2;
  for(let i=0;i<3;i++)knob(starBelt,-.13,.36+i*.018,.061,.006,silver);
  // A small leather medicine pouch replaces the old decorative lantern:
  // the real open-frame lantern is now physically carried in the hand.
  const pouch=mesh(lanternBelt,new THREE.SphereGeometry(1,16,10),russet,.145,.345,.028);pouch.scale.set(.049,.067,.049);pouch.rotation.z=.15;
  const flap=mesh(lanternBelt,new THREE.SphereGeometry(1,12,8),amber,.151,.376,.047);flap.scale.set(.043,.030,.036);
  gem(lanternBelt,.156,.363,.083,.010,gold);
  // Layered front panels, shoulder closures and embroidered shoulder tabs.
  // They are separate role costume groups, bound to the body rig, and do not
  // interfere with the existing draped skirt animation.
  const jacket=(g,base,inlay,edge,starRole)=>{
    const profile=(u,t)=>{const a=u*.64;return [( .094+.030*t)*Math.sin(a),.555-.132*t,(.108+.018*t)*Math.cos(a)+.008];};
    for(const side of [-1,1]){
      const geom=new THREE.BufferGeometry(),verts=[],ix=[];
      for(let i=0;i<=8;i++)for(let j=0;j<=5;j++)verts.push(...profile(side*(.15+.85*j/5),i/8));
      for(let i=0;i<8;i++)for(let j=0;j<5;j++){const k=i*6+j;if(side===1)ix.push(k,k+6,k+1,k+1,k+6,k+7);else ix.push(k,k+1,k+6,k+1,k+7,k+6);}
      geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geom.setIndex(ix);geom.computeVertexNormals();mesh(g,geom,base);
      tube(g,Array.from({length:9},(_,i)=>profile(side*.17,i/8).map((v,j)=>j===2?v+.007:v)),.0048,edge);
      tube(g,Array.from({length:9},(_,i)=>profile(side*1,i/8).map((v,j)=>j===2?v+.006:v)),.0048,edge);
      for(let j=0;j<3;j++)knob(g,side*.048,.527-j*.030,.123+j*.005,.007,inlay);
      const shoulder=mesh(g,new THREE.SphereGeometry(1,12,8),base,side*.133,.555,.027);shoulder.scale.set(.055,.025,.079);shoulder.rotation.z=side*.18;
      const band=mesh(g,new THREE.BoxGeometry(.041,.013,.080),edge,side*.16,.56,.04);band.rotation.z=side*.18;
    }
    if(starRole)star(g,0,.574,.142,.029,silver);else gem(g,0,.575,.139,.029,brightLantern).scale.set(1,.8,.47);
  };
  jacket(starBelt,indigo,brightStar,silver,true);
  jacket(lanternBelt,russet,brightLantern,gold,false);
  // Embroidery on the travelling mantle is restrained, keeps the feet readable.
  const starCape=new THREE.Group(),lanternCape=new THREE.Group();cape.add(starCape,lanternCape);
  starCape.userData.costumeTrim=true;lanternCape.userData.costumeTrim=true;
  // All embroidery lies against the same curved mantle surface rather
  // than floating at a fixed Z. The visible capes bend with their rig.
  const hemPoint=(i,t,add=0)=>{const u=i/18-.5,a=u*2.64,r=.135+t*.093+.004*t*Math.cos(i*Math.PI/3)+add;return [Math.sin(a)*r,t*(-.329+.44*u*u),-Math.cos(a)*r-.035*t];};
  const motif=(host,metal,shape)=>{
    const coords=shape.map(([i,t])=>hemPoint(i,t,.008));tube(host,coords,.0038,metal,true);
  };
  motif(starCape,silver,Array.from({length:10},(_,i)=>{const a=(i/10)*2*Math.PI;const r=i%2?.46:1;return [9+2.6*Math.cos(a)*r,.51+.18*Math.sin(a)*r]}));
  motif(lanternCape,gold,Array.from({length:18},(_,i)=>{const a=i*Math.PI/9;return [9+1.8*Math.cos(a),.48+.115*Math.sin(a)]}));
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;const start=hemPoint(9+2.5*Math.cos(a),.48+.16*Math.sin(a),.008),end=hemPoint(9+3.4*Math.cos(a),.48+.22*Math.sin(a),.008);
    tube(lanternCape,[start,end],.0038,amber);
  }
  for(const [group,metal,accent] of [[starCape,silver,teal],[lanternCape,gold,amber]]){
    tube(group,Array.from({length:19},(_,i)=>hemPoint(i,1,.004)),.007,metal);
    tube(group,Array.from({length:19},(_,i)=>hemPoint(i,.88,.005)),.004,accent);
    for(const side of [0,18])tube(group,Array.from({length:9},(_,i)=>hemPoint(side,i/8,.004)),.005,metal);
    for(let i=2;i<18;i+=3){
      const p=hemPoint(i,.91,.009),q=gem(group,...p,.010,metal);q.scale.set(1,1.5,.65);
    }
  }
  // Static embroidered pieces move with existing rig groups, but are drawn
  // once per palette. No skin, foot or fabric deformation is batched.
  const stats={};
  for(const [key,g] of Object.entries({starHat,lanternHat,starBelt,lanternBelt,starCape,lanternCape})){stats[key]=batchStaticArt(g,'TravellerCostume_'+key);}
  const setRole=role=>{
    const first=role!==1;
    starHat.visible=first;starBelt.visible=first;starCape.visible=first;
    lanternHat.visible=!first;lanternBelt.visible=!first;lanternCape.visible=!first;
  };
  setRole(0);
  return {starHat,lanternHat,starBelt,lanternBelt,starCape,lanternCape,setRole,stats};
}
