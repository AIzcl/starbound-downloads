// Original chapter VI scenery. Geometry belongs exclusively to visual art;
// the existing terrain cells, mechanism sweeps, graph and pickers are unchanged.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
import { water } from '../core/props.js';

export function buildRookeryLandscape(builder,host,act,ctx) {
  const root=new THREE.Group();root.name='RookeryLandscape_'+act;root.userData.noFrame=true;root.userData.pickDisabled=true;host.add(root);
  const base=new THREE.Group();base.name='Ground and lower architecture';root.add(base);
  const rim=[];let seed=240531+act*147;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const P=(color,top,lit,shade,core,organic=.15)=>makePalette(color,{top,lit,shade,core,plain:true,refined:true,organic,aoBase:-7,aoHeight:7,aoStrength:.13,side:THREE.DoubleSide});
  const moss=P(0x568675,0x9cbd8f,0x79a38b,0x407665,0x31584d,.85),
    fern=P(0x436d59,0xa3b477,0x64866b,0x345d4d,0x274438,.5),
    olive=P(0x8b9b68,0xc1cb8b,0xa1ae78,0x6d8359,0x526749,.7),
    pine=P(0x3a6562,0x749d89,0x5e887a,0x2e5754,0x244343,.35),
    bark=P(0x786253,0xb49370,0x886f5c,0x5f5146,0x413c35,.8),
    soil=P(0x426c5e,0x77947a,0x668976,0x416b5d,0x2e524b,1),
    stone=P(0x7b8b8b,0xb7c5b6,0x9eaca3,0x637c79,0x4d6562,.65),
    darkStone=P(0x52675f,0x849b83,0x6e8173,0x455b55,0x35483f,.5),
    ivory=P(0xd0c3ab,0xf6e7c5,0xd9c9ae,0xa99d8e,0x8a8580,.22),
    limestone=P(0xa79aa0,0xd4cbd0,0xbfb6bd,0x887d93,0x6c6278,.24),
    mauve=P(0x736e93,0xa9a7c5,0x9089ad,0x615d83,0x494561,.25),
    blue=P(0x487b87,0x8dc1c4,0x6ba2ab,0x456d83,0x354e68,.1),
    brass=P(0xa98a57,0xf4db9a,0xc6aa72,0x927653,0x6b5741,.04),
    coral=P(0xb98377,0xf2c3a0,0xd59b87,0x956b6b,0x745761,.27),
    sandstone=P(0xb6a288,0xe8c9a3,0xcfb89b,0x98816f,0x77635f,.8),
    redRoof=P(0x9f635c,0xdca58a,0xba8273,0x815755,0x69484c,.3),
    beach=P(0xb8a18a,0xead2a6,0xd4bfa0,0x9d887a,0x776b60,.9);
  const goldLight=new THREE.MeshBasicMaterial({color:0xffdda1});
  const tealLight=new THREE.MeshBasicMaterial({color:0x9adacf});
  const paleFlower=P(0xe0bb9b,0xffead3,0xe2c5a6,0xbc9b8e,0x957c84,.1);
  const box=new THREE.BoxGeometry(1,1,1),round=new THREE.CylinderGeometry(1,1,1,12),taper=new THREE.CylinderGeometry(.58,1,1,9),
    ico=new THREE.IcosahedronGeometry(1,1),bud=new THREE.IcosahedronGeometry(1,0),bigRock=new THREE.DodecahedronGeometry(1,0),sphere=new THREE.SphereGeometry(1,12,8);
  const M=(gp,geo,p,x,y,z,sx=1,sy=1,sz=1)=>{const a=new THREE.Mesh(geo,p.material||p);a.position.set(x,y,z);a.scale.set(sx,sy,sz);gp.add(a);return a;};
  const B=(gp,p,x,y,z,w,h,d)=>M(gp,box,p,x,y,z,w,h,d);
  const C=(gp,p,x,y,z,r,h)=>M(gp,round,p,x,y,z,r,h,r);
  const line=(gp,p,a,b,r)=>{let d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));const mid=new THREE.Vector3(...a).addScaledVector(d,.5);const m=M(gp,taper,p,mid.x,mid.y,mid.z,r,d.length(),r);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;};
  const ring=(gp,p,x,y,z,r,t=.035,vertical=false)=>{const g=new THREE.TorusGeometry(r,t,5,48);if(!vertical)g.rotateX(-Math.PI/2);return M(gp,g,p,x,y,z);};
  function sculptedRock(gp,p,x,y,z,sx,sy,sz){
    const m=M(gp,bigRock,p,x,y,z,sx,sy,sz);m.rotation.set(.08*(rnd()-.5),rnd()*6.28,.10*(rnd()-.5));return m;
  }
  // Continuous sculpted low landscape, not a rectangular platform or
  // separate island. Height field follows the riverbed or shore.
  const bounds={x0:-8.2,x1:8.2,z0:-8.1,z1:7.7};
  const creek=x=>.73*Math.sin(x*.45)+.48;
  const bankShape=(x,z)=>Math.max(0,Math.abs(x)-6.2,Math.abs(z)-6.25);
  function forestHeight(x,z){
    const distance=Math.abs(z-creek(x));const bed=-4.08+.78*THREE.MathUtils.smoothstep(distance,.22,1.8);
    return bed+.09*Math.sin(x*1.35)*Math.sin(z*.8)+Math.min(1.15,bankShape(x,z)*.30);
  }
  function portHeight(x,z){
    // Headland follows the dock's southern shore, with gently curving
    // beaches to both sides; open water remains in the center.
    const shore=4.65+.68*Math.sin(x*.41)+.22*Math.sin(x*1.12);
    const coast=Math.max(z-shore,Math.abs(x)-6.1,-z-6.8);
    return -3.45+THREE.MathUtils.clamp(coast*.77,-.2,2.2)+.09*Math.sin(x*1.1+z*.7);
  }
  function land(gp,p,height){
    const geo=new THREE.PlaneGeometry(36,34,56,54).rotateX(-Math.PI/2);const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)));
    geo.computeVertexNormals();M(gp,geo,p,0,0,0);
  }
  function grass(gp,x,y,z,s=.5,flowers=false){
    // Four-triangle folded leaves replace tiny 9-sided rods. At gameplay
    // scale the silhouette is wider and clearer, but uses far fewer faces.
    const greens=[[],[]];
    for(let j=0;j<6;j++){
      const a=rnd()*6.28,l=(.17+rnd()*.32)*s,dx=Math.cos(a),dz=Math.sin(a),w=.034*s;
      const p=[x,y,z],q=[x+dx*l*.78,y+l,z+dz*l*.78],
        m=[x+dx*l*.32,y+l*.62,z+dz*l*.32],v1=[m[0]-dz*w,m[1]-.025*s,m[2]+dx*w],v2=[m[0]+dz*w,m[1]-.025*s,m[2]-dx*w];
      greens[j%2].push(...p,...m,...v1,...p,...v2,...m,...v1,...m,...q,...m,...v2,...q);
      if(flowers&&j%2===0)M(gp,bud,paleFlower,q[0],q[1]+.015*s,q[2],.052*s,.034*s,.052*s);
    }
    for(let i=0;i<2;i++){
      const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(greens[i],3));geom.computeVertexNormals();M(gp,geom,i?olive:fern,0,0,0);
    }
  }
  // Broad curved fern leaves have actual folded surfaces, not flat crossed
  // billboard vegetation; the low-poly fan stays clear of the walk deck.
  function fernTuft(gp,x,y,z,s){
    for(let k=0;k<7;k++){
      const a=k*Math.PI*2/7+rnd()*.22,dx=Math.cos(a),dz=Math.sin(a),l=(.48+rnd()*.24)*s,w=.12*s;
      const v0=[x,y,z],v1=[x+dx*l*.42-dz*w,y+l*.46,z+dz*l*.42+dx*w],v2=[x+dx*l*.54,y+l*.57,z+dz*l*.54],v3=[x+dx*l*.42+dz*w,y+l*.46,z+dz*l*.42-dx*w],v4=[x+dx*l,y+l*.38,z+dz*l];
      const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute([...v0,...v2,...v1,...v0,...v3,...v2,...v1,...v2,...v4,...v2,...v3,...v4],3));geom.computeVertexNormals();
      M(gp,geom,k%3?fern:olive,0,0,0);
    }
  }
  function mushrooms(gp,x,y,z,s){
    for(let k=0;k<3;k++){const a=k*2.18,xx=x+.16*s*Math.cos(a),zz=z+.16*s*Math.sin(a),h=(.15+.06*rnd())*s;C(gp,ivory,xx,y+h*.5,zz,.036*s,h);M(gp,sphere,paleFlower,xx,y+h,zz,.12*s,.061*s,.12*s);}
  }
  function shrub(gp,x,y,z,s=.5){
    for(let i=0;i<5;i++){let a=i*2.4+rnd()*.3;let c=M(gp,ico,i%3===0?olive:fern,x+Math.cos(a)*.19*s,y+.21*s,z+Math.sin(a)*.21*s,.25*s,.29*s,.24*s);c.rotation.y=a;}
  }
  function tree(gp,x,y,z,s,type=0){
    const h=(type?2.85:2.6)*s,dx=.16*s*(rnd()-.5),dz=.25*s*(rnd()-.5);
    line(gp,bark,[x,y,z],[x+dx,y+h,z+dz],.14*s);
    for(let j=0;j<5;j++){
      const a=j*6.283/5+rnd()*.2,rr=.45*s+rnd()*.10*s;
      line(gp,bark,[x,y+.3*s,z],[x+Math.cos(a)*rr,y-.015,z+Math.sin(a)*rr],.095*s);
    }
    if(type){
      const geo=new THREE.LatheGeometry([[0,0],[.92,.08],[.8,.34],[.68,.28],[.70,.56],[.53,.77],[.45,.73],[.34,1.02],[.16,1.27],[0,1.48]].map(p=>new THREE.Vector2(...p)),14);
      M(gp,geo,pine,x+dx,y+h*.41,z+dz,.73*s,1.24*s,.73*s);
      M(gp,geo,fern,x+dx*.8,y+h*.66,z+dz*.8,.54*s,.95*s,.54*s);
    }else{
      for(let j=0;j<7;j++){
        const a=j*2.399+rnd()*.35,rr=(.53+rnd()*.25)*s,dy=(.57+rnd()*.55)*s;
        const pos=[x+Math.cos(a)*rr,y+h*.62+dy,z+Math.sin(a)*rr];
        line(gp,bark,[x+dx*.6,y+h*.56,z+dz*.6],pos,.048*s);
        const t=M(gp,ico,j%3===1?olive:j%3===2?moss:fern,pos[0],pos[1]+.18*s,pos[2],(.52+rnd()*.16)*s,.53*s,.50*s);t.rotation.y=a;
      }
      M(gp,ico,moss,x+dx,y+h+.29*s,z+dz,.67*s,.62*s,.63*s);
    }
  }
  function lamp(gp,x,y,z,s){
    C(gp,darkStone,x,y+.07*s,z,.19*s,.14*s);
    C(gp,brass,x,y+.37*s,z,.055*s,.58*s);
    C(gp,brass,x,y+.69*s,z,.15*s,.09*s);
    M(gp,round,goldLight,x,y+.82*s,z,.104*s,.24*s,.104*s);
    for(let k=0;k<6;k++){let a=k*Math.PI/3;C(gp,brass,x+Math.cos(a)*.137*s,y+.82*s,z+Math.sin(a)*.137*s,.012*s,.26*s);}
    M(gp,new THREE.ConeGeometry(.19*s,.16*s,6),brass,x,y+1.02*s,z);
  }
  function arch(gp,x,y,z,span,h,dep,p,angle=0){
    const spring=h-span*.49,outer=span*.5,inner=outer-.18,shape=new THREE.Shape();
    shape.moveTo(-outer,0);shape.lineTo(-outer,spring);
    for(let i=0;i<=12;i++){let a=Math.PI-i*Math.PI/12;shape.lineTo(Math.cos(a)*outer,spring+Math.sin(a)*outer);}
    shape.lineTo(outer,0);shape.lineTo(inner,0);shape.lineTo(inner,spring);
    for(let i=0;i<=12;i++){let a=i*Math.PI/12;shape.lineTo(Math.cos(a)*inner,spring+Math.sin(a)*inner);}
    shape.lineTo(-inner,0);shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{depth:dep-.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.027,bevelSegments:1,curveSegments:1});geo.translate(0,0,-dep*.5+.03);
    const m=M(gp,geo,p,x,y,z);m.rotation.y=angle;return m;
  }
  function wallGroup(axis,sign){const gp=new THREE.Group();gp.name='Perimeter '+axis+' '+sign;root.add(gp);rim.push({gp,axis,sign});return gp;}
  const groups={};
  for(const axis of ['x','z'])for(const s of [-1,1])groups[axis+s]=wallGroup(axis,s);
  function quadrant(x,z){return Math.abs(x)>Math.abs(z)?groups['x'+Math.sign(x||1)]:groups['z'+Math.sign(z||1)];}
  if(act===1){
    land(base,soil,forestHeight);
    // Meandering creek carved into the ground, actual water surface
    // visible only where it lies below the river banks.
    const creekSurface=water({size:38,deep:0x315f68,shallow:0x87beb6,opacity:1});
    creekSurface.position.y=-3.66;creekSurface.userData.noFrame=true;host.add(creekSurface);
    for(let x=-5.7;x<=5.7;x+=.68){let z=creek(x),d=.91+.11*Math.cos(x);for(const sign of [-1,1]){let zz=z+sign*d;sculptedRock(base,stone,x,forestHeight(x,zz)+.045,zz,.27+rnd()*.13,.10+rnd()*.11,.22+rnd()*.16);}}
    // Broad worn approach from the outer forest, moss and broken step edges.
    for(let z=3.2;z<10;z+=.62){
      let x=.16*Math.sin(z*.85),y=forestHeight(x,z)+.10;
      B(base,stone,x,y,z,1.65+.09*Math.sin(z),.13,.57);
      if(z<6.7){B(base,darkStone,x-1.0,y-.025,z,.16,.10,.55);B(base,darkStone,x+1.0,y-.025,z,.16,.10,.55);}
    }
    // Layered stone piers visually anchor the old puzzle gantries to the earth.
    for(const [x,z,w,d] of [[0,3.7,1.75,3.2],[0,0,1.6,1.3],[-3,0,1.4,1.4],[-3,-2,1.4,1.4],[2,0,2.1,1.3],[4.6,0,1.6,1.4],[.5,-2,2,1.5]]){
      B(base,darkStone,x,-3.13,z,w+.24,.30,d+.24);B(base,stone,x,-2.93,z,w,.13,d);
    }
    for(let i=0;i<205;i++){
      const x=(rnd()-.5)*14,z=(rnd()-.5)*14;if(Math.abs(z-creek(x))<1.5||(Math.abs(x)<1.4&&z>2))continue;
      const y=forestHeight(x,z);grass(base,x,y,z,.65+rnd()*.72,i%4===0);
      if(i%3===0)shrub(base,x,y,z,.65+rnd()*.3);
      if(i%3===1)fernTuft(base,x,y,z,.65+rnd()*.55);
      if(i%9===0)mushrooms(base,x,y,z,.9+rnd()*.4);
      if(i%6===0)sculptedRock(base,darkStone,x,y+.08,z,.35+rnd()*.28,.20+rnd()*.24,.33+rnd()*.25);
    }
    // Back foliage remains tall; foreground foliage is cut away as camera
    // moves, so no tree can permanently obscure a mechanism.
    for(const axis of ['x','z'])for(const side of [-1,1]){
      const gp=groups[axis+side];
      for(let i=0;i<7;i++){
        const t=-7+i*2.26+(rnd()-.5)*.8,edge=side*(7.35+rnd()*1.5);
        let x=axis==='x'?edge:t,z=axis==='z'?edge:t;
        tree(gp,x,forestHeight(x,z),z,1.04+rnd()*.53,i%3===0);
        if(i%2===0){shrub(gp,x*.89,forestHeight(x*.89,z*.89),z*.89,1.3);fernTuft(gp,x*.90,forestHeight(x*.90,z*.90),z*.90,1.45);}
      }
      // Rocky forest ridges tie the tall trunks into the terrain.
      for(let i=0;i<6;i++){let t=-7.4+i*2.45,edge=side*8.35,x=axis==='x'?edge:t,z=axis==='z'?edge:t;sculptedRock(gp,darkStone,x,forestHeight(x,z)+.13,z,1.1,.64,1.3);}
    }
    for(const [x,z] of [[-2.8,4.2],[2.7,4.1],[-4.8,-3.7],[4.6,-3.7]])lamp(base,x,forestHeight(x,z),z,.8);
  } else if(act===2){
    // Wide continuous sanctuary floor. All existing bells and bridges stand
    // over the lower tiled chamber, with a distinctive radial inlaid mosaic.
    M(base,new THREE.PlaneGeometry(80,80).rotateX(-Math.PI/2),mauve,0,-3.57,0);
    B(base,darkStone,0,-3.43,0,14.7,.22,15.5);B(base,limestone,0,-3.30,0,14.45,.12,15.26);
    for(let x=-6.7;x<=6.7;x+=.96)for(let z=-7.05;z<=7.08;z+=.96)B(base,((Math.round(x*2)+Math.round(z*2))%5===0)?mauve:limestone,x,-3.215,z,.925,.052,.925);
    for(const [r,p,t] of [[2.2,blue,.044],[2.34,brass,.033],[3.45,mauve,.064],[3.57,brass,.028],[5.65,blue,.052]])ring(base,p,0,-3.177,-.55,r,t);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,rr=4.52;
      const o=B(base,i%2?blue:brass,Math.cos(a)*rr,-3.176,-.55+Math.sin(a)*rr,.47,.025,.13);o.rotation.y=-a+Math.PI/4;
      const t=B(base,mauve,Math.cos(a)*6.22,-3.18,-.55+Math.sin(a)*6.22,.32,.025,.32);t.rotation.y=-a;
    }
    for(const [x,z,w,d] of [[0,4.3,2.0,2.8],[0,2,3.4,1.5],[0,-2,3.3,1.5],[-4,0,2.6,1.3],[3.7,2,2.4,1.4],[3.7,-2,2.4,1.4]]){
      B(base,mauve,x,-3.07,z,w+.18,.22,d+.18);B(base,ivory,x,-2.93,z,w,.095,d);
    }
    for(const [x,z] of [[-5.7,4.4],[5.7,4.4],[-5.7,-4.3],[5.7,-4.3]])lamp(base,x,-3.19,z,1.0);
    // Ring of actual archways and recessed panels. Foreground walls are
    // removed for the isometric cutaway; all wall mesh remains exportable.
    for(const axis of ['x','z'])for(const side of [-1,1]){
      const gp=groups[axis+side],g=new THREE.Group();gp.add(g);
      g.position.set(axis==='x'?side*7.02:0,-3.19,axis==='z'?side*7.43:0);
      g.rotation.y=axis==='z'?(side===-1?0:Math.PI):(side===-1?Math.PI/2:-Math.PI/2);
      const w=axis==='x'?14.85:14.05,step=w/6;
      B(g,mauve,0,1.57,-.46,w+.35,3.15,.38);
      B(g,ivory,0,3.22,-.25,w+.45,.20,.80);
      B(g,brass,0,3.36,-.25,w+.36,.055,.67);
      B(g,mauve,0,.19,.05,w+.25,.38,.52);
      for(let i=0;i<6;i++){
        const x=-w*.5+step*(i+.5);
        arch(g,x,.38,0,step-.14,2.50,.43,ivory);
        B(g,blue,x,1.20,-.235,step-.6,1.52,.04);
        ring(g,brass,x,2.16,-.15,.29,.055,true);
        for(let j=-1;j<=1;j++)B(g,brass,x+j*.18,1.20,-.195,.045,1.40,.045);
        B(g,brass,x,1.29,-.19,step-.7,.038,.05);
      }
      // Sculpted ceremonial bell in two outer wall niches.
      if(axis==='z'){
        const prof=[[0,0],[.50,0],[.48,.075],[.41,.15],[.33,.42],[.30,.62],[.18,.80],[.095,.83],[.085,.89],[0,.89]].map(p=>new THREE.Vector2(...p));
        for(const x of [-4.65,4.65]){
          M(g,new THREE.LatheGeometry(prof,28),brass,x,1.04,.28);
          C(g,mauve,x,1.02,.28,.064,.23);M(g,sphere,brass,x,.96,.28,.12,.12,.12);
          B(g,ivory,x,2.03,.27,.75,.07,.37);C(g,brass,x,1.96,.28,.055,.15);
        }
      }
    }
  }else{
    // A real bay: continuous seabed and two headlands merge with the coast.
    // Harbor rail mechanism and traversable quay remain exactly as authored.
    land(base,beach,portHeight);
    for(let z=4.7;z<12;z+=.68){let x=Math.sin(z*.32)*.26;B(base,sandstone,x,Math.max(-2.48,portHeight(x,z)+.08),z,2.0,.12,.64);}
    for(const [x,z,w,d] of [[0,3.8,2.7,3.5],[-3,-1,1.6,1.6],[-3,-3.4,1.5,3],[3,-1,1.45,1.5],[3,-3,1.5,1.4],[0,-3,2.8,1.15],[5,-3,1.6,1.7]]){
      B(base,sandstone,x,-2.59,z,w+.13,.38,d+.13);B(base,ivory,x,-2.36,z,w,.10,d);
    }
    // Weathered beach rocks, beach grass, small shell beds, coastal paths.
    for(let i=0;i<98;i++){
       let x=(rnd()-.5)*17,z=(rnd()-.5)*17;const y=portHeight(x,z);
       if(y<-2.56||Math.abs(x)<1.2&&z>4.7)continue;
       if(i%3===0)fernTuft(base,x,y,z,.55+rnd()*.44);
       else if(i%3===1)sculptedRock(base,sandstone,x,y+.07,z,.18+rnd()*.32,.10+rnd()*.15,.20+rnd()*.25);
       else grass(base,x,y,z,.7+rnd()*.37,i%5===0);
    }
    // Stone harbor breakwaters, mooring posts and rope runs on low jetties.
    for(const side of [-1,1]){
      for(let i=0;i<9;i++){
        const x=side*(5.9+.20*Math.cos(i*.6)),z=-4.9+i*1.12;
        B(base,sandstone,x,-2.48,z,.90,.42,1.09);B(base,ivory,x,-2.22,z,.84,.11,1.05);
        if(i%2===0){
          C(base,bark,x,-1.99,z,.080,.42);C(base,brass,x,-1.77,z,.11,.075);
          if(i<8)line(base,bark,[x,-1.89,z],[side*(5.9+.20*Math.cos((i+2)*.6)),-1.89,z+2.24],.023);
        }
      }
    }
    function house(gp,x,y,z,w,d,h){
      B(gp,coral,x,y+h*.5,z,w,h,d);B(gp,ivory,x,y+.08,z,w+.12,.14,d+.12);
      B(gp,sandstone,x,y+h-.06,z,w+.12,.12,d+.10);
      const sh=new THREE.Shape();sh.moveTo(-w*.57,0);sh.lineTo(0,h*.38);sh.lineTo(w*.57,0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:d+.22,bevelEnabled:true,bevelSize:.045,bevelThickness:.04,bevelSegments:1,curveSegments:1});g.translate(0,0,-(d+.22)/2);M(gp,g,redRoof,x,y+h,z);
      B(gp,bark,x,y+.30,z+d*.5+.028,.28,.59,.053);arch(gp,x,y+.025,z+d*.5+.054,.49,.84,.11,ivory);
      for(const e of [-1,1]){
        B(gp,blue,x+e*w*.32,y+h*.58,z+d*.5+.03,.24,.33,.05);B(gp,ivory,x+e*w*.32,y+h*.42,z+d*.5+.072,.32,.055,.12);
        B(gp,brass,x+e*w*.32,y+h*.58,z+d*.5+.066,.033,.33,.045);
      }
      B(gp,bark,x+w*.27,y+h+.2,z-d*.24,.17,.50,.22);
    }
    for(const axis of ['x','z'])for(const side of [-1,1]){
      const gp=groups[axis+side];
      for(let i=0;i<5;i++){
        const p=-6.0+i*2.85,edge=side*(7.45+rnd()*.85),x=axis==='x'?edge:p,z=axis==='z'?edge:p;
        const y=portHeight(x,z);
        sculptedRock(gp,sandstone,x,y+.12,z,.86+rnd()*.6,.44+rnd()*.35,.9+rnd()*.3);
        if(i%2===0){
          house(gp,x,y+.15,z,.95+rnd()*.25,1.0,1.15+rnd()*.45);
          B(gp,ivory,x,y+.06,z,1.58,.12,1.6);
          for(let j=0;j<4;j++)B(gp,sandstone,x+(axis==='x'?-.28*side*j:0),y+.025,z+(axis==='z'?-.28*side*j:0),.55,.058,.64);
        }else tree(gp,x,y,z,.72+rnd()*.22,1);
        if(i%2===0)shrub(gp,x+.63,y,z+.53,.8);
      }
    }
    for(const [x,z] of [[-4.7,3.8],[4.7,3.8],[-5.0,-4.4],[4.9,-4.4]])lamp(base,x,-2.29,z,.85);
  }
  const stats={originalMeshes:0,batches:0,triangles:0};
  for(const child of root.children){const a=batchStaticArt(child,child.name);for(const key of Object.keys(stats))stats[key]+=a[key];}
  root.userData.artStats=stats;
  const update=()=>{const v=ctx?.getViewIndex?.()??0;if(v<0)return;const sx=[1,-1,-1,1][v%4],sz=[1,1,-1,-1][v%4];for(const {gp,axis,sign} of rim)gp.visible=sign!==(axis==='x'?sx:sz);};
  builder.animators.push(update);update();
  // A few animated fireflies only in the forest; no shadow maps, postprocess
  // or heavy particle system. They never overlap the dedicated puzzle pickers.
  if(act===1){
    const p=new Float32Array(72*3),rest=[];
    for(let i=0;i<72;i++){const x=(rnd()-.5)*13,z=(rnd()-.5)*13;rest.push([x,forestHeight(x,z)+.42+rnd()*1.65,z,rnd()*6.28]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));
    const lights=new THREE.Points(g,new THREE.PointsMaterial({color:0xffdf95,size:.035,transparent:true,opacity:.78,depthWrite:false,sizeAttenuation:true}));lights.frustumCulled=false;root.add(lights);
    builder.animators.push(t=>{for(let i=0;i<rest.length;i++){const [x,y,z,a]=rest[i];p[i*3]=x+.13*Math.sin(t*.5+a);p[i*3+1]=y+.12*Math.sin(t*.9+a);p[i*3+2]=z+.19*Math.cos(t*.4+a);}g.attributes.position.needsUpdate=true;});
  }
  return root;
}
