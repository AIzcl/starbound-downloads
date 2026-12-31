// Local, bounded telemetry. Never send these aggregates or use them to
// determine puzzle state. RTT, queueing and frame delay are different things.
export const MAX_WALK_CATCHUP_MS=140;
export function movementAge(clock,startAt){
  if(!clock?.ready||!Number.isFinite(startAt)||!clock.samples?.length)return null;
  // Reject stale/malformed packets and offset estimates from unreliable links.
  const now=clock.serverNow();
  const rtt=Math.min(...clock.samples.map(s=>s.rtt));
  const age=now-startAt;
  if(!Number.isFinite(age)||rtt>650||age< -100||age>2000)return null;
  return Math.max(0,age);
}
export function catchupForWalk(clock,startAt,matchingIdleOrigin){
  if(!matchingIdleOrigin)return 0;
  const age=movementAge(clock,startAt);
  return age===null?0:Math.min(MAX_WALK_CATCHUP_MS,age);
}
const bounds={ack:4000,queue:8000,walk:2000,frame:5000};
export class InteractionLatency {
  constructor(){this.reset();}
  reset(){this.s={ack:[],queue:[],walk:[],frame:[]};}
  add(kind,ms){
    const values=this.s[kind];
    if(!values||!Number.isFinite(ms)||ms<0||ms>bounds[kind])return;
    values.push(ms);
    const max=kind==='frame'?120:24;
    if(values.length>max)values.shift();
  }
  snapshot(){
    const quantile=(kind,p=.5,min=1)=>{
      const v=this.s[kind];if(v.length<min)return null;
      const a=[...v].sort((x,y)=>x-y);
      return Math.round(a[Math.min(a.length-1,Math.floor(a.length*p))]);
    };
    return {ackMs:quantile('ack'),queueMs:quantile('queue'),walkMs:quantile('walk'),frameP95Ms:quantile('frame',.95,12)};
  }
}
