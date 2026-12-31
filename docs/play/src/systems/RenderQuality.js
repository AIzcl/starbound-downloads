// Pixel density and optional *decorative* layers. Physics, walk graph,
// interactable surfaces, actor visibility and mechanism timing are untouched.
export const QUALITY={low:{rank:1,cap:.76},balanced:{rank:2,cap:1.25},high:{rank:3,cap:2}};
export const validQuality=v=>Object.hasOwn(QUALITY,v)?v:'balanced';
export function qualityPixelRatio(dpr,preset){
 const n=Number(dpr);return Math.min(Number.isFinite(n)&&n>0?n:1,QUALITY[validQuality(preset)].cap);
}
export function applyDecorQuality(root,preset){
 const rank=QUALITY[validQuality(preset)].rank;let show=0,hide=0;
 root?.traverse?.(obj=>{
  // Only authored, permanently visible scenic elements are tagged.
  const tier=obj.userData?.decorQualityTier;
  if(![2,3].includes(tier))return;
  obj.visible=tier<=rank;if(obj.visible)show++;else hide++;
 });
 return {show,hide};
}

// Balanced mode adapts the backing buffer only. Ignore tab switches and
// chapter uploads. Require a longer sustained recovery to avoid oscillation.
export class ResolutionGovernor {
  constructor(){this.reset();}
  reset(){this.total=0;this.count=0;this.fast=0;this.slow=0;this.scale=1;}
  observe(dt){
    if(dt<=0||dt>.75){this.count=0;this.total=0;this.fast=this.slow=0;return null;}
    this.total+=dt;this.count++;
    if(this.total<1.5)return null;
    const fps=this.count/this.total;
    this.total=0;this.count=0;
    this.slow=fps<46?this.slow+1:0;
    this.fast=fps>57?this.fast+1:0;
    // A sustained severe frame rate (<24fps) requires earlier relief. A single
    // paused/hidden frame is still ignored by the duration guard above.
    const step=fps<24||this.slow>=2?-.1:this.fast>=6?.1:0;
    if(!step)return null;
    this.slow=this.fast=0;
    const next=Math.max(.7,Math.min(1,Math.round((this.scale+step)*10)/10));
    if(next===this.scale)return null;
    this.scale=next;return next;
  }
}
