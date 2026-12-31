// Chapter I: a river-cut terraced garden. The authored route, lifts and optical
// links remain authoritative. Art is below walking surfaces, never registered
// as a tile, mechanism, solid or input picker.
import { makePalette } from '../core/materials.js';
import { arch, contactShadow } from '../core/props.js';
import { batchStaticArt } from './staticBatch.js';

export function buildGardenLandscape(b){
  const root=new THREE.Group();root.name='GardenLandscape';root.userData.noFrame=true;
  root.userData.pickDisabled=true;b.group.add(root);
  const p=(hex,top,lit,shade,core,organic=0)=>makePalette(hex,{top,lit,shade,core,plain:true,refined:true,aoStrength:.14,organic});
  const cliff=p(0xb49a79,0xe2ca9c,0xbc9e7a,0x9d795d,0x715747,.82);
  const strata=p(0xc5ad87,0xead4aa,0xc7ad89,0x9b805f,0x7c6855,.78);
  const moss=p(0x87966b,0xbcc48e,0x9aaa7b,0x687c5d,0x4c6450,1.0);
  const sandstone=p(0xebceaa,0xffedd0,0xe6c6a1,0xbda183,0x98765f);
  const trim=p(0xb58166,0xe6be92,0xc39673,0x976a52,0x725443);
  const ceramic=p(0x7b9e9a,0xb0d4bc,0x8eb3a6,0x678e8b,0x416d6c);
  const water=p(0x719f9d,0xa4d2bd,0x81b0aa,0x547e81,0x3d656d);
  const bark=p(0x89674e,0xb49a77,0x957455,0x75513f,0x493e35);
  const foliage=[p(0x76956e,0xb8ce93,0x99b181,0x65815f,0x3d6253),p(0xa6b581,0xd5d9a1,0xafc38a,0x829568,0x5b7458),
    p(0xd29082,0xfce1b2,0xe4b09a,0xb87b79,0x8c6068),p(0xd8ad8a,0xffddba,0xeac29f,0xc2927e,0xa17b6c)];
  const gold=p(0xd4a15d,0xffdda0,0xe8b974,0xbd8b55,0x846747);
  const geoBox=new THREE.BoxGeometry(1,1,1), geoCylinder=new THREE.CylinderGeometry(1,1,1,18), geoLeaf=new THREE.IcosahedronGeometry(1,1), geoRock=new THREE.DodecahedronGeometry(1,0);
  let seed=93715;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function mesh(geo,pal,x,y,z,sx=1,sy=1,sz=1,parent=root){
    const o=new THREE.Mesh(geo,pal.material||pal);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
  }
  const box=(pal,x,y,z,w,h,d)=>mesh(geoBox,pal,x,y,z,w,h,d);
  const round=(pal,x,y,z,r,h)=>mesh(geoCylinder,pal,x,y,z,r,h,r);
  function extrude(points,pal,y,height,bevel=.11){
    const shape=new THREE.Shape();
    points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1,curveSegments:1});
    g.rotateX(-Math.PI/2);
    return mesh(g,pal,0,y,0);
  }
  // The western bank extends beyond the camera, instead of sitting on a round
  // or rectangular pedestal. Its stepped shoreline curves under the entrance.
  const bank=[[-16,-11],[-8.5,-11],[-7.7,-6.6],[-7.05,-3.25],[-5.2,-2.3],[-5.35,-.3],[-4.45,.45],
    [-3.0,-.1],[-1.5,.30],[-.95,1.0],[.7,1.2],[1.5,2.4],[2.2,3.8],[3.5,4.35],[4.7,4.95],
    [5.0,5.8],[3.5,6.45],[1.9,5.8],[.4,6.8],[-.2,8.0],[-2.6,9.9],[-3.8,12.2],[-8.8,13.2],[-16,12.2]];
  extrude(bank,cliff,-4.47,1.18,.16);
  extrude(bank.map(([x,z])=>[x*.997-.11,z*.995]),strata,-3.31,.28,.095);
  // An elevated natural cliff behind the entry. Multiple irregular shelves
  // are merged into the bank; the route itself is untouched.
  const westHigh=[[-16,-8.4],[-10,-8.1],[-8.1,-5.65],[-7.4,-2.5],[-6.0,-1.9],[-6.25,.7],
    [-5.55,2.55],[-5.95,4.6],[-5.1,6.5],[-6.5,8.4],[-9.25,9.2],[-16,9.1]];
  const westMiddle=[[-15,-7.4],[-9.7,-7],[-8.1,-4.4],[-7.6,-2.5],[-6.6,-1.3],[-6.9,2.0],
    [-6.35,3.9],[-6.9,6.1],[-8.1,7.4],[-15,7.6]];
  extrude(westHigh,cliff,-3.08,.85,.15);
  extrude(westMiddle,strata,-2.18,1.15,.16);
  extrude([[-15,-6.4],[-10,-5.8],[-8.8,-3.4],[-7.8,-.85],[-8.3,2.2],[-7.8,4.5],[-9.1,6.3],[-15,5.8]],moss,-.92,.43,.13);
  // Across the water, a lower eastern bank surrounds the rising sanctuary
  // without touching its moving geometry or showing the hidden goal early.
  const east=[[5.15,5.65],[5.4,4.8],[5.4,3.55],[6.0,1.8],[6.7,.4],[6.55,-1.8],[6.4,-3.9],[8.4,-5.5],
   [11,-6.35],[13,-7.0],[17,-6.2],[17,12],[13.6,10.3],[9.4,9.6],[7.1,8.1],[5.4,7.8]];
  extrude(east,cliff,-4.5,1.19,.16);
  extrude(east.map(([x,z])=>[x+.11,z-.02]),strata,-3.30,.26,.095);
  // Broken stratified shoreline stones, kept away from interaction targets.
  for(const points of [bank,east]){
    for(let i=1;i<points.length-1;i++){
      const [x,z]=points[i], [nx,nz]=points[i+1];
      if(Math.abs(x)>13||Math.abs(z)>10)continue;
      for(let j=0;j<3;j++){
        const t=(j+.1+rand()*.35)/3;
        const rock=mesh(geoRock,j%2?strata:cliff,x+(nx-x)*t,-3.14+rand()*.08,z+(nz-z)*t,.19+rand()*.30,.14+rand()*.18,.23+rand()*.28);
        rock.rotation.set(rand()*.28,rand()*6.28,rand()*.30);
      }
    }
  }
  // Retaining arcade supporting a cultivated sunken terrace, well below the
  // playable stairs. True open masonry, with capitals and ornamental courses.
  for(let i=0;i<4;i++){
    const x=-3.4+i*1.06;
    const a=arch({span:.87,spring:.72,thick:.19,depth:.36,pal:sandstone});a.position.set(x,-2.97,3.03);root.add(a);
    box(trim,x-.531,-2.85,3.03,.29,.23,.55);
    box(sandstone,x-.531,-2.20,3.03,.30,.11,.54);
  }
  box(trim,-1.81,-1.48,3.03,4.87,.19,.48);box(sandstone,-1.81,-1.34,3.03,4.95,.12,.56);
  for(let i=0;i<10;i++)box(trim,-3.9+i*.47,-1.50,3.31,.12,.07,.045);
  // Lower walk and plant beds; stone border + dark green top indicate these
  // ornamental terraces are not part of the navigable puzzle.
  box(trim,-3.75,-2.40,4.33,2.45,.46,1.48);
  box(sandstone,-3.75,-2.13,4.33,2.60,.13,1.63);
  box(moss,-3.75,-2.05,4.33,2.31,.10,1.29);
  box(trim,-1.10,-2.69,5.00,2.18,.36,1.25);
  box(sandstone,-1.10,-2.47,5.00,2.27,.11,1.34);
  box(moss,-1.10,-2.39,5.00,2.07,.09,1.14);
  // A low sculptural fountain of ceramic/stone with a lotus finial.
  const fx=-3.88,fz=4.38,fy=-2.01;
  round(trim,fx,fy+.055,fz,.60,.11);round(sandstone,fx,fy+.13,fz,.55,.10);
  round(water,fx,fy+.19,fz,.48,.03);
  const rim=new THREE.RingGeometry(.465,.545,32).rotateX(-Math.PI/2);
  mesh(rim,ceramic,fx,fy+.231,fz);
  round(trim,fx,fy+.31,fz,.105,.25);
  const bowl=new THREE.LatheGeometry([[0,0],[.18,.035],[.22,.1],[.21,.13],[.14,.13]].map(([x,y])=>new THREE.Vector2(x,y)),24);
  mesh(bowl,ceramic,fx,fy+.43,fz);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const petal=mesh(geoLeaf,gold,fx+.093*Math.cos(a),fy+.60,fz+.093*Math.sin(a),.055,.115,.055);
    petal.rotation.z=Math.cos(a)*.35;petal.rotation.x=-Math.sin(a)*.35;
  }
  // Original hand-shaped low-poly trees. Tapered, connected branching, several
  // graduated clusters, warm blossom tips; not simple cones or sphere copies.
  function branch(a,c,r0,r1){
    const A=new THREE.Vector3(...a),C=new THREE.Vector3(...c),v=C.clone().sub(A);
    const m=mesh(new THREE.CylinderGeometry(r1,r0,v.length(),7),bark,...A.clone().lerp(C,.5).toArray());
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
  }
  const shadows=[];
  function tree(x,y,z,s=1,bloom=false){
    shadows.push([x,y,z,s]);
    const world=([a,h,c])=>[x+a*s,y+h*s,z+c*s];
    const joints=[[0,0,0],[-.05,.43,.01],[.09,.83,-.03],[.06,1.08,.01]];
    for(let i=1;i<joints.length;i++) branch(world(joints[i-1]),world(joints[i]),s*(.088-(i-1)*.016),s*(.066-(i-1)*.015));
    const tips=[[.46,1.03,.14],[-.43,1.10,.05],[.05,1.36,-.37],[.36,1.28,-.32],[-.30,1.33,.29],[.08,1.47,.09]];
    for(let i=0;i<tips.length;i++){
      const a=world(joints[2]),c=world(tips[i]);branch(a,c,.045*s,.017*s);
      for(let k=0;k<4;k++){
        const v=world([tips[i][0]+(rand()-.5)*.30,tips[i][1]+(rand()-.35)*.25,tips[i][2]+(rand()-.5)*.30]);
        const r=(.18+rand()*.14)*s;
        const m=mesh(geoLeaf,foliage[(bloom?2:0)+(k%2)],...v,r*(1.1+rand()*.36),r*(.73+rand()*.36),r*(.92+rand()*.25));
        m.rotation.set(rand()*.4,rand()*6,rand()*.4);
      }
    }
  }
  tree(-4.78,-2.00,4.17,.87,true);
  tree(-1.83,-2.34,5.07,.68,false);
  tree(-.68,-2.34,5.19,.57,true);
  tree(-5.02,-3.00,1.75,1.00,false);
  tree(-6.62,-1.28,3.54,1.10,true);
  tree(-7.10,-1.28,-.28,.90,false);
  tree(-8.8,-.38,1.15,1.22,true);
  tree(-10.2,-.38,-2.72,1.13,false);
  tree(8.86,-3.02,5.76,.90,true);
  tree(10.18,-3.02,4.21,1.05,false);
  tree(8.97,-3.02,-3.62,.90,false);
  // Shrubby groundcover and small wild flowers in patches.
  const patches=[[-4.25,-2.00,4.85],[-4.5,-2.0,3.85],[-1.2,-2.34,4.67],[-.37,-2.34,5.38],
    [-5.4,-3.03,2.7],[-6.2,-2.1,5.9],[-7.5,-1.25,-1.75],[-7.21,-1.25,3.23],[9.6,-3.02,5.47],[7.45,-3.02,6.5]];
  for(const [x,y,z] of patches){
    for(let i=0;i<13;i++){
      const a=i*2.39996, r=.10+rand()*.43, h=.06+rand()*.14;
      const v=mesh(geoLeaf,foliage[i%2],x+Math.cos(a)*r,y+h,z+Math.sin(a)*r,.075+rand()*.06,h,.08+rand()*.065);
      v.rotation.y=rand()*Math.PI;
      if(i%4===0)mesh(geoLeaf,foliage[2+i%2],v.position.x,y+h*2,z+Math.sin(a)*r,.042,.035,.042);
    }
  }
  // More natural grass tufts and broken stone terraces at differing scales.
  const highMeadow=[[-9.6,-.38,1.4],[-8.8,-.38,3.8],[-10.1,-.38,5.0],[-9.4,-.38,-2.6],
    [-11.5,-.38,0.4],[-6.88,-1.28,4.85],[-7.7,-1.28,-.5],[-4.6,-3.00,.8],[-3.1,-3.02,6.2]];
  for(const [x,y,z] of highMeadow){
    for(let i=0;i<13;i++){
      const a=rand()*2*Math.PI,r=rand()*.65,h=.08+rand()*.13;
      mesh(geoLeaf,foliage[i%2],x+r*Math.cos(a),y+h*.55,z+r*Math.sin(a),.05+rand()*.14,h,.08+rand()*.095);
      if(i%5===0)mesh(geoRock,strata,x+r*Math.cos(a),y+.10,z+r*Math.sin(a),.17,.13,.18).rotation.y=rand()*6.28;
    }
  }
  // Low river ecology and an old mooring tucked into the continuous east
  // bank. These are real 3D meshes at the waterline, not image overlays.
  const reedPal=p(0x607e60,0xaab67f,0x849965,0x547856,0x3a5a46);
  const padPal=p(0x609079,0x9cc9a2,0x80a88c,0x4b806d,0x31594f);
  const pink=p(0xcf9a87,0xffe6c7,0xe9baa4,0xc58d8d,0x9d6b77);
  const wetWood=p(0x88674f,0xc0a07b,0xa38364,0x765c4c,0x51453d);
  wetWood.material.side=THREE.DoubleSide;
  // Reed blades narrow naturally at the tip, with a folded cross-section.
  function reedBed(x,z,count,s=1){
    for(let i=0;i<count;i++){
      const a=i*2.399963+rand()*.4,r=.05+rand()*.26*s,base=new THREE.Vector3(x+Math.cos(a)*r,-3.36,z+Math.sin(a)*r);
      const h=(.18+rand()*.30)*s,dir=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),across=new THREE.Vector3(-dir.z,0,dir.x);
      const pos=[],indices=[];
      for(let j=0;j<=5;j++){const v=j/5,w=.033*s*Math.sin(Math.PI*(.08+.92*v)),mid=base.clone().addScaledVector(dir,.16*s*v*v);mid.y+=h*v;
        for(const side of [-1,0,1])pos.push(...mid.clone().addScaledVector(across,w*side).addScaledVector(dir,side===0?.009*s:0).toArray());}
      for(let j=0;j<5;j++)for(let k=0;k<2;k++){const n=j*3+k;indices.push(n,n+3,n+1,n+1,n+3,n+4);}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();
      mesh(geo,reedPal,0,0,0);
      if(i%5===0){const stalk=mesh(new THREE.CylinderGeometry(.012*s,.016*s,h*1.15,6),reedPal,base.x,-3.39+h*.575,base.z);
        const cat=mesh(new THREE.CylinderGeometry(.037*s,.027*s,.105*s,8),bark,base.x,-3.39+h*1.19,base.z);cat.rotation.z=.07;}
    }
  }
  for(const [x,z,count,scale] of [[5.74,-2.38,21,.9],[5.68,-3.55,17,.82],[5.45,.48,21,.94],[4.72,4.54,18,.86],[3.18,4.77,12,.70],[-2.9,.30,15,.76],[-.7,1.73,13,.80]])reedBed(x,z,count,scale);
  function lily(x,z,scale,bloom,a){
    // Split circular floating leaf, slight cupping around its raised rim.
    const pos=[],ix=[],r=.20*scale,sides=26,start=.19,end=Math.PI*2-.19;
    pos.push(0,.005,0);
    for(let i=0;i<=sides;i++){const angle=start+(end-start)*i/sides;const rad=r*(.94+.06*Math.sin(angle*5));pos.push(Math.cos(angle)*rad,.017+.01*Math.cos(angle*2),Math.sin(angle)*rad);}
    for(let i=0;i<sides;i++)ix.push(0,i+2,i+1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
    const leaf=mesh(g,padPal,x,-3.365,z);leaf.rotation.y=a;
    if(bloom){
      const petal=new THREE.SphereGeometry(1,10,7);
      for(let i=0;i<7;i++){
        const angle=i*Math.PI*2/7;
        const q=mesh(petal,pink,x+.061*scale*Math.cos(angle),-3.30+.035*scale,z+.061*scale*Math.sin(angle),.086*scale,.033*scale,.044*scale);
        q.rotation.y=-angle;q.rotation.z=-.22;
      }
      mesh(geoLeaf,gold,x,-3.24,z,.045*scale,.030*scale,.045*scale);
    }
  }
  for(const [x,z,n] of [[2.9,-4.7,10],[4.3,-2.4,8],[.5,-2.05,7],[4.15,5.55,7]]){
    for(let i=0;i<n;i++){const a=i*2.399963,r=.17+Math.sqrt(i)*.28;lily(x+Math.cos(a)*r,z+Math.sin(a)*r,.65+rand()*.58,i===2||i===6,rand()*Math.PI*2);}
  }
  // A tiny mooring at the shallow shore with a curved, open wooden punt.
  // It is below the terrace and deliberately lacks a puzzle handle or tile.
  for(const x of [5.87,6.10,6.33])box(wetWood,x,-3.20,-4.08,.20,.12,.78);
  for(const z of [-4.39,-3.77]){round(bark,5.88,-3.22,z,.067,.42);round(bark,6.28,-3.22,z,.067,.42);}
  const boat=new THREE.Group();boat.name='Moored wooden river punt';boat.position.set(5.12,-3.36,-4.10);boat.rotation.y=-.14;root.add(boat);
  const hullPos=[],hullIndex=[],sections=18;
  for(let j=0;j<=sections;j++){
    const t=j/sections,z=(t-.5)*1.57,width=.265*Math.sin(Math.PI*t)**.72,tip=.13*Math.abs(t*2-1)**3;
    hullPos.push(-width,.21+tip,z,-width*.74,.025+tip,z,width*.74,.025+tip,z,width,.21+tip,z);
  }
  for(let j=0;j<sections;j++)for(let k=0;k<3;k++){const q=j*4+k;hullIndex.push(q,q+1,q+4,q+1,q+5,q+4);}
  const hgeo=new THREE.BufferGeometry();hgeo.setAttribute('position',new THREE.Float32BufferAttribute(hullPos,3));hgeo.setIndex(hullIndex);hgeo.computeVertexNormals();mesh(hgeo,wetWood,0,0,0,1,1,1,boat);
  // Visible planked floor: close the interior rather than letting the
  // opaque water plane show through the back-facing outside hull.
  const floorShape=new THREE.Shape();
  for(let side=0;side<2;side++)for(let j=0;j<=sections;j++){
    const t=side?1-j/sections:j/sections,z=(t-.5)*1.45,w=(side?1:-1)*.185*Math.sin(Math.PI*t)**.72;
    if(side||j)floorShape.lineTo(w,-z);else floorShape.moveTo(w,-z);
  }
  floorShape.closePath();
  mesh(new THREE.ShapeGeometry(floorShape).rotateX(-Math.PI/2),trim,0,.072,0,1,1,1,boat);
  for(let i=0;i<7;i++){const z=(i-3)*.16,w=.34*Math.sin(Math.PI*(z/1.45+.5))**.72;mesh(geoBox,wetWood,0,.076,z,w,.010,.015,boat);}
  // Raised gunwales and seats, plus one tied oar.
  for(const side of [-1,1]){
    const pts=Array.from({length:sections+1},(_,j)=>{const t=j/sections;return new THREE.Vector3(side*.265*Math.sin(Math.PI*t)**.72,.216+.13*Math.abs(t*2-1)**3,(t-.5)*1.57);});
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,.019,6,false),trim,0,0,0,1,1,1,boat);
  }
  for(const z of [-.28,.24])mesh(geoBox,trim,0,.168,z,.415,.038,.115,boat);
  const oar=mesh(geoCylinder,bark,.14,.215,.03,.019,.84,.019,boat);oar.rotation.x=Math.PI/2+.08;oar.rotation.z=.08;
  const paddle=mesh(geoLeaf,wetWood,.14,.215,-.42,.045,.021,.15,boat);
  const rope=new THREE.CatmullRomCurve3([new THREE.Vector3(5.12,-3.14,-3.32),new THREE.Vector3(5.48,-3.29,-3.51),new THREE.Vector3(5.83,-3.09,-3.77)]);
  mesh(new THREE.TubeGeometry(rope,16,.009,5,false),trim,0,0,0);
  // The entire static landscape is batched; moving elevators remain separate.
  root.userData.artStats={...batchStaticArt(root,'GardenLandscapeStonework'),trees:11,arcades:4,landforms:7,planters:2,fountain:1,reedBeds:7,lilyClusters:4,mooring:1};
  // Thin broken water arcs make the punt read as resting in the river.
  const wake=new THREE.Group();wake.position.set(5.12,-3.388,-4.10);wake.rotation.y=-.14;wake.userData.noFrame=true;root.add(wake);
  const wakeMat=new THREE.MeshBasicMaterial({color:0xc7ddc7,transparent:true,opacity:.37,depthWrite:false,side:THREE.DoubleSide});
  for(const [r,angle] of [[.86,0],[.99,.12]]){
    const strip=new THREE.RingGeometry(r,r+.024,56,1,Math.PI*.11,Math.PI*.73).rotateX(-Math.PI/2);
    const left=mesh(strip,wakeMat,0,0,0,.44,1,1,wake);left.rotation.y=angle;
    const right=mesh(strip.clone(),wakeMat,0,0,0,.44,1,1,wake);right.rotation.y=angle+Math.PI;
  }
  // Place soft contact shadows after batching; these exist only on garden
  // grounds. Ignore shadows below the water plane or hidden by stone.
  for(const [x,y,z,s] of shadows){
    const d=contactShadow(.55*s,.24);d.position.set(x,y+.037,z);d.userData.noFrame=true;root.add(d);
  }
  // A soft tint immediately beyond the shore reads as shallow water. The
  // low banks occlude the inner portion, leaving a thin asymmetric edge.
  for(const points of [bank,east]){
    const coords=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],c=points[(i+1)%points.length],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len*.27,nz=dx/len*.27;
      coords.push(a[0]-nx,-3.385,a[1]-nz,c[0]-nx,-3.385,c[1]-nz,a[0]+nx,-3.385,a[1]+nz,c[0]-nx,-3.385,c[1]-nz,c[0]+nx,-3.385,c[1]+nz,a[0]+nx,-3.385,a[1]+nz);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xb4dbc7,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));
    m.userData.noFrame=true;root.add(m);
  }
  return root;
}
