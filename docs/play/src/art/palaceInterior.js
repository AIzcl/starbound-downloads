// Original three-storey palace. Rooms are continuous slabs; walk nodes are
// invisible. Architectural meshes are grouped by floor for local cutaway.
import {batchStaticArt} from './staticBatch.js';
import {buildPalaceGrounds} from './palaceGrounds.js';
const P=Math.PI;
export function buildPalaceInterior(b,layers,slabs,stairs){
 const root=new THREE.Group();root.name='Palace of Unsent Letters';root.userData.pickDisabled=true;root.userData.noFrame=true;b.group.add(root);
 const mat=(c,r=.85,m=0,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:e?.65:0});
 const ivory=mat(0xe3d4bc),limestone=mat(0xc6b6a0),deep=mat(0x24535d),teal=mat(0x487d7b),rose=mat(0xb57475),bronze=mat(0xcba56a,.42,.35),cream=mat(0xffe1af),wood=mat(0x624b43),ink=mat(0x3a5059),glass=mat(0x3c858a,.4,0,0x346f78),glow=mat(0xffdf9d,.5,0,0xffc875),paper=mat(0xf9dfbd),leaf=mat(0x678e6d),leaf2=mat(0x99a27a);
 const light=new THREE.HemisphereLight(0xe4eee6,0x394c51,.62);root.add(light);
 const sun=new THREE.DirectionalLight(0xffdbb0,.86);sun.position.set(-7,12,8);root.add(sun);
 const bounce=new THREE.DirectionalLight(0xb8d9ee,.30);bounce.position.set(9,4,-12);root.add(bounce);
 const decor=layers.map((l,i)=>{const q=new THREE.Group();q.name='Carved elevations '+i;q.userData.pickDisabled=true;l.add(q);return q;});
 // Fine world-space limestone pigment, kept entirely procedural. The same
 // variation follows the continuous masonry across geometry batches.
 function stonePigment(m,scale,strength){
  m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 palaceWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\npalaceWorld=(modelMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 palaceWorld;\nfloat ph(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float pn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <color_fragment>', '#include <color_fragment>\nfloat pigment=pn(palaceWorld*'+scale.toFixed(2)+')*.62+pn(palaceWorld*17.)*.25+pn(palaceWorld*63.)*.13;diffuseColor.rgb*=1.-'+strength.toFixed(2)+'*.5+'+strength.toFixed(2)+'*pigment;');
  };
  m.customProgramCacheKey=()=> 'palace-stone-'+scale+'-'+strength;
 }
 stonePigment(ivory,2.2,.20);stonePigment(limestone,2.8,.25);stonePigment(wood,4.2,.32);stonePigment(deep,1.4,.16);
 const stained=[mat(0x558f97,.40,0,0x3d798d),mat(0xb8a281,.4,0,0x82694b),mat(0x9276a2,.42,0,0x604b79),mat(0x86b6ac,.44,0,0x496e6a)];
 const mural=mat(0x56777a,.68),darkWood=mat(0x3b3736),copper=mat(0xb78864,.50,.35);
 const floorGroups=layers.map(l=>{const q=new THREE.Group();q.userData.pickDisabled=true;l.add(q);return q;});
 const fx=layers.map(l=>{let q=new THREE.Group();q.userData.pickDisabled=true;q.userData.noFrame=true;l.add(q);return q;});
 function mesh(host,g,m,x,y,z){const q=new THREE.Mesh(g,m);q.position.set(x,y,z);host.add(q);return q;}
 const box=(host,m,x,y,z,w,h,d)=>mesh(host,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(host,m,x,y,z,r,h,r2=r,n=20)=>mesh(host,new THREE.CylinderGeometry(r,r2,h,n),m,x,y,z);
 function tor(host,m,x,y,z,r,t=.025,flat=false){const q=mesh(host,new THREE.TorusGeometry(r,t,6,r>.6?40:28),m,x,y,z);if(flat)q.rotation.x=-P/2;return q;}
 // Analytic stone veining with world-space grain; no texture download or
 // multi-megabyte images, and no seams between walk nodes.
 const floorMat=(base,vein)=>new THREE.ShaderMaterial({uniforms:{base:{value:new THREE.Color(base)},vein:{value:new THREE.Color(vein)}},vertexShader:'varying vec3 v;varying vec3 nrm;void main(){v=(modelMatrix*vec4(position,1.)).xyz;nrm=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',fragmentShader:'uniform vec3 base;uniform vec3 vein;varying vec3 v;varying vec3 nrm;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}void main(){vec2 p=v.xz;float a=sin(p.x*8.+p.y*3.+5.*n(p*.9)+1.3*n(p*4.));float f=pow(max(0.,1.-abs(a)),15.);float grain=n(p*73.);float light=.68+.32*max(0.,dot(normalize(nrm),normalize(vec3(-.5,1.,.6))));vec3 c=mix(base,vein,f*.24)*light*(.95+.09*grain);gl_FragColor=vec4(c,1.);}'});
 const floors={ivory:floorMat(0xe9d9be,0x9b9b9c),lobby:floorMat(0xe1d1b8,0x9b9289),teal:floorMat(0x9cc0b5,0x4b7e83),rose:floorMat(0xe3b9a3,0x995e67),audience:floorMat(0xb8d0c1,0x69918b),archive:floorMat(0xc5a1a0,0x867a80),gallery:floorMat(0xddcfaf,0x8c807a),observatory:floorMat(0xe3d9bc,0xbaa37e)};
 // Broad foundation actually contacts terrain; recessed channels sit under
 // the walkable chambers instead of floating between suspended blocks.
 box(layers[0],deep,0,-.61,.05,15.3,.56,13.7);
 box(layers[0],ink,0,-.29,.05,15.15,.18,13.52);
 box(layers[0],deep,0,-.18,.05,15.2,.045,13.56);
 const grounds=buildPalaceGrounds(root);
 for(const {f,x,z,w,d,style} of slabs){
  const y=f*3,host=floorGroups[f],de=decor[f];
  // One continuous floor volume per room; narrow concealed joints only at doors.
  box(host,floors[style],x,y-.115,z,w,.23,d);
  box(de,deep,x,y-.26,z,w,.065,d);
  box(de,bronze,x,y-.17,z,w+.02,.028,d+.02);
  if(w>=2&&d>=2){
   for(const a of [-1,1]){
    box(de,bronze,x+a*(w/2-.10),y+.009,z,.024,.012,d-.18);
    box(de,bronze,x,y+.009,z+a*(d/2-.10),w-.18,.012,.024);
    box(de,style==='rose'?rose:teal,x+a*(w/2-.20),y+.008,z,.065,.010,d-.40);
   }
  }
 }
 function column(host,x,y,z,h=2.4,r=.15){
  box(host,deep,x,y+.075,z,r*3.2,.15,r*3.2);box(host,bronze,x,y+.17,z,r*2.95,.052,r*2.95);
  cyl(host,ivory,x,y+.21+h/2,z,r*.85,h,r,24);
  for(let i=0;i<8;i++){const a=i*P/4;cyl(host,limestone,x+r*.80*Math.cos(a),y+.24+h*.50,z+r*.80*Math.sin(a),.019,h*.91,.019,8);}
  cyl(host,bronze,x,y+h+.235,z,r*1.22,.055);
  cyl(host,limestone,x,y+h+.28,z,r*1.42,.070,r*1.05);
  box(host,ivory,x,y+h+.36,z,r*3.0,.095,r*3.0);
  // Decorative collar above a smooth shaft adds silhouette at close view.
  cyl(host,bronze,x,y+.29,z,r*1.1,.031);
  cyl(host,limestone,x,y+.22,z,r*1.24,.078,r*1.4);
 }
 // A true curved arch with open center, continuous ring molding, and
 // individual columns. Geometry has thickness and survives GLB export.
 function arch(host,x,y,z,width=1.25,spring=1.35,rot=0,glassBack=false){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  const r=width/2,th=.20;
  for(const d of [-1,1])column(q,d*(r+.10),0,0,spring-.31,.125);
  function band(m,ri,ro,depth,z0){
   const sh=new THREE.Shape();sh.moveTo(ro,0);for(let i=1;i<=42;i++){let a=P*i/42;sh.lineTo(ro*Math.cos(a),ro*Math.sin(a));}sh.lineTo(-ri,0);for(let i=41;i>=0;i--){let a=P*i/42;sh.lineTo(ri*Math.cos(a),ri*Math.sin(a));}sh.closePath();
   mesh(q,new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:30}),m,0,spring,z0);
  }
  band(ivory,r,r+th,.26,-.13);band(bronze,r+th-.04,r+th+.015,.045,.135);
  band(cream,r-.018,r+.025,.05,.14);
  if(glassBack){
   const sh=new THREE.Shape();sh.moveTo(-r,0);sh.lineTo(r,0);sh.lineTo(r,spring);for(let k=1;k<=24;k++){let a=k*P/24;sh.lineTo(r*Math.cos(a),spring+r*Math.sin(a));}sh.closePath();
   mesh(q,new THREE.ShapeGeometry(sh),glass,0,0,-.16);
   for(let k=-2;k<=2;k++)box(q,bronze,k*r*.36,spring*.57,-.11,.022,spring*1.13,.035);
   for(const yy of [.5,.95,spring])box(q,bronze,0,yy,-.10,width,.023,.035);
   // Leaded leaf-shaped colored panes are separate original geometry.
   const crown=tor(q,bronze,0,spring+.25,-.085,.22,.016);
   for(let j=0;j<8;j++){const a=j*P/4,sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.085,.095,0,.202);sh.quadraticCurveTo(-.085,.095,0,0);const o=mesh(q,new THREE.ShapeGeometry(sh,16),stained[j%4],0,spring+.25,-.079);o.rotation.z=a;}
   tor(q,cream,0,spring+.25,-.065,.056,.012);
   for(let row=0;row<3;row++)for(let k=-1;k<=1;k++){const xx=k*r*.43,yy=.35+row*.39,sz=.093+(row%2)*.018;
     const sh=new THREE.Shape();sh.moveTo(0,sz*1.55);sh.quadraticCurveTo(sz*.80,0,0,-sz*1.55);sh.quadraticCurveTo(-sz*.80,0,0,sz*1.55);
     mesh(q,new THREE.ShapeGeometry(sh,16),stained[(k+row+5)%4],xx,yy,-.075);
   }
  }
 }
 function border(host,x,y,z,w,rot=0,h=.35){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  box(q,deep,0,h*.25,0,w,h*.5,.22);box(q,ivory,0,h*.75,0,w,h*.5,.17);box(q,bronze,0,h+.03,0,w+.04,.06,.25);
 }
 function panel(host,x,y,z,w,h,rot=0){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  box(q,limestone,0,h/2,0,w,h,.25);box(q,deep,0,.17,.15,w,.34,.06);box(q,bronze,0,.38,.18,w,.045,.045);
  box(q,teal,0,h*.60,.15,w*.66,h*.38,.045);box(q,bronze,0,h*.81,.18,w*.67,.035,.045);
  box(q,ivory,0,h+.07,0,w+.07,.14,.34);
  const ww=w*.68,hh=h*.41;for(const a of [-1,1]){box(q,bronze,a*ww*.5,h*.6,.181,.024,hh,.021);box(q,bronze,0,h*.6+a*hh*.5,.181,ww,.023,.021);}
  for(let j=0;j<3;j++){const xx=(j-1)*ww*.22;const leafSh=new THREE.Shape();leafSh.moveTo(0,-hh*.23);leafSh.quadraticCurveTo(-.073,0,0,hh*.26);leafSh.quadraticCurveTo(.073,0,0,-hh*.23);
   const inlay=mesh(q,new THREE.ShapeGeometry(leafSh,12),j===1?bronze:mural,xx,h*.6,.196);inlay.rotation.z=(j-1)*-.30;
  }
 }
 function railing(host,x,y,z,w,rot=0){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  box(q,deep,0,.07,0,w,.14,.15);
  let n=Math.max(2,Math.round(w/.34));for(let k=0;k<=n;k++){
   const xx=-w/2+k*w/n;cyl(q,k===0||k===n?bronze:ivory,xx,.31,0,k===0||k===n?.044:.027,.39,.04,10);
  }
  box(q,bronze,0,.53,0,w+.07,.064,.13);
 }
 function shelf(host,x,y,z,rot=0){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  box(q,wood,0,.83,0,.98,1.66,.33);box(q,bronze,0,1.66,.015,1.07,.085,.42);
  for(let j=0;j<4;j++){box(q,ivory,0,.22+j*.34,.04,1.0,.041,.40);for(let k=0;k<9;k++){const h=.15+.12*Math.abs(Math.sin((j*13+k)*6.41));const color=[teal,rose,cream,bronze,ink][(j+k*3)%5];box(q,color,-.41+k*.103,.25+j*.34+h/2,.20,.071,h,.14);box(q,bronze,-.41+k*.103,.28+j*.34+h*.74,.277,.053,.015,.008);}}
 }
 function vase(host,x,y,z,s=.65){
  const pts=[[0,0],[.19,0],[.24,.11],[.215,.25],[.12,.38],[.13,.48],[.175,.52],[.17,.54],[0,.54]].map(([a,c])=>new THREE.Vector2(a*s/.65,c*s/.65));
  mesh(host,new THREE.LatheGeometry(pts,20),teal,x,y,z);cyl(host,bronze,x,y+.47*s/.65,z,.16*s/.65,.034);
  for(let i=0;i<7;i++){const a=i*2.399,q=mesh(host,new THREE.SphereGeometry(.11,10,7),i%2?leaf:leaf2,x+Math.cos(a)*.20*s/.65,y+.60*s/.65+(i%3)*.075,z+Math.sin(a)*.20*s/.65);q.scale.set(.62,2.1,.45);q.rotation.z=Math.cos(a)*.68;q.rotation.x=Math.sin(a)*.7;}
 }
 function lantern(host,x,y,z){
  cyl(host,bronze,x,y+.08,z,.13,.16);cyl(host,glow,x,y+.25,z,.10,.25);cyl(host,bronze,x,y+.41,z,.14,.09,.08);
  for(let i=0;i<4;i++){let a=i*P/2;cyl(host,bronze,x+.105*Math.cos(a),y+.25,z+.105*Math.sin(a),.015,.30);}
 }
 function medallion(host,x,y,z,r,accent=teal){
  tor(host,bronze,x,y+.020,z,r,.018,true);tor(host,bronze,x,y+.021,z,r*.74,.012,true);
  for(let i=0;i<12;i++){const a=i*P/6,q=box(host,i%2?accent:cream,x+r*.83*Math.cos(a),y+.022,z+r*.83*Math.sin(a),.105,.012,.24);q.rotation.y=-a+P/2;}
  // Inlaid eight-petal compass rose, without a confusing extra puzzle glyph.
  for(let i=0;i<8;i++){const a=i*P/4,rr=(i%2?.36:.57)*r,sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(rr*.19,rr*.44);sh.lineTo(0,rr);sh.lineTo(-rr*.19,rr*.44);sh.closePath();const q=mesh(host,new THREE.ShapeGeometry(sh).rotateX(-P/2),i%2?accent:bronze,x,y+.028,z);q.rotation.y=-a;}
  tor(host,bronze,x,y+.036,z,r*.15,.014,true);
 }
 // Letter cabinets turn the palace theme into a readable architectural cue.
 // They sit on wall faces outside the walk graph and use small geometric
 // strokes instead of textures, so the detail stays sharp at every quality.
 function letterPanel(host,x,y,z,rot=0,accent=teal){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  box(q,wood,0,.48,0,.78,1.06,.09);box(q,bronze,0,1.03,.06,.84,.055,.12);
  box(q,paper,0,.53,.064,.60,.82,.026);
  for(let i=0;i<4;i++)box(q,accent,-.18+(i%2)*.36,.76-i*.14,.084,.27+(i%2)*.09,.018,.014);
  tor(q,bronze,0,.53,.10,.10,.018,true);box(q,cream,0,.53,.116,.10,.026,.025);
  box(q,bronze,0,.08,.06,.56,.035,.11);
 }
 function hangingLetter(host,x,y,z,rot=0,accent=rose){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  cyl(q,bronze,0,.28,0,.018,.56);box(q,bronze,0,.55,0,.36,.035,.04);
  box(q,paper,0,.22,.02,.40,.28,.025);tor(q,accent,0,.22,.045,.055,.015,true);
 }
 // Layer 0: cutaway palace shell. Rear and left elevations stay tall,
 // front/right are cut down so neither role is obscured by an exterior wall.
 const low=decor[0];for(let i=0;i<7;i++){const x=-6.6+i*2.2;arch(low,x,0,-6.62,1.48,1.54,0,true);}
 box(low,ivory,0,2.64,-6.69,15.1,.18,.44);box(low,bronze,0,2.76,-6.67,15.2,.065,.48);
 for(let i=0;i<6;i++){let z=-5.6+i*2.2;arch(low,-7.48,0,z,1.55,1.48,P/2,true);}
 box(low,ivory,-7.49,2.61,0,.43,.21,13.28);box(low,bronze,-7.49,2.75,0,.47,.065,13.35);
 border(low,7.45,0,0,13.15,P/2,.32);border(low,0,0,6.72,14.65,0,.34);
 // Thick masonry between bays and thin suspended silk pennants (outside
 // playable space) make the facades read as walls instead of loose columns.
 const silk=[mat(0x698b8b,.90),mat(0xb28a86,.92)],trim=mat(0xe1c6a2,.76);
 function pilaster(host,x,y,z,rot=0,h=2.55){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  box(q,limestone,0,h*.5,0,.37,h,.31);box(q,ivory,0,h*.51,.18,.24,h*.87,.12);box(q,bronze,0,.27,.23,.31,.065,.12);
  box(q,ivory,0,h-.09,.10,.48,.18,.42);
  for(let k=0;k<3;k++)box(q,limestone,0,.48+k*.52,.247,.18,.019,.015);
 }
 function banner(host,x,y,z,rot=0,k=0){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  const geo=new THREE.PlaneGeometry(.46,1.02,8,20),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const xx=p.getX(i),yy=p.getY(i),v=(yy+.51)/1.02;p.setXYZ(i,xx,yy+(.10*(1-Math.abs(xx)/.23))*(1-v),.04*Math.cos(xx*17)*(.36+.64*(1-v))+.055*Math.sin(v*P));}
  geo.computeVertexNormals();silk[k%2].side=THREE.DoubleSide;mesh(q,geo,silk[k%2],0,-.49,.09);
  box(q,bronze,0,.03,.12,.59,.047,.057);
  for(const side of [-1,1])cyl(q,trim,side*.31,.03,.12,.026,.13);
  const star=new THREE.Shape();for(let j=0;j<8;j++){const a=P*j/4,r=j%2?.045:.125;const xx=Math.cos(a)*r,yy=Math.sin(a)*r;if(!j)star.moveTo(xx,yy);else star.lineTo(xx,yy);}star.closePath();
  mesh(q,new THREE.ShapeGeometry(star),trim,0,-.40,.164);
 }
 for(let i=0;i<6;i++){let x=-5.5+i*2.2;pilaster(low,x,0,-6.67);if(i%2===0)banner(low,x,2.10,-6.36,0,i);}
 for(let i=0;i<5;i++){let z=-4.5+i*2.2;pilaster(low,-7.50,0,z,P/2);if(i%2===0)banner(low,-7.22,2.02,z,P/2,i+1);}
 // Low carved stone dado under the stained-glass windows.
 box(low,deep,0,.14,-6.65,15.05,.28,.25);box(low,bronze,0,.31,-6.49,15.02,.035,.10);
 box(low,deep,-7.49,.14,0,.25,.28,13.35);box(low,bronze,-7.34,.31,0,.10,.035,13.33);
 // Front vestibule and the opposing scriptoria. Free center of each doorway
 // is at least one graph cell wide; every blocker is outside the walk graph.
 // Recessed garden canals between the audience hall and the two wings.
 // They read as interior courtyards, not vacant unfinished blocks.
 const waterMat=new THREE.MeshStandardMaterial({color:0x3e7777,roughness:.39,metalness:.12,emissive:0x203f43,emissiveIntensity:.24});
 const jade=mat(0x41644d),jadeLight=mat(0x779c70),padMat=mat(0x87ac87);
 for(const d of [-1,1]){
  const x=d*3.18;
  box(low,deep,x,-.103,-.05,.91,.084,6.88);
  box(low,waterMat,x,-.052,-.05,.72,.026,6.65);
  for(let j=0;j<6;j++){const z=-2.65+j*1.03;
   let leaf=mesh(low,new THREE.CircleGeometry(.14+(j%3)*.04,14).rotateX(-P/2),padMat,x+.17*Math.sin(j*4),-.034,z);leaf.scale.x=.80;
  }
  // Recessed side garden below the staircase, with raised planters and
  // tiered foliage that remains clear of the walkable stair geometry.
  for(let j=0;j<3;j++){
   const z=-2.25+j*1.60,xx=d*6.85;
   box(low,limestone,xx,-.016,z,1.05,.24,1.28);
   box(low,deep,xx,.107,z,.93,.065,1.16);
   for(let k=0;k<12;k++){const a=k*2.399,rr=.30*Math.sqrt((k+1)/12);const shrub=mesh(low,new THREE.IcosahedronGeometry(.23,1),k%3===0?jadeLight:jade,xx+Math.cos(a)*rr,.22+(k%4)*.06,z+Math.sin(a)*rr*1.45);shrub.scale.set(.85,.68+(k%3)*.26,.88);}
   if(j===1)vase(low,xx,.13,z,.54);
  }
  // Solid partial-height interior walls with pilaster and brass top edge.
  // The two entry arches remain unobstructed.
  for(const z of [4.30,1.00]){panel(low,d*3.50,0,z,1.48,1.02,P/2);panel(low,d*6.50,0,z,1.50,.78,P/2);}
  const xWing=d*5;
  arch(low,xWing,0,2.50,1.32,1.17);panel(low,xWing-1.22,0,2.5,1.08,1.28);panel(low,xWing+1.22,0,2.5,1.08,1.28);
 }
 for(const d of [-1,1]){
  const x=d*5;
  // Doorway side panels were placed above; detail furnishing inside.
  shelf(low,x-d*1.12,0,3.69,0);vase(low,x+d*1.15,0,4.05);lantern(low,x-d*1.20,0,6.32);
  for(let i=0;i<3;i++){const xx=x+(i-1)*d;box(low,deep,xx,.16,-.32,.48,.32,.22);box(low,bronze,xx,.34,-.32,.51,.045,.25);}
  column(low,d*3.32,0,3.85,2.22);column(low,d*3.32,0,.42,2.22);
  for(let z of [1.55,-1.5])vase(low,d*3.32,0,z,.53);
  medallion(low,x,0,5,.77,d<0?teal:rose);medallion(low,x,0,1,.70,d<0?teal:rose);
  for(const z of [-4.55,-2.75,-.95])letterPanel(low,d*7.27,1.16,z,P/2,d<0?teal:rose);
 }
 arch(low,0,0,2.5,1.46,1.35);for(const d of [-1,1]){panel(low,d*1.68,0,2.5,1.08,1.12);column(low,d*2.46,0,-1.5,2.25);column(low,d*2.46,0,.72,2.25);shelf(low,d*2.32,0,-5.65,d>0?-P/2:P/2);}
 medallion(low,0,0,5,1.03);medallion(low,0,0,-.5,1.65,rose);
 for(const d of [-1,1]){arch(low,d,0,-4.5,.83,.92);lantern(low,d*1.85,0,-3.2);vase(low,d*1.92,0,-6.00);medallion(low,d,0,-5.75,.52,d<0?teal:rose);}
 // Support the upper salon and staircase with continuous stone pilasters
 // outside the navigable surfaces. The tops meet the actual next floor.
 for(const x of [-6.68,-3.40,3.40,6.68]){
  column(low,x,0,-4.24,2.43,.19);column(low,x,0,-6.12,2.43,.19);
 }
 for(const x of [-2.62,2.62]){column(low,x,0,-5.65,2.45,.17);column(low,x,0,-4.17,2.45,.17);}
 // Layer 1: a rear elevated salon, two scriptoriums, and a real atrium opening.
 const mid=decor[1];for(let i=0;i<7;i++){const x=-6.6+i*2.2;arch(mid,x,3,-6.62,1.45,1.46,0,true);}
 box(mid,ivory,0,5.50,-6.70,15.05,.17,.44);box(mid,bronze,0,5.62,-6.68,15.16,.065,.46);
 for(let i=0;i<6;i++){const x=-5.5+i*2.2;pilaster(mid,x,3,-6.68,0,2.48);if(i%2===1)banner(mid,x,5.10,-6.37,0,i);}
 box(mid,deep,0,3.13,-6.65,15.01,.26,.25);box(mid,bronze,0,3.29,-6.49,15.03,.03,.1);
 railing(mid,0,3,-3.52,5.1);
 for(const d of [-1,1]){
  const x=d*5;arch(mid,d*3.5,3,-5,1.34,1.12,P/2);
  shelf(mid,x-d*.90,3,-6.39,0);vase(mid,x+d*1.1,3,-4.05,.55);
  for(let i=0;i<3;i++)lantern(mid,x+(i-1)*.80,3,-6.36);
  railing(mid,x-d*1.04,3,-3.53,.85);railing(mid,x+d*1.04,3,-3.53,.88);
  railing(mid,d*6.48,3,-5,2.70,P/2);
  medallion(mid,x,3,-5,.76,d<0?teal:rose);
  for(const z of [-4.72,-2.84])letterPanel(mid,d*7.26,4.08,z,P/2,d<0?teal:rose);
  for(let i=0;i<2;i++){column(mid,d*1.20,3,-6.1+i*1.6,2.17,.14);}
  // The lowest storey remains visible through the open central atrium.
  for(let i=0;i<3;i++){const z=-3+i*1.5;column(low,d*3.60,0,z,2.45,.16);}
 }
 // Two shallow barrel-vault ribs are in the back of the gallery only:
 // no roof plane conceals the walk tiles. The arch is physically curved.
 function vaultRib(host,x,y,z,r,rot){
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=rot;host.add(q);
  const pts=Array.from({length:25},(_,i)=>{const a=P*i/24;return new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),0);});
  mesh(q,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,.085,8,false),ivory,0,0,0);
  mesh(q,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p.x,p.y-.02,.08))),32,.022,6,false),bronze,0,0,0);
 }
 for(const x of [-2.55,0,2.55])vaultRib(mid,x,4.62,-6.12,1.02,0);
 medallion(mid,0,3,-5,1.05);
 const top=decor[2];
 for(const d of [-1,1]){letterPanel(top,d*4.32,7.08,1.10,P/2,d<0?teal:rose);hangingLetter(top,d*2.40,7.10,-.08,0,d<0?teal:rose);}
 // Each climb has a continuous stringer, flanking balustrade and risers.
 for(const {f,x,topZ,dir} of stairs){
  const host=decor[f],sign=dir==='z+'?1:-1,y=f*3;
  const landingZ=topZ-sign;
  box(host,deep,x,(f+1)*3-.28,landingZ,1.12,.18,1.0);
  box(host,bronze,x,(f+1)*3-.18,landingZ,1.15,.035,1.02);
  for(const d of [-1,1]){column(host,x+d*.63,y,landingZ,2.43,.12);}
  for(let k=0;k<3;k++){
   const z=topZ+sign*k,high=(f+1)*3-k;
   for(const d of [-1,1]){
    // Stair rail follows the slope; sculpted stretch outside the footpath.
    const beam=box(host,bronze,x+d*.58,high-.20,z,.075,.075,Math.SQRT2+.06);
    beam.rotation.x=sign*P/4;
    for(let j=0;j<3;j++){const t=(j+.5)/3,zz=z+sign*(t-.5),yy=high-t;
     cyl(host,ivory,x+d*.58,yy+.20,zz,.035,.40,.034,10);
    }
    // Sloping side masonry on the underside, one continuous edge beam.
    const stringer=box(host,limestone,x+d*.48,high-.82,z,.12,.33,Math.SQRT2+.07);stringer.rotation.x=sign*P/4;
   }
  }
 }
 // Layer 2: twin sun rooms linked by a shared roof observatory.

 for(const d of [-1,1]){
  const x=3*d;for(const zz of [.02,1.45])arch(top,d*4.48,6,zz,1.00,.92,d<0?P/2:-P/2,true);
  railing(top,x,6,-.47,2.68);railing(top,x+d*1.45,6,1.37,2.63,P/2);
  railing(top,x,6,2.47,1.1);vase(top,x+d*1.12,6,2.12);medallion(top,x,6,1.04,.78,d<0?teal:rose);
  for(let i=0;i<3;i++){const xx=d*(2+i);box(top,deep,xx,6.16,2.36,.43,.31,.20);box(top,bronze,xx,6.34,2.36,.46,.05,.22);}
 }
 // Observatory cupola is behind the altar in camera space, not covering it.
 for(const x of [-1.42,1.42])for(const z of [2.58,4.53])column(top,x,6,z,1.70,.13);
 for(const x of [-1.37,1.37])arch(top,x,6,3.55,1.45,1.44,P/2);
 arch(top,0,6,2.53,2.45,1.44);
 const dome=mesh(top,new THREE.SphereGeometry(1.45,48,24,0,2*P,0,P/2),teal,0,8.32,2.58);
 dome.scale.set(1.02,.68,.76);
 for(let k=0;k<8;k++){let a=k*P/4;const curve=new THREE.CatmullRomCurve3(Array.from({length:20},(_,i)=>{let t=P/2*i/19;return new THREE.Vector3(1.48*Math.cos(t)*Math.cos(a),8.32+1.00*Math.sin(t),2.58+1.10*Math.cos(t)*Math.sin(a));}));mesh(top,new THREE.TubeGeometry(curve,24,.028,6,false),bronze,0,0,0);}
 cyl(top,bronze,0,9.40,2.58,.072,.23,.15);mesh(top,new THREE.OctahedronGeometry(.17),glow,0,9.62,2.58);
 medallion(top,0,6,3.72,.79);
 // Bordered ambient pools and suspended dust are separate transparent
 // meshes; they don't occlude pickers or enter geometry batches.
 const pool=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float r=length((v-.5)*2.);gl_FragColor=vec4(1.,.82,.48,.20*pow(max(0.,1.-r),1.65));}'});
 const contact=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float r=length((v-.5)*2.);gl_FragColor=vec4(.12,.19,.21,.36*pow(max(0.,1.-r),1.5));}'});
 const shade=(f,x,z,w,d)=>{const q=mesh(fx[f],new THREE.PlaneGeometry(w,d).rotateX(-P/2),contact,x,3*f+.018,z);q.renderOrder=1;};
 for(const d of [-1,1]){for(const z of [3.85,.42,-1.5,.72,-4.24,-6.12])shade(0,d*3.34,z,.99,.93);for(const z of [5,1,-5.75])shade(0,d*5.8,z,.80,.83);for(const z of [-6.1,-4.5])shade(1,d*1.2,z,.75,.75);}
 const beams=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float a=pow(max(0.,1.-abs(v.x-.5)*2.),1.25)*sin(v.y*3.14159);gl_FragColor=vec4(.99,.88,.59,.12*a);}'});
 for(const {f,x,z,w,d} of slabs){if(w<2||d<2)continue;const q=mesh(fx[f],new THREE.PlaneGeometry(Math.min(3.5,w),Math.min(3.5,d)).rotateX(-P/2),pool,x,3*f+.031,z);q.renderOrder=2;}
 for(let f=0;f<2;f++)for(const d of [-1,1]){
  const q=mesh(fx[f],new THREE.PlaneGeometry(.82,3.15),beams,d*5,3*f+1.5,-5.32);q.rotation.x=-.66;q.rotation.z=.11*d;q.renderOrder=2;
 }
 // Stained-glass floor reflections: animated soft caustic color along the
 // back of the occupied story, kept below the readable puzzle symbols.
 const caustic=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{time:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float time;void main(){vec2 p=(v-.5)*2.;float r=pow(abs(p.x),1.7)+pow(abs(p.y),1.7);float fade=pow(max(0.,1.-r),1.9);float a=sin((p.x+p.y*.3)*16.);vec3 cyan=vec3(.37,.88,.78);vec3 gold=vec3(1.,.75,.35);vec3 c=mix(cyan,gold,smoothstep(-.3,.3,a));gl_FragColor=vec4(c,.20*fade*(.93+.07*sin(time*.5)));}'});
 for(let f=0;f<2;f++)for(const x of [-5,0,5]){const q=mesh(fx[f],new THREE.PlaneGeometry(2.45,2.30).rotateX(-P/2),caustic,x,f*3+.038,-5.12);q.rotation.y=.25;q.renderOrder=2;}
 const motes=[];for(let f=0;f<3;f++){const pos=new Float32Array(72*3);for(let i=0;i<72;i++){pos[i*3]=Math.sin(i*12.989)*6.2;pos[i*3+1]=3*f+.38+1.9*Math.abs(Math.sin(i*7.13));pos[i*3+2]=Math.cos(i*78.233)*4.8;}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const q=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffe0ad,size:.036,transparent:true,opacity:.6,depthWrite:false}));fx[f].add(q);motes.push(q);}
 // Include architectural bounds in the camera calculation. They are real
 // opaque landmark meshes, not fake framing boxes. Batch other details.
 for(const q of floorGroups){batchStaticArt(q,'Continuous room slabs');for(const o of q.children)o.userData.noFrame=false;}
 const stats=decor.map((q,i)=>{const stat=batchStaticArt(q,'Palace carved masonry '+i);for(const o of q.children)o.userData.noFrame=false;return stat;});
 root.userData.artStats={originalMeshes:stats.reduce((a,b)=>a+b.originalMeshes,0),batches:stats.reduce((a,b)=>a+b.batches,0),triangles:stats.reduce((a,b)=>a+b.triangles,0),floors:3,slabs:slabs.length,grounds:grounds.stats};
 return {update(t){grounds.update(t);caustic.uniforms.time.value=t;for(let i=0;i<motes.length;i++){motes[i].position.y=.10*Math.sin(t*.33+i);motes[i].material.opacity=.48+.10*Math.sin(t*.52+i);}}};
}

