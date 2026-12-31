// An original cutaway palace: seven contiguous rooms with carved limestone,
// cobalt enamel, copper inlay, layered arches, bookcases and a hidden archive.
import {makePalette} from '../core/materials.js';
import {batchStaticArt} from './staticBatch.js';
const col=(v)=>new THREE.MeshBasicMaterial({color:v});
export function palaceGlyph(parent,kind,mat,x,y,z,r=.26,flat=false){
 const g=new THREE.Group();g.position.set(x,y,z);if(flat)g.rotation.x=-Math.PI/2;parent.add(g);
 const m=(geo,x,y)=>{const q=new THREE.Mesh(geo,mat.material||mat);q.position.set(x,y,0);g.add(q);};
 if(kind===0){m(new THREE.TorusGeometry(r,.039,8,36),0,0);m(new THREE.SphereGeometry(.054,9,6),0,0);}
 if(kind===1){const q=new THREE.Mesh(new THREE.BoxGeometry(r*1.42,r*1.42,.045),mat.material||mat);q.rotation.z=Math.PI/4;g.add(q);}
 if(kind===2){for(let i=0;i<3;i++){const a=i*2*Math.PI/3+Math.PI/2;m(new THREE.SphereGeometry(r*.40,12,8),Math.cos(a)*r*.62,Math.sin(a)*r*.62);}}
 return g;
}
export function buildLetterPalace(b,p){
 const grp=new THREE.Group();grp.name='Palace of Unsent Letters';grp.userData.pickDisabled=true;grp.userData.noFrame=true;b.group.add(grp);
 const pal=(v,t,s)=>makePalette(v,{lit:v,top:t,shade:s,core:s,plain:true,refined:true});
 const ink=pal(0x263f57,0x4e7482,0x26384d),ceramic=pal(0x426d89,0x729da8,0x294763),plaster=pal(0xbca58b,0xf7e7ce,0x8e7c81),brass=pal(0xab8654,0xf0d69b,0x745d4b),rose=pal(0x90606b,0xd3a192,0x68475b),paper=pal(0xcbb38d,0xffebc9,0x948176),wood=pal(0x624c48,0x94755b,0x413b41),light=col(0xffe6ad),pale=col(0xf8dfa8),blue=col(0xa3deed);
 const add=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{let o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);grp.add(o);return o;};
 const box=(m,x,y,z,w,h,d)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(m,x,y,z,r,h,r2=r)=>add(new THREE.CylinderGeometry(r,r2,h,16),m,x,y,z);
 function column(x,z,height=1.85){
  box(ink,x,.08,z,.42,.16,.42);box(brass,x,.18,z,.37,.065,.37);cyl(plaster,x,.21+height*.5,z,.115,height,.15);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;cyl(paper,x+.105*Math.sin(a),.25+height*.48,z+.105*Math.cos(a),.021,height*.89);}
  box(ink,x,height+.24,z,.31,.14,.31);box(brass,x,height+.34,z,.42,.075,.42);box(plaster,x,height+.425,z,.49,.12,.49);
 }
 function arch(x,z,w,h=1.65){
  for(const d of [-1,1]){column(x+d*w*.5,z,h);box(ceramic,x+d*w*.5,.31,z-.01,.22,.32,.23);}
  const R=w*.5;
  for(let j=0;j<28;j++){const a=(j+.5)*Math.PI/28,q=box(j%7===0?brass:plaster,x+R*Math.cos(a),h+.44+R*Math.sin(a),z,.22,.25,.27);q.rotation.z=a-Math.PI/2;
   const edge=box(brass,x+(R+.14)*Math.cos(a),h+.44+(R+.14)*Math.sin(a),z+.156,.11,.055,.055);edge.rotation.z=a-Math.PI/2;}
 }
 function wall(x,z,w,h=1.35){
  box(ink,x,.13,z,w,.26,.38);box(plaster,x,.26+h/2,z,w,h,.29);box(ceramic,x,h+.29,z,w,.17,.34);box(brass,x,h+.39,z,w+.08,.055,.4);
  for(let k=0;k<Math.floor(w/.48);k++){const a=x-w*.5+.24+k*.48;box(rose,a,.54,z+.16,.31,.28,.025);box(brass,a,.54,z+.18,.16,.022,.025);}
 }
 function mosaic(x,z,w,d,m=ink){
  box(m,x,.015,z,w,.02,d);for(const side of [-1,1])box(brass,x+side*(w*.5-.045),.030,z,.035,.009,d-.05);
  for(let j=0;j<Math.floor(d/.44);j++){const zz=z-d*.5+.23+j*.44;let q=box(j%2?ceramic:paper,x,.033,zz,.18,.01,.18);q.rotation.y=Math.PI/4;}
 }
 function bookshelf(x,z){
  box(wood,x,.79,z,.92,1.54,.32);for(let j=0;j<4;j++){box(brass,x,.22+j*.34,z+.03,.91,.038,.39);for(let k=0;k<8;k++){let h=.19+.07*Math.sin((j*9+k)*7.3);box([ceramic,rose,paper,brass][(j+k*3)%4],x-.37+k*.105,.26+j*.34+h*.5,z+.20,.071,h,.135);}}
  box(plaster,x,1.58,z,1.08,.11,.43);
 }
 function vase(x,z,h=.52){
  let pts=[[0,0],[.18,0],[.21,.12],[.18,.27],[.11,.36],[.12,.44],[.16,.47],[.15,.51],[0,.51]].map(([a,b])=>new THREE.Vector2(a*h/.52,b*h/.52));
  add(new THREE.LatheGeometry(pts,20),ceramic,x,.005,z);cyl(brass,x,h*.79,z,.12*h/.52,.044);
  for(let i=0;i<6;i++){let a=i*2.4;let q=add(new THREE.SphereGeometry(.13,10,6),i%3?rose:paper,x+.22*Math.cos(a),h+.13+(i%2)*.12,z+.22*Math.sin(a),.56,1.8,.40);q.rotation.z=.58*Math.cos(a);q.rotation.x=.4*Math.sin(a);}
 }
 // Continuous solid ground and stepped perimeter, not separate platform bases.
 box(ink,0,-.76,-.10,16.8,1.12,14.7);
 box(plaster,0,-.17,-.10,16.98,.16,14.9);
 box(brass,0,-.085,-.10,17.0,.045,14.92);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100).rotateX(-Math.PI/2),col(0x344b61));ground.position.y=-1.34;ground.userData.noFrame=true;ground.userData.pickDisabled=true;b.group.add(ground);
 // Recessed side channels and columned passages between the scriptoriums.
 for(const side of [-1,1]){
  const x=5*side;
  mosaic(x,5,2.74,2.65,side<0?ink:rose);mosaic(x,1,2.72,2.78,side<0?ceramic:rose);mosaic(x,-3,2.72,2.78,side<0?ink:rose);
  for(const zz of [2.5,-1.5]){arch(x,zz,1.53,1.28);wall(x-1.23,zz,1.02,.95);wall(x+1.23,zz,1.02,.95);}
  // Low longitudinal dividers are cut back on camera-facing sides.
  for(let j=0;j<3;j++){let zz=5-j*4;box(ink,x+side*1.53,.26,zz,.22,.52,2.84);box(brass,x+side*1.53,.55,zz,.25,.055,2.89);}
  bookshelf(x-1.02,6.39);bookshelf(x+1.02,6.39);vase(x+side*1.23,4.02,.48);
  for(let i=0;i<3;i++){for(let j=0;j<2;j++){const xx=x+(i-1)*side,zz=(j?-4:0);box(ink,xx+side*.32,.22,zz-.28,.26,.44,.24);box(plaster,xx+side*.32,.48,zz-.28,.30,.10,.32);palaceGlyph(grp,i,side<0?blue:pale,xx+side*.32,.68,zz-.10,.155);}}
  bookshelf(x+side*1.25,-5.1);vase(x-side*1.24,-2.03,.57);
  for(const zz of [4.0,1.15,-2.8]){column(side*3.22,zz,1.1);vase(side*3.22,zz+.47,.43);}
  // Small skylight window niches above far end of second hall.
  for(let j=0;j<3;j++){const xx=x+(j-1)*.98;wall(xx,-4.55,.82,1.25);arch(xx,-4.55,.65,.72);palaceGlyph(grp,j,light,xx,1.18,-4.34,.17);}
 }
 // Marble central avenue with pentagonal rosette, throne arcade and copper dome silhouette.
 mosaic(0,3.92,1.71,4.72);
 mosaic(0,-.45,3.72,4.68,ink);
 for(let k=0;k<4;k++)add(new THREE.RingGeometry(.56+k*.30,.59+k*.30,64).rotateX(-Math.PI/2),brass,0,.045,-1.1);
 for(let k=0;k<12;k++){const a=k*Math.PI/6,q=box(k%2?paper:brass,1.30*Math.cos(a),.053,-1.1+1.30*Math.sin(a),.22,.01,.12);q.rotation.y=-a;}
 arch(0,2.5,2.02,1.6);for(const d of [-1,1]){wall(d*1.85,2.5,1.1,1.18);column(d*2.29,-1.65,2.1);column(d*2.29,.55,1.72);vase(d*1.78,-2.55,.69);}
 // Separate hidden archive behind the main hall; two entrances remain visual niches.
 for(const x of [-2.28,2.28]){wall(x,-6.5,1.42,1.53);bookshelf(x*.64,-6.46);}
 arch(0,-6.55,1.28,1.42);mosaic(0,-5.63,3.72,1.85,rose);
 for(const x of [-1.0,1.0]){cyl(ink,x,.12,-5.91,.31,.24);cyl(brass,x,.26,-5.91,.27,.07);palaceGlyph(grp,x<0?1:0,x<0?blue:pale,x,.61,-6.19,.22);}
 for(const x of [-1.3,1.3]){arch(x,-3.58,.95,1.05);}
 // Architectural wall panels along the outside with three-tier edging.
 for(const side of [-1,1])for(let i=0;i<9;i++){const z=-5.8+i*1.36;box(ink,side*8.05,.04,z,.35,.22,1.25);box(plaster,side*8.05,.27,z,.23,.36,1.2);box(brass,side*8.05,.47,z,.29,.04,1.29);}
 // Procedural patterned marble shading and soft pool-of-light cards. They
 // use world position, so opaque batching does not strip texture coordinates.
 const marble=new THREE.ShaderMaterial({vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}void main(){vec2 p=w.xz;float v=sin(p.x*10.+p.y*3.+4.*n(p*2.)+2.*n(p*7.));float vein=pow(1.-abs(v),18.);float grain=n(p*55.);gl_FragColor=vec4(mix(vec3(.83,.76,.64),vec3(.46,.53,.57),vein*.36)*(.96+.07*grain),.8);}',transparent:true,depthWrite:false,side:THREE.DoubleSide});
 for(const [x,z,w,d] of [[0,5.5,4.86,2.75],[-5,5,2.88,2.87],[5,5,2.88,2.87],[-5,1,2.88,2.86],[5,1,2.88,2.86],[-5,-3,2.88,2.86],[5,-3,2.88,2.86],[0,-.45,4.86,4.74]]){let q=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),marble);q.position.set(x,.010,z);q.userData.pickDisabled=true;q.userData.noFrame=true;b.group.add(q);}
 const glow=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float r=length((v-.5)*2.);gl_FragColor=vec4(1.,.79,.42,.28*pow(max(0.,1.-r),1.7));}'});
 for(const [x,z] of [[-5,5],[5,5],[-5,1],[5,1],[-5,-3],[5,-3],[0,-1],[0,-5.5]]){let q=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.5).rotateX(-Math.PI/2),glow);q.position.set(x,.057,z);q.userData.noFrame=true;q.userData.pickDisabled=true;b.group.add(q);}
 grp.userData.artStats=batchStaticArt(grp,'Palace masonry, furnishings and marquetry');
 return grp;
}

