// Original architectural art for chapter IV.  This layer deliberately adds NO
// walk nodes, solids, handles or pick boxes. The route graph and the moving
// counterweights remain the original gameplay meshes.
import { arch } from '../core/props.js';
import { facet, basicMaterial, makePalette } from '../core/materials.js';
export function buildBalanceCourt(b) {
  const root = new THREE.Group();
  root.name = 'BalanceCourt_ArchitecturalArt';
  root.userData.pickDisabled = true;
  // Retain original framing/picking boundaries; all new architecture is under
  // the lowest playable paving or set into the existing pier footprints.
  root.userData.noFrame = true;
  b.group.add(root);
  const stone=b.get('sand'), clay=b.get('clay'), trim=b.get('deep'), copper=b.get('rust');
  const bronze=makePalette(0x887956,{top:0xd1bd8e,lit:0x9d926d,shade:0x6b6954,core:0x4a4b43,plain:true,aoStrength:.09});
  const teal=makePalette(0x577d7c,{top:0x99c0b6,lit:0x699d99,shade:0x456a74,core:0x38565e,plain:true,aoStrength:.13});
  const cream=makePalette(0xf1d7ac,{top:0xffecd0,lit:0xe9caa3,shade:0xb79a7b,core:0x785f55,plain:true,aoStrength:.12});
  const dark=basicMaterial(0x405b5f,{});
  const leaf=basicMaterial(0x708f77,{});
  const paleLeaf=basicMaterial(0x9cb297,{});
  const light=basicMaterial(0xf8db9b,{});
  // Re-use geometry and materials; dozens of voussoirs share a palette rather
  // than allocating new shader programs/materials for each individual block.
  const geoBox=new THREE.BoxGeometry(1,1,1);
  const geoRound=new THREE.CylinderGeometry(1,1,1,12);
  const geoCapital=new THREE.CylinderGeometry(1,.78,1,12);
  function part(geo,pal,x,y,z,sx=1,sy=1,sz=1,parent=root) {
    const m=new THREE.Mesh(geo,pal.material||pal);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;
  }
  function box(p,x,y,z,w,h,d,g=root){return part(geoBox,p,x,y,z,w,h,d,g);}
  function round(p,x,y,z,r,h,g=root){return part(geoRound,p,x,y,z,r,h,r,g);}
  // An irregular tidal headland supports the masonry at water level. It is
  // intentionally asymmetrical, with two inlets, not a display pedestal.
  const coast=[
    [-3.7,7.4],[-4.1,5.6],[-3.4,3.8],[-4.0,1.4],[-4.15,-1.7],
    [-3.5,-3.1],[-1.6,-3.35],[-.65,-1.8],[.5,-1.15],[1.0,-3.3],
    [1.0,-5.8],[2.0,-7.7],[4.2,-8.1],[6.15,-9.0],[6.9,-11.55],
    [9.1,-11.55],[9.8,-10.25],[8.5,-8.0],[7.95,-5.3],[8.45,-3.8],
    [7.9,-2.4],[8.6,-1.4],[10.7,-.75],[11.35,1.0],[10.8,2.6],
    [8.55,2.7],[6.9,3.1],[6.25,4.5],[4.7,4.3],[3.35,4.5],
    [2.0,4.25],[.7,5.0],[-.35,6.6],[-1.8,7.6]
  ];
  const shorePal=makePalette(0x879a7d,{top:0xb1bb99,lit:0x879a7d,shade:0x637d72,core:0x415d62,plain:true,aoStrength:.12});
  const cliffPal=makePalette(0x748989,{top:0xaeb9a5,lit:0x82958a,shade:0x637d79,core:0x475e61,plain:true,aoStrength:.10});
  const outline=new THREE.Shape();
  coast.forEach(([x,z],i)=>i?outline.lineTo(x,-z):outline.moveTo(x,-z));outline.closePath();
  const bedGeo=new THREE.ExtrudeGeometry(outline,{depth:.65,bevelEnabled:true,
    bevelThickness:.12,bevelSize:.14,bevelSegments:1,steps:1,curveSegments:1});
  bedGeo.rotateX(-Math.PI/2);
  part(bedGeo,shorePal,0,-3.70,0);
  const crag=new THREE.DodecahedronGeometry(1,0);
  for(let i=0;i<coast.length;i++){
    const [x,z]=coast[i];
    const r=.23+.14*(1+Math.sin(i*2.4));
    const rock=part(crag,cliffPal,x,-3.32,z,r,.31,r*.77);
    rock.rotation.y=i*1.7;
  }
  // Low salt-grass clusters set the landscape scale without touching routes.
  const tuft=new THREE.IcosahedronGeometry(1,0);
  for(const [x,z] of [[-3.5,5.7],[-3.7,1.8],[-3.6,-1.8],[-2.1,-2.7],[2.1,-7.1],
    [6.85,-10.35],[9.0,-10.4],[8.0,-5.1],[10.6,2],[8.4,2.4],[4.6,3.9],[-.8,5.9]]){
    for(let k=0;k<4;k++){
      const a=k*2.4,r=.12+.05*k;
      part(tuft,k%2?leaf:paleLeaf,x+Math.cos(a)*r,-2.97+.03*k,z+Math.sin(a)*r,.11,.19+.04*k,.10);
    }
  }
  // Long, narrow raised quays instead of a universal circular display platter.
  // A central water court is intentionally open all the way to the canal.
  function quay(x,z,w,d,top=-2.72) {
    box(trim,x,top-.42,z,w+.22,.70,d+.22);
    box(clay,x,top-.11,z,w+.12,.20,d+.12);
    box(stone,x,top-.015,z,w,.10,d);
    box(cream,x,top-.28,z,w+.17,.065,d+.17);
    // reeded fascia along both long edges
    for(let i=0;i<Math.floor(w/.72);i++){
      const px=x-w/2+.35+i*.72;
      for(const side of [-1,1])box(trim,px,top-.30,z+side*(d/2+.06),.12,.24,.07);
    }
  }
  quay(.45,3.3,6.3,2.02,-2.27);
  quay(5.9,-3.14,2.1,8.9,-2.67);
  quay(3.2,-6.7,5.45,1.82,-2.82);
  quay(8.05,.4,4.65,1.82,-2.89);
  // Real open masonry arches: pier bases, beveled U ring, individual
  // voussoir seams on the front/back, hood molding and entablature.
  function gallery({x,z,angle=0,bays=3,spacing=1.72,ground=-3.37,top=-.74,depth=.75}) {
    const row=new THREE.Group();row.position.set(x,ground,z);row.rotation.y=angle;root.add(row);
    const h=top-ground, clear=spacing-.43, spring=h-clear*.50-.42;
    for(let i=0;i<bays;i++){
      const px=(i-(bays-1)/2)*spacing;
      const ring=arch({span:clear,spring,thick:.30,depth,pal:stone});
      ring.position.x=px;row.add(ring);
      const ri=clear/2-.15,R=clear/2+.15;
      for(const side of [-1,1]){
        // Individual wedge engravings follow the actual curved arch edge.
        for(let j=0;j<=10;j++){
          const a=j*Math.PI/10,rr=(ri+R)/2;
          const seam=box(trim,px+rr*Math.cos(a),spring+rr*Math.sin(a),side*(depth/2+.008),.015,.265,.018,row);
          seam.rotation.z=a-Math.PI/2;
        }
        const keystone=box(copper,px,spring+R-.03,side*(depth/2+.035),.17,.24,.12,row);
        keystone.rotation.z=.0;
      }
    }
    for(let j=0;j<=bays;j++){
      const px=(j-bays/2)*spacing;
      box(clay,px,.19,0,.53,.38,depth+.20,row);
      box(cream,px,.41,0,.47,.10,depth+.13,row);
      box(stone,px,spring/2+.21,0,.31,spring-.42,depth+.02,row);
      box(trim,px,spring-.04,0,.52,.13,depth+.17,row);
      box(cream,px,spring+.06,0,.46,.08,depth+.12,row);
    }
    // Continuous lintel caps the open gallery, with inset repeating stonework.
    for(const [p,py,thick,extra] of [[clay,h-.30,.20,.12],[cream,h-.15,.10,.20],[trim,h-.055,.06,.26]]){
      box(p,0,py,0,bays*spacing+.45,thick,depth+extra,row);
    }
    for(let k=0;k<2*bays;k++) box(copper,(k-(2*bays-1)/2)*spacing/2,h-.30,depth/2+.07,.08,.11,.03,row);
    row.userData.bays=bays;return row;
  }
  // L-shaped low arcade follows the foundations. The counterweight shafts at
  // (3,2) and (6,-1) are deliberately kept outside the new arcade bays.
  gallery({x:.1,z:3.45,bays:3,ground:-3.4,top:-1.10,spacing:1.78,depth:.88});
  gallery({x:7.05,z:-3.7,angle:Math.PI/2,bays:3,spacing:1.68,ground:-3.4,top:-.92,depth:.82});
  gallery({x:3.65,z:-6.7,bays:2,spacing:1.85,ground:-3.4,top:-1.15,depth:.78});
  gallery({x:8.25,z:1.0,bays:2,spacing:1.62,ground:-3.4,top:-1.02,depth:.72});
  // Two low pavilions with open columned sides and curved, patinated domes.
  function pavilion(x,z,base=-2.64,scale=.96) {
    const g=new THREE.Group();g.position.set(x,base,z);g.scale.setScalar(scale);root.add(g);
    box(clay,0,.08,0,1.62,.16,1.62,g);box(cream,0,.21,0,1.44,.10,1.44,g);
    for(const ax of [-.57,.57])for(const az of [-.57,.57]){
      round(trim,ax,.29,az,.14,.10,g);round(stone,ax,.76,az,.085,.87,g);
      part(geoCapital,cream,ax,1.22,az,.16,.13,.16,g);
    }
    box(stone,0,1.30,0,1.54,.15,1.54,g);box(cream,0,1.40,0,1.64,.065,1.64,g);
    round(bronze,0,1.49,0,.66,.14,g);
    const crownProfile=[
      [0,0],[.64,0],[.63,.09],[.61,.20],[.53,.35],[.39,.49],[.20,.60],[.065,.69],[0,.71]
    ].map(([x,y])=>new THREE.Vector2(x,y));
    const cap=new THREE.Mesh(new THREE.LatheGeometry(crownProfile,32),teal.material);
    cap.position.y=1.55;g.add(cap);
    for(let k=0;k<8;k++){
      const az=k*Math.PI/4;
      const pts=crownProfile.slice(1,-1).map(p=>new THREE.Vector3(Math.cos(az)*(p.x+.006),1.55+p.y,Math.sin(az)*(p.x+.006)));
      const rib=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.012,5,false),bronze.material);g.add(rib);
    }
    round(bronze,0,2.29,0,.058,.17,g);const pearl=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),light);pearl.position.y=2.39;g.add(pearl);
    return g;
  }
  pavilion(-1.55,3.62,-2.24,.75);
  pavilion(4.53,-6.7,-2.79,.82);
  // Small garden beds and copper lamps create a human scale, limited to
  // inaccessible lower terraces. No loose objects on the puzzle paths.
  function planter(x,y,z){
    const g=new THREE.Group();g.position.set(x,y,z);root.add(g);
    part(geoCapital,copper,0,.11,0,.20,.22,.20,g);
    round(trim,0,.23,0,.23,.08,g);
    for(let i=0;i<7;i++){
      const az=i*2.399963, r=.07+.06*(i%3);
      const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.13+(i%2)*.03,1),i%3===0?paleLeaf:leaf);
      m.position.set(Math.cos(az)*r,.38+(i%3)*.07,Math.sin(az)*r);m.scale.set(.76,1.5,.78);g.add(m);
    }
  }
  function lantern(x,y,z){
    box(trim,x,y+.14,z,.17,.28,.17);round(bronze,x,y+.29,z,.055,.20);
    box(dark,x,y+.46,z,.17,.23,.17);box(light,x,y+.46,z,.12,.155,.188);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(.15,.11,4),bronze.material);roof.rotation.y=Math.PI/4;roof.position.set(x,y+.64,z);root.add(roof);
  }
  for(const [x,y,z] of [[.9,-2.21,3.8],[2.1,-2.21,3.8],[6.35,-2.61,-4.2],[6.35,-2.61,-5.15],[8.5,-2.84,.22],[9.2,-2.84,.22],[1.75,-2.77,-6.7]])planter(x,y,z);
  for(const [x,y,z] of [[-.2,-2.21,3.8],[2.95,-2.21,3.8],[6.45,-2.61,-2.8],[6.45,-2.61,-6.25],[7.35,-2.84,.3]])lantern(x,y,z);
  // Merge static art by material. Moving puzzle pieces and rider meshes are
  // not in this group. This brings the hundreds of small ornament pieces
  // down to a small number of draw calls without changing the authored forms.
  root.updateMatrixWorld(true);
  const groups=new Map(), geometries=new Set(), inv=root.matrixWorld.clone().invert();
  const p=new THREE.Vector3(), n=new THREE.Vector3(), xform=new THREE.Matrix4(), normalMat=new THREE.Matrix3();
  let originalMeshes=0,triangles=0;
  root.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.geometry?.attributes?.position)return;
    originalMeshes++;
    const geo=mesh.geometry, pos=geo.attributes.position, norm=geo.attributes.normal, idx=geo.index;
    if(!norm)return;
    const bucket=groups.get(mesh.material)||{p:[],n:[]};
    groups.set(mesh.material,bucket);geometries.add(geo);
    xform.multiplyMatrices(inv,mesh.matrixWorld);normalMat.getNormalMatrix(xform);
    const count=idx?idx.count:pos.count;triangles+=count/3;
    for(let k=0;k<count;k++){
      const i=idx?idx.getX(k):k;
      p.fromBufferAttribute(pos,i).applyMatrix4(xform);
      n.fromBufferAttribute(norm,i).applyNormalMatrix(normalMat);
      bucket.p.push(p.x,p.y,p.z);bucket.n.push(n.x,n.y,n.z);
    }
  });
  root.clear();
  for(const [material,data] of groups){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(data.p,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(data.n,3));geo.computeBoundingSphere();
    const mesh=new THREE.Mesh(geo,material);mesh.name='CourtBatchedStonework';mesh.userData.noFrame=true;root.add(mesh);
  }
  for(const geo of geometries)geo.dispose();
  root.userData.artStats={coastVertices:coast.length,arcadeBays:10,pavilions:2,planters:7,lanterns:5,originalMeshes,batches:groups.size,triangles:Math.round(triangles)};
  return root;
}
