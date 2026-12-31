// Original architectural kit — an open-sided observatory library, cutaway
// walls, terraced shelves, bronze fittings and a sunken celestial instrument.
import { batchStaticArt } from './staticBatch.js';

export function buildStarArchive(b, p) {
  const root=new THREE.Group(); root.name='StarArchiveArchitecture'; b.group.add(root);
  const stone=p.stone,rose=p.rose,ink=p.ink,wood=p.wood,gold=p.gold,teal=p.teal,ivory=p.ivory;
  const mat=(col)=>new THREE.MeshBasicMaterial({color:col});
  const amber=mat(0xffdf95),cyan=mat(0x92e4ed),silver=mat(0xe0f2df);
  const add=(host,geo,pal,x,y,z)=>{const m=new THREE.Mesh(geo,pal.material||pal);m.position.set(x,y,z);host.add(m);return m;};
  const box=(h,p,w,ht,d,x,y,z)=>add(h,new THREE.BoxGeometry(w,ht,d),p,x,y,z);
  const cylinder=(h,p,r,ht,x,y,z,n=16,r2=r)=>add(h,new THREE.CylinderGeometry(r,r2,ht,n),p,x,y,z);
  function arc(host,p,r,thick,depth,cx,cy,cz,start=0,end=Math.PI) {
    const steps=16;
    for(let j=0;j<steps;j++){
      const a=start+(end-start)*(j+.5)/steps;
      const s=box(host,p,2*r*Math.tan((end-start)/(steps*2))+.015,thick,depth,cx+r*Math.cos(a),cy+r*Math.sin(a),cz);
      s.rotation.z=a+Math.PI/2;
    }
  }
  function column(host,x,z,h,base=0) {
    box(host,rose,.54,.19,.54,x,base+.095,z);
    cylinder(host,ivory,.16,h-.46,x,base+h/2,z,12,.20);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;cylinder(host,stone,.021,h-.63,x+.16*Math.cos(a),base+h/2,z+.16*Math.sin(a),6);}
    cylinder(host,gold,.25,.10,x,base+h-.16,z,12);
    box(host,rose,.52,.15,.52,x,base+h-.06,z);
  }
  // A grounded cutaway: a broad continuous plinth, with perimeter/edge molding.
  box(root,ink,11.9,.20,12.85,0,-1.11,-1.15);
  box(root,rose,11.55,.15,12.5,0,-1.01,-1.15);
  box(root,gold,11.31,.052,12.28,0,-.96,-1.15);
  // Low foreground walls, tall far wall with magnificent gallery windows.
  box(root,rose,11.46,.35,.25,0,.175,4.66);
  for(const x of [-5.48,5.48]){
    box(root,stone,.25,.39,12.0,x,.2,-1);
    box(root,gold,.29,.06,12.0,x,.43,-1);
  }
  // Entry cutaway/steps and two low benches: no wall in the camera's path.
  for(const x of [-4.05,4.05]){
    box(root,wood,1.70,.13,.48,x,.34,3.87);
    for(const dx of [-.59,.59])box(root,rose,.14,.32,.40,x+dx,.16,3.87);
  }
  // A series of open arches across the rear façade. Dark infill replaces a
  // featureless solid wall; layered voussoirs catch the warm architectural light.
  const back=-6.48;
  box(root,rose,11.25,.24,.47,0,.12,back);
  const bays=[-4.45,-2.25,0,2.25,4.45];
  for(const x of bays){
    for(const dx of [-.88,.88])column(root,x+dx,back,2.22);
    box(root,ink,1.42,1.54,.12,x,.83,back+.07);
    arc(root,ink,.58,.35,.13,x,1.54,back+.09);
    arc(root,ivory,.87,.20,.43,x,2.12,back,0,Math.PI);
    arc(root,gold,.70,.043,.45,x,2.12,back,0,Math.PI);
    for(let j=-2;j<=2;j++)box(root,teal,.024,1.36,.035,x+j*.23,1.02,back+.16);
    for(let j=0;j<3;j++)box(root,teal,1.04,.025,.04,x,.54+j*.48,back+.17);
    const diamond=add(root,new THREE.OctahedronGeometry(.115),amber,x,1.94,back+.28);
    diamond.scale.set(.72,1.45,.3);
  }
  box(root,stone,11.54,.26,.63,0,3.12,back);
  box(root,gold,11.65,.055,.70,0,3.29,back);
  box(root,ink,11.4,.11,.57,0,3.37,back);
  // Shelved wings: credible individual book spines, ledgers, cabinet mullions.
  const bookPals=[teal,wood,rose,ivory,ink,gold];
  function bookcase(x,z,theta,len=2.38,h=1.98){
    const rack=new THREE.Group();rack.position.set(x,0,z);rack.rotation.y=theta;root.add(rack);
    box(rack,ink,len,h,.14,0,h*.5,-.22);
    for(const dx of [-len/2+.06,len/2-.06])box(rack,wood,.12,h,.52,dx,h*.5,0);
    const shelves=h<1.2?2:4;
    for(let shelf=0;shelf<shelves;shelf++){
      const y=.14+shelf*.49;
      box(rack,wood,len,.078,.52,0,y,0);
      box(rack,gold,len-.15,.023,.048,0,y+.044,.265);
      for(let n=0;n<12;n++){
        const height=.25+((n*17+shelf*7+Math.round(x+10))%7)*.022;
        const w=.086+((n*7+shelf)%4)*.018,bx=-len/2+.23+n*(len-.46)/12;
        box(rack,bookPals[(n*5+shelf+Math.round(z+8))%6],w,height,.30,bx,y+.05+height/2,.025);
        if(n%3!==1){box(rack,gold,w*.84,.015,.012,bx,y+.10,.182);box(rack,gold,w*.84,.014,.012,bx,y+height+.015,.182);}
      }
    }
    box(rack,rose,len+.12,.16,.61,0,h+.03,0);
    box(rack,gold,len+.16,.039,.65,0,h+.127,0);
  }
  // Tall shelves only in the rear/left sightlines. Right wing lower to reveal
  // both players from the default diagonal camera.
  for(const z of [1.28,-1.48])bookcase(-5.15,z,Math.PI/2,2.15,1.98);
  for(const x of [-3.60,3.60])bookcase(x,-.65,0,2.40,1.98);
  for(const z of [1.2,-1.38])bookcase(5.17,z,-Math.PI/2,2.18,.97);
  function lectern(x,z,col){
    box(root,rose,.67,.14,.63,x,.07,z);
    box(root,teal,.35,.72,.34,x,.46,z);
    box(root,gold,.64,.075,.54,x,.83,z);
    const slab=box(root,wood,.87,.12,.54,x,.93,z);slab.rotation.x=-.27;
    for(const side of [-1,1]){
      const paper=box(root,ivory,.35,.032,.42,x+side*.18,1.014,z);paper.rotation.x=-.27;paper.rotation.z=side*.07;
      for(let k=0;k<4;k++){const l=box(root,col,.22,.012,.014,x+side*.17,1.047+k*.017,z-.14+k*.062);l.rotation.x=-.27;}
    }
    cylinder(root,gold,.056,.25,x,1.18,z-.27,8);
    add(root,new THREE.OctahedronGeometry(.12),col,x,1.36,z-.27);
  }
  lectern(-4,1.0,cyan);lectern(4,1.0,amber);
  // Brass reading lanterns and potted papyrus, individually constructed.
  function lamp(x,z,h=1.30){
    cylinder(root,rose,.22,.10,x,.05,z,12);
    cylinder(root,gold,.045,h,x,h/2,z,10);
    cylinder(root,ink,.20,.06,x,h,z,6);
    cylinder(root,amber,.135,.32,x,h+.19,z,6);
    for(let i=0;i<6;i++){let a=i*Math.PI/3;cylinder(root,gold,.018,.32,x+.145*Math.cos(a),h+.19,z+.145*Math.sin(a),6);}
    cylinder(root,gold,.025,.16,x,h+.42,z,6,.21);
  }
  for(const [x,z] of [[-4.73,3.35],[4.73,3.35],[-2.30,-2.4],[2.30,-2.4],[-3.4,-5.5],[3.4,-5.5]])lamp(x,z);
  function plant(x,z){
    cylinder(root,wood,.32,.41,x,.21,z,10,.22);
    cylinder(root,ink,.29,.04,x,.43,z,12);
    for(let k=0;k<8;k++){
      const a=k*2.399,ht=.35+.13*(k%4);
      const points=[],ix=[],segments=10,sides=8;
      for(let t=0;t<=segments;t++){
       const u=t/segments,span=.135*Math.max(.009,Math.sin(Math.PI*u))**.75,l=.06+.43*u,
        height=.43+ht*Math.sin(u*Math.PI*.78);
       for(let ring=0;ring<sides;ring++){
        const q=ring*2*Math.PI/sides,wide=Math.cos(q)*span,thick=Math.sin(q)*span*.35;
        points.push(x+Math.cos(a)*l+Math.sin(a)*wide,height+thick,z+Math.sin(a)*l-Math.cos(a)*wide);
        if(t>0){const j=t*sides+ring,next=t*sides+(ring+1)%sides;ix.push(j-sides,next-sides,j,next-sides,next,j);}
       }
      }
      const leaf=new THREE.BufferGeometry();leaf.setAttribute('position',new THREE.Float32BufferAttribute(points,3));leaf.setIndex(ix);leaf.computeVertexNormals();
      add(root,leaf,k%2?teal:stone,0,0,0);
    }
  }
  for(const [x,z] of [[-4.3,3.14],[4.3,3.14],[-4.35,-4.6],[4.35,-4.6],[-2.65,-5.6],[2.65,-5.6]])plant(x,z);
  // Orthographic floor design: mosaic border, paired trails and reading medallions.
  for(let n=-5;n<=5;n++){
    box(root,gold,.55,.012,.035,n,.012,4.25);
    box(root,gold,.55,.012,.035,n,.012,-2.48);
  }
  for(const s of [-1,1]){
    for(let n=0;n<4;n++)box(root,s<0?cyan:amber,.55,.012,.049,s*(n+.6),.015,2);
    const mat=s<0?cyan:amber;
    add(root,new THREE.RingGeometry(.29,.36,40).rotateX(-Math.PI/2),mat,s*4,.022,2);
    for(let k=0;k<8;k++){const a=k*Math.PI/4;const sp=box(root,mat,.075,.014,.057,s*4+.41*Math.cos(a),.023,2+.41*Math.sin(a));sp.rotation.y=-a;}
  }
  // Upper chamber's recessed well: two concentric instruments inlaid into its
  // bottom and fluted perimeter. The moving bridge is built by the level.
  const wellZ=-4;
  box(root,ink,3.0,.38,3.0,0,-.71,wellZ);
  add(root,new THREE.RingGeometry(.96,1.14,48).rotateX(-Math.PI/2),gold,0,-.503,wellZ);
  add(root,new THREE.RingGeometry(.67,.70,48).rotateX(-Math.PI/2),cyan,0,-.495,wellZ);
  for(let k=0;k<12;k++){
    const a=k*Math.PI/6;
    const tick=box(root,gold,.064,.035,.23,1.25*Math.cos(a),-.475,wellZ+1.25*Math.sin(a));tick.rotation.y=Math.PI/2-a;
  }
  for(const s of [-1,1]){
    box(root,rose,.22,.34,3.22,s*1.54,.16,wellZ);
    box(root,gold,.27,.045,3.26,s*1.54,.35,wellZ);
    for(const z of [-5.0,-3.0])column(root,s*1.86,z,.96);
  }
  // Lapis tilework and brass rosettes in the otherwise quiet floor.
  for(const x of [-3,-2,2,3])for(const z of [-5.95,-3.15]){
    const q=box(root,ink,.52,.012,.52,x,.012,z);q.rotation.y=Math.PI/4;
    const r=box(root,gold,.28,.012,.28,x,.025,z);r.rotation.y=Math.PI/4;
    const t=box(root,teal,.18,.012,.18,x,.038,z);t.rotation.y=Math.PI/4;
  }
  for(const x of [-2.8,2.8])for(const z of [3.45,.75]){
    const q=box(root,rose,.33,.012,.33,x,.012,z);q.rotation.y=Math.PI/4;
    const r=box(root,gold,.115,.012,.115,x,.023,z);r.rotation.y=Math.PI/4;
  }
  // Large celestial cartography mosaic in the centre of the front hall.
  // Kept flush so that it is geometry, not an image on the play surface.
  for(const r of [.46,.76,1.12])add(root,new THREE.RingGeometry(r-.016,r+.016,64).rotateX(-Math.PI/2),gold,0,.021,.3);
  for(let k=0;k<12;k++){
    let a=k*Math.PI/6;
    const m=box(root,k%3===0?amber:teal,.06,.016,k%3===0?.22:.11,1.0*Math.cos(a),.026,.3+1.0*Math.sin(a));m.rotation.y=Math.PI/2-a;
  }
  // Gold constellation plaque on a back wall, unique linework.
  const mapPoints=[[-.51,2.48],[-.19,2.87],[.17,2.55],[.53,2.80],[.42,2.32],[-.14,2.29]];
  for(let i=0;i<mapPoints.length;i++){const [x,y]=mapPoints[i], [u,v]=mapPoints[(i+1)%mapPoints.length];const len=Math.hypot(u-x,v-y);const l=box(root,gold,len,.024,.034,(x+u)/2,(y+v)/2,back+.26);l.rotation.z=Math.atan2(v-y,u-x);add(root,new THREE.OctahedronGeometry(.062),amber,x,y,back+.29);}
  root.userData.artStats=batchStaticArt(root,'Archive architectural batch');
  // Include cutaway silhouette in camera framing.
  for(const m of root.children){m.userData.noFrame=false;m.userData.stonework=true;}
  // Hand-authored light shafts, not a claim of a ray-traced medium.
  const rays=new THREE.Group();rays.name='WindowAmberHaze';rays.userData.noFrame=true;b.group.add(rays);
  const texData=new Uint8Array(64*64*4);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
    const r=Math.hypot((i-31.5)/31.5,(j-31.5)/31.5),a=Math.max(0,1-r);
    const ix=(j*64+i)*4;texData.set([255,218,140,Math.round(105*a*a)],ix);
  }
  const glowTex=new THREE.DataTexture(texData,64,64);glowTex.needsUpdate=true;
  const floorGlow=new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.63});
  for(const [x,z] of [[-4.73,3.35],[4.73,3.35],[-2.30,-2.4],[2.30,-2.4],[-3.4,-5.5],[3.4,-5.5]]){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.72,1.72).rotateX(-Math.PI/2),floorGlow);m.position.set(x,.045,z);rays.add(m);
  }
  for(const x of [-3.6,0,3.6]){
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,.71,3.2,12,1,true),
      new THREE.MeshBasicMaterial({color:0xffddb0,transparent:true,opacity:.058,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
    beam.position.set(x,1.37,-4.95);beam.rotation.x=.85;rays.add(beam);
  }
  return root;
}