// A continuous rear elevation, originally modelled as stone, enamel and brass.
// Upper walkable floors are built by the graph; these are their supports and trim.
export function buildPalaceObservatory(b,p){
 const g=new THREE.Group();g.name='Twin observatories and sky gallery';g.userData.pickDisabled=true;b.group.add(g);
 const mat=(c)=>makePalette(c,{plain:true,refined:true}).material;
 const stone=mat(0xb1a9a1),trim=mat(0xe8d5af),blue=mat(0x476a85),gold=mat(0xd7b478),dark=mat(0x344963);
 const box=(m,x,y,z,w,h,d)=>{let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
 const cylinder=(m,x,y,z,r,h,r2=r)=>{let o=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,h,16),m);o.position.set(x,y,z);g.add(o);return o;};
 // Rear foundation overlaps the first story instead of hovering.
 box(dark,0,-.79,-7.75,13.7,1.12,5.9);box(stone,0,-.19,-7.75,13.9,.13,6.0);box(gold,0,-.10,-7.75,13.95,.045,6.05);
 const rail=(x,z,w,d)=>{box(blue,x,2.09,z,w,.16,d);box(gold,x,2.19,z,w+.03,.045,d+.03);};
 for(const d of [-1,1]){
  const x=d*4;
  // Hollow lower arcade with pillars outside the archive passages.
  box(stone,x,.50,-6.15,2.96,1.38,1.82);box(trim,x,1.24,-6.15,3.12,.13,1.95);
  for(const dx of [-1.23,1.23]){box(dark,x+dx,.11,-7.53,.60,.25,.61);cylinder(stone,x+dx,.91,-7.53,.20,1.43,.25);box(gold,x+dx,1.66,-7.53,.48,.13,.46);}
  box(blue,x,1.73,-7.53,3.04,.17,.42);box(trim,x,1.83,-7.53,3.17,.065,.49);
  for(let i=0;i<7;i++){const xx=x-1.2+i*.4;box(dark,xx,.52,-5.22,.23,.67,.045);box(gold,xx,.89,-5.19,.27,.04,.045);}
  rail(x,-6.48,2.95,.10); // rear edge; path opens at x=3/−3, remove at crossing below
  g.children.slice(-2).forEach(o=>o.scale.x=.65);g.children.slice(-2).forEach(o=>o.position.x+=d*.52);
  rail(x+d*1.48,-6,.10,.93);
  for(let j=0;j<2;j++){let z=-3-j;box(stone,d*3.0,j*.5-.13,z,.94,j+.2,.94);}
 }
 // Colonnade under the bridge; open arches preserve visibility into hidden archive.
 for(const x of [-3,-1.5,1.5,3]){box(dark,x,.09,-8,.62,.32,.62);cylinder(stone,x,.82,-8,.20,1.31,.25);box(trim,x,1.47,-8,.48,.18,.48);}
 box(blue,0,1.76,-8,7,.21,1.01);box(gold,0,1.89,-8,7.12,.05,1.04);
 for(const x of [-2,-1,1,2]){rail(x,-7.53,.95,.09);rail(x,-8.47,.95,.09);}
 // Single observatory tower, with ground-reaching folded buttresses, domed cap
 // behind the playable goal so the character and gateway remain readable.
 box(stone,0,1.36,-10,1.05,2.73,1.06);box(blue,0,.20,-10,1.42,.4,1.40);box(trim,0,2.81,-10,1.38,.25,1.32);
 for(const x of [-.80,.80]){box(stone,x,1.35,-10.65,.38,2.7,.62);box(blue,x,2.71,-10.65,.48,.18,.68);cylinder(trim,x,3.47,-10.60,.115,1.36,.14);}
 box(gold,0,4.20,-10.65,1.90,.16,.55);
 const dome=new THREE.Mesh(new THREE.SphereGeometry(.66,32,16,0,Math.PI*2,0,Math.PI/2),blue);dome.scale.set(1.25,.85,.65);dome.position.set(0,4.26,-10.65);g.add(dome);
 cylinder(gold,0,4.93,-10.65,.015,.32,.10);
 // Brass star inlay and engraved facades on the continuous gallery.
 for(const d of [-1,1])for(let i=0;i<3;i++)box(gold,d*(3+i),1.04,-5.21,.10,.08,.027);
 g.userData.artStats=batchStaticArt(g,'Observatory masonry and brass');return g;
}
