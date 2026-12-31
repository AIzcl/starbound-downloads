// A small NTP-style estimator for the shared room clock. Monotonic local
// time is used even if the computer's wall clock changes during a session.
export class RoomClock {
 constructor(now=()=>performance.timeOrigin+performance.now()){this.now=now;this.samples=[];this.offset=0;this.ready=false;}
 reset(){this.samples=[];this.offset=0;this.ready=false;}
 observe(sent,server,received=this.now()){
  if(![sent,server,received].every(Number.isFinite))return false;
  const rtt=received-sent;
  if(rtt<0||rtt>8000||Math.abs(server-sent)>86400000*7)return false;
  this.samples.push({rtt,offset:server-(sent+received)*.5});if(this.samples.length>8)this.samples.shift();
  const best=this.samples.slice().sort((a,b)=>a.rtt-b.rtt)[0];this.offset=best.offset;this.ready=true;return true;
 }
 serverNow(){return this.now()+this.offset;}
 // Convert server time to the same relative clock domain as TWEEN.now().
 tweenTime(serverAt,tweenNow){return tweenNow+(serverAt-this.serverNow());}
}
