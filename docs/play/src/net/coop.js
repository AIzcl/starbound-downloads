// Two-player online co-op session for 《星灯旅伴》.
// Transport: standard WebSocket to server.py room relay.
// Each player controls their own character by tapping ground tiles; mechanisms,
// viewpoint, chapter, pressure plates and star-gate victory are synchronized.

import { Voice } from './voice.js';
import { DirectLink } from './direct.js';
import { Ida } from '../entities.js';
import { makePalette } from '../core/materials.js';
import { installSocial,cleanChat,EMOTES } from './social.js';
import { installResonance } from './resonance.js';
import {PUBLIC_RELAY,endpoint, invitation, diagnostics} from './endpoint.js';
import { RoomClock } from './roomClock.js';
import { InteractionLatency, movementAge, catchupForWalk } from './responsiveness.js';

const PAL_STAR = {
  mantle: makePalette(0x247f91, { top: 0x6fd2df, lit: 0x2fa3b5, shade: 0x1d7787, core: 0x134654, plain: true, refined: true }),
  skirt: makePalette(0xe8f7fb, { top: 0xffffff, lit: 0xdff3f8, shade: 0xb8dde8, core: 0x8cbdcb, plain: true, refined: true }),
  star: 0x5be3ff
};
const PAL_LANTERN = {
  mantle: makePalette(0xd96a47, { top: 0xffb18e, lit: 0xe57d58, shade: 0xb84f31, core: 0x7b2e1c, plain: true, refined: true }),
  skirt: makePalette(0xfdf1e4, { top: 0xffffff, lit: 0xfbe5cf, shade: 0xecc4a1, core: 0xcc9b76, plain: true, refined: true }),
  star: 0xffbe4d
};

export function applySkin(ida, role) {
  if (!ida || ida._coopSkinRole === role) return;
  const pal = role === 0 ? PAL_STAR : PAL_LANTERN;
  if (!ida._coopOriginalMaterials) ida._coopOriginalMaterials = new Map();
  const assign=(mesh,material)=>{if(!mesh)return;if(!ida._coopOriginalMaterials.has(mesh))ida._coopOriginalMaterials.set(mesh,mesh.material);Object.assign(material,{stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp});mesh.material=material;};
  assign(ida.gown,pal.skirt.material);
  assign(ida.bodice,pal.skirt.material);
  assign(ida.shoulders,pal.skirt.material);
  assign(ida.capelet,pal.mantle.material);
  if(ida.cape) for(const o of ida.cape.children) if(o.isMesh&&o.geometry?.type!=='OctahedronGeometry')assign(o,pal.mantle.material);
  ida.setCostumeRole?.(role);
  // Floating star-lantern beacon above the hat so both partners are easy to spot.
  if (!ida._coopBeacon) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 0),
      new THREE.MeshBasicMaterial({ color: pal.star })
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.13, 0.165, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: pal.star, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.position.y = -0.04;
    g.add(core, ring);
    g.position.set(0, 1.22, 0);
    ida.group.add(g);
    ida._coopBeacon = { group: g, core, ring };
  }
  const b = ida._coopBeacon;
  b.core.material.color.setHex(pal.star);
  b.ring.material.color.setHex(pal.star);
  b.group.visible = true;
  ida._coopSkinRole = role;
}

export class CoopSession {
  constructor(game) {
    this.game = game;
    this.ws = null;
    this.url = '';
    this.code = '';
    this.myRole = 0;
    this.peerPresent = false;
    this.status = 'offline'; // offline | connecting | connected
    this.applying = false;
    this.myAtGoal = false;
    this.peerAtGoal = false;
    this._retryTimers = [];
    this._poseTimer = 0;
    this._toastTimer = null;
    this.resumeToken='';this._resumeUntil=0;this._resumeTimer=0;this._resumeAttempts=0;this._waitingForPeer=false;this._pauseBefore=null;this._levelEpoch=0;
    this.clock=new RoomClock();this.latency=new InteractionLatency();this._nextDiagnosticsAt=0;this._clockRequests=new Set();this.timed=false;this.sanctumTimed=false;this.ordered=false;this._commandQueue=[];this._commandTimer=0;this._lastCmdSeq=0;
    this.social=installSocial(this);

    // Remote partner avatar (the other traveller). Hidden until in a room with peer.
    this.partner = new Ida();
    this.partner.group.visible = false;
    this.game.scene.add(this.partner.group);
    game.coop = this;
    this.resonance=installResonance(this);

    this._installHooks();
    this.direct=new DirectLink(this);
    this.voice=new Voice(this);
    this._bindUI();
    this._handleUrlRoom();
    if(window.starboundDesktop||document.querySelector('link[rel=manifest]'))this.preset=PUBLIC_RELAY;
    window.starboundDesktop?.relay?.().then(url=>{
      if(url==='lan'){this.lanHost=true;this.preset='';}
      else if(endpoint(url))this.preset=endpoint(url);
    }).catch(()=>{});
    window.addEventListener('online',()=>{
      if(this.status==='reconnecting'&&this.resumeToken&&this.ws?.readyState!==1){
        clearTimeout(this._resumeTimer);this.connect(this.url,true);
      }
    });
    window.__coop = this;
  }

  get effectiveRole(){return this.game.currentLevel?.id===16&&this.game.levelRuntime?.mirrorState?.().stage>=3?1-this.myRole:this.myRole;}
  syncMirrorIdentity(){if(this.game.currentLevel?.id!==16)return;const role=this.active?this.effectiveRole:(this.game.levelRuntime?.mirrorState?.().stage>=3?1:0);const changed=this.game.ida._coopSkinRole!==role;applySkin(this.game.ida,role);if(this.active)applySkin(this.partner,1-role);else this._mirrorSoloSkin=true;if(changed&&this.active){this._renderBannerText();this.voice?.sync();}}
  get active() { return this.status === 'connected' && this.peerPresent; }

  isCoopActive() { return this.active; }

  occupiesRemote(id) {
    if (!this.peerPresent || !this.partner) return false;
    return this.partner.currentTileId === id || this.partner.nextTileId === id;
  }

  remoteMoving() { return !!(this.peerPresent && this.partner && this.partner.isMoving); }

