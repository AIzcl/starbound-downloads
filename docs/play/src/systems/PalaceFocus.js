// Local-only close observation camera. It never moves actors or changes a
// shared graph, and automatically yields to the chapter's own cinematics.
export class PalaceFocus{
 constructor(game,{doc=document,win=window}={}){
  this.game=game;this.doc=doc;this.win=win;this.active=false;this._runtime=null;
  this.target=new THREE.Vector3();this.up=new THREE.Vector3(0,1,0);
  const b=this.button=doc.createElement('button');b.type='button';b.id='btn-palace-focus';b.className='icon-btn';b.hidden=true;b.setAttribute('aria-pressed','false');b.title='切换宫殿近景和全景（C）';b.textContent='近景';
  doc.getElementById('btn-next-hint').after(b);
  b.addEventListener('click',()=>this.toggle());
  win.addEventListener('keydown',e=>{if(e.code!=='KeyC'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target?.closest?.('input,textarea,[contenteditable="true"]'))return;if(this.available()){e.preventDefault();this.toggle();}});
  for(const name of ['levelChanged','titleScreenShown'])win.addEventListener(name,()=>this.reset());
 }
 available(){const g=this.game;return g.currentLevel?.id===18&&!!g.levelRuntime?.palaceCutawayState&&!g.isOnTitleScreen&&!g.curtainActive&&!g.prelude?.active&&!g.reunion?.active&&!g.levelFlow.victoryFired;}
 syncButton(){const available=this.available();this.doc.documentElement.classList.toggle('palace-chapter',available);this.button.hidden=!available;this.button.textContent=this.active?'全景':'近景';this.button.setAttribute('aria-pressed',String(this.active));}
 reset(){this.active=false;this._runtime=null;this.syncButton();}
 toggle(){if(!this.available()||this.game.inputLocked)return false;if(this.active){this.leave();return true;}
  this.active=true;this._runtime=this.game.levelRuntime;this._at=performance.now();this.game.cameraRig.stopTween();this.syncButton();return true;
 }
 leave(){const g=this.game;this.reset();if(this.available())g.cameraRig.reframe(g.builder,g.activeAct,g.levelRuntime.frame,480);}
 overviewForHint(target){
  if(!this.active||!target)return;
  const g=this.game,p=g.builder?.graph?.pos(target),self=g.ida?.group.position;
  if(p&&self&&p.distanceTo(self)>2.5)this.leave();
 }
 update(dt){
  const g=this.game,available=this.available();
  if(!available||this._runtime&&this._runtime!==g.levelRuntime){if(this.active)this.reset();if(!available){if(!this.button.hidden)this.syncButton();return;}}
  if(this.button.hidden)this.syncButton();
  if(!this.active)return;
  // A scripted floor transition may start a global framing tween. Local
  // observation follows the player instead, after the new layer is revealed.
  const rig=g.cameraRig;if(rig._camTween)rig.stopTween();
  if(!g.ida?.group.visible)return;
  // Isometric camera, not a first-person mode: maintain selection projection
  // exactly, with extra vertical headroom and low-pass target motion.
  this.target.copy(g.ida.group.position).addScaledVector(this.up,.66);
  const now=performance.now(),elapsed=(now-(this._at??now))/1000;this._at=now;
  const a=1-Math.exp(-6*Math.max(0,Math.min(.28,Math.max(dt,elapsed))));
  rig.cameraTarget.lerp(this.target,a);
  const zoom=rig.getAspect()<1?8.8:6.9;
  rig.camera.zoom+=(14/zoom-rig.camera.zoom)*a;
  rig.camera.updateProjectionMatrix();rig._syncCameraPose();
 }
}
