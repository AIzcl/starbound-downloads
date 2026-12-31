import {makeLetter} from '../art/letterProp.js';
// Original opening films. Each chapter has its own composition, material
// palette, animated relic and written narrative. The stage is isolated
// from the live walk graph, so network recovery is not a cinematic state.
import {Ida} from '../entities.js';
import {applySkin} from '../net/coop.js';
import {batchStaticArt} from '../art/staticBatch.js';

export const PRELUDE_DURATION=10800;
export const CHAPTER_STORIES=Object.freeze([
 ['折角花园','garden',0x87ad9c,0xe8cba5,0x477f78,'从前，星星沿着花园的小径回家。','一夜风过，路折了起来。','你在路的那头，替我留了一盏灯。'],
 ['双门回廊','cloister',0x7798af,0xe5c89d,0x63758d,'水渠记得每一个走过回廊的人。','但守门人忘了另一扇门的名字，只留下两个倒影。','星旅伴与灯旅伴将循着倒影，寻找同一片天空。'],
 ['水宫','water',0x325e73,0xb2e0cf,0x346f84,'沉睡的水殿曾收藏所有未实现的愿望。','两座塔在潮水中各守一束光，不能独自照亮归途。','让被遗忘的愿望重新浮出水面。'],
 ['衡塔','balance',0x9589a4,0xeed7bc,0x87769a,'在没有方向的高塔中，时间被放在天平两端。','有人追逐过去，有人等待未来，谁也无法前行。','放下一点重量，留出一条可以并肩走的路。'],
 ['迷城','labyrinth',0x9b7b9e,0xe8b6a3,0x6b648c,'城中的钟停在了第一次分别的那一刻。','层层齿轮藏着两人未说出口的话。','让停滞的时针继续走，去往尚未写下的明天。'],
 ['森林钟旅','forest',0x3d6c68,0xe3d3a7,0x567e70,'森林替迷路的人保管从枝头坠落的声音。','一只小鸟把铃声藏进了最深处的树影。','我们不必催促它，只要为它铺一条安全的路。'],
 ['同行者','companion',0x7c91b0,0xf5d9b3,0x708bac,'一位旅伴在水面行走，另一位在倒影中寻找他。','此间的孤独不是相隔多远，而是不知对方是否仍在。','即使看不见彼此，也可以相信下一步会有人接住。'],
 ['潮汐匣','tide',0x8198a6,0xf4ddba,0x548e97,'潮水把一封没有寄出的信封进石匣。','每一次涨落，都显露出曾经被藏起来的一段路。','打开匣子，让沉默的告别化为新的约定。'],
 ['观星台','orbit',0x474e78,0xbfc6ed,0x6876a2,'天穹并没有唯一的上下，星星也不全属于同一片夜空。','两人隔着不同的重力，望见彼此相同的愿望。','转变方向，并不意味着忘记出发的地方。'],
 ['风鸣庭','wind',0x8caeaa,0xf1dbac,0x79a897,'沉寂的风琴已经很久没有为黎明歌唱。','每一根石管里都住着一小段被风遗落的旋律。','将声音一一找回，便能听见远方在回应。'],
 ['星图藏书馆','atlas',0x425e70,0xd9cc9f,0x607a8b,'馆里保存着天空尚未出现时的地图。','最后一页分成了两半，只有两束不同的光能将它读完。','我们各自记住一半，再一起找到归家的坐标。'],
 ['月潮峡谷','river',0x40667c,0xc6d9bd,0x5692a3,'峡谷中有两轮月亮：一轮升起，一轮沉在水底。','星旅伴留在岸边，灯旅伴乘上小小的渡台。','真正的勇气，是让同伴先抵达你还无法到达的地方。'],
 ['星辉洞窟','sanctum',0x284d59,0xc3d2b0,0x456e76,'洞窟里收着那些曾经熄灭、却被记住的星光。','灯火借给星光，星光再借给灯火，黑暗便失去形状。','当最后一道光路开启，我们就能一起回到天上。'],
 ['晨钟回廊','meridian',0x8eaeac,0xf2d3aa,0x6e9694,'晨钟曾在每一天到来之前，唤醒心里的星。','日晷遗失了方向，一枚钥匙永远无法开启两扇门。','让一人守住方向，另一人带来光，在钟声中重逢。'],
 ['双生回音塔','echo',0x515777,0xe9dec7,0x77718f,'双生塔曾守着两束不同高度的光，从未听到彼此。','失落的星桥沉入夜海，塔中每一道回声都等待另一个回答。','当你呼唤我，我也在呼唤你；两束光会在同一个高度相遇。'],
 ['镜渊回廊','mirror',0x577e83,0xe4dbb4,0x79978b,'镜渊里，每一束光都投下两个方向的影子。','你看见的断崖，是我眼中的一条道路。','等我们交换目光，便也懂得了彼此曾经的孤独。'],
 ['根脉星庭','grove',0x365b56,0xd8dfb9,0x628672,'相传在地底最深处，两株星树从同一颗种子萌发。','它们不向自己索取阳光，却把一半根脉伸向彼此。','去唤醒你看不见的那条路。旅伴会替你照亮另一端。'],
 ['无寄之宫','palace',0x576a85,0xf3d9b5,0x9c8079,'在海与天空之间，有一座永远收不到回信的王宫。','所有信笺都写着别人的归途，却从不写自己的名字。','两封信各藏一半星数。登上观星廊，把无人能独自读懂的答案合在一起。'],
 ['沉光裂谷','rift',0x344c5b,0xdaccaa,0x526d72,'矿洞的石头曾经记住两个方向的月光，却忘了自己的模样。','两面光镜相望，你看见的光，是我脚下尚未出现的路。','不要急着寻找自己的答案；先借给对方你的目光。']
].map((v,i)=>Object.freeze({id:i+1,name:v[0],motif:v[1],sky:v[2],ivory:v[3],stone:v[4],lines:Object.freeze(v.slice(5))})));
const clamp=(x)=>Math.max(0,Math.min(1,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
export function preludeBeat(ms){
 const t=clamp(ms/PRELUDE_DURATION);
 return {t,beat:t<.32?0:t<.66?1:2,approach:ease((t-.12)/.47),reveal:ease((t-.65)/.25),fade:Math.min(1,t*12,(1-t)*15)};
}
const pal=(c,l,s)=>new THREE.MeshStandardMaterial({color:c,roughness:.83,metalness:0,side:THREE.DoubleSide,emissive:s,emissiveIntensity:.06});
function mesh(g,geo,mat,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,mat.material||mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o;}
const box=(g,m,x,y,z,w,h,d)=>mesh(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(g,m,x,y,z,r,h)=>mesh(g,new THREE.CylinderGeometry(r,r,h,36),m,x,y,z);
function arch(g,m,accent,x,z,w,h){
 const r=w*.5,b=h-r;
 for(const k of [-1,1]){box(g,m,x+k*(r+.12),b*.5,z,.24,b,.28);box(g,accent,x+k*(r+.12),.10,z,.39,.20,.41);}
 for(let k=0;k<20;k++){const a=k*Math.PI/20,c=(k+1)*Math.PI/20,s=new THREE.Shape();s.moveTo(r*Math.cos(a),b+r*Math.sin(a));s.lineTo((r+.24)*Math.cos(a),b+(r+.24)*Math.sin(a));s.lineTo((r+.24)*Math.cos(c),b+(r+.24)*Math.sin(c));s.lineTo(r*Math.cos(c),b+r*Math.sin(c));s.closePath();mesh(g,new THREE.ExtrudeGeometry(s,{depth:.28,bevelEnabled:false}),k%5===0?accent:m,x,0,z-.14);}
}
export function makeStage(spec,pooledActors=null){
 const s=new THREE.Scene(),set=new THREE.Group(),moving=new THREE.Group();s.add(set,moving);s.background=new THREE.Color(spec.sky);s.fog=new THREE.Fog(spec.sky,8.2,21);
 const hemi=new THREE.HemisphereLight(0xfff1d9,0x839cb0,.58),key=new THREE.DirectionalLight(0xffe8c6,.70),rim=new THREE.DirectionalLight(0xa8e5fa,.21);key.position.set(-5,7,2.5);rim.position.set(4,3,-4);s.add(hemi,key,rim);
 const stone=pal(spec.stone,spec.ivory,spec.sky),ivory=pal(spec.ivory,0xf8ebd4,spec.stone),gold=pal(0xc4a46d,0xffdb95,0x8a7776);
 const blue=pal(0x6bb6b7,0xb4e7d8,0x4b7f8f),ink=pal(0x3e5268,spec.stone,0x243847),rose=pal(0xc78b89,0xe8b3a3,0x926b89);
 const light=new THREE.MeshBasicMaterial({color:0xffe0a1}),mint=new THREE.MeshBasicMaterial({color:0xb6f4e4}),water=new THREE.MeshBasicMaterial({color:spec.sky});
 box(set,stone,0,-.57,-1,23,.9,17);box(set,ivory,0,-.08,.25,8,.16,5.7);
 for(let i=-7;i<=7;i++){box(set,gold,i*.49,.006,1.75,.23,.014,.028);box(set,stone,i*.49,.006,-1.1,.23,.014,.028);}
 const ring=(g,m,x,y,z,rad,w)=>mesh(g,new THREE.RingGeometry(rad-w,rad,56).rotateX(-Math.PI/2),m,x,y,z);
 ring(set,gold,0,.012,.1,1.34,.035);ring(set,blue,0,.014,.1,1.18,.027);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;let o=box(set,i%3?stone:gold,1.27*Math.cos(a),.019,.1+1.27*Math.sin(a),.14,.014,.065);o.rotation.y=-a;}
 // Grounded architectural silhouette. Repeated spaces are deliberately
 // altered into each chapter's visual motif rather than one recoloured set.
 const z=-1.75;
 function tree(x,z,h=1.7){
  cyl(set,rose,x,h*.40,z,.064,h*.8);
  // Low planter lip, small leaves and alternate branches catch side light.
  for(let k=0;k<5;k++){const a=k*2.399,dx=Math.cos(a)*.24,dz=Math.sin(a)*.24;const v=new THREE.Vector3(dx,h*.22,dz),o=mesh(set,new THREE.CylinderGeometry(.026,.043,v.length(),7),rose,x+dx*.5,h*.56,z+dz*.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());}
  for(let k=0;k<5;k++){let a=k*2.399;mesh(set,new THREE.IcosahedronGeometry(.55,1),k%2?blue:stone,x+Math.cos(a)*.32,h*.72+k*.09,z+Math.sin(a)*.3,1,.78,1);}
  mesh(set,new THREE.IcosahedronGeometry(.62,1),ivory,x,h+.08,z,1,.82,1);
 }
 function tower(x,z,h,roof=true){box(set,stone,x,h*.5,z,.72,h,.75);box(set,ivory,x,h,z,.86,.12,.86);if(roof)mesh(set,new THREE.ConeGeometry(.63,.78,4),blue,x,h+.43,z);box(set,ink,x,h*.66,z+.385,.19,.50,.025);}
 function gem(x,y,z,r=.20,mat=light){return mesh(moving,new THREE.OctahedronGeometry(r),mat,x,y,z);}
 function gear(x,y,z,r){const g=new THREE.Group();g.position.set(x,y,z);g.userData.motion='gear';moving.add(g);mesh(g,new THREE.TorusGeometry(r,.055,8,36),gold,0,0,0);for(let k=0;k<12;k++){const a=k*Math.PI/6,m=box(g,ivory,Math.cos(a)*(r+.045),Math.sin(a)*(r+.045),0,.16,.09,.12);m.rotation.z=a;}return g;}
 const mode=spec.motif;
 if(mode==='garden'){
  for(const side of [-1,1]){
   arch(set,stone,ivory,side*1.84,-4.9,2.5,3.25);
   for(let i=0;i<9;i++){
    const petal=mesh(moving,new THREE.SphereGeometry(.045,6,4),rose,side*(.68+(i*1.81)%2.16),0,1.1-i*.37,1,.22,.58);
    petal.userData.motion='petal';
   }
  }
 }

 // Layered horizon, raised garden bed, engraved base and staggered
 // architectural depth. Keep the actors' foreground silhouettes clear.
 const mist=pal(new THREE.Color(spec.sky).lerp(new THREE.Color(0xf1e4ca),.22),spec.ivory,spec.sky);
 for(let i=0;i<8;i++){const x=-8.0+i*2.25,h=.8+((i*7)%5)*.37;box(set,mist,x,h*.5,-6.5,1.85,h,.76);box(set,ivory,x,h+.05,-6.5,1.87,.10,.78);}
 box(set,stone,0,.13,-3.18,10.0,.26,1.3);box(set,ivory,0,.30,-3.18,10.2,.075,1.38);
 for(let i=-9;i<=9;i++){const x=i*.49;box(set,stone,x,.012,2.05,.36,.018,.08);box(set,gold,x,.014,2.15,.11,.019,.028);}
 for(const x of [-3.2,3.2]){box(set,rose,x,.09,-.32,.60,.18,.58);cyl(set,ivory,x,.38,-.32,.14,.42);cyl(set,gold,x,.62,-.32,.22,.08);mesh(set,new THREE.OctahedronGeometry(.10),mint,x,.78,-.32);}

 if(mode==='garden'){for(let x of [-2.15,2.15]){tree(x,-1.3,1.7);box(set,rose,x,.12,-1.3,1.1,.24,1.13);box(set,ivory,x,.27,-1.3,1.17,.075,1.19);box(set,stone,x,.311,-1.3,.86,.018,.88);for(let n=0;n<7;n++){const a=n*2.399;mesh(set,new THREE.IcosahedronGeometry(.085,0),n%2?blue:stone,x+.39*Math.cos(a),.36,-1.3+.40*Math.sin(a),1,.64,1);}}arch(set,ivory,gold,0,z,1.3,2.1);for(let i=0;i<5;i++)box(set,ivory,-.75+i*.38,.22+i*.13,z-.50,.38,.18+i*.26,.70);}
 if(mode==='cloister'){for(let x of [-2,0,2])arch(set,ivory,gold,x,z,1.45,2.36);box(set,blue,0,-.015,-1.04,5.9,.035,.46);for(const x of [-2.7,2.7])tower(x,-2.3,2.6,false);}
 if(mode==='water'){box(set,water,0,.013,-1.56,7,.035,1.6);for(let x of [-1.7,1.7]){tower(x,-1.85,2.35);gem(x,2.76,-1.85,.29,mint);}arch(set,ivory,gold,0,-2.6,1.9,2.57);for(let i=0;i<9;i++)ring(set,mint,-2+i*.51,.043,-1.22,.17,.013);}
 if(mode==='balance'){tower(-2,-1.85,2.8,false);tower(2,-1.85,1.8,false);cyl(set,ink,0,1,-2.1,.34,2);const beam=new THREE.Group();beam.position.set(0,2,-2.1);beam.userData.motion='balance';moving.add(beam);box(beam,ivory,0,0,0,4.1,.20,.6);for(const x of [-1.75,1.75]){box(beam,gold,x,.22,0,.7,.36,.7);mesh(beam,new THREE.OctahedronGeometry(.18),mint,x,.59,0);}beam.rotation.z=.19;}
 if(mode==='labyrinth'){for(let x of [-2.1,0,2.1]){tower(x,-2.2,2.1,false);gear(x,1.9,-1.80,.52);}for(let i=0;i<4;i++)box(set,rose,-2.3+i*1.5,.25,-.9,1.05,.5,.38);}
 if(mode==='rift'){
  box(set,water,0,.024,-1.5,6.7,.04,1.15);
  for(let d of [-1,1])for(let j=0;j<7;j++){let x=d*(1.35+j*.31),h=1.6+.35*Math.sin(j*1.5);mesh(set,new THREE.IcosahedronGeometry(1,1),stone,x,.36,-2.55-.08*j,.46,h,.65);let q=mesh(set,new THREE.OctahedronGeometry(.32),j%2?mint:light,x,.22+h*.74,-2.25,.55,1.7,.55);q.rotation.z=d*.29;}
  for(const d of [-1,1]){cyl(set,ink,d*1.12,.28,-1.75,.28,.56);let q=mesh(moving,new THREE.TorusGeometry(.46,.035,10,48),gold,d*1.12,1,-1.75);q.rotation.y=d*.60;q.userData.motion='orbit';gem(d*1.12,1,-1.75,.19,d<0?mint:light);}
  arch(set,stone,gold,0,-2.95,1.7,2.65);gem(0,2.5,-2.8,.23,mint);
 }
 if(mode==='palace'){
  // Upper archive gallery, gold window tracery and the two sealed letters.
  for(let x of [-2.5,0,2.5]){arch(set,ivory,gold,x,-2.0,1.46,2.35);arch(set,ivory,gold,x,-4.0,1.54,3.50);}
  box(set,blue,0,2.46,-2.16,7.2,.23,.68);box(set,gold,0,2.60,-2.0,7.25,.06,.70);
  for(let i=0;i<=22;i++)cyl(set,ivory,-3.6+i*.326,2.81,-1.76,.031,.42);
  box(set,gold,0,3.03,-1.76,7.30,.064,.14);
  for(let d of [-1,1]){
   for(let i=0;i<5;i++){let x=d*(1.5+i*.25);box(set,ink,x,.78,-2.73,.20,1.55,.43);for(let j=0;j<4;j++){box(set,ivory,x,.27+j*.34,-2.46,.22,.04,.18);box(set,[blue,rose,gold][(i+j)%3],x,.40+j*.34,-2.46,.14,.19,.14);}}
   const desk=box(set,blue,d*.94,.37,-.70,.58,.74,.42);box(set,ivory,d*.94,.76,-.70,.68,.075,.51);
   const q=makeLetter(0xf5dfb9,d<0?0x62bcae:0xc98c68);q.position.set(d*.55,1.01,-.18);q.rotation.x=-.32;q.rotation.y=d*.20;q.userData.motion='letter';q.userData.side=d;moving.add(q);
   for(let j=0;j<5;j++)box(set,blue,d*(2.1+j*.22),.11+j*.13,-1.05,.23,.22+j*.26,.66);
  }
  ring(set,gold,0,.046,.3,.89,.016);
  const dome=mesh(set,new THREE.SphereGeometry(.86,32,16,0,Math.PI*2,0,Math.PI/2),blue,0,3.49,-3.42);dome.scale.set(1,.68,.72);
  mesh(set,new THREE.OctahedronGeometry(.15),light,0,4.15,-3.42);
 }

 if(mode==='grove'){for(let j=0;j<9;j++){const x=-3+j*.75;mesh(set,new THREE.DodecahedronGeometry(1,0),stone,x,-.22,-2.5,.65,2.5+(j%3)*.35,.85);for(let k=0;k<3;k++){const p=new THREE.Vector3(x,.3+k*.68,-2+.18*Math.sin(k));mesh(set,new THREE.OctahedronGeometry(.16),gold,p.x,p.y,p.z,.72,1.7,.72);}}for(const x of [-1.25,1.25]){tree(x,-1.15,2.05);mesh(moving,new THREE.OctahedronGeometry(.25),gold,x,1.25,-.7);}arch(set,ivory,gold,0,-2.25,1.36,2.18);}
 if(mode==='forest'){for(let i=0;i<9;i++)tree(-3+i*.75,-2.1-(i%2)*.64,1.45+(i%3)*.35);arch(set,ivory,gold,0,-1.4,1.36,2.18);for(let x of [-.45,.45])mesh(moving,new THREE.CylinderGeometry(.13,.24,.33,16),gold,x,1.61,-1.4);}
 if(mode==='companion'){box(set,water,0,.012,-1.4,7,.035,1.48);for(let x of [-2.1,2.1])tower(x,-2.2,1.5);box(set,ivory,0,.18,-2.1,4.5,.30,.72);for(let x of [-1.55,1.55])arch(set,stone,gold,x,-2.65,1.31,2);}
 if(mode==='tide'){for(const x of [-1,1])box(set,stone,x*1.40,.76,-1.9,.23,1.52,2);box(set,ivory,0,.10,-1.9,3.1,.20,2);box(set,rose,0,1.6,-2.87,3.05,.18,.36);let lid=box(moving,gold,0,1.75,-2.25,3.1,.12,1.6);lid.rotation.x=-.42;lid.userData.motion='lid';gem(0,1.18,-2.0,.34,mint);}
 if(mode==='orbit'){for(let x of [-2.6,2.6])tower(x,-2.15,1.8);cyl(set,stone,0,.42,-2.1,.62,.84);for(let i=0;i<3;i++){let q=mesh(moving,new THREE.TorusGeometry(.72+i*.24,.027,8,64),i%2?gold:mint,0,1.75,-2);q.rotation.set(i*.60,i*.85,i*.3);q.userData.motion='orbit';}gem(0,1.76,-2,.28);}
 if(mode==='wind'){for(let i=0;i<9;i++){const x=-2.8+i*.70,h=.65+Math.sin(i*Math.PI/8)*1.72;cyl(set,i%2?stone:ivory,x,h*.5,-1.75,.26,h);cyl(set,gold,x,h,-1.75,.29,.09);cyl(set,ink,x,h+.05,-1.75,.21,.02);}}
 if(mode==='atlas'){for(let x of [-2.25,2.25]){box(set,ink,x,1.30,-2.2,1.45,2.60,.48);for(let row=0;row<4;row++)for(let j=0;j<7;j++)box(set,[rose,ivory,blue,gold][(row+j)%4],x-.55+j*.18,.32+row*.61,-1.91,.13,.42-(j%3)*.06,.24);}arch(set,ivory,gold,0,-2.2,1.65,2.63);for(const x of [-.65,.65]){box(set,ivory,x,.35,-1.6,.62,.70,.45);let q=box(moving,x<0?mint:light,x,.83,-1.6,.46,.06,.40);q.rotation.x=.28;}}
 if(mode==='river'){box(set,water,0,.012,-1.6,7,.035,1.8);for(const x of [-2.5,2.5]){arch(set,ivory,gold,x,-2.40,1.3,1.85);tree(x,-3.1,1.2);}mesh(moving,new THREE.SphereGeometry(.43,24,12),mint,-.85,2.1,-2.6);mesh(moving,new THREE.SphereGeometry(.32,24,12),light,.85,1.88,-2.55);box(set,stone,0,.13,-1.3,1.35,.22,.75);}
 if(mode==='sanctum'){for(let x of [-2.6,2.6]){tower(x,-1.95,2.3,false);gem(x,2.65,-1.95,.29,mint);}arch(set,ivory,gold,0,-2.15,2.18,2.65);for(let i=0;i<6;i++){let x=-2.0+i*.8;mesh(set,new THREE.ConeGeometry(.30,.9+(i%3)*.32,5),stone,x,.46,-3.0);}gem(0,1.8,-2.2,.38);}
 if(mode==='echo'){
   box(set,ink,0,.05,-1.9,6.7,.10,2.4);
   for(const d of [-1,1]){const x=d*2.2;tower(x,-2.45,3.15,false);for(const z of [-1.85,-2.76])box(set,gold,x+d*.34,1.6,z,.065,2.90,.07);
     const car=new THREE.Group();car.position.set(x,d<0?.24:2.10,-1.82);car.userData.motion='echoCar';car.userData.direction=d;moving.add(car);box(car,ivory,0,0,0,.9,.22,.88);mesh(car,new THREE.OctahedronGeometry(.21),d<0?mint:light,0,.43,0);gear(x,2.99,-1.84,.36);
     arch(set,gold,ivory,x,-2.78,.75,1.65);
   }
   arch(set,ivory,gold,0,-2.75,2.0,2.75);mesh(set,new THREE.CircleGeometry(.76,64),light,0,2,-3.0);for(let i=0;i<3;i++){const r=mesh(moving,new THREE.TorusGeometry(.45+i*.15,.022,8,50),i%2?gold:mint,0,1.65,-1.96);r.userData.motion='orbit';r.rotation.y=i*.3;}
 }
 if(mode==='mirror'){
   for(let i=0;i<9;i++){let x=-4+i*.98;mesh(set,new THREE.DodecahedronGeometry(.69+(i%3)*.27,0),i%2?stone:ink,x,.6+(i%3)*.5,-3.8,1.05,1.7,1.0);}
   box(set,water,0,.018,-1.54,6.18,.04,1.33);
   for(const d of [-1,1]){tower(2.2*d,-2.65,2.82,false);arch(set,ivory,gold,d*1.65,-2.35,1.20,2.12);tree(d*2.85,-2.5,1.38);for(let i=0;i<5;i++)box(set,ivory,d*(.82+i*.32),.1+i*.16,-1.8,.34,.20+i*.32,.67);}
   arch(set,ivory,gold,0,-3.0,1.56,2.75);
   for(let d of [-1,1]){let q=mesh(moving,new THREE.TorusGeometry(.76,.045,10,64),d<0?mint:gold,d*.55,1.62,-2.03);q.rotation.y=d*.55;q.userData.motion='orbit';gem(d*.55,1.62,-2.03,.20,d<0?mint:light);}
 }
 if(mode==='meridian'){for(let x of [-2,0,2])arch(set,ivory,gold,x,-2,1.43,2.27);tower(0,-2.75,2.7);gear(0,2.1,-2.35,.49);ring(set,gold,0,.025,-.7,.72,.07);}
 batchStaticArt(set,'Original story scenery');
 const actors=pooledActors||[0,1].map(role=>{const a=new Ida();applySkin(a,role);a.group.scale.setScalar(.92);a.presenceRing.visible=false;a._coopBeacon.group.visible=false;a._celebrating=true;return a;});for(const a of actors)s.add(a.group);
 const star=new THREE.Group();s.add(star);
 const core=mesh(star,new THREE.OctahedronGeometry(.12),light,0,0,0);const halo=mesh(star,new THREE.TorusGeometry(.21,.009,8,38),mint,0,0,0);
 const pts=new Float32Array(180);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pts,3));const dust=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffe6b8,size:.026,transparent:true,opacity:.73,depthWrite:false}));s.add(dust);
 const glow=new THREE.PointLight(0xffb955,0,4,1.6);
 star.add(glow);
 // Star bloom is depth tested so it disappears behind scenery.
 const bloom=new THREE.Mesh(new THREE.PlaneGeometry(1.52,1.52),new THREE.ShaderMaterial({
  transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
  uniforms:{strength:{value:.5}},
  vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform float strength;void main(){float r=length(v);float ray=exp(-abs(v.y)*112.)*.28+exp(-abs(v.x)*135.)*.16;float a=(exp(-10.*r)+ray)*(1.-smoothstep(.12,.49,r));gl_FragColor=vec4(1.,.79,.42,a*strength);}'
 }));
 star.add(bloom);
 key.castShadow=true;
 Object.assign(key.shadow.camera,{near:.15,far:22,left:-5.8,right:5.8,bottom:-5.8,top:5.8});
 key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00085;key.shadow.normalBias=.033;
 for(const group of [set,moving,...actors.map(a=>a.group)])group.traverse(o=>{
  if(o.isMesh&&!o.material?.transparent){o.castShadow=true;o.receiveShadow=true;if(o.material?.isMeshStandardMaterial)o.material.shadowSide=THREE.BackSide;}
 });
 s.fog.near=6.9;s.fog.far=15.8;
 return {s,set,moving,actors,star,core,halo,pts,dust,glow,rim,key,hemi,bloom};
}
export class ChapterPrelude {
 constructor(game){this.game=game;this.active=false;this.stage=null;this.camera=new THREE.PerspectiveCamera(39,1,.05,40);}
 start(data){
  const doc=this.game._viewport?.document,curtain=doc?.getElementById('chapter-curtain'),spec=CHAPTER_STORIES[data.id-1];
  if(!curtain||!spec||!this.game.renderer?.domElement)return false;
  this.cancel();this.spec=spec;this.stage=makeStage(spec,this.pooledActors);this.pooledActors=this.stage.actors;
  const size=this.game.renderQuality==='high'?1024:512;
  this.stage.key.shadow.mapSize.set(size,size);this.startAt=performance.now();this.active=true;
  if(!this.ui){const el=this.ui=doc.createElement('section');el.className='prelude-film';el.innerHTML='<div class="prelude-top"><p class="prelude-chapter"></p><h2></h2></div><button class="prelude-skip" type="button">跳过 ›</button><p class="prelude-line" aria-live="polite"></p><div class="prelude-track"><i></i></div>';curtain.append(el);el.querySelector('button').addEventListener('click',e=>{e.stopPropagation();this.game.dismissCurtain();});}
  this.ui.querySelector('.prelude-chapter').textContent='CHAPTER '+String(spec.id).padStart(2,'0');
  this.ui.querySelector('h2').textContent=spec.name;
  curtain.classList.add('prelude-mode');doc.body.classList.add('prelude-playing');this.ui.hidden=false;this.lastBeat=-1;this.sample(0);return true;
 }
 sample(ms){
  if(!this.active)return;
  const q=preludeBeat(ms),t=ms/1000,{actors,moving,star,core,halo,pts,dust}=this.stage;
  for(let i=0;i<2;i++){const a=actors[i],d=i===0?-1:1,step=Math.sin(t*7+i*Math.PI)*Math.sin(Math.PI*q.approach),lead=(this.spec.id%2===0?0:1)===i,gesture=(lead?ease((q.t-.28)/.20)*(1-ease((q.t-.68)/.15)):ease((q.t-.49)/.17)*(1-ease((q.t-.78)/.12)));a.group.position.set(d*(1.03-.50*q.approach),.012,.72-.49*q.approach-(lead?.14*q.approach:0));a.group.rotation.y=-d*.60*(1-q.reveal);a.body.position.y=Math.abs(step)*.028;a.headGroup.rotation.set(-.03-.09*q.reveal,-d*.12,0);for(const leg of a.legs){a.poseLeg(leg,step*.05*leg.side,Math.max(0,step*leg.side)*.034,step*.45*leg.side);leg.arm.rotation.z=leg.side*(.20+.35*q.reveal+(leg.side===-d?gesture*.62:0));leg.arm.rotation.x=(leg.side===-d?-gesture*.32:0);}a.drape(step*.21,Math.abs(step)*.12,0);}
  moving.children.forEach((m,i)=>{if(!m.userData.preludeBase)m.userData.preludeBase={z:m.rotation.z,y:m.rotation.y,x:m.rotation.x,py:m.position.y};const r=m.userData.preludeBase,k=m.userData.motion;if(k==='petal'){
   const fall=(i*.618+t*.115)%1;
   m.position.y=3.3*(1-fall);m.position.x=(m.userData.baseX??=m.position.x)+.25*Math.sin(t+i);
   m.rotation.set(t*.78+i,t*.46,i+.55*Math.sin(t));
   const size=Math.sin(Math.PI*fall);m.scale.set(size,.22*size,.58*size);
  }else if(k==='gear')m.rotation.z=r.z+(i%2?-1:1)*t*.22*q.approach;else if(k==='balance')m.rotation.z=r.z*(1-q.reveal)-Math.sin(t*.8)*.06*q.approach;else if(k==='echoCar')m.position.y=r.py+(1.17-r.py)*q.reveal;else if(k==='letter'){m.rotation.x=r.x-.24*q.reveal;m.rotation.y=r.y+m.userData.side*.32*q.approach;m.position.y=r.py+.44*q.reveal+.045*Math.sin(t*1.55+i);}else if(k==='lid')m.rotation.x=r.x-.48*q.approach;else if(k==='orbit'){m.rotation.y=r.y+t*.24;m.rotation.z=r.z+Math.sin(t*.6+i)*.16;}else if(m.geometry?.type==='OctahedronGeometry'||m.geometry?.type==='TorusGeometry'||m.geometry?.type==='SphereGeometry'){m.rotation.y=r.y+t*.27;m.position.y=r.py+.075*Math.sin(t*1.4+i)*q.approach;}});
  star.position.set(0,.83+.78*q.reveal+.075*Math.sin(t*2.3),.22);star.scale.setScalar(.45+.72*q.approach);core.rotation.set(t*.57,t*.77,.2);halo.rotation.set(.2,t*.60,.27);
  for(let i=0;i<pts.length/3;i++){const a=i*2.399+t*.09,r=.45+(i%19)*.11;pts.set([Math.cos(a)*r,.18+(i%17)*.115+.11*Math.sin(t+i),Math.sin(a)*r-.45],i*3);}dust.geometry.attributes.position.needsUpdate=true;
  this.stage.glow.intensity=this.game.renderQuality==='low'?0:(.32+q.approach*.8+q.reveal*1.2)*(.96+.04*Math.sin(4*t));
  this.stage.rim.intensity=.32+.46*q.reveal;
  this.stage.key.intensity=.76-.22*q.reveal;
  this.stage.hemi.intensity=.49-.14*q.reveal;
  this.stage.bloom.material.uniforms.strength.value=.52+.53*q.reveal+.10*Math.sin(t*2);
  this.ui.style.setProperty('--dissolve',String(ease(1-Math.abs(q.t-.83)/.092)));
  if(q.beat===2&&this.lastBeat===1){
    if(this.spec.id!==1)this.game.levelFlow.sound?.playArrival?.();
    if(this.game.controls?.mode==='gamepad')this.game.controls.rumble('star');
  }
  if(q.beat!==this.lastBeat){const line=this.ui.querySelector('.prelude-line');line.textContent=this.spec.lines[q.beat];
    if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)line.animate?.([{opacity:0},{opacity:1}],{duration:580});this.lastBeat=q.beat;}
  this.ui.querySelector('.prelude-track i').style.transform='scaleX('+q.t+')';
  return q;
 }
 render(now=performance.now()){
  if(!this.active)return false;
  const ms=Math.min(PRELUDE_DURATION,now-this.startAt),q=this.sample(ms),r=this.game.renderer,aspect=(r.domElement.clientWidth||r.domElement.width)/Math.max(1,r.domElement.clientHeight||r.domElement.height);
  // Independent cinematic camera. Wide reveal, intimate two-shot, pull
  // back to actual map; no mutation of gameplay camera or player anchors.
  if(q.t>.83){r.render(this.game.scene,this.game.camera);return true;}
  const zoom=Math.min(1.74,Math.max(1,1.04/aspect)),dist=(6.45-2*q.approach+.35*q.reveal)*zoom;
  this.stage.s.fog.near=dist+1.15;this.stage.s.fog.far=dist+8.8;
  const angles=[.84,-.8,.42,1.05,-1.05,.65,-.75,.87,-.62,1.10,-.9,.50,-.52,.84,-.64,.47,-.87,.95,-.72],angle=angles[this.spec.id-1]??0;this.camera.aspect=aspect;this.camera.position.set(angle*(1.48-1.68*q.approach)+.07*Math.sin(ms*.0008),2.56-.96*q.approach+(this.spec.id===9?.22:0),dist);this.camera.lookAt(0,.94+.12*q.reveal,-.28);this.camera.updateProjectionMatrix();
  this.stage.bloom.quaternion.copy(this.camera.quaternion);
  const shadows=r.shadowMap,previous=shadows.enabled;
  shadows.enabled=this.game.renderQuality!=='low';
  try{r.render(this.stage.s,this.camera);}finally{shadows.enabled=previous;}
  return true;
 }
 cancel(){
  this.active=false;this.ui?.parentElement?.classList.remove('prelude-mode');this.ui?.ownerDocument?.body?.classList.remove('prelude-playing');if(this.ui)this.ui.hidden=true;
  if(this.stage){this.stage.key.shadow.dispose?.();const gs=new Set(),ms=new Set();for(const root of [this.stage.set,this.stage.moving,this.stage.star,this.stage.dust])root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m);}});for(const a of this.stage.actors)a.group.parent?.remove(a.group);for(const g of gs)g.dispose();for(const m of ms)m.dispose();this.stage=null;}
 }
}
