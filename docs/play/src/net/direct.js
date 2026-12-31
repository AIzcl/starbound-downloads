// Optional low-latency path. Only movement passes through RTC. WSS remains
// authoritative for room membership, puzzle commands and checkpoints.
export class DirectLink {
 constructor(coop){
  this.c=coop;this.seq=0;this.last={};this.samples=[];
  this.box=document.getElementById('direct-link');
  this.box.disabled=!globalThis.RTCPeerConnection;
  this.box.onchange=()=>{
   this.stop();
   if(coop.active)this.signal({hello:this.box.checked});
  };
 }
 signal(fields){this.c.send({t:'rtc45',...fields});}
 join(){
  this.stop();this.last={};this.seq=0;
  if(this.box.checked)this.signal({hello:true});
 }
 stop(){
  clearInterval(this.timer);this.timer=null;clearTimeout(this.deadline);
  const pc=this.pc;this.pc=null;this.dc=null;this.samples=[];this.lastReply=0;
  pc?.close();this.refresh();
 }
 refresh(){this.c._renderDiagnostics();this.c._renderBannerText();}
 get ready(){return this.dc?.readyState==='open'&&performance.now()-this.lastReply<5500&&this.samples.length>0;}
 get ms(){return Math.round([...this.samples].sort((a,b)=>a-b)[this.samples.length>>1]);}
 async receive(d){
  if(!this.box.checked||!this.c.active)return;
  if(d.hello===false){this.stop();return;}
  if(d.hello===true&&!d.reply)this.signal({hello:true,reply:true});
  if(!this.pc&&d.hello!==true)return;
  if(!this.pc){
   const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]});
   this.deadline=setTimeout(()=>{if(this.pc===pc&&!this.ready)this.stop();},18000);
   pc.onconnectionstatechange=()=>{if(this.pc===pc&&pc.connectionState==='failed')this.stop();};
   this.candidates=[];this.local=[];this.sent=false;
   pc.onicecandidate=e=>{
    if(this.pc!==pc||!e.candidate)return;
    if(this.sent)this.signal({ice:e.candidate});else this.local.push(e.candidate);
   };
   pc.ondatachannel=e=>{if(pc===this.pc&&!this.dc&&e.channel.label==='movement')this.bind(e.channel);else e.channel.close();};
   if(this.c.myRole===0){
    this.bind(pc.createDataChannel('movement',{ordered:true}));
    await this.describe(pc,await pc.createOffer());
   }
   return;
  }
  const pc=this.pc;
  if(d.sdp&&typeof d.sdp.sdp==='string'&&d.sdp.sdp.length<16384&&
     d.sdp.type===(this.c.myRole?'offer':'answer')&&!pc.remoteDescription){
   await pc.setRemoteDescription(d.sdp);
   if(pc!==this.pc)return;
   for(const ice of this.candidates.splice(0))await pc.addIceCandidate(ice);
   if(this.c.myRole===1&&pc===this.pc)await this.describe(pc,await pc.createAnswer());
  }else if(typeof d.ice?.candidate==='string'&&d.ice.candidate.length<1024){
   if(pc.remoteDescription)await pc.addIceCandidate(d.ice);
   else if(this.candidates.length<48)this.candidates.push(d.ice);
  }
 }
 async describe(pc,desc){
  await pc.setLocalDescription(desc);if(pc!==this.pc)return;
  this.signal({sdp:pc.localDescription});this.sent=true;
  for(const ice of this.local.splice(0))this.signal({ice});
 }
 bind(dc){
  this.dc=dc;
  dc.onclose=()=>{if(this.dc===dc)this.stop();};
  dc.onopen=()=>{
   if(this.dc!==dc||this.timer)return;
   const ping=()=>{if(dc.readyState==='open')dc.send(JSON.stringify({ping:performance.now()}));this.refresh();};
   ping();this.timer=setInterval(ping,2000);
  };
  if(dc.readyState==='open')dc.onopen();
  dc.onmessage=e=>{
   if(this.dc!==dc||!this.c.active||typeof e.data!=='string'||e.data.length>16384)return;
   let d;try{d=JSON.parse(e.data);}catch{return;}
   if(!d)return;
   if(Number.isFinite(d.ping)){dc.send(JSON.stringify({pong:d.ping}));return;}
   if(Number.isFinite(d.pong)){
    const now=performance.now(),ms=now-d.pong;
    if(ms<0||ms>5000)return;
    this.lastReply=now;this.samples.push(ms);if(this.samples.length>5)this.samples.shift();
    this.refresh();return;
   }
   if(['walk','pose'].includes(d.t)&&this.accept(d,true))this.c._handlePeerData(d);
  };
 }
 movement(data){
  const g=this.c.game;
  const d={...data,n:++this.seq,ch:g.currentLevel?.id,act:g.activeAct||0};
  if(this.ready&&this.dc.bufferedAmount<16384){
   try{this.dc.send(JSON.stringify(d));}catch{this.stop();}
  }
  // Same sequence over WSS protects against mid-step network loss and scene changes.
  return d;
 }
 accept(d,direct=false){
  if(!direct&&d.n===undefined)return true; // 4.4 client
  const g=this.c.game;
  if(d.ch!==g.currentLevel?.id||d.act!==(g.activeAct||0)||!Number.isSafeInteger(d.n)||d.n<=(this.last[d.t]||0))return false;
  if(direct&&this.c._pauseBefore!==null)return false;
  this.last[d.t]=d.n;
  if(d.t==='walk')this.last.pose=Math.max(this.last.pose||0,d.n);
  return true;
 }
}
