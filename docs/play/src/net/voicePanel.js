const icon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/><path class="mic-slash" d="M3 3l18 18"/></svg>';
function avatar(lamp){
 const cloth=lamp?'#b95738':'#218193',edge=lamp?'#ffcb7b':'#89ebdc',hair=lamp?'#673c35':'#193d58';
 return `<svg viewBox="0 0 44 44" width="40" height="40" role="img" aria-label="${lamp?'灯旅伴':'星旅伴'}">
 <circle cx="22" cy="22" r="21" stroke="${edge}" fill="#14283c"/>
 <path d="M8 36Q11 30 22 29T36 36Q22 49 8 36" fill="${cloth}"/>
 <path d="M22 3C11 8 5 12 6 22C7 40 37 40 38 22C39 12 32 8 22 3Z" fill="${cloth}" stroke="${edge}"/>
 <ellipse cx="22" cy="23" rx="13" ry="11" fill="#ffdfb9" stroke="#fff0d1" stroke-width="2"/>
 <path d="M9 24Q9 11 22 11T35 24Q29 19 25 16Q19 21 11 21Z" fill="${hair}"/>
 <path d="M17 24v2M27 24v2" stroke="#342b32" stroke-linecap="round" stroke-width="2.3"/>
 <path d="M20 29q2 2 4 0" stroke="#b97258" fill="none"/>
 <path d="M22 2l1.6 4.9L28 9l-4.4 1.7L22 16l-1.7-5.3L16 9l4.3-2.1Z" fill="${edge}"/>
 </svg>`;
}
const meter=i=>'<span class="v-wave v-'+i+'" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
export class VoicePanel{
 constructor(voice){
  const dock=voice.coop.social.root;
  const bar=this.bar=document.createElement('span');bar.id='voice-controls';
  bar.innerHTML='<button type="button" id="voice-open" aria-haspopup="dialog">'+icon+'<span></span></button><button type="button" id="voice-mute" hidden></button><button type="button" id="voice-hold" hidden>按住说话</button>';
  dock.querySelector('#social-toggle').after(bar);
  const dialog=this.dialog=document.createElement('dialog');dialog.id='voice-panel';dialog.setAttribute('aria-labelledby','voice-title');
  dialog.innerHTML=`
   <header><h2 id="voice-title">旅伴语音</h2><button id="voice-close" aria-label="关闭面板">×</button></header>
   <div class="v-persons">
    <div><span class="v-seal">星</span><b>我</b>${meter(0)}</div>
    <div><span class="v-seal">灯</span><b>旅伴</b>${meter(1)}</div>
   </div>
   <div id="voice-status" role="status"></div>
   <div class="v-modes"><button id="voice-free">自由麦</button><button id="voice-ptt">按住说话</button></div>
   <label class="v-control" for="voice-volume">旅伴音量<input id="voice-volume" type="range" min="0" max="100" step="5"><output></output></label>
   <p id="voice-shortcuts"></p>
   <p class="v-safety">双方加入后通过语音直连通话，可能向对方公开 IP。仅与可信旅伴使用。游戏不录音。建议佩戴耳机。</p>
   <button id="voice-play" hidden>恢复语音播放</button>
   <footer><button id="voice-join">允许麦克风并加入</button><button id="voice-silence" hidden></button><button id="voice-leave" hidden>退出语音</button></footer>`;
  document.body.append(dialog);
  const el=this.el=id=>document.getElementById('voice-'+id);
  el('open').onclick=()=>this.open();
  el('close').onclick=()=>this.close();
  el('join').onclick=()=>voice.join();
  el('silence').onclick=el('mute').onclick=()=>voice.toggleMute();
  el('play').onclick=()=>voice.play();
  el('leave').onclick=()=>voice.leave();
  el('free').onclick=()=>voice.setMode('open');
  el('ptt').onclick=()=>voice.setMode('hold');
  el('volume').oninput=e=>voice.setVolume(e.target.value);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)this.close();}});
  for(const type of ['keydown','keyup','pointerdown','pointerup','wheel'])dialog.addEventListener(type,e=>e.stopPropagation());
  const hold=el('hold');
  hold.onpointerdown=e=>{e.preventDefault();hold.setPointerCapture(e.pointerId);voice.hold('touch',true);};
  hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=()=>voice.hold('touch',false);
  hold.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('keydown',e=>{
   if(!voice.active||e.isComposing||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
   if(e.code==='KeyV'&&voice.mode==='hold'){e.preventDefault();voice.hold('keyboard',true);}
   if(e.code==='KeyN'){e.preventDefault();voice.toggleMute();}
  },true);
  window.addEventListener('keyup',e=>{if(e.code==='KeyV')voice.hold('keyboard',false);},true);
  window.addEventListener('gamepaddisconnected',()=>voice.hold('pad',false));
  this.voice=voice;this.until=[0,0];this.compact='';
 }
 open(){if(!this.dialog.open){this.render();this.dialog.showModal();}}
 close(){if(this.dialog.open)this.dialog.close();}
 render(){
  const v=this.voice,el=this.el,hold=v.mode==='hold';
  const label=v.muted?'解除静音':'静音';
  el('status').textContent=v.state;
  el('join').hidden=v.active||v.pending;
  el('leave').hidden=!v.active&&!v.pending;el('leave').textContent=v.pending?'取消':'退出语音';
  el('silence').hidden=el('mute').hidden=!v.active;
  el('silence').textContent=label;el('mute').textContent=v.muted?'开麦':'静音';el('mute').title=label+' (N)';
  el('hold').hidden=!v.connected||!hold||v.muted;
  el('hold').classList.toggle('held',v.sending);
  el('free').setAttribute('aria-pressed',String(!hold));el('ptt').setAttribute('aria-pressed',String(hold));
  el('volume').value=v.volume;this.dialog.querySelector('output').textContent=v.volume+'%';
  el('play').hidden=!v.blocked;
  el('shortcuts').textContent=hold?'按住 V、屏幕按钮或同时按住两侧摇杆说话。N 切换静音。':'加入后持续开麦。按 N 或同时按下两侧摇杆切换静音。';
  this.dialog.querySelector('.v-safety').hidden=v.active;
  this.dialog.querySelectorAll('.v-persons b').forEach((b,i)=>{b.textContent=i?(v.peerMuted?'对方静音':'旅伴'):(v.muted?'我已静音':'我');});
  const mine=v.coop.effectiveRole||0;
  this.dialog.querySelectorAll('.v-seal').forEach((s,i)=>{if(s.dataset.role!==String(i!==mine)){s.dataset.role=String(i!==mine);s.innerHTML=avatar(i!==mine);}});
  const text=!v.active?(v.pending?'授权中':v.peer?'语音邀请':'语音'):!v.connected?(v.peer?'连接中':'等旅伴'):v.blocked?'恢复播放':v.muted?'已静音':hold&&!v.sending?'待说话':'开麦中';
  const key=[text,mine,v.connected].join();
  if(this.compact!==key){
   this.compact=key;
   el('open').querySelector('span').innerHTML=text+(v.connected?' <span class="v-tag">'+(mine?'灯':'星')+'</span>'+meter(0)+' <span class="v-tag">'+(mine?'星':'灯')+'</span>'+meter(1):'');
   this.meters=[0,1].map(i=>[...document.querySelectorAll('.v-wave.v-'+i)]);
  }
  this.bar.dataset.live=String(v.sending);this.bar.dataset.invite=String(!v.active&&!!v.peer);
 }
 levels(a,b,reset=false){
  const now=performance.now();
  for(const [i,x] of [a,b].entries()){
   if(reset||(!i&&!this.voice.sending)||(i&&this.voice.peerMuted))this.until[i]=0;else if(x>.016)this.until[i]=now+220;
   for(const meter of this.meters[i]){
    meter.classList.toggle('talking',this.until[i]>now);
    meter.style.setProperty('--v',String(Math.min(1,.26+x*11)));
   }
  }
 }
}
