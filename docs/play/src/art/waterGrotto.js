// Original chapter III environment: a flooded mineral cavern, not a collection
// of floating slabs. Non-interactive art intentionally stays below puzzle decks.
// The cutaway selectively reveals rear rock walls; the route graph is untouched.
import { makePalette } from '../core/materials.js';
import { waterfallRibbon } from '../core/props.js';
import { batchStaticArt } from './staticBatch.js';

export function buildWaterGrotto(b,ctx){
 const root=new THREE.Group();root.name='WaterGrotto';root.userData.noFrame=true;root.userData.pickDisabled=true;b.group.add(root);
 const pal=(col,top,lit,shade,core,organic=.7)=>makePalette(col,{top,lit,shade,core,plain:true,refined:true,organic,aoStrength:.22});
 const basalt=pal(0x273c43,0x617f78,0x3e585b,0x283e4a,0x1e2e3d);
 const shale=pal(0x405b62,0x819894,0x526e74,0x304953,0x233644);
 const limestone=pal(0x648577,0x9cae91,0x7b9687,0x4c6b66,0x344e51);
 const moss=pal(0x5a8e7c,0xb0d29f,0x7bad8b,0x386b68,0x344d51,1);
 const stem=pal(0x71a392,0xb6c9a8,0x8baaa0,0x466d74,0x395558,.4);
 const cap=pal(0x6ac4c2,0xc8f0d7,0x94dcd2,0x478d9a,0x3b6678,.15);
 const rose=pal(0xc8a1c9,0xffe4df,0xd8acca,0x9378b0,0x61547e,.10);
 const crystal=new THREE.MeshBasicMaterial({color:0x8ee4de});
 const crystal2=new THREE.MeshBasicMaterial({color:0xa5c8ff});
 const warm=new THREE.MeshBasicMaterial({color:0xffdc97});
 const box=new THREE.BoxGeometry(1,1,1),oct=new THREE.IcosahedronGeometry(1,0),rock=new THREE.DodecahedronGeometry(1,0),cyl=new THREE.CylinderGeometry(.6,1,1,9),capGeo=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2);
 let seed=12435;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const add=(parent,g,mat,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(g,mat.material||mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;};
 function bank(points,y,h,mat=basalt,parent=root){
   const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
   const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:.16,bevelSize:.19,bevelSegments:1,curveSegments:1});
   g.rotateX(-Math.PI/2);return add(parent,g,mat,0,y,0);
 }
 function tuft(parent,x,y,z,scale=1){
  for(let i=0;i<5;i++){
   const o=add(parent,oct,moss,x+(rnd()-.5)*.33*scale,y+.10*scale,z+(rnd()-.5)*.35*scale,.10*scale,(.20+rnd()*.23)*scale,.065*scale);o.rotation.set((rnd()-.5)*1.1,rnd()*6,(rnd()-.5)*.9);
  }
 }
 function fungi(parent,x,y,z,s){
  const h=(.46+rnd()*.35)*s, r=(.23+rnd()*.12)*s;
  const q=add(parent,cyl,stem,x,y+h*.5,z,.055*s,h,.055*s);q.rotation.z=(rnd()-.5)*.23;
  add(parent,capGeo,rnd()<.55?cap:rose,x,y+h,z,r,.16*s,r);
  add(parent,cyl,limestone,x,y+h-.018,z,r*.76,.025*s,r*.76);
  for(let i=0;i<5;i++){let a=rnd()*Math.PI*2;add(parent,oct,warm,x+Math.cos(a)*r*.63,y+h+.11*s,z+Math.sin(a)*r*.63,.029*s,.021*s,.029*s);}
 }
 function gems(parent,x,y,z,s){
   for(let j=0;j<4;j++){
     const a=j*1.57+rnd()*.5,o=add(parent,oct,j===0?crystal2:crystal,x+Math.cos(a)*.16*s,y+.32*s,z+Math.sin(a)*.16*s,.11*s,(.30+rnd()*.26)*s,.11*s);o.rotation.set(.15*Math.sin(a),a,.27*Math.cos(a));
   }
 }
 // Four continuous overlapping shores frame one central water basin. Broad
 // contours and layered lips are irregular, intentionally non-grid aligned.
 const shores=[
  [[-8,-10],[-4,-10],[-3.5,-7],[-4.7,-5.6],[-3.4,-4.2],[-4.4,-2],[-3.0,-.1],[-3.55,2.0],[-4.8,4.1],[-3.9,6.6],[-7.5,8.5],[-9,7]],
  [[-8,-10],[13,-10],[12.8,-7.0],[9.5,-7.2],[7,-6.1],[4.6,-7.1],[2.0,-6.8],[-.3,-6.1],[-3.5,-7.0],[-5.2,-6.0],[-8,-6.7]],
  [[13,-8],[15,9],[9.45,8.2],[9.5,5.7],[10.3,3.6],[9.2,1.0],[10,-1.2],[9.1,-3.4],[9.8,-5.5],[10.5,-7.8]],
  [[-8,8.5],[-5,5.6],[-2.5,5.7],[-.4,5.3],[1.4,6.2],[3.7,5.5],[5.6,6.3],[8.7,5.7],[10.2,7.2],[13,9],[9,11],[-6,11]]
 ];
 for(const points of shores){bank(points,-4.5,2.68,basalt);bank(points,-2.13,.39,shale);bank(points,-1.78,.18,limestone);}
 // Foundation apron connects palace to cavern shores under the waterline.
 bank([[-4.4,-3.8],[-.6,-3.1],[.9,-2.4],[2.3,-1.3],[3.4,-2.7],[5.9,-4.3],[8.5,-4.25],[10.7,-6.2],[10.3,-7.5],[4,-8],[-3.7,-6.5]],-4.15,1.9,shale);
 // Small moss pads and mineral ledges: never fill the mechanism travel lanes.
 const pads=[[-4.8,-3.4],[-5.4,1.3],[-5.5,4.9],[-1.8,-7.5],[3.7,-7.6],[7.5,-7.3],[10.7,-3.1],[10.5,1.6],[10.8,5.1],[6.8,7.2],[.3,7.0],[-2.7,6.9]];
 for(const [x,z] of pads){
   const s=.62+rnd()*.55, y=-1.61;
   add(root,rock,moss,x,y-.04,z,s,.18,s*.7);
   for(let k=0;k<4;k++)tuft(root,x+(rnd()-.5)*s,y,z+(rnd()-.5)*s,.7+rnd()*.4);
   for(let k=0;k<3;k++)fungi(root,x+(rnd()-.5)*s,y,z+(rnd()-.5)*s,.6+rnd()*.65);
   gems(root,x+.25,y,z-.25,.76+rnd()*.5);
 }
 // Fine shoreline clusters make the bank read as moss rather than a flat slab.
 for(let i=0;i<52;i++){
   const side=i%4, u=rnd(),x=side===0?-5.65+rnd()*.65:side===1?10.65+rnd()*.65:-3.5+u*12.2;
   const z=side===2?-7.6+rnd()*.45:side===3?7.25+rnd()*.5:-5.6+u*11.9;
   add(root,rock,i%3===0?shale:moss,x,-1.56,z,.16+rnd()*.28,.08+rnd()*.10,.15+rnd()*.28);
   if(i%2===0)tuft(root,x,-1.52,z,.48+rnd()*.32);
 }
 // Terraced polygonal rock towers at the outer edge. The cutaway leaves only
 // the two rear walls visible in each settled view, keeping all controls clear.
 const walls=[];
 function wall(axis,sign){
   const g=new THREE.Group();g.name='GrottoWall_'+axis+sign;g.userData.noFrame=true;root.add(g);walls.push({g,axis,sign});
   const edge=axis==='x'?(sign<0?-6.2:12.0):(sign<0?-8.5:8.1);
   for(let i=0;i<10;i++){
     const along=(axis==='x'?-7.6:-4.8)+i*1.92;
     const x=axis==='x'?edge+(rnd()-.5)*1.1:along,z=axis==='z'?edge+(rnd()-.5)*1.1:along;
     const h=2.6+rnd()*3.0;
     const o=add(g,rock,i%2?basalt:shale,x,-1.55+h*.38,z,1.05+rnd()*.45,h*.63,1.08+rnd()*.55);o.rotation.y=rnd()*6.28;
     // Angular strata overlap the central rock masses at three heights.
     for(let k=0;k<3;k++){const r=1.4-k*.19+rnd()*.18;const ledge=add(g,rock,k===0?limestone:shale,x+(rnd()-.5)*.45,-1.06+k*h*.23,z+(rnd()-.5)*.40,r,.24+rnd()*.22,r*.85);ledge.rotation.y=rnd()*6;}
     add(g,rock,moss,x,-.73+rnd()*.3,z,1.08,.13,1.2);
     if(i%2===0){gems(g,x+(axis==='x'?-sign*.8:.15),-1.5,z+(axis==='z'?-sign*.8:.15),1.6);}
   }
   // Distinct basal colonnade silhouette / curved cave ceiling fragments.
   g.userData.artStats=batchStaticArt(g,'Cavern mineral wall');
   // Two falling water curtains, each animated via the real game clock, at
   // rear shore rather than across a playable route.
   const along=axis==='x'?-3.8:1.25;
   const fall=waterfallRibbon({height:3.1,width:.34,color:0x8fc8c2,foam:0xcdf0db});
   fall.position.set(axis==='x'?edge-sign*1.13:along,1.5,axis==='z'?edge-sign*1.13:along);
   fall.rotation.y=axis==='x'?Math.PI/2:0;fall.userData.noFrame=true;g.add(fall);
   const wf=fall.userData.waterfall;
   b.animators.push(t=>{for(const {mesh,phase} of wf.bands)mesh.position.y=-.17-((t*.48+phase)%1)*(wf.height-.35);wf.ripple.scale.setScalar(1+((t*.35)%1)*.55);});
   // Soft translucent shafts are an atmospheric effect, not collision geometry.
   const shaftMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
     uniforms:{tone:{value:new THREE.Color(0xb0e8dc)}},
     vertexShader:'varying vec3 vP; void main(){vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'uniform vec3 tone; varying vec3 vP; void main(){float k=clamp(1.-abs(vP.y)/3.,0.,1.); float a=0.045*pow(k,1.6);gl_FragColor=vec4(tone,a);}'});
   const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.26,1.15,6,18,1,true),shaftMat);
   shaft.position.set(axis==='x'?edge-sign*1.3:along+.72,1.6,axis==='z'?edge-sign*1.3:along+1.1);
   shaft.rotation.z=axis==='x'?-sign*.12:.14;shaft.userData.noFrame=true;shaft.renderOrder=4;g.add(shaft);
 }
 wall('x',-1);wall('x',1);wall('z',-1);wall('z',1);
 // Merge shore detail separately so visibility can still be changed for walls.
 const ground=new THREE.Group();ground.name='CavernShore';
 for(const child of [...root.children])if(!walls.some(w=>w.g===child))ground.add(child);
 root.add(ground);const stats=batchStaticArt(ground,'Cavern basin');
 root.userData.artStats={originalMeshes:stats.originalMeshes+walls.reduce((n,w)=>n+w.g.userData.artStats.originalMeshes,0),batches:stats.batches+walls.reduce((n,w)=>n+w.g.userData.artStats.batches,0),triangles:stats.triangles+walls.reduce((n,w)=>n+w.g.userData.artStats.triangles,0)};
 const update=()=>{const view=ctx?.getViewIndex?.()??0;if(view<0)return;const sx=[1,-1,-1,1][view%4],sz=[1,1,-1,-1][view%4];for(const w of walls)w.g.visible=w.sign!== (w.axis==='x'?sx:sz);};
 update();b.animators.push(update);
 return root;
}