  defaultServerUrl() {
    // In a native WebView (Capacitor), localhost is the phone itself — user enters the
    // PC/cloud relay address, and a plain ws:// relay is expected (not wss://).
    const isNative = location.protocol === 'file:' || location.protocol === 'capacitor:' ||
      !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    try {
      const saved = localStorage.getItem('sbt_coop_server');
      if(!this.lanHost&&saved&&endpoint(saved)&&!saved.includes('.trycloudflare.com/')&&(!this.preset||saved.startsWith('wss://')))return saved;
    } catch {}
    if(this.preset)return this.preset;
    if (isNative) return 'ws://192.168.1.100:8080/ws';
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      return `${proto}//${location.hostname}:${location.port || '8080'}/ws`;
    }
    return `${proto}//${location.host}/ws`;
  }

  normalizeServerUrl(raw) {
    return endpoint(String(raw||'').trim()||this.defaultServerUrl());
  }

  _installHooks() {
    const g = this.game;
    const origWalkPath = g.ida.walkPath.bind(g.ida);
    g.ida.walkPath = (steps, onEnter, onDone, graph, getViewSigns, onBlocked) => {
      if (!this.applying && this.active && steps?.length) {
        this.send({ t: 'walk', from: g.ida.currentTileId, steps: steps.map(s => s.id),
          ...(this.clock.ready ? {startAt:this.clock.serverNow()} : {}) });
        this._myWalkingTo = steps[steps.length - 1].id;
        this.myAtGoal = false;
        this.send({ t: 'atGoal', at: false });
      }
      return origWalkPath(steps, onEnter, onDone, graph, getViewSigns, onBlocked);
    };

    // Level switches (restart, next chapter, chapter select, journey start) all route
    // through LevelFlow.loadLevel — wrap this single choke point so each switch is sent once.
    const origFlowLoad = g.levelFlow.loadLevel.bind(g.levelFlow);
    g.levelFlow.loadLevel = (levelId, opts = {}) => {
      if (!this.applying && this.active && levelId===19 && !this.resonance.supportsRift()){this.toast('沉光裂谷需要双方及联机服务升级至 v3.9。');return;}
      if (!this.applying && this.active && levelId===18 && !this.resonance.supportsPalace()){this.toast('无寄之宫需要双方及联机服务升级至 v4.0。');return;}
      if (!this.applying && this.active && levelId===17 && !this.resonance.supportsGrove()){this.toast('根脉星庭需要双方及联机服务升级至 v3.6。');return;}
      if (!this.applying && this.active && levelId===16 && !this.resonance.supportsMirror()){this.toast('镜渊回廊需要双方及联机服务升级至 v3.4。');return;}
      if (!this.applying && this.active && levelId===15 && !this.resonance.supportsEcho()){this.toast('双生回音塔需要双方及联机服务升级至 v3.2。');return;}
      if (!this.applying && this.active && levelId===14 && !this.resonance.supportsMeridian()){this.toast('晨钟回廊需要双方及联机服务升级至 v3.1。');return;}
      if (!this.applying && this.active && levelId===13 && !this.resonance.supportsSanctum()){this.toast('星辉洞窟需要双方及联机服务升级至 v2.8。');return;}
      if (!this.applying && this.active && levelId===12 && !this.resonance.supportsCavern()){
        this.toast('月潮峡谷需要双方及联机服务升级至 v2.7。');return;
      }
      if (!this.applying && this.active && levelId===11 && !this.resonance.supportsArchive()){
        this.toast('星图藏书馆需要双方及联机服务升级至 v2.6。');return;
      }
      if (!this.applying && this.active && !opts.isTitleShowcase) {
        this.send({ t: 'level', id: levelId, intro: opts.showCurtain!==false });
      }
      const coopOpts = opts;
      const r = origFlowLoad(levelId, coopOpts);
      this._afterLevelLoaded();
      return r;
    };

    // Cross-act passages: owner executes full cinematic locally, peer applies same target act & entry node.
    const flow = g.levelFlow;
    const origTransition = flow.transitionAct.bind(flow);
    flow.transitionAct = (opts = {}) => {
      if (!this.applying && this.active && opts.toAct !== undefined) {
        this.send({ t: 'act', toAct: opts.toAct, entryNodeId: opts.entryNodeId || null });
      }
      return origTransition(opts);
    };

    // Also wrap orbitScene so viewpoint stays shared.
    const origOrbit = g.orbitScene.bind(g);
    g.orbitScene = (deltaSteps, _coopInternal = false) => {
      if (!this.applying && this.active && !_coopInternal) {
        if(this.ordered){
          if(!g.levelFlow.isRotatable()||g.inputLocked||g.ida.isMoving||g.cameraRig.isOrbiting)return;
          return this.sendCommand({t:'orbit',steps:deltaSteps<0?-1:1});
        }
        this.send({ t: 'orbit', steps: deltaSteps });
      }
      return origOrbit(deltaSteps);
    };
  }

  _afterLevelLoaded() {
    this._levelEpoch++;this._clearCommands();if(this._mirrorSoloSkin&&this.game.currentLevel?.id!==16){this._mirrorSoloSkin=false;if(!this.active)this._clearSkin(this.game.ida);}this.resonance?.levelChanged();
    if (this.partner.group.parent !== this.game.scene) this.game.scene.add(this.partner.group);
    this.myAtGoal = false;
    this.peerAtGoal = false;
    this.partner._isCrossingIllusion = false;
    this.partner.stopImmediate?.();
    if (!this.peerPresent) {
      this.partner.group.visible = false;
      return;
    }
    this.partner.group.visible = true;
    this._placePartnerNearStart();
  }

  _placePartnerNearStart() {
    const b = this.game.builder;
    if (!b || !this.partner) return;
    const startId = this.game.levelRuntime?.startNodeId;
    const graph = b.graph;
    if (!startId || !graph.has(startId)) return;
    // Partner logically starts on the same start node as the remote player's own avatar;
    // a small visual offset in _syncPartnerIdle keeps both characters side-by-side.
    const p = graph.pos(startId);
    if (p) {
      this.partner.stopImmediate?.();
      this.partner.currentTileId = startId;
      this.partner.nextTileId = null;
      this.partner.setPosition(p.x, p.y, p.z);
      // Match the same canonical spawn heading on both screens. Otherwise
      // the first remote step may include an extra quarter/half-turn.
      this.game.levelFlow.orientIdaToStart(startId,this.partner);
      this.partner.group.visible = true;
    }
    applySkin(this.partner, 1 - this.effectiveRole);
    applySkin(this.game.ida, this.effectiveRole);
  }

  _syncPartnerIdle() {
    const partner = this.partner;
    if (!partner || partner.isMoving || !this.peerPresent) return;
    const graph = this.game.builder?.graph;
    const node = partner.currentTileId ? graph?.nodes?.get(partner.currentTileId) : null;
    if (!node) return;
    // Glue partner to its logical tile (rides elevators/rotators) plus a tiny visual
    // offset so two travellers sharing a tile stand side-by-side instead of overlapping.
    const n = node.normal || THREE.Vector3.UP;
    const sharedTile=partner.currentTileId===this.game.ida.currentTileId&&!this.game.ida.isMoving;
    const side=this._partnerOffset??=new THREE.Vector3();side.set(sharedTile?.28:0,0,sharedTile?-.22:0);
    if(sharedTile&&Math.abs(n.y)<.99)side.set(0,.28,-.22);
    partner.group.position.copy(node.position).add(side);
  }

  _applyRemoteWalk(msg) {
    if (!this.partner || !this.game.builder || !Array.isArray(msg.steps) || msg.steps.length>256) return;
    this.applying = true;
    try {
      const graph = this.game.builder.graph;
      const ids = (msg.steps || []).filter(id => graph.has(id));
      if (!ids.length) return;
      this.partner.group.visible = true;
      applySkin(this.partner, 1 - this.effectiveRole);
      // If partner is far from path start (e.g. after an act switch), snap to start node first.
      const startPos = graph.pos(ids[0]);
      const cur = this.partner.group.position;
      const matchingIdleOrigin = !this.partner.isMoving &&
        this.partner.currentTileId === ids[0] && (!msg.from || msg.from===ids[0]);
      const age=movementAge(this.clock,msg.startAt);
      if(age!==null)this.latency.add('walk',age);
      const catchup=catchupForWalk(this.clock,msg.startAt,matchingIdleOrigin);
      if (!this.partner.isMoving && (!this.partner.currentTileId ||
          (startPos && cur.distanceTo(startPos) > 1.4))) {
        this.partner.stopImmediate?.();
        if (startPos) {
          this.partner.currentTileId = ids[0];
          this.partner.setPosition(startPos.x, startPos.y, startPos.z);
        }
      }
      // Build full path from current partner tile if possible; otherwise follow given ids directly.
      const steps = ids.map(id => ({ id, position: graph.pos(id).clone() }));
      this.partner.walkPath(
        steps,
        (step, prevId) => {
          const prev = prevId || this.partner.currentTileId;
          this.partner.currentTileId = step.id;
          const rt = this.game.levelRuntime;
          if (!rt) return;
          if (prev && prev !== step.id) rt.onLeaveNode?.(prev, step.id);
          rt.onEnterNode?.(step.id, prev);
          const owner = graph.nodes.get(step.id)?.owner;
          if (owner?.autoStepOnBoard && graph.nodes.get(prev)?.owner !== owner &&
              owner.tiles.some(tile => tile.id === step.id && tile.gimbal)) {
            owner.step();
          }
          this._checkBothAtGoal();
        },
        () => {
          this.partner.nextTileId = null;
          const p = graph.pos(this.partner.currentTileId);
          if (p) this._syncPartnerIdle();
        },
        graph,
        () => this.game.levelRuntime?.riftViewSigns?.(1-this.myRole)||this.game.levelRuntime?.mirrorViewSigns?.(1-this.myRole)||this.game.cameraRig.getViewSigns(),
        null,
        catchup>0 ? {startTime:TWEEN.now()-catchup} : undefined
      );
    } finally {
      this.applying = false;
    }
  }

  clickMechanismRemote(mechId,direction=1,targetStep=null,attempt=0,epoch=this._levelEpoch){
    if(epoch!==this._levelEpoch||!this.active||attempt>36)return;
    const mech=this.game.builder?.mechanisms?.find(m=>m.id===mechId);
    if(!mech||typeof mech.step!=='function')return;
    const retry=()=>setTimeout(()=>this.clickMechanismRemote(mechId,direction,targetStep,attempt+1,epoch),140);
    if(mech.isBusy||mech.moving||mech.inTransit||mech.dragging||mech.locked){retry();return;}
    const cur=mech.stepIndex??mech.index;
    if(targetStep!==null&&Number.isInteger(targetStep)&&cur===targetStep)return;
    this.applying=true;
    try{
      let dir=direction===-1?-1:1;
      if(Number.isInteger(targetStep)&&Number.isInteger(cur)){
        if(mech.stepIndex!==undefined){
          const n=mech.steps||4,forward=((targetStep-cur)%n+n)%n;
          dir=forward<=n/2?1:-1;
        }else dir=targetStep>cur?1:-1;
      }
      mech.step(dir);
      this.game.input?.syncMechanismHandles?.(true);
      if(Number.isInteger(targetStep)&&(mech.stepIndex??mech.index)!==targetStep)retry();
    }finally{this.applying=false;}
  }

  notifyLocalAtGoal() {
    if (!this.active) return;
    this.myAtGoal = true;
    this.send({ t: 'atGoal', at: true });
    this._checkBothAtGoal();
    if (!this.peerAtGoal) this.toast('你已抵达星门 · 等同伴一起点亮星灯');
  }

  _checkBothAtGoal() {
    if (!this.active) return;
    if (this.myAtGoal && this.peerAtGoal && !this.game.levelFlow.victoryFired) {
      this.myAtGoal = false;
      this.peerAtGoal = false;
      this.game.levelFlow.triggerVictory();
    }
  }

  tick(dt) {
    if (this.partner?._coopBeacon) {
      this.partner._coopBeacon.core.rotation.y += (dt || 0.016) * 2.4;
    }
    if (this.active && this.ws?.readyState === 1) {
      this._poseTimer += dt || 0.016;
      const moving=!!this.game.ida.isMoving;
      if (this._poseTimer >= (moving ? .48 : 1.6)||this._wasWalking!==moving) {
        this._wasWalking=moving;
        this._poseTimer = 0;
        const ida = this.game.ida;
        this.send({
          t: 'pose',moving,
          x: +ida.group.position.x.toFixed(3),
          y: +ida.group.position.y.toFixed(3),
          z: +ida.group.position.z.toFixed(3),
          node: ida.currentTileId
        });
      }
      // Local character left the goal platform -> clear atGoal flag.
      if (this.myAtGoal && this.game.ida.currentTileId !== this.game.levelRuntime?.goalNodeId) {
        this.myAtGoal = false;
        this.send({ t: 'atGoal', at: false });
      }
    }
  }

  // An ordered command may be waiting for existing locomotion to finish.
  // Do not allow a held stick or a rapid tap to start yet another path in
  // the one-frame gap. Existing walks always finish normally.
  shouldHoldWalk(){
    return this.active&&this.ordered&&!this.applying&&!!(this.pendingInput||this._commandQueue.length);
  }
  _refreshCommandFeedback(){
    const banner=document.getElementById('coop-banner');
    banner?.classList.toggle('awaiting',!!this.pendingInput);
    banner?.classList.toggle('queued',!this.pendingInput&&this._commandQueue.length>0);
  }
  _clearPendingInput(){
    clearTimeout(this.pendingTimer);clearTimeout(this.expireInput);
    this.pendingInput=null;
    this._refreshCommandFeedback();
  }
  _clearCommands(){
    clearTimeout(this._commandTimer);this._commandTimer=0;this._commandQueue.length=0;
    this._clearPendingInput();
  }
  _setOrdered(flag,seq=0){
    this._clearCommands();this.ordered=!!flag;this._lastCmdSeq=Number.isSafeInteger(seq)?seq:0;
    this.latency.reset();this._nextDiagnosticsAt=0;
  }
  sendCommand(data){
    if(!this.active||!this.ordered||this.ws?.readyState!==WebSocket.OPEN)return false;
    const g=this.game;
    // Immediate *visual* acknowledgment only. Do not predict graph state,
    // bypass relay ordering, or send repeated steps while a command waits.
    if(this.pendingInput||this._commandQueue.length)return false;
    this.pendingInput={sentAt:performance.now()};

    this._refreshCommandFeedback();
    this.expireInput=setTimeout(()=>{
      this._clearPendingInput();
      this.toast('未收到机关确认，请检查连接后重试');
    },4000);
    try{this.ws.send(JSON.stringify({t:'command',data:{...data,chapter:g.currentLevel?.id,act:g.activeAct||0}}));}
    catch{this._clearPendingInput();return false;}
    return true;
  }
  _enqueueCommand(msg){
    if(!this.ordered||!this.active||!Number.isSafeInteger(msg.seq)||msg.seq<=this._lastCmdSeq)return;
    const receivedAt=performance.now();
    if(msg.from===this.myRole){
      if(this.pendingInput)this.latency.add('ack',receivedAt-this.pendingInput.sentAt);
      this._clearPendingInput();
    }
    this._lastCmdSeq=msg.seq;
    if(this._commandQueue.length>=32){this.toast('操作队列已满，请稍候');return;}
    this._commandQueue.push({data:msg.data,until:Date.now()+8000,epoch:this._levelEpoch,receivedAt});
    this._refreshCommandFeedback();
    this._pumpCommands();
  }
  _scheduleCommandPump(delay=50){
    if(this._commandTimer)return;
    this._commandTimer=setTimeout(()=>{this._commandTimer=0;this._pumpCommands();},delay);
  }
  _pumpCommands(){
    if(!this.active||!this.ordered||this._pauseBefore!==null)return;
    const g=this.game;
    while(this._commandQueue.length){
      const c=this._commandQueue[0],d=c.data;
      const discard=()=>{this._commandQueue.shift();this._refreshCommandFeedback();};
      if(!d||c.epoch!==this._levelEpoch||g.currentLevel?.id!==d.chapter||(g.activeAct||0)!==d.act){discard();continue;}
      if(Date.now()>c.until){discard();this.toast('机关等待超时，请重新操作');continue;}
      const mech=d.t==='mech'?g.builder?.mechanisms?.find(m=>m.id===d.id):null;
      if(d.t==='mech'&&!mech){discard();continue;}
      const timed=this.timed&&this.clock.ready&&d.id==='cavern_ferry'&&[0,1].includes(d.target)&&Number.isFinite(d.startAt)&&d.duration===1150&&Math.abs(d.startAt-this.clock.serverNow())<8000;
      if(timed&&d.startAt>this.clock.serverNow()){
        this._scheduleCommandPump(Math.max(10,Math.min(50,d.startAt-this.clock.serverNow())));return;
      }
      // Shared geometry and rider safety remain authoritative. The frame
      // loop rechecks immediately after TWEEN has settled, before input can
      // start another walk. Timer is only a bounded background fallback.
      const busy=g.cameraRig.isOrbiting||g.inputLocked||g.ida.isMoving||this.remoteMoving()||
        (g.builder?.mechanisms||[]).some(m=>m.isBusy||m.moving||m.inTransit||m.dragging);
      if(busy){this._scheduleCommandPump(20);return;}
      discard();
      if(Number.isFinite(c.receivedAt))this.latency.add('queue',performance.now()-c.receivedAt);
      this.applying=true;
      try{
        if(d.t==='orbit')g.orbitScene(d.steps,true);
        else if(timed){mech.goTo(d.target,d.duration,null,false,TWEEN.Easing.Cubic.InOut,this.clock.tweenTime(d.startAt,TWEEN.now()));g.input?.syncMechanismHandles?.(true);}
        else if(d.t==='mech')g.clickMechanism(mech,d.dir,{broadcast:false,silent:true});
      }finally{this.applying=false;}
    }
    if(this._commandTimer){clearTimeout(this._commandTimer);this._commandTimer=0;}
  }

  sampleClock(){
    if(this.ws?.readyState!==1)return;
    const sent=this.clock.now();this._clockRequests.add(sent);
    if(this._clockRequests.size>12)this._clockRequests.delete(this._clockRequests.values().next().value);
    this.ws.send(JSON.stringify({t:'clock',sent}));
  }
  send(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      if(payload.t==='walk'||payload.t==='pose')payload=this.direct.movement(payload);
      this.ws.send(JSON.stringify({ t: 'relay', data: payload }));
    }
  }

  sendSocial(kind,value){
    if(!this.active||!this.peerPresent||this.ws?.readyState!==1)return false;
    if(kind==='chat'){value=cleanChat(value);if(!value)return false;this.send({t:'chat',text:value});}
    else if(kind==='emote'&&Object.hasOwn(EMOTES,value)){this.send({t:'emote',key:value});this.game.ida.react?.(value);}
    else return false;
    this.social.append(this.effectiveRole,kind,value,false);return true;
  }

  // Keep live scene objects only when BOTH clients stopped at the same
  // idle graph nodes and no ordered action is missing. Otherwise reload.
  _checkpoint(){
    const g=this.game;
    if(!this.ordered||!this.peerPresent||g.inputLocked||g.isOnTitleScreen||g.curtainActive||g.ida.isMoving||
       this.partner.isMoving||g.cameraRig.isOrbiting||this.pendingInput||this._commandQueue.length||g.input.gesture||
       g.builder?.mechanisms.some(m=>m.isBusy||m.moving||m.inTransit||m.dragging))return null;
    const nodes=[g.ida.currentTileId,this.partner.currentTileId];
    if(!nodes.every(n=>n&&g.builder.graph.has(n)))return null;
    const mech=g.builder.mechanisms.map(m=>m.stepIndex??m.index??null);
    return JSON.stringify([g.currentLevel.id,g.activeAct||0,this._lastCmdSeq,this.myRole?nodes.reverse():nodes,mech]);
  }

  _pauseForRecovery(){
    if(this._pauseBefore===null){
      this._resumePoint=this._checkpoint();
      this._pauseBefore=!!this.game.inputLocked;
    }
    this._setOrdered(false);this.game.inputLocked=true;this.game.ida.stopImmediate?.();
  }

  _releaseRecovery(){
    if(this._pauseBefore!==null){
      if(!this.game.isOnTitleScreen&&!this.game.curtainActive)this.game.inputLocked=this._pauseBefore;
      this._pauseBefore=null;this._resumePoint=null;
    }
  }

  _abandonRecovery(message){
    this.voice.reset();
    clearTimeout(this._resumeTimer);this.resumeToken='';this._resumeUntil=0;this._resumeAttempts=0;
    this._waitingForPeer=false;this.code='';this.peerPresent=false;this.partner.group.visible=false;
    this.status=this.ws?.readyState===1?'connected':'offline';
    this._clearSkin(this.game.ida);this._releaseRecovery();this.resonance?.configure(false);this._hideBanner();this._updateUI();
    if(message)this.toast(message);
  }

  _scheduleResume(){
    clearTimeout(this._resumeTimer);
    if(!this.resumeToken||Date.now()>this._resumeUntil){this._abandonRecovery('未能恢复房间，已回到单人模式');return;}
    this.status='reconnecting';this._updateUI();
    const delay=Math.min(this._resumeUntil-Date.now()+1,6000,(300+Math.random()*180)*2**Math.min(this._resumeAttempts++,5));
    this._resumeTimer=setTimeout(()=>this.connect(this.url,true),delay);
  }

  connect(url,resume=false,afterOpen=null,coldUntil=0) {
    const target=this.normalizeServerUrl(url);
    if(!target){this.toast('请填写有效的公网域名、WSS 地址或局域网 IP');return;}
    if(resume&&(!this.resumeToken||Date.now()>=this._resumeUntil)){this._abandonRecovery('恢复期限已过，请重新加入房间');return;}
    if(!coldUntil&&!resume){
      const name=new URL(target).hostname;
      if(name.endsWith('.onrender.com'))coldUntil=Date.now()+90000;
      else if(name.endsWith('.trycloudflare.com'))coldUntil=Date.now()+25000;
    }
    clearTimeout(this._coldTimer);clearInterval(this._pingTimer);
    const previous=this.ws;
    if(!resume){this.voice.reset();this.direct.stop();if(this.code&&this.ws?.readyState===1)this.ws.send(JSON.stringify({t:'leave'}));clearTimeout(this._resumeTimer);this.resumeToken='';this._resumeUntil=0;this._waitingForPeer=false;this.code='';this.peerPresent=false;this._releaseRecovery();this.social.clear();}
    this.ws=null;
    try{previous?.close();}catch{}
    this.url=target;
    this.relayVersion='';
    const inp = document.getElementById('coop-server-input');
    if (inp) inp.value = this.url;

    this.status = resume?'reconnecting':'connecting';
    this._updateUI();
    try {
      this.ws = new WebSocket(this.url);
    } catch (e) {
      if(resume){this._scheduleResume();return;}
      this.status = 'offline';
      this.toast('无法连接服务器：' + e.message);
      this._updateUI();
      return;
    }
    const socket=this.ws;
    let lastReply=Date.now(), opened=false;
    const closed=()=>{
      if(this.ws!==socket)return;
      this.voice.pause();this.direct.stop();this.ws=null;clearInterval(this._pingTimer);
      try{socket.close();}catch{}
      if(!opened&&!resume&&coldUntil>Date.now()){
        document.getElementById('coop-status-text').textContent='正在等待服务器就绪，首次连接可能需要一分钟…';
        this._coldTimer=setTimeout(()=>this.connect(target,false,afterOpen,coldUntil),2500);
        return;
      }
      if(this.resumeToken&&this.code){
        if(!this._resumeUntil)this._resumeUntil=Date.now()+85000;
        this._pauseForRecovery();this.peerPresent=false;this.partner.group.visible=false;this._waitingForPeer=true;
        this.toast('网络中断，正在尝试恢复房间…');this._showBanner();this._scheduleResume();
      }else this._abandonRecovery(opened?'网络连接已断开':'服务器未响应，请检查地址或网络');
    };
    this._pingTimer=setInterval(()=>{
      if(this.ws!==socket)return;
      if((resume&&this._resumeUntil&&Date.now()>=this._resumeUntil)||
         Date.now()-lastReply>(opened?16000:coldUntil?22000:10000)){closed();return;}
      if(opened)this.sampleClock();
    },4000);
    this.ws.onopen = () => {
      if (this.ws !== socket) return;
      opened=true;lastReply=Date.now();
      try { localStorage.setItem('sbt_coop_server',target); } catch {}
      this.clock.reset();this._clockRequests.clear();this.sampleClock();
      if(resume){socket.send(JSON.stringify({t:'resume',code:this.code,token:this.resumeToken,fastCue:true,fastJoin:true,ordered:true,resonance:true,archive:true,cavern:true,sanctum:true,meridian:true,echo:true,mirror2:true,grove:true,palace2:true,palace3:true,rift:true,timed:true,sanctumTimed:true}));return;}
      this.status = 'connected';
      this._updateUI();
      if(afterOpen)afterOpen();else this.toast('已连接服务器，可创建或加入房间');
    };
    socket.onclose=closed;
    socket.onerror=()=>{}; // The matching close event drives retries.
    this.ws.onmessage = (ev) => {
      if (this.ws !== socket) return;
      let msg = null;
      try { msg = JSON.parse(ev.data); } catch { return; }
      lastReply=Date.now();this._onServerMessage(msg);
    };
  }

  _clearSkin(ida) {
    ida._coopSkinRole = undefined;
    ida.setCostumeRole?.(0);
    if (ida._coopBeacon) ida._coopBeacon.group.visible = false;
    if (ida._roleAdornment) ida._roleAdornment.root.visible=false;
    for(const [mesh,material] of ida._coopOriginalMaterials||[])mesh.material=material;
  }

  createRoom() {
    if (this.ws?.readyState !== 1) { this.toast('请先连接服务器'); return; }
    this.ws.send(JSON.stringify({ t: 'create', fastCue:true,fastJoin:true,ordered:true, resonance:true, archive:true,cavern:true,sanctum:true,meridian:true,echo:true,mirror2:true,grove:true,palace2:true,palace3:true,rift:true,timed:true,sanctumTimed:true }));
  }

  joinRoom(code) {
    if (this.ws?.readyState !== 1) { this.toast('请先连接服务器'); return; }
    const c = String(code || '').trim().toUpperCase();
    if (!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/.test(c)) { this.toast('请输入 4 位房间码'); return; }
    this.ws.send(JSON.stringify({ t: 'join', code: c, fastCue:true,fastJoin:true,ordered:true, resonance:true, archive:true,cavern:true,sanctum:true,meridian:true,echo:true,mirror2:true,grove:true,palace2:true,palace3:true,rift:true,timed:true,sanctumTimed:true }));
  }

  leaveRoom() {
    this.voice.reset();
    this.direct.stop();this.direct.box.checked=false;
    clearTimeout(this._coldTimer);
    if(this.status==='reconnecting'||this.status==='connecting'){
      clearInterval(this._pingTimer);
      const old=this.ws;this.ws=null;old?.close();this.status='offline';
    }
    this.resonance?.configure(false);this._setOrdered(false);
    clearTimeout(this._resumeTimer);this.resumeToken='';this._resumeUntil=0;this._waitingForPeer=false;this._releaseRecovery();this.social.clear();
    if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ t: 'leave' }));
    this.code = '';
    this.peerPresent = false;
    this.myRole = 0;
    this.partner.group.visible = false;
    this._clearSkin(this.game.ida);
    this._hideBanner();
    this._updateUI();
  }

  disconnect() {
    this.leaveRoom();
    this.status = 'offline';
    try { this.ws?.close(); } catch {}
    this.ws = null;
    this._pingTimer && clearInterval(this._pingTimer);
    this._clearSkin(this.game.ida);
    this._updateUI();
  }

  _onServerMessage(msg) {
    switch (msg.t) {
      case 'hello':
        if(/^\d+\.\d+\.\d+$/.test(msg.version))this.relayVersion=msg.version;
        this._renderDiagnostics();break;
      case 'clock':
        if(this._clockRequests.delete(msg.sent)&&this.clock.observe(msg.sent,msg.server))this._renderDiagnostics();break;
      case 'rift_state':this.resonance.receiveRift(msg);break;
      case 'rift_denied':this.toast(msg.msg);this.game.levelFlow.sound?.playDenied?.();break;
      case 'palace_state':this.resonance.receivePalace(msg);break;
      case 'palace_denied':this.toast(msg.msg);this.game.levelFlow.sound?.playDenied?.();break;
      case 'grove_state':this.resonance.receiveGrove(msg);break;
      case 'mirror_state':this.resonance.receiveMirror(msg);break;
      case 'echo_state':this.resonance.receiveEcho(msg);break;
      case 'meridian_state':
        this.resonance.receiveMeridian(msg);break;
      case 'sanctum_state':
        this.resonance.receiveSanctum(msg.stage,msg);break;
      case 'joined':
        this._setOrdered(msg.ordered,msg.seq);
        if(this.code!==msg.code)this.social.clear();
        this.status='connected';clearTimeout(this._resumeTimer);this.resumeToken=msg.resumeToken||'';this._resumeUntil=0;this._resumeAttempts=0;
        this._waitingForPeer=!!msg.waitingForPeer;
        if(this._waitingForPeer)this._pauseForRecovery();else if(!msg.hasPeer)this._releaseRecovery();
        this.code = msg.code;
        this.myRole = msg.role;
        this.peerPresent = !!msg.hasPeer;
        applySkin(this.game.ida, this.effectiveRole);
        this.partner.group.visible = this.peerPresent;
        this.timed=!!msg.timed;this.sanctumTimed=!!msg.sanctumTimed;this.sampleClock();this.resonance.configure(msg.resonance,msg.achievements,msg.archive,msg.cavern,msg.sanctum,msg.sanctumStage,msg.meridian,msg.meridianStage,msg.meridianMask,msg.echo,msg.echoStage,msg.echoMask,msg.echoUntil,msg.mirror,msg.mirrorState,msg.grove,msg.groveState,msg.palace,msg.palaceState,msg.rift,msg.riftState,msg.palaceLayout);
        if (this.peerPresent) {
          this.direct.join();this.voice.entered(msg.resumed);
          if(!msg.resumed)this.game.levelFlow.sound?.playDuet?.();
          // I joined an existing room -> ask the resident for their chapter state.
          const point=msg.resumed&&this._lastCmdSeq===JSON.parse(this._resumePoint||'[]')[2]?this._resumePoint:null;
          if(!msg.fastJoin)this.send({ t:'requestState',reset:!point,point });
          if(!point)this._afterLevelLoaded();
        }
        this._updateUI();
        this._showBanner();
        if (this.peerPresent) this.closeModal();
        this.toast(this.peerPresent ? `已加入房间 ${this.code} · 正在同步伙伴进度` : `房间 ${this.code} 已创建 · 把房间码发给同伴`);
        break;
      case 'peer': {
        if(msg.status!=='joined'){this.direct.stop();if(msg.status==='interrupted')this.voice.pause();else this.voice.reset();}
        if (msg.status === 'joined') {
          this._setOrdered(msg.ordered,msg.seq);
          this._waitingForPeer=false;
          this.peerPresent = true;this.direct.join();this.voice.entered(msg.resumed);
          this.timed=!!msg.timed;this.sanctumTimed=!!msg.sanctumTimed;this.sampleClock();this.resonance.configure(msg.resonance,msg.achievements,msg.archive,msg.cavern,msg.sanctum,msg.sanctumStage,msg.meridian,msg.meridianStage,msg.meridianMask,msg.echo,msg.echoStage,msg.echoMask,msg.echoUntil,msg.mirror,msg.mirrorState,msg.grove,msg.groveState,msg.palace,msg.palaceState,msg.rift,msg.riftState,msg.palaceLayout);
          applySkin(this.game.ida, this.effectiveRole);
          this.partner.group.visible = true;
          if(!msg.resumed||!this._resumePoint)this._placePartnerNearStart();
          if(msg.fastJoin)this._handlePeerData({t:'requestState',reset:true});
          if(!msg.resumed)this.game.levelFlow.sound?.playDuet?.();
          this.toast(msg.resumed?'旅伴已重新连接':'伙伴已进入房间！你们可以一起解谜了');
        } else if(msg.status==='interrupted'){
          this._waitingForPeer=true;this._pauseForRecovery();this.peerPresent=false;this.partner.group.visible=false;
          this.toast('旅伴暂时掉线，等待连接恢复…');
        } else if (msg.status === 'left') {
          this.direct.box.checked=false;
          this._setOrdered(false);this.resonance.configure(false);
          this._waitingForPeer=false;this._releaseRecovery();
          this.peerPresent = false;
          this.partner.group.visible = false;
          this._clearSkin(this.game.ida);
          if (this.game.ida._coopBeacon) this.game.ida._coopBeacon.group.visible = false;
          this.toast('伙伴离开了房间（你仍可继续单人游玩）');
        }
        this._showBanner();
        this._updateUI();
        break;
      }
      case 'resonance_state':
        this.resonance.receive(msg);
        break;
      case 'cmd':
        this._enqueueCommand(msg);
        break;
      case 'msg':
        if(['walk','pose'].includes(msg.data?.t)&&!this.direct.accept(msg.data))break;
        this._handlePeerData(msg.data || {});
        break;
      case 'error':
        this._clearPendingInput();
        if(msg.code==='RESUME_EXPIRED'){this._abandonRecovery('恢复期限已过，已返回单人模式');break;}
        this.toast(msg.msg || '联机出错');
        this._updateUI();
        break;
      default:
        break;
    }
  }

  _handlePeerData(d) {
    switch (d.t) {
      case 'voice46':this.voice.receive(d);break;
      case 'rtc45':
        this.direct.receive(d).catch(()=>this.direct.stop());break;
      case 'requestState': {
        if(d.point&&this._pauseBefore!==null&&d.point===this._resumePoint&&
            JSON.parse(this._resumePoint)[2]===this._lastCmdSeq){
          this._releaseRecovery();this.send({t:'resumeOK',point:d.point});
          this.toast('旅伴已归队，继续当前进度');break;
        }
        let id=this.game.isOnTitleScreen?1:(this.game.currentLevel?.id||1);
        if(id===11&&!this.resonance.supportsArchive()||id===12&&!this.resonance.supportsCavern()||id===13&&!this.resonance.supportsSanctum()||id===14&&!this.resonance.supportsMeridian()||id===15&&!this.resonance.supportsEcho()||id===16&&!this.resonance.supportsMirror()||id===17&&!this.resonance.supportsGrove()||id===18&&!this.resonance.supportsPalace()||id===19&&!this.resonance.supportsRift())id=1;
        this._waitingForPeer=false;this._releaseRecovery();
        this.applying=true;
        try{this.game.loadLevel(id,{showCurtain:false});}finally{this.applying=false;}
        this.closeModal();this.send({t:'levelState',id,act:0,reset:true});
        this.toast('双人进度已对齐，从当前章节起点出发');
        break;
      }
      case 'resumeOK':
        if(d.point&&this._pauseBefore!==null&&d.point===this._resumePoint){
          this._releaseRecovery();this.toast('已恢复连接，继续当前进度');
        }
        break;
      case 'hint_request':
        this.game.nextHint?.receive(d);break;
      case 'chat': {
        const text=cleanChat(d.text);if(text){this.social.append(1-this.effectiveRole,'chat',text,true);if(text.startsWith('【密信】'))this.toast('旅伴：'+text);}
        break;
      }
      case 'emote':
        if(Object.hasOwn(EMOTES,d.key)){this.social.append(1-this.effectiveRole,'emote',d.key,true);this.partner.react?.(d.key);this.toast('旅伴：'+EMOTES[d.key].label);}
        break;
      case 'walk':
        this._applyRemoteWalk(d);
        break;
      case 'mech':
        this.clickMechanismRemote(d.id, d.dir, d.step ?? null);
        break;
      case 'orbit':
        this.applying = true;
        try { this.game.orbitScene(d.steps || 1, true); } finally { this.applying = false; }
        break;
      case 'level':
        if(!Number.isInteger(d.id)||d.id<1||d.id>19||d.id===14&&!this.resonance.supportsMeridian()||d.id===15&&!this.resonance.supportsEcho()||d.id===16&&!this.resonance.supportsMirror()||d.id===17&&!this.resonance.supportsGrove()||d.id===18&&!this.resonance.supportsPalace()||d.id===19&&!this.resonance.supportsRift())break;
        this.closeModal();
        this.applying = true;
        try { this.game.loadLevel(d.id, { showCurtain: d.intro===true }); } finally { this.applying = false; }
        break;
      case 'levelState':
        if(!Number.isInteger(d.id)||d.id<1||d.id>19||d.id===14&&!this.resonance.supportsMeridian()||d.id===15&&!this.resonance.supportsEcho()||d.id===16&&!this.resonance.supportsMirror()||d.id===17&&!this.resonance.supportsGrove()||d.id===18&&!this.resonance.supportsPalace()||d.id===19&&!this.resonance.supportsRift())break;
        this.closeModal();
        this._waitingForPeer=false;this._releaseRecovery();
        if (d.id && (d.reset || d.id !== this.game.currentLevel?.id || this.game.isOnTitleScreen)) {
          this.applying = true;
          try { this.game.loadLevel(d.id, { showCurtain: false }); } finally { this.applying = false; }
        }
        if (d.act && d.act !== this.game.activeAct) {
          this.game.setActImmediate(d.act);
        }
        this.game.isOnTitleScreen = false;
        this.game.inputLocked = false;
        this.game.screens?.syncOverlay?.({ isOnTitleScreen: false, curtainActive: false });
        this._afterLevelLoaded();
        break;
      case 'act':
        this._applyRemoteAct(d);
        break;
      case 'atGoal':
        this.peerAtGoal = !!d.at;
        this._checkBothAtGoal();
        if (this.peerAtGoal && !this.myAtGoal) this.toast('伙伴已抵达星门 · 快来星门汇合！');
        break;
      case 'pose':
        this._applyPose(d);
        break;
      default:
        break;
    }
  }

  _applyRemoteAct(d) {
    this.applying = true;
    try {
      const g = this.game;
      g.setActImmediate(d.toAct);
      g.inputLocked = false;
      g.dismissCurtain?.({ silent: true });
      const entryId = d.entryNodeId || g.levelRuntime?.startNodeId;
      const pos = entryId ? g.builder?.graph.pos(entryId) : null;
      if (pos) {
        g.ida.stopImmediate?.();
        g.ida.setPosition(pos.x, pos.y, pos.z);
        g.ida.currentTileId = entryId;
        this.game.orientIdaToStart?.(entryId);
      }
      this._placePartnerNearStart();
      g.reframe(g.levelRuntime?.frame || {}, 300);
    } finally {
      this.applying = false;
    }
  }

  _applyPose(d) {
    if(d.moving)return;
    if (!this.partner||![d.x,d.y,d.z].every(v=>Number.isFinite(v)&&Math.abs(v)<2000)) return;
    if(d.node&&!this.game.builder?.graph.has(d.node))return;
    const dx = d.x - this.partner.group.position.x;
    const dy = d.y - this.partner.group.position.y;
    const dz = d.z - this.partner.group.position.z;
    const dist = Math.hypot(dx, dy, dz);
    if (!this.partner.isMoving && dist > 0.75) {
      this.partner.setPosition(d.x, d.y, d.z);
      if (d.node) this.partner.currentTileId = d.node;
    }
  }

  // Ensure beacon spin and pose timer are driven from GameApp._onFrame.
  updateCoopFrame(dt) {
    if(this._pauseBefore!==null){this.game.inputLocked=true;return;}
    if(this.active){
      this.latency.add('frame',dt*1000);
      if(this._commandQueue.length)this._pumpCommands();
      const now=performance.now();
      if(now>=this._nextDiagnosticsAt){
        this._nextDiagnosticsAt=now+1000;this._renderDiagnostics();
      }
    }
    this.tick(dt);
    this.game.ida.observeCompanion?.(this.active&&this.peerPresent?this.partner:null);
    this.partner?.observeCompanion?.(this.active&&this.peerPresent?this.game.ida:null);
    if(this.partner&&(this.partner.group.visible||this.peerPresent)){
      // The cutaway hides only rendering, never remote locomotion. Ida.update
      // skips invisible actors, so temporarily restore visibility for the tick.
      if(this.peerPresent)this.partner.group.visible=true;
      this.partner.update(performance.now()/1000,dt);
    }
    this._syncPartnerIdle();
    const rt=this.game.levelRuntime,cut=rt?.palaceCutawayState?.();
    const pf=cut&&this.peerPresent?rt.palaceFloorOf(this.partner.currentTileId):null;
    const myf=cut?rt.palaceFloorOf(this.game.ida.currentTileId):null;
    if(cut&&this.peerPresent){
      this.partner.group.visible=(pf??0)<=cut.focus;
    }
    const signature=cut&&this.peerPresent?myf+':'+pf:'';
    if(signature!==this._palaceFloorSignature){this._palaceFloorSignature=signature;this._renderBannerText();}
    this.resonance.sync();
  }

  toast(text) {
    const el = document.getElementById('coop-toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  _showBanner() {
    const b = document.getElementById('coop-banner');
    if (b) b.classList.add('visible');
    this._renderBannerText();
  }

  _hideBanner() {
    document.getElementById('coop-banner')?.classList.remove('visible');
  }

  _renderBannerText() {
    const b = document.getElementById('coop-banner');
    if (!b) return;
    const floorInfo=this.game.levelRuntime?.palaceFloorOf;
    const peerTxt = this.status==='reconnecting'?'重连中…':(this._waitingForPeer?'伙伴暂时掉线':(this.peerPresent ? (this.direct?.ready?'直连 '+this.direct.ms+' ms':'伙伴在线') : '等待伙伴加入…'));
    const role=this.effectiveRole===0?'星':'灯';
    b.querySelector('.coop-banner-text').textContent=floorInfo&&this.peerPresent
      ? `${this.code} · 我·${role} ${(floorInfo(this.game.ida.currentTileId)??0)+1}F · 旅伴 ${(floorInfo(this.partner.currentTileId)??0)+1}F${this.direct?.ready?' · 直连 '+this.direct.ms+' ms':''}`
      : `房间 ${this.code} · 你：${role==='星'?'星 · 青蓝':'灯 · 暖橘'} · ${peerTxt}`;
  }

  _handleUrlRoom() {
    const params = new URLSearchParams(location.search || '');
    const room = params.get('room');
    const server = params.get('server');
    if (server) {
      const inp = document.getElementById('coop-server-input');
      if (inp) inp.value = server;
    }
    if (room) {
      const inp = document.getElementById('coop-code-input');
      if (inp) inp.value = room.toUpperCase();
      // Auto-open coop modal and connect when user taps join
      setTimeout(() => this.openModal(), 300);
    }
  }

  openModal() {
    const note=document.getElementById('coop-lan-note');
    if(window.starboundDesktop?.lanInfo&&note)window.starboundDesktop.lanInfo().then(info=>{
      note.hidden=false;
      note.textContent=info.enabled?'局域网主机已开启 · '+(info.addresses.length?info.addresses.map(ip=>'ws://'+ip+':'+info.port+'/ws').join(' / '):'尚无可用 IPv4 地址'):'默认公网中继 · 闲置后首次连接可能需要约一分钟。局域网房主请用 Start_LAN.cmd。';
    }).catch(()=>{});
    const m = document.getElementById('coop-modal');
    m?.classList.add('active');
    const srv = document.getElementById('coop-server-input');
    if (srv && !srv.value) srv.value = this.defaultServerUrl();
    this._updateUI();
  }

  closeModal() {
    if(!this.code&&this.status!=='offline')this.disconnect();
    document.getElementById('coop-modal')?.classList.remove('active');
  }

  _renderDiagnostics() {
    const el=document.getElementById('coop-latency');if(!el)return;
    const last=this.clock.samples.at(-1);
    const show=this.status==='connected'&&this.ws?.readyState===1&&last;
    el.hidden=!show;
    const route=this.direct?.ready?'仅移动直连 '+this.direct.ms+' ms':this.active?'移动走中继':'';
    if(show){
      const {ackMs,queueMs,walkMs,frameP95Ms}=this.latency.snapshot();
      const parts=[route,'中继 '+diagnostics(this.clock.samples),
        ackMs!==null?'操作确认 '+ackMs+' ms':'',
        queueMs!==null?'机关等待 '+queueMs+' ms':'',
        walkMs!==null?'移动单程估计 '+walkMs+' ms':'',
        frameP95Ms!==null?'帧间隔 P95 '+frameP95Ms+' ms':'',
        this.relayVersion?'中继 v'+this.relayVersion:''].filter(Boolean);
      const text=parts.join(' · ');if(el.textContent!==text)el.textContent=text;
    }
  }

  _updateUI() {
    const st = document.getElementById('coop-status-text');
    const codeEl = document.getElementById('coop-room-code');
    const peerEl = document.getElementById('coop-peer-state');
    const startBtn = document.getElementById('btn-coop-sync-start');
    this.social.setActive(this.active);
    if (st) st.textContent = this.status==='reconnecting'?'正在恢复连接…':this.status === 'connected' ? '服务器已连接' : (this.status === 'connecting' ? '正在连接服务器…' : '未连接服务器');
    if (codeEl) codeEl.textContent = this.code || '----';
    if (peerEl) peerEl.textContent = this.code ? (this.peerPresent ? '伙伴已连接 · 双人在线' : (this._waitingForPeer?'等待伙伴恢复连接':'等待伙伴加入')) : '创建或输入房间码开始';
    if (startBtn) startBtn.style.display = this.code && this.peerPresent ? '' : 'none';
    const roomBox = document.getElementById('coop-room-display');
    if (roomBox) roomBox.style.display = this.code ? '' : 'none';
    const busy=this.status==='connecting'||this.status==='reconnecting';
    document.getElementById('btn-restore-public').hidden=!!this.code||busy;
    for(const id of ['btn-coop-create','btn-coop-join','btn-coop-connect']){
      const el=document.getElementById(id);
      if(el)el.disabled=!!this.code||busy;
    }
    this._renderBannerText();
    this._renderDiagnostics();
  }

  _bindUI() {
    // Preserve default mantle material of local Ida for restoring solo colors
    if (!this.game.ida._coopDefaultMantle && this.game.ida.capelet) {
      this.game.ida._coopDefaultMantle = this.game.ida.capelet.material;
      this.game.ida._coopDefaultSkirt = this.game.ida.gown?.material;
    }

    const on = (id, ev, fn) => document.getElementById(id)?.addEventListener(ev, fn);
    on('btn-open-coop', 'click', () => { this.openModal(); });
    on('btn-coop-in-game', 'click', () => { this.openModal(); });
    on('btn-close-coop', 'click', () => this.closeModal());
    document.getElementById('coop-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'coop-modal') this.closeModal();
    });
    on('btn-coop-connect', 'click', () => {
      const v = document.getElementById('coop-server-input')?.value;
      this.connect(v);
    });
    if(window.starboundDesktop?.quick&&new URLSearchParams(location.search).has('quick')){
      const btn=document.createElement('button');
      btn.type='button';btn.className='glass-btn';btn.textContent='临时公网开房 · 测试';
      const note=document.getElementById('coop-lan-note');
      note.after(btn);
      const ended=()=>{
        if(this.url===this.quickUrl)this.disconnect();
        if(srv.value===this.quickUrl)srv.value=this.defaultServerUrl();
        this.quickUrl='';btn.textContent='临时公网开房 · 测试';
      };
      window.starboundDesktop.onHostEnded(()=>{ended();this.toast('临时中继已关闭');});
      btn.onclick=async()=>{
        if(this.code&&!this.quickUrl){this.toast('请先离开当前房间');return;}
        btn.disabled=true;btn.textContent='正在处理…';
        try{
          const result=await window.starboundDesktop.quick();
          if(result.error)this.toast(result.error);
          if(result.stopped)ended();
          else if(result.url){
            this.quickUrl=result.url;srv.value=result.url;
            this.connect(result.url,false,()=>this.createRoom());
          }
        }catch{this.toast('暂时无法开启临时中继');}
        finally{btn.disabled=false;btn.textContent=this.quickUrl?'关闭临时中继':'临时公网开房 · 测试';}
      };
    }
    const codeInput=document.getElementById('coop-code-input'),srv=document.getElementById('coop-server-input');
    const restore=document.createElement('button');
    restore.type='button';restore.className='glass-btn';restore.id='btn-restore-public';restore.textContent='使用默认公网';
    restore.onclick=()=>{if(!this.code){srv.value=PUBLIC_RELAY;this.toast('已填入默认公网地址，可直接创建或加入房间');}};
    srv.parentNode.after(restore);
    codeInput.addEventListener('paste',e=>{
      const data=invitation(e.clipboardData?.getData('text')||'');
      if(!data)return;
      e.preventDefault();srv.value=data.url;codeInput.value=data.code;
      this.toast('已填入邀请，请确认服务器后加入');
    });
    codeInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('btn-coop-join').click();}});
    const perform=join=>{
      const code=codeInput.value.trim().toUpperCase();
      if(join&&!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/.test(code)){this.toast('请输入有效的四位房间码');return;}
      const url=this.normalizeServerUrl(srv.value);
      if(!url){this.toast('公网请使用 WSS 或直接填写域名');return;}
      const action=()=>join?this.joinRoom(code):this.createRoom();
      if(this.ws?.readyState===1&&this.status==='connected'&&url===this.url)action();
      else this.connect(url,false,action);
    };
    on('btn-coop-create','click',()=>perform(false));
    on('btn-coop-join','click',()=>perform(true));
    on('btn-coop-copy', 'click', async () => {
      if (!this.code) { this.toast('请先创建房间'); return; }
      let inviteURL=this.url;
      try{
        const u=new URL(this.url);
        if(['localhost','127.0.0.1'].includes(u.hostname)&&window.starboundDesktop?.lanInfo){
          const info=await window.starboundDesktop.lanInfo();
          if(info.enabled&&info.addresses.length){
            u.hostname=info.addresses.find(x=>/^192\.168\./.test(x))||info.addresses.find(x=>/^10\./.test(x))||info.addresses[0];inviteURL=u.toString();
          }else{
            this.toast('本机地址无法邀请异地旅伴，请使用公网服务器或局域网模式');return;
          }
        }
      }catch{}
      const txt = `来玩《星灯旅伴》双人模式：房间码 ${this.code}，服务器 ${inviteURL}`;
      try { await navigator.clipboard.writeText(txt); this.toast('邀请信息已复制，发给同伴即可'); }
      catch { this.toast(`房间码：${this.code} · 直接告诉同伴房间码就行`); }
    });
    on('btn-coop-leave', 'click', () => { this.disconnect(); this.toast('已离开房间'); });
    on('btn-coop-sync-start', 'click', () => {
      const id = this.game.isOnTitleScreen ? 1 : (this.game.currentLevel?.id || 1);
      this.game.loadLevel(id, { showCurtain: true });
      this.closeModal();
    });

    // Orbit buttons (pure tap viewpoint rotation)
    on('btn-orbit-ccw', 'click', (e) => { e.preventDefault(); e.stopPropagation(); this.game.orbitScene(-1); });
    on('btn-orbit-cw', 'click', (e) => { e.preventDefault(); e.stopPropagation(); this.game.orbitScene(1); });
  }
}

