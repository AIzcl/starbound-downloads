import {riftSpec,riftInitial,riftValid,riftNode,bit,RIFT_MAIN,RIFT_SECRET} from '../levels/riftPuzzle.js';
import {palaceNodes,palaceCan,palaceInitial,validPalace,glyphNames,palaceMainMask,palaceSecretMask,palaceShareMessage} from '../levels/palacePuzzle.js';
import {groveNodes,groveInitial,validGrove,groveCan} from '../levels/grovePuzzle.js';
import {mirrorRounds,mirrorInitial as mirrorInitialState,validMirrorPuzzle} from '../levels/mirrorPuzzle.js';
// Role-specific optional co-op challenges. The relay arbitrates the timed
// pairing; normal solo paths are unchanged. Positions are normal graph tiles.
export const RESONANCES = Object.freeze([
 {id:'garden_clock',chapter:5,act:1,title:'庭院校时',star:'start',lamp:'c',starGuide:'留在入口的石台',lampGuide:'走到邻近的金色踏板',hint:'从入口逆时针旋转一次（视角 3），金色踏板能接上高处连廊。',award:'双星校时'},
 {id:'vault_clock',chapter:5,act:2,title:'钟楼合奏',star:'a2_entry',lamp:'a2_w',starGuide:'留在内室入口',lampGuide:'走到入口旁的第二块石台',hint:'两组齿轮反向联动。先转动前齿轮，进入中间平台后再调整前往离合器。',award:'钟楼合奏'},
 {id:'archive_alignment',chapter:11,act:0,title:'双灯开卷',star:'star_desk',lamp:'lamp_desk',starGuide:'前往左侧青色读书台圆环',lampGuide:'前往右侧金色读书台圆环',hint:'铜门已开启。转动观测厅里的星盘桥，使它连接前后石岸。',award:'星图共读'},
 {id:'cavern_causeway',chapter:12,act:0,kind:'ferry',title:'月潮渡河',star:'winch',lamp:'far_beacon',starGuide:'留在青色绞盘。让灯旅伴登船，再牵引渡台。',lampGuide:'登上渡台，由星旅伴牵引。到对岸金环升起石桥。',hint:'石桥已升起，沿山阶到星门汇合。',award:'同渡月潮'},
 {id:'sanctum_light',chapter:13,act:0,kind:'sanctum',title:'借光同行',star:'prism_pad',lamp:'lantern_pad',hint:'封印已解开，沿山阶汇合。',award:'星辉相照'},
 {id:'meridian_duet',chapter:14,act:0,kind:'meridian',title:'晨钟双钥',star:'west_lever',lamp:'dial_c',hint:'两枚星钥已亮，一起走到晨钟星门。',award:'晨光同路'},
 {id:'echo_duet',chapter:15,act:0,kind:'echo',title:'双生回音',star:'star_car',lamp:'lamp_car',hint:'星桥已升起。一起走到月门下。',award:'彼此回声'},
 {id:'mirror_duet',chapter:16,act:0,kind:'mirror',title:'镜中旅伴',star:'lens_a',lamp:'a_edge',hint:'抵达最高处月门，一起回家。',award:'以你的眼睛看世界'},
 {id:'grove_duet',chapter:17,act:0,kind:'grove',title:'根脉相连',star:'root_w',lamp:'root_e',hint:'古老月门已经开启。沿任意道路汇合。',award:'互为根脉'},
 {id:'palace_duet',chapter:18,act:0,kind:'palace',title:'无寄之宫',award:'未寄的信'},
 {id:'rift_duet',chapter:19,act:0,kind:'rift',title:'沉光裂谷',award:'借你的目光'},
 {id:'rift_secret',chapter:0,act:0,kind:'secret',title:'沉光矿晶',award:'裂谷里的星光'},
 {id:'palace_secret',chapter:0,act:0,kind:'secret',title:'双人隐藏档案',award:'共同珍藏'}
]);
const STORAGE='sbt_resonance_achievements_v1';
function saved(){try{const ids=JSON.parse(localStorage.getItem(STORAGE)||'[]');return new Set(Array.isArray(ids)?ids.filter(id=>RESONANCES.some(r=>r.id===id)):[])}catch{return new Set()}}
function store(ids){try{localStorage.setItem(STORAGE,JSON.stringify([...ids]))}catch{}}
export function installResonance(coop){
 const game=coop.game,root=document.createElement('aside');root.id='resonance-dock';root.hidden=true;root.setAttribute('aria-label','双人专属技能');
 root.innerHTML='<div class="resonance-heading"><span class="resonance-kicker">双人共鸣</span><span class="resonance-count"></span><button id="resonance-fold" type="button" aria-label="收起或展开双人技能" aria-expanded="true">−</button></div><strong class="resonance-title"></strong><p class="resonance-guide"></p><div class="resonance-actions"><button id="resonance-left" type="button" hidden>↶ 反向</button><button id="resonance-skill" type="button"></button><button id="resonance-share" type="button" hidden title="把自己的密信发到双人交流">传信</button></div><p class="resonance-result" aria-live="polite"></p>';
 document.body.append(root);
 const share=root.querySelector('#resonance-share');
 const left=root.querySelector('#resonance-left'),skill=root.querySelector('#resonance-skill'),guide=root.querySelector('.resonance-guide'),result=root.querySelector('.resonance-result'),title=root.querySelector('.resonance-title'),counter=root.querySelector('.resonance-count');
 const achieved=saved(), roomDone=new Set();let enabled=false,archiveEnabled=false,cavernEnabled=false,sanctumEnabled=false,sanctumStage=0,meridianEnabled=false,meridianStage=0,meridianMask=0,echoEnabled=false,echoStage=0,echoMask=0,echoUntil=0,mirrorEnabled=false,mirror=mirrorInitialState(),groveEnabled=false,grove=groveInitial(),palaceEnabled=false,palace=palaceInitial(),riftEnabled=false,rift=riftInitial(),pending=null,viewKey='',notice='',folded=false,lastChallenge='',lastRiftReady=false,lastPalaceReady=false,lastPalaceMoving=false,lastPalaceClue='',lastSharedAt=-Infinity;
 const fold=root.querySelector('#resonance-fold');
 function setFold(flag){folded=!!flag;root.dataset.folded=String(folded);fold.textContent=folded?'+':'−';fold.setAttribute('aria-expanded',String(!folded));}
 fold.addEventListener('click',()=>setFold(!folded));
 const markers=new THREE.Group();markers.name='Resonance challenge markers';markers.visible=false;game.scene.add(markers);
 const pads=[];
 for(const col of [0x84e0ef,0xffcb84]){
  const gp=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.84,depthWrite:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.38,.417,36).rotateX(-Math.PI/2),mat);gp.add(ring);
  for(let k=0;k<4;k++){let a=k*Math.PI/2;const q=new THREE.Mesh(new THREE.BoxGeometry(.085,.016,.055),mat);q.position.set(Math.cos(a)*.425,.003,Math.sin(a)*.425);q.rotation.y=-a;gp.add(q)}
  gp.renderOrder=6;markers.add(gp);pads.push(gp);
 }
 function challenge(){return RESONANCES.find(r=>r.chapter===game.currentLevel?.id&&r.act===(game.activeAct||0)&&(r.chapter!==11||archiveEnabled)&&(r.chapter!==12||!coop.active||cavernEnabled)&&(r.chapter!==13||!coop.active||sanctumEnabled)&&(r.chapter!==14||!coop.active||meridianEnabled)&&(r.chapter!==15||!coop.active||echoEnabled)&&(r.chapter!==16||!coop.active||mirrorEnabled)&&(r.chapter!==17||!coop.active||groveEnabled)&&(r.chapter!==18||!coop.active||palaceEnabled)&&(r.chapter!==19||!coop.active||riftEnabled));}
 function use(action="use"){
   const r=challenge(),me=game.ida,role=coop.myRole;
   if(r?.kind==='rift'){
     const rt=game.levelRuntime,node=me.currentTileId,seat=coop.active?role:0,st=rt?.riftState?.(),dial=riftNode(node)?.kind==='dial';
     if(game.inputLocked||game.curtainActive||game.isOnTitleScreen||me.isMoving||(!dial&&game.cameraRig.isOrbiting)||!st||!rt.riftCanUse(node,seat,action))return false;
     if(!coop.active){const ok=rt.useSoloRift(node,action);if(ok)game.stats?.recordInteraction?.();sync();return ok;}
     if(!riftEnabled||coop.ws?.readyState!==1||(!dial&&st.view!==rift.views[seat]))return false;
     coop.ws.send(JSON.stringify({t:'rift',chapter:19,act:0,node,action,epoch:rift.epoch,sequence:rift.counts[seat]}));return true;
   }
   if(r?.kind==='palace'){
     const rt=game.levelRuntime,node=me.currentTileId,seat=coop.active?role:0;
     if(game.inputLocked||game.curtainActive||game.isOnTitleScreen||me.isMoving||!rt?.palaceCanUse?.(node,seat))return false;
     if(!coop.active){const ok=rt.useSoloPalace(node);if(ok){game.stats?.recordInteraction?.();me.playPalaceGesture?.(palaceNodes[node]?.kind);}sync();return ok;}
     if(!palaceEnabled||coop.ws?.readyState!==1)return false;
     coop.ws.send(JSON.stringify({t:'palace',chapter:18,act:0,node,epoch:palace.epoch,rev:palace.rev}));return true;
   }
   if(r?.kind==='grove'){
     const rt=game.levelRuntime,node=me.currentTileId,seat=coop.active?role:0;
     if(game.inputLocked||game.curtainActive||game.isOnTitleScreen||me.isMoving||!rt?.groveCanUse?.(node,seat))return false;
     if(!coop.active){const ok=rt.useSoloGrove(node);if(ok)game.stats?.recordInteraction?.();sync();return ok;}
     if(!groveEnabled||coop.ws?.readyState!==1)return false;
     coop.ws.send(JSON.stringify({t:'grove',chapter:17,act:0,node,epoch:grove.epoch,rev:grove.rev}));return true;
   }
   if(r?.kind==='mirror'){
     const rt=game.levelRuntime,st=rt?.mirrorState?.(),seat=coop.active?role:0;
     if(game.inputLocked||game.curtainActive||game.isOnTitleScreen||game.ida.isMoving||game.cameraRig.isOrbiting||!st||!rt.mirrorCanUse(me.currentTileId,seat))return false;
     if(!coop.active){const ok=rt.useSoloMirror(me.currentTileId);if(ok){game.stats?.recordInteraction?.();if(st.stage===2&&rt.mirrorState().stage===3)game.levelFlow.callbacks.playIdentitySwap?.();}sync();return ok;}
     if(!mirrorEnabled||coop.ws?.readyState!==1||st.view!==mirror.views[seat])return false;
     coop.ws.send(JSON.stringify({t:'mirror',chapter:16,act:0,stage:st.stage,epoch:mirror.epoch,rev:mirror.rev,action,node:me.currentTileId,view:st.view}));return true;
   }
   if(r?.kind==='echo'){
     if(game.inputLocked||me.isMoving||game.isOnTitleScreen||game.curtainActive)return false;
     const rt=game.levelRuntime,st=rt?.echoState?.(),node=me.currentTileId;
     if(!st||!rt.echoCanUse(node,coop.active?role:0))return false;
     if(!coop.active){const ok=rt.useSoloEcho(node);sync();return ok;}
     if(!echoEnabled||coop.ws?.readyState!==1)return false;
     coop.ws.send(JSON.stringify({t:'echo',chapter:15,act:0,stage:st.stage,node}));return true;
   }
   if(r?.kind==='meridian'){
     if(game.inputLocked||me.isMoving||game.isOnTitleScreen||game.curtainActive)return false;
     const rt=game.levelRuntime,st=rt?.meridianState?.(),node=me.currentTileId;
     if(!st||!rt.meridianCanUse(node,coop.active?role:0))return false;
     if(!coop.active){const ok=rt.useSoloMeridian(node);sync();return ok;}
     if(!meridianEnabled||coop.ws?.readyState!==1)return false;
     coop.ws.send(JSON.stringify({t:'meridian',chapter:14,act:0,stage:st.stage,node}));return true;
   }
   if(r?.kind==='sanctum'){
     if(game.inputLocked||me.isMoving||game.isOnTitleScreen||game.curtainActive)return false;
     const rt=game.levelRuntime,st=rt?.sanctumState?.(),node=me.currentTileId;
     if(!st||st.stage>=3||st.next!==node)return false;
     if(!coop.active){const ok=rt.useSoloLight(node);sync();return !!ok;}
     if(!sanctumEnabled||coop.ws?.readyState!==1||role!==[1,0,1][st.stage])return false;
     coop.ws.send(JSON.stringify({t:'sanctum',chapter:13,act:0,action:st.stage+1,node}));return true;
   }
   if(r?.kind==='ferry'){
     if(game.inputLocked||me.isMoving||game.isOnTitleScreen||game.curtainActive)return false;
     const rt=game.levelRuntime, state=rt?.cavernState?.(), node=me.currentTileId;
     if(!state||state.open)return false;
     if(!coop.active){
       const ok=node==='far_beacon'?rt.useSoloBeacon(node):rt.useSoloFerry(node);
       if(!ok)game.levelFlow.sound?.playDenied?.();
       sync();return !!ok;
     }
     if(!cavernEnabled||coop.ws?.readyState!==1||roomDone.has(r.id))return false;
     if(role===0&&node!==r.star||role===1&&node!==r.lamp)return false;
     const ferry=game.builder?.mechanisms?.find(m=>m.id==='cavern_ferry');
     if(role===0&&(ferry?.inTransit||coop.remoteMoving()))return false;
     coop.ws.send(JSON.stringify({t:'cavern',action:role===0?'ferry':'raise',chapter:12,act:0,node}));return true;
   }
   if(!r||!enabled||!coop.active||roomDone.has(r.id)||game.inputLocked||me.isMoving)return false;
   const node=role===0?r.star:r.lamp;if(me.currentTileId!==node)return false;
   if(role===1&&(!pending||pending.id!==r.id||pending.until<=Date.now()))return false;
   if(role===0&&pending?.id===r.id&&pending.until>Date.now())return false;
   if(coop.ws?.readyState!==1)return false;
   coop.ws.send(JSON.stringify({t:'resonance',id:r.id,chapter:r.chapter,act:r.act,node}));
   return true;
 }
 share.addEventListener('click',()=>{
   if(challenge()?.kind!=='palace'||!coop.active||!coop.peerPresent||game.inputLocked||coop.ws?.readyState!==1)return;
   const message=palaceShareMessage(game.levelRuntime?.palaceState?.(),coop.myRole),now=performance.now();
   if(!message||now-lastSharedAt<700)return;
   if(coop.sendSocial('chat',message)){lastSharedAt=now;coop.toast('密信已传给旅伴');game.ida.react?.('idea');}
 });
 skill.addEventListener('click',()=>{use();sync();});left.addEventListener('click',()=>{use('left');sync();});
 for(const ev of ['pointerdown','pointerup','keydown','keyup','wheel'])root.addEventListener(ev,e=>e.stopPropagation());
 function sync(){
   game.levelRuntime?.setArchiveCoop?.(!!(archiveEnabled&&coop.active),roomDone.has('archive_alignment'));
   game.levelRuntime?.setCavernCoop?.(!!(cavernEnabled&&coop.active),roomDone.has('cavern_causeway'));
   game.levelRuntime?.setSanctumCoop?.(!!(sanctumEnabled&&coop.active),sanctumStage);
   game.levelRuntime?.setMeridianCoop?.(!!(meridianEnabled&&coop.active),meridianStage,meridianMask);
   game.levelRuntime?.setEchoCoop?.(!!(echoEnabled&&coop.active),echoStage,echoMask);
   game.levelRuntime?.setPalaceCoop?.(palaceEnabled&&coop.active,palace);
   if(game.currentLevel?.id===18&&palaceEnabled&&coop.active&&game.stats)game.stats.interactions=palace.counts[coop.myRole]||0;
   game.levelRuntime?.setGroveCoop?.(groveEnabled&&coop.active,grove);
   if(game.currentLevel?.id===17&&groveEnabled&&coop.active&&game.stats)game.stats.interactions=grove.counts[coop.myRole]||0;
   const rtMirror=game.levelRuntime,rig=game.cameraRig;
   if(rtMirror?.mirrorState){
     rtMirror.setMirrorCoop(!!(mirrorEnabled&&coop.active),mirror.stage,mirror.mask,mirror.views,mirror.targets,coop.myRole);
     if(coop.active&&mirrorEnabled&&game.stats)game.stats.interactions=mirror.counts[coop.myRole]||0;
     const desired=rtMirror.mirrorDesiredView(coop.active?coop.myRole:0);
     coop.syncMirrorIdentity?.();
     if(!game.curtainActive&&!game.isOnTitleScreen&&!game.inputLocked&&!game.ida.isMoving&&!rig.isOrbiting&&rig.viewIndex!==desired){
       rtMirror.setMirrorView(-1);
       let d=(desired-rig.viewIndex+4)%4;if(d>2)d-=4;
       rig._tweenOrbitTo((rig.viewIndex+d)*Math.PI/2,{builder:game.builder,activeAct:game.activeAct,frameOpts:rtMirror.frame,duration:540,onSettled:changed=>{if(game.levelRuntime!==rtMirror)return;rtMirror.setMirrorView(rig.viewIndex);game.levelFlow.onOrbitSettled(changed);}});
     }else if(!rig.isOrbiting)rtMirror.setMirrorView(rig.viewIndex);
   }
   const rtRift=game.levelRuntime;
   if(rtRift?.riftState){
     rtRift.setRiftCoop(!!(riftEnabled&&coop.active),rift,coop.myRole);
     if(coop.active&&riftEnabled&&game.stats)game.stats.interactions=rift.counts[coop.myRole]||0;
     const desired=rtRift.riftDesiredView(coop.active?coop.myRole:0);
     if(!game.curtainActive&&!game.isOnTitleScreen&&!game.inputLocked&&!game.ida.isMoving&&!rig.isOrbiting&&rig.viewIndex!==desired){
       rtRift.setRiftView(-1);let d=(desired-rig.viewIndex+4)%4;if(d>2)d-=4;
       rig._tweenOrbitTo((rig.viewIndex+d)*Math.PI/2,{builder:game.builder,activeAct:game.activeAct,frameOpts:rtRift.frame,duration:540,onSettled:changed=>{if(game.levelRuntime!==rtRift)return;rtRift.setRiftView(rig.viewIndex);game.levelFlow.onOrbitSettled(changed);}});
     }else if(!rig.isOrbiting)rtRift.setRiftView(rig.viewIndex);
   }
   const r=challenge(),me=game.ida,active=!!(r&&!game.isOnTitleScreen&&!game.curtainActive&&(r.kind==='ferry'||r.kind==='sanctum'||r.kind==='meridian'||r.kind==='echo'||r.kind==='mirror'||r.kind==='grove'||r.kind==='palace'||r.kind==='rift'||enabled&&coop.active));
   root.hidden=!active;markers.visible=active;left.hidden=true;if(!active||r?.kind!=='palace')share.hidden=true;
   if(!active){viewKey='';lastChallenge='';return;}
   if(lastChallenge!==r.id){lastChallenge=r.id;lastRiftReady=false;lastPalaceReady=false;lastPalaceMoving=false;lastPalaceClue='';lastSharedAt=-Infinity;setFold((r.kind==='rift'||r.kind==='palace')&&innerHeight<=480);}
   if(r.kind==='rift'){
     const rt=game.levelRuntime,s=rt?.riftState?.(),solo=!coop.active,seat=solo?0:coop.myRole;
     if(!s){root.hidden=true;return;}
     const node=me.currentTileId,n=riftNode(node),ready=!game.inputLocked&&!me.isMoving&&(!rig.isOrbiting||n?.kind==='dial')&&rt.riftCanUse(node,seat);
     const done=(s.bits&RIFT_MAIN)===RIFT_MAIN,other=1-seat;
     if(innerHeight<=480&&ready!==lastRiftReady){setFold(!ready);}lastRiftReady=ready;
     const key=[s.rev,s.view,seat,solo,node,ready].join('|');
     if(key!==viewKey){viewKey=key;root.dataset.role=String(seat);root.dataset.phase=done?'done':'idle';
       title.textContent=solo?'沉光裂谷 · 单人训练':seat?'灯旅伴 · 铜镜':'星旅伴 · 青镜';
       counter.textContent=[1,2,4,8].filter(k=>s.bits&k).length+'/4 光印';
       guide.textContent=done?'星门已开启。两枚矿晶会开启隐藏星室。':solo?'读取两面光镜，再校准另一条支路。训练模式会自动选择正确角度。':s.clue!==null?'旅伴的石印：'+riftSpec[other].labels[s.clue]+'（视角 '+s.clue+'）；对方当前 '+s.views[other]+'，你的当前 '+s.views[seat]+'。告诉旅伴，不必按固定顺序。':'到自己的光镜读取只属于你的密语；旅伴同时探索另一条支路。';
       skill.textContent=n?.kind==='dial'?(s.bits&bit(n.seat,'read')?(solo?'校准支路':'顺转对方视角'):'读取光镜'):n?.kind==='cross'?(s.bits&bit(n.seat,'cross')?'石印已确认':'确认石印'):n?.kind==='relic'?(s.bits&bit(n.seat,'relic')?'矿晶已收集':'收集矿晶'):n?.kind==='memory'?(s.bits&bit(n.seat,'memory')?'星室已点亮':'点亮星室'):'走到光镜或石印';
       skill.disabled=!ready;result.textContent=done?'可以先探索隐藏支线。':s.bits&bit(seat,'cross')?'你的回程石阶已解锁。':'错视石阶仅在对应角度连通。';
     }
     left.hidden=solo||n?.kind!=='dial'||!(s.bits&bit(seat,'read'))||!!(s.bits&bit(other,'cross'));left.disabled=!ready;
     markers.visible=false;return;
   }
   if(r.kind==='palace'){
     const rt=game.levelRuntime,s=rt?.palaceState?.(),solo=!coop.active,seat=solo?0:coop.myRole;
     if(!s){root.hidden=true;markers.visible=false;return;}
     const node=me.currentTileId,n=palaceNodes[node],ready=!game.inputLocked&&!me.isMoving&&rt.palaceCanUse(node,seat),done=(s.bits&palaceMainMask)===palaceMainMask;
     const clue=solo?s.soloTargets.flatMap((v,j)=>s.bits&(1<<(1-j))?[(j?'东翼':'西翼')+'：'+v.map(x=>glyphNames[x]).join(' → ')]:[]):s.clue?['旅伴的铭文：'+s.clue.map(x=>glyphNames[x]).join(' → ')]:[];
     const fragment=solo&&s.soloFragments?(s.bits&3)===3?s.soloFragments.join(' + '):null:s.fragment;
     if(fragment!==null&&fragment!==undefined)clue.push('星数：'+fragment+'；两数相加，除以 3 取余数（0 月环 / 1 菱星 / 2 三叶）');
     const clueKey=clue.join('|'),newClue=clueKey!==lastPalaceClue&&!!clueKey;
     if(innerHeight<=480&&(ready!==lastPalaceReady||me.isMoving!==lastPalaceMoving||newClue)){
       if(ready||newClue)setFold(false);else if(me.isMoving||!ready)setFold(true);
     }
     lastPalaceReady=ready;lastPalaceMoving=me.isMoving;lastPalaceClue=clueKey;
     const message=solo?null:palaceShareMessage(s,seat);
     share.hidden=!message;share.disabled=!message||!coop.peerPresent||coop.ws?.readyState!==1||game.inputLocked;
     const key=[s.bits,seat,solo,node,ready,clueKey].join('|');
     if(key!==viewKey){viewKey=key;root.dataset.role=String(seat);root.dataset.phase=done?'done':'idle';
       title.textContent=solo?'无寄之宫 · 单人训练':seat?'灯旅伴 · 东翼':'星旅伴 · 西翼';counter.textContent=[1,2,4,8,16,32,1024,2048].filter(k=>s.bits&k).length+'/8 信印';
       guide.textContent=clue.length?clue.join('；')+(done?'。可寻找两枚隐藏遗物。':'。可点击传信或口头告诉旅伴。'):done?'月门已开。':'先在自己的信台使用技能，读到只属于你的一封信。';
       skill.textContent=n?.kind==='desk'?'阅读密信':['seal','proof'].includes(n?.kind)?'确认'+glyphNames[n.glyph]+'':n?.kind==='relic'?'拾取暗藏遗物':n?.kind==='memory'?'留下一封信':'查阅铭文';
       skill.disabled=!ready;result.textContent=(s.bits&palaceSecretMask)===palaceSecretMask?'共同珍藏 · 隐藏档案已完成':(s.bits&192)===192?'秘密档案室的门已打开。':done?'可通关，也可继续追寻遗物。':(s.bits&63)===63?'登上双生观星廊。将你们的星数加起来，余数对应一枚共鸣石。':'两翼独立探索。线索只发送给读取者。';
     }
     markers.visible=!done;for(let j=0;j<2;j++){const pos=!(s.bits&(1<<j))&&game.builder?.graph?.pos('desk_'+j);pads[j].visible=!!pos&&!done;if(pos){pads[j].position.copy(pos);pads[j].position.y+=.045;}}
     return;
   }
   if(r.kind==='grove'){
     const rt=game.levelRuntime,s=rt?.groveState?.(),solo=!coop.active,seat=solo?0:coop.myRole;
     if(!s){root.hidden=true;markers.visible=false;return;}
     const ready=!game.inputLocked&&!me.isMoving&&rt.groveCanUse(me.currentTileId,seat),done=s.bits===15;
     const options=(j)=>Object.keys(groveNodes).filter(n=>groveCan(s.bits,j,n,solo));
     const own=options(seat),count=Object.values(groveNodes).filter(n=>s.bits&n.bit).length;
     const key=[s.bits,seat,solo,me.currentTileId,ready].join('|');
     if(key!==viewKey){viewKey=key;root.dataset.role=String(seat);root.dataset.phase=done?'done':'idle';
       title.textContent=solo?'根脉星庭 · 单人训练':seat?'灯旅伴 · 东翼':'星旅伴 · 西翼';counter.textContent=count+'/4 根脉';
       guide.textContent=done?r.hint:own.length?'任意探索当前亮起的根脉或露珠；你的根脉打开旅伴的水道。':'等待旅伴开启你的水道，或去寻找旅伴。';
       skill.textContent=done?'月门开启':me.currentTileId?.startsWith('dew_')?'收集露珠':'唤醒根脉';skill.disabled=!ready||done;
       result.textContent=done?'四枚符印已亮。':solo?'不限顺序，互相解锁两翼。':'双方可同时操作，不必轮流。';
     }
     markers.visible=!done;
     for(let j=0;j<2;j++){const n=solo?(j===seat?own[0]:null):options(j)[0],pos=n&&game.builder?.graph?.pos(n);pads[j].visible=!!pos&&!done;if(pos){pads[j].position.copy(pos);pads[j].position.y+=.045;}}
     return;
   }
   if(r.kind==='mirror'){
     const rt=game.levelRuntime,st=rt?.mirrorState?.(),solo=!coop.active,seat=solo?0:coop.myRole,role=solo?(st.stage>=3?1:0):st.roles[seat],done=st.stage===5;
     const i=mirrorRounds.findIndex(r=>r.stage===st.stage),round=mirrorRounds[i],isGuide=!solo&&round&&seat===round.guide,explore=!solo&&round&&seat===round.explorer;
     const node=solo?(st.stage===2?(st.mask?'swap_b':'swap_a'):['lens_a','lens_b',null,'lens_c','summit_control'][st.stage]):round?(isGuide?round.dial:round.edge):st.next[seat];
     const atDial=isGuide&&me.currentTileId===round.dial,aligned=explore&&round.options[st.view],atEdge=explore&&(me.currentTileId===round.edge||Object.values(round.options).includes(me.currentTileId));
     const ready=!game.inputLocked&&!me.isMoving&&!rig.isOrbiting&&rt.mirrorCanUse(me.currentTileId,seat)&&st.view===rt.mirrorDesiredView(seat);
     const key=[r.id,solo,seat,role,st.stage,st.mask,st.views.join(','),st.chosen.join(','),rig.viewIndex,rig.isOrbiting,ready,me.currentTileId,mirror.rev].join('|');
     left.hidden=!isGuide;left.disabled=!ready;
     if(key!==viewKey){viewKey=key;root.dataset.role=String(role);root.dataset.phase=done?'done':st.mask?'armed':'idle';
       title.textContent=solo?'镜中旅伴 · 单人训练':(role===0?'星旅伴 · 寻印':'灯旅伴 · 寻印');counter.textContent=st.stage+'/5 镜路';
       const soloHints=['走到西侧镜盘，体验替伙伴对齐视角。','经东侧镜缝登上上层，到金环使用技能。','西侧双生镜与东侧双生镜依次使用技能；东侧恢复阶梯已开。','身份已经交换。走到东侧镜盘，F 对齐第三条镜缝。','从西侧上层断口跨至最高层，使用技能 打开石阶。'];
       if(done)guide.textContent=r.hint;
       else if(solo)guide.textContent=soloHints[st.stage];
       else if(isGuide)guide.textContent=atDial?'你的谜底：'+round.symbols[st.chosen[i]]+'。告诉伙伴这个符号，依照对方观察旋转镜面。':'走到发光的镜盘。只有你能读到这轮目标符号。';
       else if(explore)guide.textContent=atEdge?(aligned?'你看到：'+round.symbols[st.view]+'。与伙伴核对；跨到匹配石印后使用技能。':'这一角度没有连通石印，请让伙伴转镜。'):'前往断口，观察镜面道路。目标符号只在伙伴的镜盘里。';
       else guide.textContent=st.stage===2?'前往双生镜，两人各自确认才能交换身份。':seat===0?'以新的灯旅伴身份前往山顶金环，开启真实阶梯。':'新的灯旅伴会开启山阶，随后一起登顶。';
       skill.textContent=done?(solo?'镜路已开启':'已获得 · '+r.award):st.stage===2?(st.mask&(1<<seat)&&!solo?'撤回交付':'交换身份'):st.stage===4?'开启山阶':isGuide?'↷ 转镜':explore?'确认石印':'为旅伴转镜';
       skill.disabled=done||!ready;
       result.textContent=done?'一起登上月门。':rig.isOrbiting?'视角正在旋转…':solo?'视角 '+(rig.viewIndex+1)+' · 依照亮环前进。':'你的视角 '+(rig.viewIndex+1)+' / 伙伴 '+(st.views[1-seat]+1)+(st.stage>=3?' · 身份已互换':st.mask?' · 等待交付':'');
     }
     markers.visible=!done;
     for(let j=0;j<2;j++){const next=solo?(j===role?node:null):round?(st.roles.indexOf(j)===round.guide?round.dial:round.edge):st.next[st.roles.indexOf(j)];const pos=next&&game.builder?.graph?.pos(next);pads[j].visible=!!pos&&!done;if(pos){pads[j].position.copy(pos);pads[j].position.y+=.045;}}
     return;
   }
   if(r.kind==='echo'){
     const rt=game.levelRuntime,st=rt?.echoState?.(),solo=!coop.active,role=solo?0:coop.myRole;
     if(!st){root.hidden=true;markers.visible=false;return;}
     const done=st.stage===2,ready=!game.inputLocked&&!me.isMoving&&rt.echoCanUse(me.currentTileId,role);
     const time=solo?0:Math.max(0,Math.ceil((echoUntil-(coop.clock.ready?coop.clock.serverNow():Date.now()))/1000));
     const key=[r.id,solo,role,st.stage,st.mask,st.equal,st.open,ready,time].join('|');
     if(key!==viewKey){viewKey=key;root.dataset.role=String(role);root.dataset.phase=done?'done':time?'armed':'idle';
       title.textContent=solo?'双生回音 · 单人训练':r.title;counter.textContent=st.stage+'/2 共鸣';
       guide.textContent=done?r.hint:st.stage===0?(solo?'依次走到青色低位台与金色高位台并使用技能。':role===0?'走上左边青色升降台，等待灯旅伴在高台就位。':'从右侧阶梯登上金色升降台，等待星旅伴。'):'沿各自平层的侧廊抵达尽头圆环，再次共鸣。';
       skill.textContent=done?(solo?'星桥开启':'已获得 · '+r.award):!solo&&(st.mask&(1<<role))?'取消共鸣':(st.stage===0?'呼唤旅伴':'共鸣升桥')+'';
       skill.disabled=done||!ready;result.textContent=done?(st.open?'星桥已平层，可以汇合。':'星桥正在升起…'):time?'等待另一束光 · '+time+' 秒':st.stage===1&&!st.equal?'两座升降机正在平层…':solo&&st.mask?'一束光已留存，请前往另一台。':solo?'顺序操作，无时间限制。':'两人都就位后，请在六秒半内使用技能。';
     }
     markers.visible=!done;for(let i=0;i<2;i++){let next=i?st.nextLamp:st.nextStar;const pos=next&&game.builder?.graph?.pos(next);pads[i].visible=!!pos&&!done;if(pos){pads[i].position.copy(pos);pads[i].position.y+=.045;}}
     return;
   }
   if(r.kind==='meridian'){
     const rt=game.levelRuntime,st=rt?.meridianState?.(),solo=!coop.active,role=solo?0:coop.myRole;
     if(!st){root.hidden=true;markers.visible=false;return;}
     const done=st.stage===3,ready=!game.inputLocked&&!me.isMoving&&rt.meridianCanUse(me.currentTileId,role);
     const key=[r.id,solo,role,st.stage,st.mask,st.aligned,st.raised,st.open,ready,me.currentTileId].join('|');
     if(key!==viewKey){viewKey=key;root.dataset.role=String(role);root.dataset.phase=done?'done':'idle';
       title.textContent=solo?'晨钟双钥 · 单人训练':r.title;counter.textContent=st.stage+'/3 晨钟';
       if(st.stage===0){guide.textContent=solo?'走上日晷中心，转向北岸。':role===0?'守在青环，等待灯旅伴在日晷中心就位。':'登上日晷中心，使用技能 就位，等待星旅伴转桥。';skill.textContent=solo||role===0?'转动日晷':st.mask&2?'取消就位':'日晷就位';}
       if(st.stage===1){guide.textContent='让灯旅伴到北岸金铃升起东桥，然后从南岸绕往东侧。';skill.textContent='鸣响晨钟';}
       if(st.stage===2){guide.textContent=solo?'走过东桥，登上高台，依次点亮青环与金环。':'两人在高台各自的星钥圆环使用技能，保持站位直到双钥开启。';skill.textContent='点亮星钥';}
       if(done){guide.textContent=r.hint;skill.textContent=solo?'星钥已开启':'已获得 · '+r.award;}
       skill.disabled=done||!ready;result.textContent=done?'前往高台星门。':st.stage===0&&st.mask&2?'灯旅伴已就位。':st.stage===2&&st.mask?'一枚星钥已亮。':'沿高亮圆环探索。';
     }
     markers.visible=!done;const next=solo?[st.nextStar,null]:st.stage===1?[null,st.nextLamp]:[st.nextStar,st.nextLamp];
     for(let i=0;i<2;i++){const pos=next[i]&&game.builder?.graph?.pos(next[i]);pads[i].visible=!!pos&&!done;if(pos){pads[i].position.copy(pos);pads[i].position.y+=.045;}}return;
   }
   if(r.kind==='sanctum'){
     const st=game.levelRuntime?.sanctumState(),solo=!coop.active,role=solo?0:coop.myRole,duty=[1,0,1][st.stage];
     const ready=!game.inputLocked&&!me.isMoving&&st.next===me.currentTileId&&(solo||role===duty),done=st.stage===3;
     const stages=['先点亮南侧金环，升起西桥。','星旅伴走过西桥，到西侧青环转动棱镜。','灯旅伴走过东桥，到北侧金环解开封印。'];
     const names=['点亮西桥','校准棱镜','解开封印'];
     const key=[r.id,solo,role,st.stage,st.open,ready,me.currentTileId,achieved.size].join('|');
     if(key!==viewKey){viewKey=key;root.dataset.role=String(role);root.dataset.phase=done?'done':'idle';
       title.textContent=solo?'借光同行 · 单人':r.title;counter.textContent=(Math.min(st.stage,3))+'/3 光路';
       guide.textContent=done?r.hint:stages[st.stage];skill.textContent=done?(solo?'封印已解除':'已获得 · '+r.award):names[st.stage]+'';
       skill.disabled=done||!ready;result.textContent=done?'一起走到山顶星门。':solo?'按照三个机关的顺序探索。':role===duty?'轮到你操作。':'等待伙伴为你照亮道路。';
     }
     markers.visible=!done;for(let i=0;i<2;i++){const pos=game.builder?.graph?.pos(st.next);pads[i].visible=i===duty&&!!pos&&!done;if(pos){pads[i].position.copy(pos);pads[i].position.y+=.045;}}
     return;
   }
   if(r.kind==='ferry'){
     const state=game.levelRuntime?.cavernState(),ferry=game.builder?.mechanisms?.find(m=>m.id==='cavern_ferry'),solo=!coop.active,role=solo?0:coop.myRole;
     const node=me.currentTileId,done=!!state?.raised,ready=!game.inputLocked&&!me.isMoving&&!ferry?.inTransit&&(solo?['near_dock','far_dock','ferry_raft','winch','far_beacon'].includes(node):node===(role===0?r.star:r.lamp));
     const key=[r.id,role,solo,node,ready,done,state?.ferry,state?.open,coop.partner?.currentTileId,achieved.size].join('|');
     if(key!==viewKey){viewKey=key;root.dataset.role=String(role);root.dataset.phase=done?'done':'idle';
       title.textContent=solo?'月潮渡河 · 单人':r.title;counter.textContent=achieved.size+'/'+RESONANCES.length+' 星印';
       guide.textContent=done?r.hint:solo?'在岸边码头或渡台上呼叫渡台，到对岸金环升桥。':role===0?r.starGuide:r.lampGuide;
       skill.textContent=done?(solo?'石桥已升起':'已获得 · '+r.award):solo?(node==='far_beacon'?'升起石桥':'呼叫 / 牵引渡台'):role===0?'牵引渡台':'升起石桥';
       skill.disabled=done||!ready;result.textContent=done?'与旅伴沿石阶走向星门。':state?.ferry===1?'渡台在北岸。':'渡台在南岸。';
     }
     markers.visible=!solo;for(let i=0;i<2;i++){const pos=game.builder?.graph?.pos(i===0?r.star:r.lamp);pads[i].visible=!!pos;if(pos){pads[i].position.copy(pos);pads[i].position.y+=.045;}}
     return;
   }
   const time=pending?.id===r.id?Math.max(0,Math.ceil((pending.until-Date.now())/1000)):0;
   const role=coop.myRole,node=role===0?r.star:r.lamp,ready=!game.inputLocked&&!me.isMoving&&me.currentTileId===node;
   const done=roomDone.has(r.id),otherReady=coop.partner?.currentTileId===(role===0?r.lamp:r.star);
   const key=[r.id,role,ready,otherReady,time,done,achieved.size,notice].join('|');
   if(key!==viewKey){
     viewKey=key;root.dataset.role=String(role);root.dataset.phase=done?'done':time?'armed':'idle';
     title.textContent=r.title;counter.textContent=achieved.size+'/'+RESONANCES.length+' 星印';
     guide.textContent=done?'你们一起完成了共鸣！':ready?(role===0?(otherReady?'双方已就位，可以标记星轨。':'等待灯旅伴到金色踏板。'):time?'星轨已标记，立即点亮。':'等待星旅伴标记星轨。'):(role===0?r.starGuide:r.lampGuide);
     skill.textContent=done?'已获得 · '+r.award:role===0?(time?'星轨已标记 · '+time+'s':'✦ 标记星轨'):(time?'✺ 点亮星轨 · '+time+'s':'✺ 点亮星轨');
     skill.disabled=done||!ready||(role===0?!!time:!time);
     result.textContent=done?r.hint:(notice||'不同角色站在两个圆环上即可合作。');
   }
   for(let i=0;i<2;i++){
     const pos=game.builder?.graph?.pos(i===0?r.star:r.lamp);pads[i].visible=!!pos;
     if(pos){pads[i].position.copy(pos);pads[i].position.y+=.045;}
     for(const mesh of pads[i].children)mesh.material.opacity=done?.30:time?.94:.77;
   }
 }
 function configure(flag,completed=[],archive=false,cavern=false,sanctum=false,checkpoint=0,meridian=false,mStage=0,mMask=0,echo=false,eStage=0,eMask=0,eUntil=0,mirrorFlag=false,mirrorInitial=null,groveFlag=false,groveState=null,palaceFlag=false,palaceState=null,riftFlag=false,riftState=null,palaceLayout=0){
   enabled=!!flag;archiveEnabled=!!(flag&&archive);cavernEnabled=!!(flag&&cavern);sanctumEnabled=!!(flag&&sanctum);sanctumStage=Number.isInteger(checkpoint)&&checkpoint>=0&&checkpoint<=3?checkpoint:0;pending=null;notice='';roomDone.clear();
   meridianEnabled=!!(flag&&meridian);meridianStage=Number.isInteger(mStage)&&mStage>=0&&mStage<=3?mStage:0;meridianMask=Number.isInteger(mMask)&&mMask>=0&&mMask<=3?mMask:0;
   echoEnabled=!!(flag&&echo);echoStage=Number.isInteger(eStage)&&eStage>=0&&eStage<=2?eStage:0;echoMask=Number.isInteger(eMask)&&eMask>=0&&eMask<=3?eMask:0;echoUntil=Number.isFinite(eUntil)?eUntil:0;
   riftEnabled=!!(flag&&riftFlag);rift=riftValid(riftState)?riftState:riftInitial();
   palaceEnabled=!!(flag&&palaceFlag&&palaceLayout===2);palace=validPalace(palaceState)?{...palaceState,counts:palaceState.counts.slice(),clue:palaceState.clue?.slice()||null}:palaceInitial();
   groveEnabled=!!(flag&&groveFlag);grove=validGrove(groveState)?{...groveState,counts:groveState.counts.slice()}:groveInitial();
   mirrorEnabled=!!(flag&&mirrorFlag);mirror=validMirrorPuzzle(mirrorInitial)?{...mirrorInitial,views:mirrorInitial.views.slice()}:mirrorInitialState();
   for(const id of Array.isArray(completed)?completed:[])if(RESONANCES.some(r=>r.id===id)){roomDone.add(id);achieved.add(id);}
   if(achieved.size)store(achieved);sync();
 }
 function receiveSanctum(stage,msg={}){
   if(!sanctumEnabled||!Number.isInteger(stage)||stage<sanctumStage||stage>3)return;
   const prev=sanctumStage;sanctumStage=stage;
   // New-capability peers use the same absolute animation time. Set moving
   // flags immediately, so neither client can step onto an unfinished bridge.
   // Restore checkpoints without a stale start time when loading a chapter.
   if(stage===prev+1&&game.currentLevel?.id===13&&coop.active&&coop.sanctumTimed&&coop.clock.ready&&
      Number.isFinite(msg.startAt)&&Math.abs(msg.startAt-coop.clock.serverNow())<8000&&msg.duration===(stage===3?680:740)){
     game.levelRuntime?.setSanctumCoop?.(true,stage,{duration:msg.duration,startTime:coop.clock.tweenTime(msg.startAt,TWEEN.now())});
   }
   if(stage===3&&!roomDone.has('sanctum_light')){roomDone.add('sanctum_light');achieved.add('sanctum_light');store(achieved);if(challenge()?.id==='sanctum_light')coop.toast('获得双人成就：星辉相照');}
   if(prev!==stage&&challenge()?.id==='sanctum_light'){game.levelFlow.sound?.playToggle?.(true);game.ida.greet?.();coop.partner?.greet?.();}
   viewKey='';sync();
 }
 function receiveRift(msg){
   if(!riftEnabled||!riftValid(msg)||msg.epoch<rift.epoch||msg.epoch===rift.epoch&&msg.rev<=rift.rev)return;
   const prev=rift;rift=msg;
   for(const [mask,id,award] of [[RIFT_MAIN,'rift_duet','借你的目光'],[RIFT_SECRET,'rift_secret','裂谷里的星光']])if((msg.bits&mask)===mask&&!roomDone.has(id)){roomDone.add(id);achieved.add(id);store(achieved);coop.toast('获得双人成就：'+award);}
   if(prev.bits!==msg.bits&&game.currentLevel?.id===19)game.levelFlow.sound?.playToggle?.(true);
   viewKey='';sync();
 }
 function receivePalace(msg){
   if(!palaceEnabled||!validPalace(msg)||msg.epoch<palace.epoch||msg.epoch===palace.epoch&&msg.rev<=palace.rev)return;
   const prev=palace;palace={bits:msg.bits,epoch:msg.epoch,rev:msg.rev,counts:msg.counts.slice(),clue:msg.clue?.slice()||null,fragment:msg.fragment};
   for(const [mask,id,award] of [[palaceMainMask,'palace_duet','未寄的信'],[palaceSecretMask,'palace_secret','共同珍藏']])if((msg.bits&mask)===mask&&!roomDone.has(id)){roomDone.add(id);achieved.add(id);store(achieved);coop.toast('获得双人成就：'+award);}
   if(prev.bits!==msg.bits&&game.currentLevel?.id===18){
     game.levelFlow.sound?.playToggle?.(true);
     if(prev.epoch===msg.epoch){
       for(const [actor,seat] of [[game.ida,coop.myRole],[coop.partner,1-coop.myRole]]){
         const node=palaceNodes[actor?.currentTileId];
         if(actor&&node?.seat===seat&&!(prev.bits&node.bit)&&(msg.bits&node.bit)&&msg.counts[seat]>prev.counts[seat])actor.playPalaceGesture?.(node.kind);
       }
     }
   }
   viewKey='';sync();
 }
 function receiveGrove(msg){
   if(!groveEnabled||!validGrove(msg)||msg.epoch<grove.epoch||msg.epoch===grove.epoch&&msg.rev<=grove.rev)return;
   const prev=grove;grove={bits:msg.bits,epoch:msg.epoch,rev:msg.rev,counts:msg.counts.slice()};
   if(msg.bits===15&&!roomDone.has('grove_duet')){roomDone.add('grove_duet');achieved.add('grove_duet');store(achieved);coop.toast('获得双人成就：互为根脉');}
   if(prev.bits!==msg.bits&&game.currentLevel?.id===17)game.levelFlow.sound?.playToggle?.(true);
   viewKey='';sync();
 }
 function receiveMirror(msg){
   if(!mirrorEnabled||!validMirrorPuzzle(msg)||msg.epoch<mirror.epoch||msg.epoch===mirror.epoch&&msg.rev<=mirror.rev)return;
   const previous=mirror;mirror={stage:msg.stage,mask:msg.mask,views:msg.views.slice(),epoch:msg.epoch,targets:msg.targets.slice(),counts:msg.counts.slice(),rev:msg.rev};
   if(msg.stage===5&&!roomDone.has('mirror_duet')){roomDone.add('mirror_duet');achieved.add('mirror_duet');store(achieved);coop.toast('获得双人成就：以你的眼睛看世界');}
   if(game.currentLevel?.id===16&&msg.stage===3&&previous.stage===2){coop.toast('双生镜已交换身份：现在体验旅伴的能力。');game.levelFlow.callbacks.playIdentitySwap?.();}
   if(game.currentLevel?.id===16&&previous.stage!==msg.stage)game.levelFlow.sound?.playToggle?.(true);
   viewKey='';sync();
 }
 function receiveEcho(msg){
   const {stage,mask,until}=msg;if(!echoEnabled||!Number.isInteger(stage)||stage<echoStage||stage>2||!Number.isInteger(mask)||mask<0||mask>3)return;
   const prev=echoStage;echoStage=stage;echoMask=mask;echoUntil=Number.isFinite(until)?until:0;
   if(stage===prev+1&&game.currentLevel?.id===15&&coop.active&&coop.clock.ready&&Number.isFinite(msg.startAt)&&Math.abs(msg.startAt-coop.clock.serverNow())<8000&&msg.duration===(stage===1?1100:900))game.levelRuntime?.setEchoCoop?.(true,stage,mask,{duration:msg.duration,startTime:coop.clock.tweenTime(msg.startAt,TWEEN.now())});
   if(stage===2&&!roomDone.has('echo_duet')){roomDone.add('echo_duet');achieved.add('echo_duet');store(achieved);if(challenge()?.id==='echo_duet')coop.toast('获得双人成就：彼此回声');}
   if(stage!==prev&&challenge()?.id==='echo_duet'){game.levelFlow.sound?.playToggle?.(true);game.ida.greet?.();coop.partner?.greet?.();}
   viewKey='';sync();
 }
 function receiveMeridian(msg){
   const {stage,mask}=msg;
   if(!meridianEnabled||!Number.isInteger(stage)||stage<meridianStage||stage>3||!Number.isInteger(mask)||mask<0||mask>3)return;
   const prev=meridianStage;meridianStage=stage;meridianMask=mask;
   if(stage===prev+1&&game.currentLevel?.id===14&&coop.active&&coop.clock.ready&&Number.isFinite(msg.startAt)&&Math.abs(msg.startAt-coop.clock.serverNow())<8000&&msg.duration===(stage===3?650:920))game.levelRuntime?.setMeridianCoop?.(true,stage,mask,{duration:msg.duration,startTime:coop.clock.tweenTime(msg.startAt,TWEEN.now())});
   if(stage===3&&!roomDone.has('meridian_duet')){roomDone.add('meridian_duet');achieved.add('meridian_duet');store(achieved);if(challenge()?.id==='meridian_duet')coop.toast('获得双人成就：晨光同路');}
   if(stage!==prev&&challenge()?.id==='meridian_duet'){game.levelFlow.sound?.playToggle?.(true);game.ida.greet?.();coop.partner?.greet?.();}
   viewKey='';sync();
 }
 function levelChanged(){pending=null;notice='';viewKey='';sync();}
 function receive(msg){
   const r=RESONANCES.find(a=>a.id===msg.id);if(!r)return;
   if(msg.phase==='armed'){
     pending={id:r.id,until:Date.now()+Math.min(20000,Math.max(0,Number(msg.remainingMs)||0))};notice='星灯技能需要两位旅伴依次触发。';
     const p=game.builder?.graph.pos(r.star);if(p&&challenge()?.id===r.id)game.spawnPulse?.(p.clone().add(new THREE.Vector3(0,.08,0)),0x84e0ef,{radius:.52,duration:720});
   }else if(msg.phase==='complete'){
     if(pending?.id===r.id)pending=null;
     roomDone.add(r.id);achieved.add(r.id);store(achieved);notice='';
     if(challenge()?.id===r.id){
       for(const [node,col] of [[r.star,0x84e0ef],[r.lamp,0xffcb84]]){
         const p=game.builder?.graph.pos(node);if(p)game.spawnPulse?.(p.clone().add(new THREE.Vector3(0,.09,0)),col,{radius:.80,duration:1200});
       }
       game.levelFlow.sound?.playToggle?.(true);game.ida.greet?.();coop.partner?.greet?.();
       coop.toast('获得双人成就：'+r.award);
     }
   }else if(msg.phase==='cancelled'){
     if(pending?.id===r.id)pending=null;notice='星轨已熄灭，可以重新标记。';
   }
   viewKey='';sync();
 }
 return {sync,configure,levelChanged,receiveRift,supportsRift:()=>riftEnabled,receive,receiveSanctum,receiveMeridian,receiveEcho,receiveMirror,receiveGrove,receivePalace,use,supportsPalace:()=>palaceEnabled,supportsGrove:()=>groveEnabled,supportsMirror:()=>mirrorEnabled,supportsEcho:()=>echoEnabled,supportsMeridian:()=>meridianEnabled,supportsSanctum:()=>sanctumEnabled,supportsArchive:()=>archiveEnabled,supportsCavern:()=>cavernEnabled,roomDone,achieved,root};
}
