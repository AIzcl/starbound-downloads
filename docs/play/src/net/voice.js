import {VoicePanel} from './voicePanel.js';

const stopTracks=stream=>stream?.getTracks().forEach(t=>t.stop());
const token=()=>crypto.getRandomValues(new Uint32Array(3)).join('-');
const goodId=v=>typeof v==='string'&&/^\d{1,10}-\d{1,10}-\d{1,10}$/.test(v);
const getPref=(k,d)=>{try{return localStorage.getItem('sbt_voice_'+k)??d;}catch{return d;}};
const save=(k,v)=>{try{localStorage.setItem('sbt_voice_'+k,v);}catch{}};
const audioConstraints={channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true,sampleRate:48000,latency:{ideal:.02}};
const errors={NotAllowedError:'麦克风权限被拒绝，请在系统或浏览器设置中允许后重试',NotFoundError:'未检测到麦克风，请接入后重试',NotReadableError:'麦克风被占用或不可用，请检查设备',SecurityError:'当前环境不允许访问麦克风'};

// A separate audio-only call. No media, stats or voice levels go through the room server.
export class Voice {
 constructor(coop){
  this.coop=coop;
  this.mode=getPref('mode','open')==='hold'?'hold':'open';
  this.volume=Math.max(0,Math.min(100,Number(getPref('volume','85'))||0));
  this.generation=0;this.holds=new Set();this.muted=false;this.peerMuted=false;
  this.panel=new VoicePanel(this);
  this.output=new Audio();this.output.autoplay=true;this.output.volume=this.volume/100;
  this.sync();
  window.addEventListener('pagehide',()=>this.leave());
  window.addEventListener('blur',()=>this.release());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.release();});
 }
 get active(){return !!this.stream;}
 get connected(){return this.pc?.connectionState==='connected'&&!!this.remote;}
 get sending(){return !!this.stream?.getAudioTracks()[0]?.enabled;}
 get state(){
  if(this.error)return this.error;
  if(this.pending)return '等待麦克风权限…';
  if(!this.active)return this.peer?'旅伴已开启语音，等你加入':'未加入语音';
  if(!this.coop.active)return '游戏重连中 · 已暂停麦克风';
  if(this.retry)return '语音网络波动 · 正在重试';
  if(!this.peer)return '等待旅伴加入语音';
  if(!this.connected)return '正在建立语音直连…';
  if(this.blocked)return '点击恢复语音播放';
  return '语音已连接'+(this.poor?' · 弱网模式':'')+(this.peerMuted?' · 旅伴静音':'');
 }
 send(fields){if(this.coop.active)this.coop.send({t:'voice46',...fields});}
 hello(reply=false){if(this.active&&this.coop.active)this.send({hi:this.id,reply,muted:this.muted});}
 sync(){
  if(this.stream)this.stream.getAudioTracks()[0].enabled=!!(this.connected&&this.coop.active&&!this.muted&&(this.mode==='open'||this.holds.size));
  clearTimeout(this.waiting);
  if(this.active&&this.coop.active&&!this.peer){
   this.waiting=setTimeout(()=>{
    if(!this.peer&&this.coop.active){
     this.leave();this.error='旅伴还未加入，已释放麦克风。请确认双方都已更新';this.sync();
    }
   },120000);
  }
  this.panel.render();
 }
 async join(){
  if(!this.coop.active||this.active||this.pending)return;
  this.error='';
  if(!globalThis.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection){
   this.error='请使用 Windows 版或支持麦克风的 HTTPS 浏览器';this.sync();return;
  }
  const gen=++this.generation;this.pending=true;this.sync();
  try{
   this.ctx=new AudioContext({latencyHint:'interactive'});
   this.ctx.resume().catch(()=>{});
   const stream=await navigator.mediaDevices.getUserMedia({audio:audioConstraints,video:false});
   if(gen!==this.generation||!this.coop.active){stopTracks(stream);return;}
   const track=stream.getAudioTracks()[0];track.enabled=false;
   this.stream=stream;this.pending=false;this.muted=false;this.id=token();this.attempt=0;
   track.onended=()=>{if(this.stream===stream){this.leave();this.error='麦克风已断开，请重新加入';this.sync();}};
   this.localMeter=this.meter(stream);this.timer=setInterval(()=>this.sample(),85);
   this.hello();this.sync();this.start();
  }catch(e){
   if(gen!==this.generation)return;
   this.leave();this.error=errors[e.name]||'无法启动麦克风，请检查设备后重试';this.sync();
  }
 }
 setVolume(n){this.volume=Math.min(100,Math.max(0,Number(n)||0));this.output.volume=this.volume/100;save('volume',this.volume);this.sync();}
 setMode(mode){this.mode=mode==='hold'?'hold':'open';this.holds.clear();save('mode',this.mode);this.sync();}
 toggleMute(){
  if(!this.active)return;
  this.muted=!this.muted;this.holds.clear();this.sync();
  this.send({from:this.id,mute:this.muted});
 }
 hold(key,on){
  if(!on){if(this.holds.delete(key))this.sync();return;}
  if(this.mode==='hold'&&this.connected&&!this.muted&&!this.holds.has(key)){this.holds.add(key);this.sync();}
 }
 release(){if(this.holds.size){this.holds.clear();this.sync();}}
 meter(stream){
  const node=this.ctx.createAnalyser();node.fftSize=1024;
  const src=this.ctx.createMediaStreamSource(stream);src.connect(node);
  const a=new Float32Array(node.fftSize);
  return {close:()=>{src.disconnect();node.disconnect();},read:()=>{
   node.getFloatTimeDomainData(a);let sum=0;for(const v of a)sum+=v*v;
   return Math.sqrt(sum/a.length);
  }};
 }
 sample(){
  const local=this.sending?this.localMeter?.read()||0:0;
  const peer=this.connected&&!this.peerMuted?this.peerMeter?.read()||0:0;
  this.panel.levels(local,peer);
  if(peer>.016&&this.volume>0)this.speechUntil=performance.now()+350;
  this.duck(!!(this.connected&&this.volume&&performance.now()<this.speechUntil));
 }
 duck(active){
  const node=this.coop.game.levelFlow.sound?.voiceMix;
  if(!node||this.ducked===active)return;
  this.ducked=active;
  node.gain.setTargetAtTime(active ? .43 : 1,node.context.currentTime,active ? .055 : .26);
 }
 play(){
  this.ctx?.resume().catch(()=>{});
  const remote=this.remote;if(!remote)return;
  this.output.play().then(()=>{if(remote===this.remote){this.blocked=false;this.sync();}}).catch(()=>{if(remote===this.remote){this.blocked=true;this.sync();}});
 }
 closeCall(){
  clearTimeout(this.deadline);clearTimeout(this.retry);clearTimeout(this.restart);clearInterval(this.monitor);
  this.retry=null;this.poor=false;this.blocked=false;
  const pc=this.pc;this.pc=null;this.holds.clear();
  this.speechUntil=0;this.peerMeter?.close();this.peerMeter=null;
  this.output.pause();this.output.srcObject=null;this.remote=null;pc?.close();
  this.duck(false);this.sync();
 }
 leave(notify=true){
  if(notify&&this.active)this.send({bye:this.id});
  this.generation++;this.pending=false;this.error='';clearInterval(this.timer);clearTimeout(this.waiting);clearTimeout(this.grace);
  stopTracks(this.stream);this.stream=null;this.id=null;this.muted=false;
  this.localMeter?.close();this.localMeter=null;
  this.ctx?.close().catch(()=>{});this.ctx=null;this.closeCall();
  this.panel.levels(0,0,true);
 }
 reset(){
  this.peer=null;this.peerMuted=false;this.leave(false);this.panel.close();this.sync();
 }
 pause(){
  this.peer=null;this.peerMuted=false;
  if(!this.active){this.reset();return;}
  this.closeCall();clearTimeout(this.grace);
  this.grace=setTimeout(()=>this.reset(),30000);
 }
 entered(resumed){
  clearTimeout(this.grace);
  if(!resumed){this.reset();return;}
  if(this.active){this.id=token();this.attempt=0;this.hello();}
  this.sync();
 }
 retryCall(pc){
  if(pc!==this.pc)return;
  this.closeCall();
  if(!this.active||!this.coop.active)return;
  if(++this.attempt>3){this.leave();this.error='语音直连失败，可重试或使用文字交流';this.sync();return;}
  // Stagger retries: the caller initiates first, the other side is a fallback.
  this.retry=setTimeout(()=>{
   this.retry=null;if(!this.active||!this.coop.active)return;
   this.id=token();this.hello();this.start();
  },this.coop.myRole===0?1300*this.attempt:4300*this.attempt);
  this.sync();
 }
 receive(d){
  if(!this.coop.active)return;
  if(goodId(d.hi)){
   if(this.peer!==d.hi){
    this.closeCall();this.peer=d.hi;this.peerMuted=d.muted===true;
   }
   if(!d.reply)this.hello(true);
   this.start();this.sync();return;
  }
  if(!this.peer)return;
  if(d.bye===this.peer){this.peer=null;this.peerMuted=false;this.closeCall();return;}
  if(d.from!==this.peer)return;
  if(typeof d.mute==='boolean'){this.peerMuted=d.mute;this.sync();return;}
  const pc=this.pc;
  if(!pc||d.to!==this.id)return;
  this.queue=this.queue.then(async()=>{
   if(this.pc!==pc)return;
   if(d.sdp&&typeof d.sdp.sdp==='string'&&d.sdp.sdp.length<16384&&
      d.sdp.type===(this.coop.myRole===0?'answer':'offer')&&!pc.remoteDescription){
    const media=d.sdp.sdp.match(/^m=.*$/gm);
    if(media?.length!==1||!media[0].startsWith('m=audio '))return;
    await pc.setRemoteDescription(d.sdp);
    if(this.pc!==pc)return;
    for(const ice of this.ice.splice(0))await pc.addIceCandidate(ice);
    if(this.coop.myRole===1)await this.describe(pc,await pc.createAnswer());
   }else if(typeof d.ice?.candidate==='string'&&d.ice.candidate.length<1024){
    if(pc.remoteDescription)await pc.addIceCandidate(d.ice);
    else if(this.ice.length<48)this.ice.push(d.ice);
   }
  }).catch(()=>this.retryCall(pc));
 }
 start(){
  if(!this.active||!this.coop.active||!this.peer||this.pc||this.retry)return;
  try{
   const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]});
   this.ice=[];this.queue=Promise.resolve();
   this.deadline=setTimeout(()=>this.retryCall(pc),16000);
   const from=this.id,to=this.peer;
   pc.onicecandidate=e=>{if(this.pc===pc&&e.candidate)this.send({from,to,ice:e.candidate.toJSON()});};
   pc.onconnectionstatechange=()=>{
    if(this.pc!==pc)return;
    const state=pc.connectionState;
    if(state==='failed')return this.retryCall(pc);
    if(state==='disconnected'){clearTimeout(this.restart);this.restart=setTimeout(()=>this.retryCall(pc),4000);}
    if(state==='connected'){
     clearTimeout(this.deadline);clearTimeout(this.restart);clearInterval(this.monitor);
     this.attempt=0;this.stable=0;this.setRate(pc,32000);
     this.monitor=setInterval(()=>this.stats(pc),4000);
    }
    this.sync();
   };
   pc.ontrack=e=>{
    if(this.pc!==pc||e.track.kind!=='audio'||this.remote)return;
    this.remote=new MediaStream([e.track]);this.peerMeter=this.meter(this.remote);
    this.output.srcObject=this.remote;this.play();this.sync();
   };
   const track=this.stream.getAudioTracks()[0];
   const sender=pc.addTrack(track,this.stream);
   const tr=pc.getTransceivers().find(t=>t.sender===sender);
   const codecs=RTCRtpSender.getCapabilities?.('audio')?.codecs||[];
   const preferred=codecs.filter(c=>c.mimeType.toLowerCase()==='audio/opus');
   if(preferred.length&&tr.setCodecPreferences)try{tr.setCodecPreferences([...preferred,...codecs.filter(c=>!preferred.includes(c))]);}catch{}
   if(this.coop.myRole===0)this.queue=pc.createOffer().then(sdp=>this.describe(pc,sdp)).catch(()=>this.retryCall(pc));
  }catch{this.leave();this.error='设备无法建立语音连接，请检查浏览器';this.sync();}
 }
 async describe(pc,sdp){
  if(pc!==this.pc)return;
  await pc.setLocalDescription(sdp);
  if(pc===this.pc)this.send({from:this.id,to:this.peer,sdp:pc.localDescription.toJSON()});
 }
 async setRate(pc,maxBitrate){
  try{
   const sender=pc.getSenders()[0],params=sender.getParameters();
   if(!params.encodings?.length)return;
   params.encodings[0].maxBitrate=maxBitrate;await sender.setParameters(params);
  }catch{} // Browser defaults still support congestion control.
 }
 async stats(pc){
  try{
   const report=await pc.getStats();if(pc!==this.pc||!this.connected)return;
   for(const s of report.values())if(s.type==='remote-inbound-rtp'&&s.kind==='audio'){
    const weak=s.fractionLost>.045||s.jitter>.05||s.roundTripTime>.42;
    if(weak){this.stable=0;if(!this.poor){this.poor=true;this.setRate(pc,18000);this.sync();}}
    else if(this.poor&&++this.stable>=3){this.poor=false;this.setRate(pc,32000);this.sync();}
   }
  }catch{}
 }
}