export function installCoopSupport(game) {
  const coop = new CoopSession(game);

  // Generic mechanism step used by pure-tap input.
  game.clickMechanism = (mech, direction = 1, { broadcast = true, silent = false } = {}) => {
    if(broadcast&&mech?.id==='cavern_ferry')return coop.resonance.use();

    if (!mech || mech.locked || typeof mech.step !== 'function') {
      if (!silent) game.sound?.playDenied?.();
      return false;
    }
    if (mech.isBusy || mech.moving || mech.inTransit || mech.dragging || mech.automatic) {
      if (!silent) game.sound?.playDenied?.();
      return false;
    }
    if (broadcast && game.input?.canOperateMechanism && !game.input.canOperateMechanism(mech)) {
      if (!silent) { mech.shakeDenied?.(); game.sound?.playDenied?.(); }
      return false;
    }
    if(broadcast&&coop.active&&coop.ordered)return coop.sendCommand({t:'mech',id:mech.id,dir:direction<0?-1:1});
    const before = mech.stepIndex ?? mech.index;
    mech.step(direction);
    const after = mech.stepIndex ?? mech.index;
    const started = (mech.isBusy || mech.moving || mech.inTransit) || before !== after;
    if (!started) {
      if (!silent) game.sound?.playDenied?.();
      return false;
    }
    game.stats?.recordInteraction?.();
    game.input?.syncMechanismHandles?.(true);
    if (broadcast && coop.active) {
      coop.send({ t: 'mech', id: mech.id, dir: direction, step: after });
    }
    return true;
  };

  // Shared hooks on LevelFlow for remote occupancy / walking / coop victory.
  const flow = game.levelFlow;
  flow.coop = coop;
  const origTriggerVictory = flow.triggerVictory.bind(flow);
  flow.triggerVictory = function () {
    origTriggerVictory();
  };

  // Patch createLevelContext behavior via wrapping loadLevel is handled in coop; for occupies,
  // override levelFlow's context construction by wrapping method if present, else patch graph occupancy hooks.
  return coop;
}
