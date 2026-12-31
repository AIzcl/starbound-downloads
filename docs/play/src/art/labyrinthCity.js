// Chapter V, original architectural design. Only visual geometry is authored;
// no node, collision surface, mechanism handle or route is introduced here.
import { makePalette } from '../core/materials.js';
import { batchStaticArt } from './staticBatch.js';

export function buildLabyrinthCity(builder,host,act,ctx){
 const root=new THREE.Group();root.name='LabyrinthCity_'+act;
 root.userData.noFrame=true;root.userData.pickDisabled=true;host.add(root);
 const p=(hex,top,lit,shade,core,organic=.06)=>makePalette(hex,{top,lit,shade,core,organic,plain:true,refined:true,aoStrength:.16});
 const cream=p(0xdac7a3,0xf2e3bc,0xe4d1ad,0xb9a58a,0x897f73,.14);
 const light=p(0xcbbf9f,0xf3ebce,0xdbd1b6,0xad9e85,0x7b7167,.12);
 const clay=p(0xbc8c73,0xe6b697,0xca9a82,0x926f65,0x705a5f,.15);
 const brick=p(0x8d6c5e,0xcf9a78,0xa87d66,0x705950,0x55494c,.25);
 const moss=p(0x748a6e,0xb9c59a,0x91a27d,0x5a7564,0x466057,.28);
 const leaf=p(0x869a66,0xc9d49a,0x9dae78,0x62815f,0x4b6256,.25);
 const shrub=p(0x567d70,0x9ab9a1,0x7d9f8b,0x4c746d,0x385b58,.25);
 const brass=p(0xa38754,0xe6cf96,0xbca16a,0x836c4c,0x61543f);
 const enamel=p(0x357877,0x86b8aa,0x569690,0x385e64,0x25494e,.03);
 const patina=p(0x567d82,0x9bb5b3,0x76999d,0x496871,0x354c57,.15);
 const basalt=p(0x404f58,0x7e8e91,0x5d7078,0x3b5059,0x2b3a43,.18);
 const charcoal=p(0x435661,0x7b9399,0x59747e,0x364e58,0x253d46,.04);
 const rose=p(0xcca69a,0xf3d9ac,0xdebaa3,0xad8c83,0x8b6c69);
 const glow=new THREE.MeshBasicMaterial({color:0xfbe1a0});
 const mint=new THREE.MeshBasicMaterial({color:0xafedcc});
 const box=new THREE.BoxGeometry(1,1,1),round=new THREE.CylinderGeometry(1,1,1,20),cone=new THREE.CylinderGeometry(.25,1,1,12),ico=new THREE.IcosahedronGeometry(1,1),low=new THREE.DodecahedronGeometry(1,0),sphere=new THREE.SphereGeometry(1,16,10);
 let seed=8405+act*56;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 function m(parent,g,mat,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(g,mat.material||mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 const b=(g,p,x,y,z,w,h,d)=>m(g,box,p,x,y,z,w,h,d);
 const c=(g,p,x,y,z,r,h)=>m(g,round,p,x,y,z,r,h,r);
 const base=new THREE.Group();base.name='Continuous floor and foundation';root.add(base);
 const ground=act===1?p(0xa8a98b,0xbfc1a2,0xa7ac90,0x909883,0x788475,.55):p(0x44555c,0x52676b,0x46595e,0x364951,0x2b4145,.12);
 const groundPlane=new THREE.PlaneGeometry(110,110).rotateX(-Math.PI/2);
 m(base,groundPlane,ground,act===1?3.3:6.1,act===1?-3.585:-3.385,-1.2);

 function slab(parent,points,y,h,mat){const s=new THREE.Shape();for(let i=0;i<points.length;i++){const [x,z]=points[i];i?s.lineTo(x,-z):s.moveTo(x,-z);}s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.095,bevelThickness:.075,bevelSegments:1,curveSegments:1});geo.rotateX(-Math.PI/2);return m(parent,geo,mat,0,y,0);}
 function lightArch({span,spring,thick,depth,pal}){
   const inner=Math.max(.08,span*.5-thick*.5),outer=span*.5+thick*.5;
   const s=new THREE.Shape();s.moveTo(-outer,0);s.lineTo(-outer,spring);
   for(let j=0;j<=14;j++){let a=Math.PI-j*Math.PI/14;s.lineTo(Math.cos(a)*outer,spring+Math.sin(a)*outer);}
   s.lineTo(outer,0);s.lineTo(inner,0);s.lineTo(inner,spring);
   for(let j=0;j<=14;j++){let a=j*Math.PI/14;s.lineTo(Math.cos(a)*inner,spring+Math.sin(a)*inner);}
   s.lineTo(-inner,0);s.closePath();
   const bevel=Math.min(.025,thick*.21,depth*.15);
   const geo=new THREE.ExtrudeGeometry(s,{depth:depth-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:1});
   geo.translate(0,0,-depth*.5+bevel);return new THREE.Mesh(geo,pal.material);
 }
 function line(parent,p,x1,z1,x2,z2,y,width=.028){const dx=x2-x1,dz=z2-z1,o=b(parent,p,(x1+x2)*.5,y,(z1+z2)*.5,Math.hypot(dx,dz),.022,width);o.rotation.y=-Math.atan2(dz,dx);return o;}
 function torus(parent,p,x,y,z,r,t,axis='y',sides=64){const g=new THREE.TorusGeometry(r,t,6,sides);if(axis==='y')g.rotateX(-Math.PI/2);if(axis==='x')g.rotateY(Math.PI/2);return m(parent,g,p,x,y,z);}
 function plant(parent,x,y,z,s=1,flower=false){
   for(let i=0;i<5;i++){const a=i*2.4;const o=m(parent,ico,i%3===0?leaf:shrub,x+Math.cos(a)*.17*s,y+.19*s,z+Math.sin(a)*.17*s,.15*s,.30*s,.15*s);o.rotation.z=Math.sin(a)*.45;o.rotation.y=a;
     if(flower&&i%2===0)m(parent,ico,rose,x+Math.cos(a)*.24*s,y+.42*s,z+Math.sin(a)*.24*s,.085*s,.06*s,.085*s);}
 }
 function branch(parent,x,y,z,dx,dy,dz,r,pal){const v=new THREE.Vector3(dx,dy,dz);const o=m(parent,round,pal,x+dx*.5,y+dy*.5,z+dz*.5,r,v.length(),r);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());}
 function tree(parent,x,y,z,s){
   const h=1.55*s;branch(parent,x,y,z,0,h,.1*s,.085*s,brick);
   for(let j=0;j<6;j++){let a=j*Math.PI*2/6+rnd()*.4,dx=Math.cos(a)*.45*s,dz=Math.sin(a)*.45*s,dy=(.55+rnd()*.40)*s;branch(parent,x,y+h*.55,z,dx,dy,dz,.042*s,brick);
   m(parent,ico,j%2?leaf:moss,x+dx,y+h*.55+dy,z+dz,.45*s,.50*s,.40*s);}
   m(parent,ico,leaf,x-.05*s,y+h+.44*s,z+.08*s,.5*s,.53*s,.46*s);
 }
 function lamp(parent,x,y,z,s=1){
   c(parent,brick,x,y+.10*s,z,.20*s,.20*s);c(parent,brass,x,y+.36*s,z,.076*s,.36*s);
   c(parent,brass,x,y+.58*s,z,.16*s,.07*s);m(parent,round,glow,x,y+.78*s,z,.11*s,.30*s,.11*s);
   for(let j=0;j<6;j++){let a=j*Math.PI/3;c(parent,brass,x+Math.cos(a)*.13*s,y+.78*s,z+Math.sin(a)*.13*s,.012*s,.30*s)}
   m(parent,cone,brass,x,y+1.00*s,z,.19*s,.16*s,.19*s);
 }
 // Raised stone altar plinths make the extant puzzle towers feel integrated.
 function course(parent,x,z,w,d,y){
   b(parent,brick,x,y-.31,z,w+.30,.50,d+.30);
   b(parent,clay,x,y-.11,z,w+.12,.15,d+.12);
   b(parent,cream,x,y,z,w,.10,d);
 }
 // A true garden courtyard floor: large irregular terrain boundary with stone
 // paving, geometric inlay, planters and three connected lower terraces.
 if(act===1){
   const cp=[[-5.5,6.8],[-5.9,4.6],[-5.3,1.0],[-6.0,-2.8],[-5.3,-6.5],[-4.7,-9.4],[-1.6,-10.5],[4.0,-10.8],[9.7,-9.8],[12.7,-8.4],[13.1,-6.0],[12.3,-2.9],[13.0,1.8],[12.8,5.5],[11.6,7.1],[6.8,7.8],[2.1,7.1],[-2.1,7.5]];
   slab(base,cp,-4.30,.79,brick);slab(base,cp,-3.57,.18,cream);
   // Paver grid deliberately low contrast, avoiding luminous control markers.
   for(let x=-4.25;x<=11.25;x+=1.25)for(let z=-8.4;z<=5.6;z+=1.25){
      const off=(Math.floor((z+9)/1.25)%2)*.12;
      b(base,(Math.round(x+z)%5===0)?light:cream,x+off,-3.36,z,1.19,.048,1.19);
   }
   for(const [x,z,w,d,y] of [[0,2.65,4.2,2.4,-2.70],[1.7,-3.0,5.3,2.9,-2.78],[7.6,-5.1,4.0,5.3,-2.82],[-1.8,-5.0,2.5,3.7,-2.78]])course(base,x,z,w,d,y);
   // Narrow stripe and inset triangular mosaic on the edges of the terraces.
   for(const [x,z,w,d,y] of [[0,2.65,4.2,2.4,-2.646],[1.7,-3,5.3,2.9,-2.726],[7.6,-5.1,4,5.3,-2.766],[-1.8,-5,2.5,3.7,-2.726]]){
     for(let side of [-1,1]){line(base,enamel,x-w*.47,z+side*d*.43,x+w*.47,z+side*d*.43,y,.055);for(let j=0;j<Math.floor(w/.39);j++){const o=b(base,clay,x-w*.44+j*.39,y,z+side*d*.34,.10,.022,.10);o.rotation.y=Math.PI/4;}}
   }
   // Garden court planted terraces. Trees are low, set outside all puzzle paths.
   for(const [x,z,s] of [[-4.25,3.4,1.0],[-4.4,-2.0,.90],[-3.9,-7.1,1.0],[10.7,-7.2,.82],[11.1,0,1],[-.3,6.0,.6],[8.9,6.1,.7]]){
      b(base,brick,x,-3.17,z,1.42,.31,1.42);b(base,clay,x,-2.99,z,1.50,.11,1.50);b(base,moss,x,-2.925,z,1.30,.045,1.30);
      tree(base,x,-2.89,z,s);for(let j=0;j<5;j++){let a=j*1.256;plant(base,x+.52*Math.cos(a),-2.9,z+.52*Math.sin(a),.65,j%2===0);}
   }
   for(const [x,z] of [[-2.8,5.4],[3.5,5.1],[6.3,5.4],[10.7,3.7],[-3.5,-3.6],[9.9,-8.4]])lamp(base,x,-3.28,z,.75);
   // Native hillside and low rural boundaries beyond the city's walls:
   // a path joins the courtyard into a larger surrounding landscape.
   for(const [x,z,w,d] of [[2.5,10.0,2.6,7.8],[-8.6,-.8,5.8,1.55],[15.6,-4.0,6.9,1.7]])b(base,light,x,-3.54,z,w,.028,d);
   for(let j=0;j<40;j++){
      const side=j%4,t=rnd(),x=side===0?-7.9-rnd()*4.0:side===1?14.2+rnd()*4.5:-5+t*18,z=side===2?-12-rnd()*3.1:side===3?9.4+rnd()*4.0:-8+t*14;
      m(base,low,j%3?moss:shrub,x,-3.53,z,.30+rnd()*.65,.08+rnd()*.27,.25+rnd()*.5);
      if(j%5===0)tree(base,x,-3.53,z,.78+rnd()*.35);
   }
   // A small ornamental bronze fountain sits outside the compass ring.
   const fx=10.55,fz=5.25;
   c(base,brick,fx,-3.19,fz,1.02,.27);c(base,cream,fx,-3.06,fz,.94,.16);c(base,enamel,fx,-2.965,fz,.83,.045);
   torus(base,cream,fx,-2.92,fz,.9,.085);c(base,light,fx,-2.76,fz,.28,.39);c(base,patina,fx,-2.53,fz,.42,.12);m(base,sphere,mint,fx,-2.43,fz,.16,.095,.16);
 }else{
   // Fully grounded clockwork chamber. One continuous deep slate floor,
   // a copper meridian, quadrants of stone, and a surrounding chamber wall.
   const outline=[[-6.0,-6.5],[-2.3,-10.0],[10,-10.0],[18.5,-5.8],[19.0,3.6],[14.8,8.4],[0,8.4],[-6,4.9]];
   slab(base,outline,-4.36,.85,basalt);slab(base,outline,-3.52,.19,charcoal);
   for(let x=-4.9;x<=16.5;x+=1.64)for(let z=-8.0;z<=6.4;z+=1.64){
     if((x<-3.2&&Math.abs(z)>5.3)||(x>15&&Math.abs(z)>4.0))continue;
     b(base,(Math.floor((x+z)*2)%3===0)?patina:charcoal,x,-3.29,z,1.59,.048,1.59);
   }
   const cx=4.4,cz=-1.0;
   for(const [r,col,t] of [[2.25,enamel,.045],[2.41,brass,.035],[4.88,patina,.06],[5.03,brass,.043],[7.12,brass,.035],[7.24,patina,.05]])torus(base,col,cx,-3.24,cz,r,t);
   for(let i=0;i<16;i++){
     const a=i*Math.PI/8,bx=cx+Math.cos(a)*6.55,bz=cz+Math.sin(a)*6.55,ex=cx+Math.cos(a)*7.0,ez=cz+Math.sin(a)*7.0;
     line(base,brass,bx,bz,ex,ez,-3.23,.08);
     if(i%2===0){const k=b(base,patina,cx+Math.cos(a)*5.9,-3.225,cz+Math.sin(a)*5.9,.27,.03,.27);k.rotation.y=-a+Math.PI/4;}
   }
   // Plinths avoid the functional gear train at x≈3.75 and the rotating
   // walkable paths: they're low foundations, not auxiliary walk surfaces.
   for(const [x,z,w,d,y] of [[.0,2.0,3.3,2.4,-2.72],[3.1,-5.1,2.9,2.3,-2.73],[10.0,-3.9,4,2.65,-2.76],[13.4,-1.4,3.4,3.2,-2.76]])course(base,x,z,w,d,y);
   // Vault's copper plumbing is confined below the playable deck.
   const tubeGeo=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),24,r,8,false);
   for(const pts of [[[-2.0,-2.7,2.2],[-2.0,-2.7,-2.9],[-2.0,-2.7,-5.9],[2.8,-2.7,-6.1]],[[6.6,-2.7,-5.8],[6.6,-2.7,2.9],[8.8,-2.7,3.8],[12.1,-2.7,3.8]]]){
     m(base,tubeGeo(pts,.075),brass,0,0,0);
     for(const q of pts)c(base,patina,q[0],q[1],q[2],.15,.19);
   }
   for(const [x,z] of [[-3.9,3],[0,5.7],[9.6,5.7],[16.3,2.8],[15.9,-5.6],[-3.8,-5.2]])lamp(base,x,-3.19,z,.96);
 }
 const walls=[];
 // Four exterior wall runs; only the back two appear per view. Unlike a
 // painted backdrop these are constructed 3D arcade runs with true openings.
 const bounds=act===1?{left:-5.1,right:12.25,near:6.35,far:-9.45}:{left:-5.1,right:17.2,near:7.25,far:-8.8};
 function wall(axis,sign){
   const gp=new THREE.Group();gp.name='Cutaway wall '+axis+sign;gp.userData.noFrame=true;root.add(gp);walls.push({gp,axis,sign});
   const row=new THREE.Group();gp.add(row);const y0=act===1?-3.33:-3.25;
   const extent=axis==='x'?[bounds.far,bounds.near]:[bounds.left,bounds.right],mid=(extent[0]+extent[1])/2;
   if(axis==='x'){row.position.set(sign<0?bounds.left:bounds.right,y0,mid);row.rotation.y=sign<0?Math.PI/2:-Math.PI/2;}
   else{row.position.set(mid,y0,sign<0?bounds.far:bounds.near);row.rotation.y=sign<0?0:Math.PI;}
   const w=extent[1]-extent[0],n=Math.max(4,Math.floor(w/2.65)),spacing=w/n;
   const stone=act===1?cream:patina,shade=act===1?clay:basalt,trim=act===1?brick:brass;
   const spring=act===1?1.47:2.55,span=spacing-.51,top=spring+span*.5+.19;
   if(act===2){
     b(row,basalt,0,(top+.65)*.5,-.52,w+.40,top+.65,.46);
     b(row,charcoal,0,top+.42,-.46,w+.65,.24,.69);
     b(row,patina,0,top+.68,-.46,w+.65,.15,.60);
     for(let k=0;k<3;k++)b(row,patina,0,.46+k*.44,-.28,w+.32,.045,.10);
   }
   b(row,shade,0,.17,0,w+.38,.32,.83);
   b(row,trim,0,.36,0,w+.4,.10,.88);
   for(let i=0;i<n;i++){
     const x=(i-(n-1)*.5)*spacing;
     const a=lightArch({span,spring,thick:.30,depth:.62,pal:stone});a.position.x=x;row.add(a);
     // Architectural moldings and small decorative segment seams.
     const rim=lightArch({span:span+.08,spring,thick:.070,depth:.73,pal:trim});rim.position.x=x;row.add(rim);
     for(let j=0;j<=8;j++){const th=j*Math.PI/8,rad=span*.50;const s=b(row,trim,x+Math.cos(th)*rad,spring+Math.sin(th)*rad,.38,.014,.26,.023);s.rotation.z=th-Math.PI/2;}
     b(row,trim,x,spring+span*.50-.015,.39,.20,.28,.08);
     // Architectural presence without full obstruction: thin low infill, with
     // the upper part of the arch genuinely empty.
     b(row,shade,x,.66,-.09,span-.36,.62,.37);
     b(row,stone,x,1.00,-.09,span-.24,.10,.43);
     if(act===1&&i%2===0){for(let j=0;j<4;j++)plant(row,x-.44+j*.28,.1,.62,.6,true);}
     if(act===2&&i%2===0){
       // Recessed warm glass with leaded mullions, behind the actual stone arch.
       const g=new THREE.Shape();const rr=span*.5-.23;
       g.moveTo(-rr,.15);g.lineTo(-rr,spring);g.absarc(0,spring,rr,Math.PI,0,true);g.lineTo(rr,.15);g.closePath();
       // All glazing shares a material below; the recess is set in the wall
       // and largely shaded, with the original gameplay unchanged.
       const panel=new THREE.Mesh(new THREE.ShapeGeometry(g,12),enamel.material);panel.position.set(x,0,-.26);row.add(panel);
       b(row,brass,x,1.75,-.235,.048,2.85,.041);
       for(let j=0;j<3;j++)b(row,brass,x,1.20+j*.48,-.235,span-.60,.032,.035);
       const sun=m(row,sphere,mint,x,spring+.29,-.218,.12,.12,.037);
     }
     if(act===2&&i%2===1){
       const y=spring+.25;
       // Clockwork plaque facing the playable chamber: engraved rim and hands.
       const dial=m(row,round,basalt,x,y,.075,.55,.14,.55);dial.rotation.x=Math.PI/2;
       torus(row,brass,x,y,.157,.50,.027,'z',32);
       for(let k=0;k<12;k++){const a=k*Math.PI/6,ux=x+Math.cos(a)*.40,uy=y+Math.sin(a)*.40;const mark=b(row,brass,ux,uy,.171,.095,.026,.018);mark.rotation.z=a;}
       for(const [angle,len] of [[.68,.33],[-1.30,.24]]){const hand=b(row,cream,x+Math.cos(angle)*len*.5,y+Math.sin(angle)*len*.5,.178,len,.033,.020);hand.rotation.z=angle;}
       m(row,sphere,glow,x,y,.20,.06,.06,.045);
     }
   }
   for(let j=0;j<=n;j++){
     const x=(j-n*.5)*spacing;
     b(row,trim,x,.23,0,.50,.45,.91);
     b(row,stone,x,spring*.50+.15,0,.31,spring-.18,.68);
     b(row,trim,x,spring-.02,0,.49,.13,.85);
     if(act===1&&j%3===0){b(row,shade,x,top+.16,0,.61,.34,.86);m(row,cone,clay,x,top+.56,0,.49,.55,.49);}
   }
   b(row,shade,0,top+.03,0,w+.48,.17,.79);
   b(row,stone,0,top+.18,0,w+.65,.16,.92);
   if(act===2){
     // A segmented overhead rib, rather than a roof that would hide controls.
     for(let j=0;j<n;j++){
       const x=(j-(n-1)*.5)*spacing;
       const s=m(row,box,brass,x,top+.28,0,.31,.11,1.15);
       b(row,charcoal,x,top+.48,-.03,.56,.34,.67);
     }
   }
   gp.userData.artStats=batchStaticArt(gp,'Labyrinth arcade');
 }
 wall('x',-1);wall('x',1);wall('z',-1);wall('z',1);
 base.userData.artStats=batchStaticArt(base,'Labyrinth foundations');
 const stats=[base,...walls.map(w=>w.gp)].map(g=>g.userData.artStats);
 root.userData.artStats=stats.reduce((a,s)=>({originalMeshes:a.originalMeshes+s.originalMeshes,batches:a.batches+s.batches,triangles:a.triangles+s.triangles}),{originalMeshes:0,batches:0,triangles:0});
 const update=()=>{const v=ctx?.getViewIndex?.()??0;if(v<0)return;const sx=[1,-1,-1,1][v%4],sz=[1,1,-1,-1][v%4];for(const w of walls)w.gp.visible=w.sign!==(w.axis==='x'?sx:sz);};
 update();builder.animators.push(update);
 return root;
}
