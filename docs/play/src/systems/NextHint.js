import {warmRecoveryChapter} from './hintRecoveryLoader.js';
import {planHint} from './hintPolicy.js';
import {hintRoutes} from './hintRoutes.js';
const identity=h=>h&&[h.kind,h.target||null,h.button||null,h.dir??null,h.stop??null,h.text].join('|');
export class NextHint{
 constructor(game,{doc=document,win=window}={}){
  this.game=game;this.doc=doc;this.win=win;this.current=null;this.lastRequest=-Infinity;this.lastRemote=-Infinity;this.count=0;this.nextCheck=0;
  const button=this.button=doc.createElement('button');button.id='btn-next-hint';button.className='icon-btn';button.type='button';button.title='高亮下一步（H）';button.setAttribute('aria-label','提示下一步');button.textContent='提示';
  const anchor=doc.getElementById('btn-coop-in-game');anchor.after(button);
  const card=this.card=doc.createElement('aside');card.id='next-hint-status';card.hidden=true;card.setAttribute('role','status');card.setAttribute('aria-live','polite');
  card.innerHTML='<div class="next-hint-header"><strong>下一步</strong><button aria-label="关闭提示" type="button">×</button></div><p></p>';doc.body.append(card);
  card.querySelector('button').addEventListener('click',()=>this.clear());
  const ring=this.ring=new THREE.Group();ring.name='Local next-step hint';ring.visible=false;ring.userData.pickDisabled=true;
  const mat=this.mat=new THREE.MeshBasicMaterial({color:0xffe3a0,transparent:true,opacity:1,depthTest:false,depthWrite:false,side:THREE.DoubleSide});
  const outer=new THREE.Mesh(new THREE.RingGeometry(.30,.39,48).rotateX(-Math.PI/2),mat);outer.renderOrder=950;
  const center=new THREE.Mesh(new THREE.RingGeometry(.10,.15,32).rotateX(-Math.PI/2),mat);center.renderOrder=950;ring.add(outer,center);
  // Local-only luminous surface: never mutate shared level materials or pick targets.
  this.surfaceMat=new THREE.MeshBasicMaterial({color:0xffe3a0,transparent:true,opacity:.32,depthWrite:false,depthTest:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(.84,.84).rotateX(-Math.PI/2),this.surfaceMat);surface.renderOrder=949;ring.add(surface);
  this.surface=surface;
  this.haloMat=new THREE.MeshBasicMaterial({color:0xffe3a0,transparent:true,opacity:.18,depthWrite:false,depthTest:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const halo=new THREE.Mesh(new THREE.RingGeometry(.39,.59,48).rotateX(-Math.PI/2),this.haloMat);halo.renderOrder=949;ring.add(halo);
  for(let k=0;k<4;k++){const a=k*Math.PI/2,q=new THREE.Mesh(new THREE.BoxGeometry(.14,.018,.04),mat);q.position.set(Math.cos(a)*.50,.01,Math.sin(a)*.50);q.rotation.y=-a;q.renderOrder=951;ring.add(q);}
  const contrast=new THREE.Mesh(new THREE.RingGeometry(.28,.43,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x193a45,depthTest:false,depthWrite:false,transparent:true,opacity:.89,side:THREE.DoubleSide}));contrast.renderOrder=948;ring.add(contrast);
  this.crumbs=new THREE.Group();this.crumbs.userData.pickDisabled=true;game.scene.add(this.crumbs);
  this.crumbMat=new THREE.MeshBasicMaterial({color:0xffe3a0,transparent:true,opacity:.65,depthTest:false,depthWrite:false,side:THREE.DoubleSide});
  const crumbGeo=new THREE.RingGeometry(.10,.16,24).rotateX(-Math.PI/2);
  for(let i=0;i<12;i++){const q=new THREE.Mesh(crumbGeo,this.crumbMat);q.visible=false;q.renderOrder=947;this.crumbs.add(q);}
  game.scene.add(ring);
  this.marker=doc.createElement('div');this.marker.id='next-hint-marker';this.marker.hidden=true;this.marker.textContent='▼';this.marker.setAttribute('aria-hidden','true');doc.body.append(this.marker);
  button.addEventListener('click',()=>this.request());
  win.addEventListener('keydown',e=>{if(e.code!=='KeyH'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,[contenteditable="true"]')||e.defaultPrevented)return;if(this.available()){e.preventDefault();this.request();}});
  for(const event of ['levelChanged','actChanged','titleScreenShown'])win.addEventListener(event,()=>{this.clear();if(event==='levelChanged')warmRecoveryChapter(game.currentLevel?.id);});
 }
 available(){const g=this.game;return !!g.levelRuntime&&!g.isOnTitleScreen&&!g.curtainActive&&!g.prelude?.active&&!g.reunion?.active&&!g.levelFlow.victoryFired&&!this.doc.querySelector('.modal-backdrop.active,dialog[open]');}
 request(remote=false){
  const now=performance.now();
  if(!this.available()||now-(remote?this.lastRemote:this.lastRequest)<600)return false;
  if(remote)this.lastRemote=now;else this.lastRequest=now;
  const g=this.game;warmRecoveryChapter(g.currentLevel.id);const plan=planHint(g,hintRoutes);
  this.clear();this.count++;this.current={expires:now+120000,chapter:g.currentLevel.id,act:g.activeAct||0,seat:g.coop?.myRole,active:!!g.coop?.active};
  this.setPlan(plan);
  if(!remote)g.palaceFocus?.overviewForHint(plan.target);
  this.card.hidden=false;
  const name=g.coop?.active?(g.coop.effectiveRole===0?'星旅伴':'灯旅伴'):'你';
  this.card.querySelector('strong').textContent=remote?'旅伴请求 · '+name:name+' · 下一步';
  this.button.setAttribute('aria-pressed','true');
  if(!remote&&g.coop?.active)g.coop.send({t:'hint_request',chapter:g.currentLevel.id,act:g.activeAct||0});
  this.update(now);return true;
 }
 setPlan(plan){
  Object.assign(this.current,plan,{target:plan.target||null,button:plan.button||null,dir:plan.dir??null,stop:plan.stop??null,key:identity(plan)});
  this.card.dataset.kind=plan.kind;this.card.querySelector('p').textContent=plan.text;
  this.lit?.classList.remove('next-hint-active');this.lit=null;
  this.pathKey=null;this.crumbs.children.forEach(q=>q.visible=false);
  if(plan.button){
   const fold=this.doc.getElementById('resonance-fold'),dock=this.doc.getElementById('resonance-dock');if(plan.button.startsWith('resonance-')&&dock?.dataset.folded==='true')fold?.click();
   const el=this.doc.getElementById(plan.button);if(el&&!el.disabled){el.classList.add('next-hint-active');this.lit=el;}
  }
 }
 receive(d){if(d.chapter!==this.game.currentLevel?.id||d.act!==(this.game.activeAct||0)||!this.game.coop?.active)return false;return this.request(true);}
 clear(){
  this.current=null;this.ring.visible=false;this.crumbs.children.forEach(q=>q.visible=false);this.pathKey=null;this.marker.hidden=true;this.card.hidden=true;this.button.setAttribute('aria-pressed','false');
  this.lit?.classList.remove('next-hint-active');this.lit=null;
 }
 update(now=performance.now()){
  const h=this.current,g=this.game;
  if(!h)return;
  if(!this.available()||now>=h.expires||h.chapter!==g.currentLevel?.id||h.act!==(g.activeAct||0)||h.active!==!!g.coop?.active||h.seat!==g.coop?.myRole||g.coop?._waitingForPeer){this.clear();return;}
  if(now>=this.nextCheck){
   this.nextCheck=now+200;
   if(!g.ida.isMoving&&!g.cameraRig.isOrbiting&&!g.inputLocked){const next=planHint(g,hintRoutes);if(identity(next)!==h.key)this.setPlan(next);}
  }
  let pos=null,normal=null;
  if(h.target&&h.kind==='mechanism'){
   const m=g.builder.mechanisms.find(m=>m.id===h.target);
   if(m){const obj=m.handle?.visible?m.handle:m.group;pos=obj.getWorldPosition(new THREE.Vector3());normal=new THREE.Vector3(0,1,0);}
  }else if(h.target){
   const n=g.builder.graph.nodes.get(h.target);if(n){pos=n.position.clone();normal=n.normal;}
  }
  if(!pos){this.ring.visible=false;this.marker.hidden=true;return;}
  const col=g.coop?.active?(g.coop.effectiveRole===1?0xffd183:0x86f6ff):0xffe3a0;
  this.crumbMat.color.setHex(col);
  const pathKey=h.kind==='walk'&&!g.ida.isMoving?h.target+'|'+g.ida.currentTileId:null;
  if(pathKey&&pathKey!==this.pathKey){
   this.pathKey=pathKey;const ids=g.builder.graph.findPath(g.ida.currentTileId,h.target)?.slice(1,-1)||[];
   this.crumbs.children.forEach((q,i)=>{const n=g.builder.graph.nodes.get(ids[i]);q.visible=!!n;if(n){q.position.copy(n.position).addScaledVector(n.normal||new THREE.Vector3(0,1,0),.075);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n.normal||new THREE.Vector3(0,1,0));}});
  }
  this.surface.visible=h.kind!=='mechanism';
  this.surfaceMat.color.setHex(col);this.surfaceMat.opacity=.28+.14*(1+Math.sin(now*.006));
  this.haloMat.color.setHex(col);this.haloMat.opacity=.12+.10*(1+Math.sin(now*.006));
  this.mat.color.setHex(col);this.mat.opacity=.78+.22*Math.sin(now*.006);
  this.ring.position.copy(pos).addScaledVector(normal||new THREE.Vector3(0,1,0),.06);
  this.ring.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal||new THREE.Vector3(0,1,0));
  this.ring.scale.setScalar(1+.10*Math.sin(now*.006));this.ring.visible=true;
  const point=g.worldToScreen(pos.clone().add(new THREE.Vector3(0,.28,0)));
  const visible=point&&Number.isFinite(point.x)&&Number.isFinite(point.y)&&point.x>12&&point.x<this.win.innerWidth-12&&point.y>20&&point.y<this.win.innerHeight-15;
  this.marker.textContent=h.kind==='mechanism'?'操作这里 ↓':h.kind==='skill'?'使用技能 ↓':h.kind==='wait'?'在这里等旅伴':'走到这里 ↓';
  const finite=point&&Number.isFinite(point.x)&&Number.isFinite(point.y);
  this.marker.hidden=!finite;if(finite){const x=Math.max(80,Math.min(this.win.innerWidth-80,point.x)),y=Math.max(70,Math.min(this.win.innerHeight-30,point.y));this.marker.style.left=x+'px';this.marker.style.top=y+'px';this.marker.style.color='#'+col.toString(16).padStart(6,'0');if(!visible)this.marker.textContent=(point.x<80?'←':point.x>this.win.innerWidth-80?'→':point.y<70?'↑':'↓')+' 目标在画面外';}
 }
}
