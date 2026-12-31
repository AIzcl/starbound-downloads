import {vibrate,stickWithHysteresis,PAD_ACTIONS,padGlyphs,padButtons,spatialIndex,padProfile} from './PadNavigation.js';
// The controller uses the same live WalkGraph and click actions as mouse/touch.
// It never synthesizes free-body motion or bypasses role/room validation.
export const MOVE_KEYS={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
const ACTION_KEYS={KeyQ:'orbitLeft',KeyE:'orbitRight',KeyF:'skill',Space:'interact',KeyG:'select',KeyZ:'backward',KeyX:'forward'};
const unit=(x,y)=>{const n=Math.hypot(x,y);return n>0?[x/n,y/n]:[0,0];};
export function stickDirection(pad,dead=.34){
  return stickWithHysteresis(pad,dead).dir;
}
export function keyboardDirection(keys){
  let x=0,y=0;
  // Aliases must not overweight a direction when both are held.
  for(const [codes,dx,dy] of [[['KeyA','ArrowLeft'],-1,0],[['KeyD','ArrowRight'],1,0],[['KeyW','ArrowUp'],0,-1],[['KeyS','ArrowDown'],0,1]])
    if(codes.some(k=>keys.has(k))){x+=dx;y+=dy;}
  return unit(x,y);
}
export function directionalNeighbor(graph,id,project,dir,previous=null){
  const from=graph?.nodes.get(id);if(!from||!graph.isNodeActive(from)||!dir||Math.hypot(...dir)<.5)return null;
  const a=project(from.position);if(!a)return null;
  let best=null,bestScore=.46;
  // Only actual graph links are candidates. Portals with no visible direction
  // are activated explicitly; an ordinary adjacent door keeps tap semantics.
  for(const n of [...from.neighbors].sort()){
    if(!graph.isLinked(id,n)||graph.isPortal?.(id,n))continue;
    const pos=graph.pos(n),b=project(pos);if(!b||!a)continue;
    let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(!Number.isFinite(len))continue;
    const overlapping=len<2;
    // At an illusion seam the next tile may project to exactly the same pixel.
    // Follow the direction of an actual outgoing, non-portal edge beyond it.
    // Still request only the first legal edge, never warp across the seam.
    if(overlapping){
      let bestExit=.46;
      for(const exit of graph.nodes.get(n).neighbors){
        if(exit===id||!graph.isLinked(n,exit)||graph.isPortal?.(n,exit))continue;
        const c=project(graph.pos(exit));if(!c)continue;
        const ex=c.x-b.x,ey=c.y-b.y,l=Math.hypot(ex,ey);
        if(l<2)continue;
        const a=(ex*dir[0]+ey*dir[1])/l;
        if(a>bestExit){dx=ex;dy=ey;len=l;bestExit=a;}
      }
      if(len<2)continue;
    }
    const score=(dx*dir[0]+dy*dir[1])/len;
    if(score<.46)continue;
    // Stable ties prefer straight world-space progress, not a zig-zag at
    // isometric four-way junctions. Diagonal chords still choose the true best.
    const step=[pos.x-from.position.x,pos.y-from.position.y,pos.z-from.position.z],mag=Math.hypot(...step);
    const continuation=previous&&mag?(step[0]*previous[0]+step[1]*previous[1]+step[2]*previous[2])/mag:0;
    const rank=score+(overlapping?-.018:continuation*.025);
    if(rank>bestScore+1e-8){bestScore=rank;best={id:n,heading:overlapping?null:mag?step.map(v=>v/mag):null,score};}
  }
  return best;
}
export function overlappingNeighbor(graph,id,project){
  const from=graph?.nodes.get(id);if(!from||!graph.isNodeActive(from))return null;
  const a=project(from.position);if(!a)return null;
  return [...from.neighbors].sort().find(n=>{
    if(!graph.isLinked(id,n)||graph.isPortal?.(id,n))return false;
    const b=project(graph.pos(n));return b&&Math.hypot(b.x-a.x,b.y-a.y)<2;
  })||null;
}
function editable(el){return !!el?.closest?.('input,textarea,select,[contenteditable="true"]');}
function visible(el){return !!el&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&!el.closest('[hidden]');}
function modal(doc){return [...doc.querySelectorAll('dialog[open]')].at(-1)||doc.querySelector('.modal-backdrop.active')||doc.querySelector('#social-dock:not([hidden]) .social-panel:not([hidden])');}
function menuRoot(game,doc){return modal(doc)||(game.isOnTitleScreen?doc.getElementById('title-screen'):null);}
const NAMES={cavern_ferry:'月潮渡台',sanctum_west:'西侧光桥',sanctum_east:'东侧光桥'};
export class JourneyControls{
  constructor(game,{win=window,doc=document}={}){
    Object.assign(this,{game,win,doc});this.keys=new Set();this.heading=null;this.padId=null;this.padHeld=new Set();this.padArmed=false;this.nextStepAt=0;this.nextMenuAt=0;this.builder=null;this.selected=null;this.mode='mouse';this.lastKey='';this.wasBlocked=true;this.directionKey='';this.deadzone=.28;this.glyphPreference='auto';this.glyphs=padGlyphs(null);this.focusLost=false;this.padRoot=null;this.padDirection='';this.padStatusKey='';this.deviceKey='';this.lastInputAt=0;
    const hud=this.hud=doc.createElement('aside');hud.id='journey-controls';hud.hidden=true;hud.setAttribute('aria-label','游戏控制');
    hud.innerHTML='<div class="journey-controls-main"></div><div class="journey-controls-detail"></div>';doc.body.append(hud);
    this.onKeyDown=e=>{
      if(e.key==='Escape'&&modal(doc)?.id==='coop-modal'&&!editable(e.target)){e.preventDefault();game.coop?.closeModal();return;}
      if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||editable(e.target)||modal(doc)||game.isOnTitleScreen||game.curtainActive)return;
      const moving=MOVE_KEYS[e.code],action=ACTION_KEYS[e.code];
      if(!moving&&!action)return;
      if(e.code==='Space'&&e.target?.closest?.('button'))return;
      e.preventDefault();this.mode='keyboard';this.lastInputAt=performance.now();this.clearPadFocus();
      if(moving){if(!this.blocked()&&!e.repeat){this.keys.add(e.code);this.move(keyboardDirection(this.keys),this.lastInputAt);}}
      else if(!e.repeat&&!game.inputLocked){this.game.levelFlow.sound?.init?.();this.perform(action);}
    };
    win.addEventListener('keydown',this.onKeyDown);
    win.addEventListener('keyup',e=>this.keys.delete(e.code),true);
    win.addEventListener('blur',()=>{this.focusLost=true;this.reset(true);});
    win.addEventListener('focus',()=>{this.focusLost=false;this.reset(true);});
    doc.addEventListener('visibilitychange',()=>{if(doc.hidden)this.reset(true);});
    win.addEventListener('pointerdown',()=>{this.reset();this.mode='mouse';this.clearPadFocus();},true);
    win.addEventListener('levelChanged',()=>this.reset(true));win.addEventListener('actChanged',()=>this.reset(true));
  }
  reset(hard=false){
    this.keys.clear();this.heading=null;this.directionKey='';this.nextStepAt=0;
    if(this.selected){this.selected.setHandleState?.('idle');this.selected=null;}
    if(hard){this.stickEngaged=false;this.padArmed=false;this.padHeld.clear();}
  }
  blocked(){
    const g=this.game,d=this.doc;
    return d.hidden||this.focusLost||g.inputLocked||g.isOnTitleScreen||g.curtainActive||g.levelFlow.victoryFired||modal(d)||editable(d.activeElement)||g.input.gesture;
  }
  mechanisms(){
    const g=this.game;
    return (g.builder?.mechanisms||[]).filter(m=>!m.automatic&&!m.locked&&m.id!=='cavern_ferry'&&m.handle?.visible&&!m.handle.userData?.pickDisabled&&typeof m.step==='function'&&
      (!g.activeAct||g.builder.pickers.some(p=>p.mechanism===m&&(!p.act||p.act===g.activeAct))));
  }
  cycle(){
    const candidates=this.mechanisms();if(!candidates.length)return false;
    if(this.selected)this.selected.setHandleState?.('idle');
    this.selected=candidates[(candidates.indexOf(this.selected)+1)%candidates.length];this.game.input.setActiveMechanism(this.selected);this.selected.setHandleState?.('hover');return true;
  }
  perform(action){
    const g=this.game;if(g.reunion?.active){if(action==='back'||action==='interact')return g.reunion.skip();return false;}
    if(action==='menu'||action==='back'){
      const m=modal(this.doc);
      if(m?.matches('dialog')){m.close();return true;}
      if(m?.matches('.social-panel')){m.querySelector('.social-close')?.click();return true;}
      if(m?.id==='coop-modal'){g.coop?.closeModal();return true;}
      if(m&&m.id!=='level-modal'){if(m.id==='finale-modal'&&g.isOnTitleScreen){m.classList.remove('active');return true;}return false;}
      if(g.curtainActive)return g.input.callbacks.onConfirm?.();
      if(!m&&!g.isOnTitleScreen&&action==='menu')return this.openActionMenu?.();
      return g.input.callbacks.onEscape?.();
    }
    if(this.blocked()||g.ida?.isMoving||g.cameraRig?.isOrbiting)return false;
    if(action==='focus')return g.palaceFocus?.toggle()||false;
    if(action==='share'){const b=this.doc.getElementById('resonance-share');if(b&&!b.hidden&&!b.disabled&&!b.closest('[hidden]')){b.click();return true;}return false;}
    if(action==='hint')return g.nextHint?.request()||false;
    if(action==='orbitLeft'||action==='orbitRight'){if(!g.levelFlow.isRotatable())return false;g.orbitScene(action==='orbitLeft'?-1:1);return true;}
    if(action==='skill'||action==='interact'){
      if(g.coop?.resonance?.use())return true;
      if(action==='skill')return false;
      const graph=g.builder?.graph,id=g.ida.currentTileId;
      if(graph?.getPortalTarget(id)){g.tapTile(id);return true;}
      const seam=overlappingNeighbor(graph,id,p=>g.worldToScreen(p));if(seam){g.tapTile(seam);return true;}
      if(this.selected&&this.mechanisms().includes(this.selected))return g.clickMechanism(this.selected,1);
      return false;
    }
    if(action==='select')return this.cycle();
    if(action==='backward'||action==='forward'){
      const contextual=this.doc.getElementById(action==='backward'?'resonance-left':'resonance-skill');
      if(!this.selected&&contextual&&!contextual.disabled&&!contextual.hidden&&!contextual.closest('[hidden]')&&(action==='backward'||!this.mechanisms().length)){contextual.click();return true;}
      const list=this.mechanisms();if(!list.length)return false;
      if(!list.includes(this.selected)){if(this.selected)this.selected.setHandleState?.('idle');this.selected=list[0];this.selected.setHandleState?.('hover');}
      return g.clickMechanism(this.selected,action==='backward'?-1:1);
    }
    return false;
  }
  move(dir,now){
    const g=this.game;let key=dir.map(v=>Math.round(v*2)).join(',');
    if(key!==this.directionKey){this.directionKey=key;this.heading=null;this.nextStepAt=0;}
    if(!Math.hypot(...dir)||now<this.nextStepAt||g.ida.isMoving||g.cameraRig.isOrbiting)return;
    const m=g.builder?.graph?.nodes.get(g.ida.currentTileId)?.owner;
    if(m?.inTransit||m?.dragging||m?.isBusy||m?.moving)return;
    const next=directionalNeighbor(g.builder?.graph,g.ida.currentTileId,p=>g.worldToScreen(p),dir,this.heading);
    this.nextStepAt=now+(next?95:180);
    if(next){this.lastInputAt=now;this.heading=next.heading;g.levelFlow.sound?.init?.();g.tapTile(next.id);}
  }
  pad(){
    try{
      const pads=Array.from(this.win.navigator.getGamepads?.()||[]).filter(p=>p?.connected&&p.mapping==='standard');
      const prior=pads.find(p=>p.index===this.padId&&p.id===this.deviceKey);
      return prior||pads.find(p=>padButtons(p).size||Math.hypot(...stickDirection(p,this.deadzone)))||pads[0]||null;
    }catch{return null;}
  }
  rumble(kind){return vibrate(this.pad(),this.rumbleGain,kind);}
  clearPadFocus(){this.doc.querySelectorAll('[data-pad-focus]').forEach(el=>el.removeAttribute('data-pad-focus'));}
  menuItems(root){return [...(root?.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])')||[])].filter(visible);}
  focusItem(el){if(!el)return;this.clearPadFocus();el.dataset.padFocus='true';el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'});}
  initialFocus(root){const items=this.menuItems(root);for(const selector of ['#btn-continue-journey','#btn-start-journey','.level-card.current','.level-card:not([disabled])','.journey-menu-grid button:first-child','#desktop-quality','#btn-coop-create','.social-emotes button','#btn-next-level','#btn-finale-home']){const preferred=root?.querySelector(selector);if(items.includes(preferred))return preferred;}return items[0];}
  moveMenu(root,dir,now){
    const items=this.menuItems(root);if(!items.length)return;
    const el=this.doc.activeElement,i=items.indexOf(el),key=dir.map(v=>Math.round(v)).join(',');
    if(!Math.hypot(...dir)){this.padDirection='';this.nextMenuAt=0;return;}
    const first=key!==this.padDirection;if(first){this.padDirection=key;this.nextMenuAt=0;}
    if(now<this.nextMenuAt)return;this.nextMenuAt=now+(first?350:160);
    if(el?.type==='range'&&Math.abs(dir[0])>Math.abs(dir[1])){
      if(dir[0]>0)el.stepUp();else el.stepDown();
      el.dispatchEvent(new Event('input',{bubbles:true}));return;
    }
    if(el?.tagName==='SELECT'&&Math.abs(dir[0])>Math.abs(dir[1])){if(first)this.changeSelect(el,Math.sign(dir[0]));return;}
    const next=spatialIndex(items.map(e=>e.getBoundingClientRect()),i,dir);
    this.focusItem(i<0?this.initialFocus(root):items[next]);
  }
  changeSelect(el,step){const n=el.options.length;for(let k=1;k<=n;k++){const index=(el.selectedIndex+step*k+n*n)%n;if(!el.options[index].disabled){el.selectedIndex=index;el.dispatchEvent(new Event('change',{bubbles:true}));break;}}}
  menuConfirm(root){
    const el=this.doc.activeElement;
    if(!root?.contains(el)||!this.menuItems(root).includes(el)){this.focusItem(this.initialFocus(root));return;}
    if(el.tagName==='BUTTON')el.click();
    else if(el.tagName==='SELECT')this.changeSelect(el,1);
    else if(el.type==='checkbox')el.click();
    else if(el.id==='coop-code-input')this.openCodeKeyboard(el);
  }
  openCodeKeyboard(input){
    let panel=this.doc.getElementById('pad-code-dialog');if(!panel){panel=this.doc.createElement('dialog');panel.id='pad-code-dialog';panel.setAttribute('aria-label','输入四位房间码');panel.innerHTML='<div class="pad-code-inner"><div class="desktop-dialog-head"><h2>房间码</h2></div><div id="pad-code-value"></div><div class="pad-code-grid"></div><div class="pad-code-actions"><button type="button" data-key="delete">删除</button><button type="button" data-key="cancel">返回</button><button type="button" data-key="done">确认</button></div></div>';this.doc.body.append(panel);for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'){const b=this.doc.createElement('button');b.type='button';b.textContent=c;b.dataset.key=c;panel.querySelector('.pad-code-grid').append(b);} }
    let value=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);const update=()=>{panel.querySelector('#pad-code-value').textContent=value.padEnd(4,'·');panel.querySelector('[data-key=done]').disabled=value.length!==4;};update();
    panel.onclick=e=>{const key=e.target.closest('[data-key]')?.dataset.key;if(!key)return;if(key==='cancel'){panel.close();return;}if(key==='done'){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));panel.close();return;}if(key==='delete')value=value.slice(0,-1);else if(value.length<4)value+=key;update();};
    panel.showModal();
  }
  syncDevice(pad,current,pdir){
    this.glyphs=padGlyphs(pad,this.glyphPreference);const profile=padProfile(pad,this.glyphPreference),text=pad?(padProfile(pad)==='ps'?'PlayStation 手柄已连接':'标准手柄已连接'):'手柄未连接 · 蓝牙 / USB';
    const key=text+'|'+(pad?.id||'');let status=this.doc.getElementById('title-controller-status');
    if(key!==this.padStatusKey){this.padStatusKey=key;if(status){status.dataset.connected=String(!!pad);status.querySelector('[data-pad-device]').textContent=text;}}
    if(this.doc.getElementById('desktop-settings')?.open){if(performance.now()<(this.nextReadout||0))return;this.nextReadout=performance.now()+70;const label=this.doc.getElementById('gamepad-settings-status'),test=this.doc.getElementById('gamepad-test');const axes=pad?Array.from(pad.axes||[]).slice(0,4).map(v=>Number(v).toFixed(2)).join(' / '):'';const value=pad?text+' · '+(pad.id||'标准映射')+' · '+(pad.mapping||'未映射')+' · 轴 '+axes:'未检测到标准手柄。连接后按任意键。';if(label&&label.textContent!==value)label.textContent=value;const key2=profile+'|'+[...current].join(',')+'|'+pdir.map(v=>Math.round(v)).join(',')+'|'+!!pad;if(test&&test.dataset.key!==key2){test.dataset.key=key2;test.replaceChildren();if(pad){for(let i=0;i<12;i++){const k=this.doc.createElement('span');k.className='pad-key'+(current.has(i)?' active':'');k.textContent=this.glyphs[i];test.append(k);}const k=this.doc.createElement('span');k.className='pad-key'+(Math.hypot(...pdir)?' active':'');k.textContent='摇杆';test.append(k);}}}
  }
  update(now=performance.now()){
    const g=this.game,d=this.doc;
    if(this.builder!==g.builder){this.reset(true);this.builder=g.builder;}
    const blocked=!!this.blocked(),root=menuRoot(g,d),pad=this.pad();
    let dir=keyboardDirection(this.keys);
    if(blocked&&!this.wasBlocked){this.keys.clear();this.heading=null;this.padArmed=false;}
    this.wasBlocked=blocked;
    if(this.padId!==pad?.index||this.deviceKey!==pad?.id)this.stickEngaged=false;
    const stick=pad?stickWithHysteresis(pad,this.deadzone,this.stickEngaged):null;
    this.stickEngaged=!!stick?.engaged;
    const pdir=stick?.dir||[0,0],current=padButtons(pad);this.syncDevice(pad,current,pdir);
    const voice=g.coop?.voice;
    const both=current.has(10)&&current.has(11);
    if(!both||!pad||d.hidden||this.focusLost)voice?.hold('pad',false);
    if(this.padRoot!==root){const old=this.padRoot;if(!root&&old?.contains(d.activeElement))d.activeElement.blur();this.padRoot=root;this.padDirection='';this.nextMenuAt=0;this.clearPadFocus();this.padArmed=false;if(root&&this.mode==='gamepad')this.focusItem(this.initialFocus(root));}
    if(pad){
      if(this.padId!==pad.index||this.deviceKey!==pad.id){this.padId=pad.index;this.deviceKey=pad.id;this.padArmed=false;this.padHeld.clear();}
      if(!this.padArmed){if(!current.size&&!Math.hypot(...pdir)&&!this.focusLost&&!d.hidden)this.padArmed=true;}
      else if(!d.hidden&&!this.focusLost){
        const pressed=i=>current.has(i)&&!this.padHeld.has(i);
        if(current.size||Math.hypot(...pdir)){if(this.mode!=='gamepad'&&root)this.focusItem(this.initialFocus(root));this.mode='gamepad';this.lastInputAt=now;if([...current].some(i=>!this.padHeld.has(i)))g.levelFlow.sound?.init?.();}
        if(root&&this.mode==='gamepad'&&!root.contains(d.activeElement))this.focusItem(this.initialFocus(root));
        if(g.coop?.active&&voice&&both&&(!this.padHeld.has(10)||!this.padHeld.has(11))){
          if(!voice.active){if(!root)voice.panel.open();}
          else if(voice.mode==='hold')voice.hold('pad',true);
          else voice.toggleMute();
        }
        if(g.reunion?.active){
          if([0,1,9].some(pressed))g.reunion.skip();
        }else if(root||g.curtainActive){
          if(root)this.moveMenu(root,pdir,now);
          if(pressed(0)){if(d.activeElement?.id!=='pad-rumble-test')this.rumble('confirm');if(g.curtainActive&&!root)g.input.callbacks.onConfirm?.();else this.menuConfirm(root);}
          else if(pressed(1)||pressed(9))this.perform('back');
        }else if(!blocked){
          if(pressed(1)||pressed(9)){this.perform('menu');dir=[0,0];}
          else{if(Math.hypot(...pdir))dir=pdir;for(const i of current)if(!(g.coop?.active&&(i===10||i===11))&&!this.padHeld.has(i)&&PAD_ACTIONS[i]&&this.perform(PAD_ACTIONS[i]))this.rumble(i===6||i===7?'switch':'confirm');}
        }
      }
      // A lone stick click fires on release, so the voice chord cannot also send a letter or zoom.
      if(g.coop?.active&&!root&&!blocked&&this.padArmed&&!this.focusLost&&!d.hidden){
        if(both)this.voiceChord=true;
        if(!current.has(10)&&!current.has(11)){
          if(!this.voiceChord)for(const i of [10,11])if(this.padHeld.has(i))this.perform(PAD_ACTIONS[i]);
          this.voiceChord=false;
        }
      }else this.voiceChord=true;
      this.padHeld=current;
    }else if(this.padId!==null){const notice=d.getElementById('gamepad-notice')||d.body.appendChild(d.createElement('div'));notice.id='gamepad-notice';notice.setAttribute('role','status');notice.textContent='手柄已断开 · 已停止移动输入';notice.hidden=false;clearTimeout(this.noticeTimer);this.noticeTimer=setTimeout(()=>notice.hidden=true,3000);this.padId=null;this.deviceKey='';this.padArmed=false;this.padHeld.clear();this.heading=null;this.clearPadFocus();if(this.mode==='gamepad')this.mode='keyboard';}
    if(!blocked&&!root&&(this.keys.size||pad)&&!this.blocked())this.move(dir,now);else this.directionKey='';
    // Desktop keyboard help is transient. It appears after a keyboard action,
    // then folds away so the scene and the puzzle hint remain readable. A
    // connected gamepad keeps the mapping visible because it is the active
    // control surface. Mouse and touch keep this rail hidden.
    const desktop=d.documentElement.classList.contains('desktop-mode'),isPad=this.mode==='gamepad';
    const show=!blocked&&(desktop||isPad)&&this.mode!=='mouse'&&(isPad||now-this.lastInputAt<5200);
    this.hud.hidden=!show;
    if(show){
      const list=this.mechanisms();if(this.selected&&!list.includes(this.selected)){this.selected.setHandleState?.('idle');this.selected=null;}
      const selected=list.indexOf(this.selected),p=this.glyphs;
      const a=isPad?[['左摇杆','移动'],[p[0],'交互'],[p[3],'技能'],[p[8],'提示'],[p[9],'菜单']]:[['WASD','移动'],['F','技能'],['H','提示'],['Space','交互']];
      const b=isPad?[[p[2],'选机关'],[p[6]+'/'+p[7],'调节'],[p[4]+'/'+p[5],'视角']]:[['G','选机关'],['Z/X','调节'],['Q/E','视角']];
      if(isPad&&g.currentLevel?.id===18){b.push([p[11],'近景']);if(g.coop?.active)b.push([p[10],'传信']);}
      const k=JSON.stringify([a,b,selected,this.selected?.id]);if(k!==this.lastKey){this.lastKey=k;for(const [parent,rows] of [[this.hud.firstElementChild,a],[this.hud.lastElementChild,b]]){parent.replaceChildren();for(const [key,label] of rows){const pair=d.createElement('span');pair.className='pad-hint-item';const glyph=d.createElement('kbd');glyph.className='pad-key';glyph.textContent=key;pair.append(glyph,d.createTextNode(label));parent.append(pair);}}
       if(selected>=0){const label=d.createElement('span');label.textContent=NAMES[this.selected.id]||'机关 '+(selected+1)+' / '+list.length;this.hud.lastElementChild.append(label);}
      }

    }
  }
}
export function installJourneyControls(game){return new JourneyControls(game);}
