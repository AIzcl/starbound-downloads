// Chapter II: two connected, water-cut cloisters. Low quays support the
// architecture while true archways and roofed galleries define rooms rather
// than floating platforms. No collision / route / picker data is added.
import { makePalette } from '../core/materials.js';
import { arch } from '../core/props.js';
import { batchStaticArt } from './staticBatch.js';
export function buildCloisterCourt(parent,act){
  const root=new THREE.Group();root.name='CloisterCourt_'+act;root.userData.noFrame=true;root.userData.pickDisabled=true;parent.add(root);
  const p=(c,t,l,s,k,o=0)=>makePalette(c,{top:t,lit:l,shade:s,core:k,plain:true,refined:true,organic:o,aoStrength:.13});
  const jade=p(0x6fa7a3,0xb6ddd0,0x83b6ae,0x538b88,0x3b6469,.10);
  const stone=p(0xd4c2a0,0xf4e4c9,0xdfc9a5,0xb19b7f,0x897b6e,.18);
  const dark=p(0x507775,0x88b2a7,0x628e89,0x416765,0x335254,.16);
  const teak=p(0x936d52,0xc49b70,0xa27c5a,0x755941,0x54463e);
  const gold=p(0xb99a63,0xeed6a1,0xd1b67c,0xab8755,0x866b4f);
  const tile=p(0x477d80,0x8db7b0,0x609599,0x3d6971,0x304e59);
  const green=p(0x738d71,0xa8bb87,0x8ca57e,0x587b68,0x405a55);
  const blossom=p(0xd5b4a4,0xffe6c4,0xe6c8af,0xbd9389,0x8d746c);
  const boxGeo=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(1,1,1,12),ico=new THREE.IcosahedronGeometry(1,1);
  function part(g,pal,x,y,z,sx=1,sy=1,sz=1,gp=root){const m=new THREE.Mesh(g,pal.material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);gp.add(m);return m;}
  const box=(pal,x,y,z,w,h,d,g=root)=>part(boxGeo,pal,x,y,z,w,h,d,g);
  const round=(pal,x,y,z,r,h,g=root)=>part(cyl,pal,x,y,z,r,h,r,g);
  function court(x,z,w,d,top=-1.22){
    box(dark,x,top-.37,z,w+.14,.64,d+.14);
    box(jade,x,top-.085,z,w+.06,.16,d+.06);
    box(stone,x,top,z,w,.08,d);
    box(gold,x,top-.16,z,w+.15,.034,d+.15);
    // Inlaid tiles hug the masonry lip, darker than all actionable paving.
    for(const side of [-1,1]){
      for(let i=0;i<Math.floor(w/.55);i++){
        const m=box(tile,x-w/2+.3+i*.55,top+.052,z+side*(d/2-.18),.16,.018,.16);m.rotation.y=Math.PI/4;
      }
    }
  }
  function gallery(x,z,angle,bays,spacing,base=-1.68,roofY=.58){
    const g=new THREE.Group();g.position.set(x,base,z);g.rotation.y=angle;root.add(g);
    const span=spacing-.23,spring=roofY-base-span/2-.15;
    for(let i=0;i<bays;i++){
      const xx=(i-(bays-1)/2)*spacing;
      const a=arch({span,spring,thick:.20,depth:.51,pal:jade});a.position.x=xx;g.add(a);
      // A slender ivory outer hood and individual keystones.
      const rim=arch({span:span+.10,spring,thick:.075,depth:.55,pal:stone});rim.position.x=xx;g.add(rim);
      box(gold,xx,spring+span/2+.02,.28,.12,.19,.06,g);
    }
    for(let i=0;i<=bays;i++){
      const xx=(i-bays/2)*spacing;
      box(dark,xx,.12,0,.42,.24,.75,g);
      box(stone,xx,.27,0,.35,.08,.68,g);
      box(jade,xx,spring/2+.16,0,.25,spring-.20,.52,g);
      box(teak,xx,spring,0,.41,.12,.64,g);
      box(stone,xx,spring+.10,0,.42,.07,.68,g);
    }
    const y=roofY-base;
    box(dark,0,y-.09,0,bays*spacing+.36,.19,.66,g);
    box(stone,0,y+.04,0,bays*spacing+.46,.075,.77,g);
    return g;
  }
  function roof(g,w,d,y){
    // Sculpted hip roof with a concave curved eave and continuous ceramic ribs.
    const levels=[[1,0],[.89,.065],[.76,.16],[.58,.28],[.40,.43],[.20,.55],[.04,.59]];
    const verts=[];
    const corners=(s,h)=>[[-w/2*s,y+h,-d/2*s],[w/2*s,y+h,-d/2*s],[w/2*s,y+h,d/2*s],[-w/2*s,y+h,d/2*s]];
    for(let k=0;k<levels.length-1;k++){
      const a=corners(...levels[k]),b=corners(...levels[k+1]);
      for(let j=0;j<4;j++){const l=(j+1)%4;verts.push(...a[j],...b[j],...a[l],...a[l],...b[j],...b[l]);}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.computeVertexNormals();part(geo,tile,0,0,0,1,1,1,g);
    box(dark,0,y-.035,0,w,.10,d,g);box(gold,0,y+.005,0,w+.05,.033,d+.05,g);
    for(let side=0;side<4;side++)for(let j=0;j<9;j++){
      const t=j/8;const pts=levels.map(([s,h])=>{
        const cr=corners(s,h);const a=new THREE.Vector3(...cr[side]),c=new THREE.Vector3(...cr[(side+1)%4]);return a.lerp(c,t).add(new THREE.Vector3(0,.008,0));});
      const rib=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.013,5,false);part(rib,j===0||j===8?gold:jade,0,0,0,1,1,1,g);
    }
    round(gold,0,y+.67,0,.055,.16,g);part(new THREE.SphereGeometry(.075,12,8),gold,0,y+.77,0,1,1,1,g);
  }
  function pavilion(x,z,base,scale){
    const g=new THREE.Group();g.position.set(x,base,z);g.scale.setScalar(scale);root.add(g);
    box(dark,0,.08,0,1.75,.16,1.62,g);box(stone,0,.20,0,1.61,.10,1.50,g);
    for(const ax of [-.55,.55])for(const az of [-.50,.50]){
      round(teak,ax,.29,az,.115,.13,g);round(jade,ax,.82,az,.077,.90,g);
      round(gold,ax,1.29,az,.125,.11,g);
    }
    box(stone,0,1.39,0,1.56,.14,1.43,g);
    roof(g,1.96,1.80,1.53);
  }
  function planter(x,y,z,s=1){
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);root.add(g);
    round(teak,0,.083,0,.18,.166,g);round(stone,0,.19,0,.21,.055,g);
    for(let i=0;i<9;i++){const a=i*2.4,r=.08+.055*(i%3);const m=part(ico,i%4===0?blossom:green,Math.cos(a)*r,.29+.04*(i%4),Math.sin(a)*r,.095,.17,.09,g);m.rotation.y=a;}
  }
  function lamp(x,y,z){
    box(dark,x,y+.11,z,.17,.22,.17);round(teak,x,y+.31,z,.041,.23);
    box(gold,x,y+.46,z,.17,.18,.17);
    box(stone,x,y+.46,z,.118,.13,.18);
    const cap=part(new THREE.ConeGeometry(.145,.11,8),tile,x,y+.60,z);cap.rotation.y=Math.PI/8;
  }
  if(act===1){
    // Three banks connected by narrow water-level foundations; an open lock
    // channel is left between lower slider stops.
    court(-.94,2.67,3.1,2.34);court(-1.96,.37,1.18,4.05);
    court(6.15,2.58,3.0,2.2);court(5.75,.10,1.58,4.0);
    court(4.15,-4.17,4.35,2.18);court(5.91,-2.42,1.38,3.45);
    gallery(-2.24,-.23,Math.PI/2,3,1.05,-1.66,.44);
    gallery(5.73,-4.81,0,3,1.05,-1.66,.40);
    pavilion(-2.23,.96,-1.15,.70);pavilion(6.82,-3.55,-1.15,.77);
    for(const [x,z] of [[-1.95,3.3],[-.8,3.45],[6.9,3.35],[6.85,2.05],[4.2,-4.9],[6.1,-1.9]])planter(x,-1.16,z,.95);
    for(const [x,z] of [[-2.1,2.35],[7.17,2.65],[5.3,-5.1],[6.68,-2.55]])lamp(x,-1.16,z);
  }else{
    // Interior courtyard: a U-shaped limestone perimeter with a clear centre
    // and a shallow, tiled reflecting pool amongst the portal towers.
    court(.18,3.0,4.2,1.9);court(-2.24,.40,1.50,5.55);
    court(-.65,-3.6,2.1,4.05);court(2.00,-4.65,3.8,1.55);
    court(4.9,1.95,2.42,2.1);court(4.54,-.64,1.52,3.8);
    gallery(-2.88,-.39,Math.PI/2,4,1.12,-1.66,.78);
    gallery(.26,-5.55,0,4,1.14,-1.66,.76);
    pavilion(-2.82,2.47,-1.15,.78);pavilion(-1.90,-4.23,-1.15,.75);
    // Deliberately low garden borders on the non-walkable ornamental pool.
    box(dark,.36,-1.49,.49,1.50,.23,1.78);
    box(stone,.36,-1.32,.49,1.50,.065,1.78);
    box(tile,.36,-1.27,.49,1.24,.034,1.52);
    for(let i=0;i<12;i++){
      const a=i*Math.PI*2/12;const m=part(ico,i%3===0?blossom:green,.36+Math.cos(a)*.37,-1.17,.49+Math.sin(a)*.58,.12,.065,.1);m.rotation.y=a;
    }
    for(const [x,z] of [[-1.85,2.25],[-1.8,3.4],[.8,3.5],[4.95,2.75],[5.33,1.95],[2.9,-5.3],[-2.35,-2.3],[-2.3,-3.1]])planter(x,-1.16,z,.95);
    for(const [x,z] of [[-2.2,1.2],[-2.18,-1.8],[3.45,-5.18],[5.85,2.23]])lamp(x,-1.16,z);
  }
  root.userData.artStats={...batchStaticArt(root,'CloisterCourtStonework'),act,quays:6,galleries:2,pavilions:2,arcadeBays:act===1?6:8};
  return root;
}
