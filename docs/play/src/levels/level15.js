import {buildEchoObservatory} from '../art/echoObservatory.js';
import {Elevator} from '../mechanisms.js';
import {goalAltar} from '../core/props.js';
import {sound} from '../audio.js';
export const level15={
 id:15,title:'第十五章 · 双生回音塔',subtitle:'The Resonant Observatory',description:'两座反向升降台，两个相隔的共鸣环。只有在彼此回应时，归家的星桥才会显现。',
 hint:'星旅伴去左方低位升降台，灯旅伴从右侧阶梯登高。分别站在台上，6.5 秒内各按 F；待升降台平层后，各自去尽头圆环再次共鸣。单人训练可依次点亮。',interior:true,
 theme:{masonry:'sandstone',refined:true,shadow:0x555371,skyTop:'#8793b9',skyBottom:'#d7c6ca',accent:'#efd396',haze:'#777c9d',hazeAmount:.12,breeze:.12},ambientFreq:155.56,ambientMode:'celestial',
 build(b){
 const pal=(n,t,l,s,k)=>b.pal(n,l,{top:t,lit:l,shade:s,core:k});const p={stone:pal('stone',0xa5a9c4,0x7c809f,0x535875,0x424763),ivory:pal('ivory',0xede1cc,0xc7bbc2,0x998aa6,0x776d8e),gold:pal('gold',0xffdf9a,0xcbb074,0x977e72,0x785f67),teal:pal('teal',0xa8e4de,0x67b5b8,0x547d96,0x425773)};
 const g=b.graph;g.autoLink=false;const t=b.terrain({name:'Observatory terraced path',palette:'ivory',baseY:-1.2});
 const map=new Map(),key=(x,y,z)=>[x,y,z].join(','),cell=(x,y,z,id=key(x,y,z),palette='ivory')=>{t.cell(x,y,z,{id,palette});map.set(key(x,y,z),id);return id;};
 for(let x=-4;x<=4;x++)for(let z=3;z<=5;z++)cell(x,0,z,x===0&&z===5?'start':key(x,0,z));
 cell(-3,0,1,'star_dock');cell(-3,0,2);g.chain(['star_dock',key(-3,0,2),key(-3,0,3)]);
 for(const [k,id] of map){const [x,y,z]=k.split(',').map(Number);if(z<3)continue;for(const [dx,dz] of [[1,0],[0,1]]){const other=map.get(key(x+dx,y,z+dz));if(other)g.link(id,other);}}
 const lampStair=t.stairs(3,2,1,'z+',2,{id:'lamp_entry_stair',palette:'ivory'});g.link(key(3,0,3),lampStair[1]);
 const cars=[new Elevator({builder:b,id:'echo_star_lift',position:new THREE.Vector3(-3,0,0),positions:[0,1],axis:'y',handle:false}).attach(),new Elevator({builder:b,id:'echo_lamp_lift',position:new THREE.Vector3(3,2,0),positions:[2,1],axis:'y',handle:false}).attach()];
 const bridge=new Elevator({builder:b,id:'echo_star_bridge',position:new THREE.Vector3(0,-1.35,-3),positions:[-1.35,1],axis:'y',handle:false,noRiderMove:true}).attach();
 const amber=new THREE.MeshBasicMaterial({color:0xffd797}),cyan=new THREE.MeshBasicMaterial({color:0x7be8e2});
 const mesh=(h,geo,m,x,y,z)=>{let o=new THREE.Mesh(geo,m.material||m);o.position.set(x,y,z);h.add(o);return o;},box=(h,m,x,y,z,w,H,d)=>mesh(h,new THREE.BoxGeometry(w,H,d),m,x,y,z);
 const carIds=['star_car','lamp_car'],forks=['star_fork','lamp_fork'];
 cars.forEach((c,i)=>{c.automatic=true;c.addTile(0,0,0,carIds[i],i?p.gold:p.teal,{thickness:.30,w:.94,d:.95,controlOnly:true});mesh(c.group,new THREE.RingGeometry(.31,.4,48).rotateX(-Math.PI/2),i?amber:cyan,0,.025,0);for(const side of [-1,1])box(c.group,p.gold,side*.43,.009,0,.06,.08,.94);box(c.group,p.stone,0,-.44,0,.60,.31,.64);c.updateNodes();});
 bridge.automatic=true;for(let x=-2;x<=2;x++){bridge.addTile(x,0,0,'echo_bridge_'+x,p.ivory,{thickness:.34,w:.99,d:.99,controlOnly:true});for(const z of [-.43,.43])box(bridge.group,p.gold,x,.006,z,.98,.08,.055);}bridge.updateNodes();
 let mode=false,stage=0,mask=0;
 const equal=()=>cars.every(c=>c.index===1&&!c.inTransit),open=()=>bridge.index===1&&!bridge.inTransit;
 g.rule(['star_dock','star_car'],()=>stage===0&&!cars[0].inTransit);g.rule([lampStair[0],'lamp_car'],()=>stage===0&&!cars[1].inTransit);
 for(let i=0;i<2;i++){let d=i?1:-1,x=d*3,outer=d*4;const wing=cell(x,1,-1,'wing_'+i),wing2=cell(x,1,-2,'wing2_'+i);cell(x,1,-3,forks[i],i?'gold':'teal');g.rule([carIds[i],wing],equal);g.chain([wing,wing2,forks[i]]);
 // Side return routes support reconnects, and give both players a route
 // back to the entrance after the lifts have been permanently aligned.
 const base=cell(outer,0,2,'return_base_'+i),st=t.stairs(outer,1,1,'z+',1,{id:'echo_return_'+i,palette:'stone'});g.link(key(outer,0,3),base);g.rule([base,st[0]],equal);const top=cell(outer,1,0,'return_top_'+i,'stone'),side=cell(outer,1,-1,'return_side_'+i,'stone');g.chain([st[0],top,side,wing]);
 }
 g.chain([-2,-1,0,1,2].map(x=>'echo_bridge_'+x));g.rule([forks[0],'echo_bridge_-2'],open);g.rule([forks[1],'echo_bridge_2'],open);
 cell(0,1,-4,'goal','gold');g.rule(['echo_bridge_0','goal'],open);
 buildEchoObservatory(b,p);
 const lights=[];for(let i=0;i<2;i++){const x=i?3:-3,m=i?amber:cyan;mesh(b.group,new THREE.RingGeometry(.32,.40,48).rotateX(-Math.PI/2),m,x,1.02,-3);const gp=new THREE.Group();gp.position.set(x,1,-4.14);b.group.add(gp);box(gp,p.stone,0,.17,0,.66,.34,.65);mesh(gp,new THREE.CylinderGeometry(.22,.32,.51,10),p.ivory,0,.53,0);let crystal=mesh(gp,new THREE.OctahedronGeometry(.24),m,0,1.00,0);let hoop=mesh(gp,new THREE.TorusGeometry(.36,.029,8,42),p.gold,0,1.0,0);lights.push({crystal,hoop});}
 b.animators.push(time=>{lights.forEach(({crystal,hoop},i)=>{crystal.rotation.y=time*.65*(i?1:-1);crystal.position.y=1+.05*Math.sin(time*1.9+i);crystal.scale.setScalar(stage===2||stage===1&&(mask&(1<<i))?1.22:1);hoop.rotation.y=Math.sin(time*.6)*.22;});});
 b.decor(goalAltar({gem:0xffe4aa,pal:p.gold,halo:0x96e1e1}),{x:0,y:1,z:-4,w:.8,h:1.7,d:.8,name:'echo return star',soft:true});
 function set(next,bits,fx=true,timing=null){if(!Number.isInteger(next)||next<stage||next>2||!Number.isInteger(bits)||bits<0||bits>3)return false;if(next===stage){if(mask!==bits){mask=bits;g.refresh();}return true;}const tm=timing&&next===stage+1?timing:{};if(next>=1)for(const c of cars)if(c.index===0)c.step(1,next===1?tm:{});if(next>=2&&bridge.index===0)bridge.step(1,next===2?tm:{});stage=next;mask=bits;g.refresh();if(fx)sound.playToggle(true);return true;}
 const targets=()=>stage===0?carIds:stage===1?forks:[null,null];
 const canUse=(node,role=0)=>stage<2&&(stage===0||equal())&&(mode?node===targets()[role]:targets().includes(node)&&!(mask&(1<<targets().indexOf(node))));
 return {startNodeId:'start',goalNodeId:'goal',rotatable:false,frame:{floorY:-1.55,padding:1.16,sceneryMargin:1.12,headroom:3.7},
 setEchoCoop(active,checkpoint=0,bits=0,timing=null){if(mode&&!active&&stage<2){mask=0;g.refresh();}mode=active;if(active)set(checkpoint,bits,false,timing);},
 useSoloEcho(node){if(mode||!canUse(node))return false;const bits=mask|(1<<targets().indexOf(node));return set(bits===3?stage+1:stage,bits===3&&stage===0?0:bits);},
 echoState:()=>({mode:mode?'coop':'solo',stage,mask,equal:equal(),open:open(),nextStar:targets()[0],nextLamp:targets()[1]}),echoCanUse:canUse,puzzleState:()=>[stage,mask,equal(),open()]};
 }};
