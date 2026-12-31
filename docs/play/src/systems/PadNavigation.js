// Standard Gamepad mapping labels and spatial focus ranking, independent of DOM.
export const PAD_ACTIONS={0:'interact',1:'menu',2:'select',3:'skill',4:'orbitLeft',5:'orbitRight',6:'backward',7:'forward',8:'hint',9:'menu',10:'share',11:'focus'};
export function padGlyphs(pad,preference='auto'){
 const isPS=preference==='ps'||(preference==='auto'&&/sony|playstation|dualshock|dualsense|054c/i.test(pad?.id||''));
 return isPS?['×','○','□','△','L1','R1','L2','R2','SHARE','OPTIONS','L3','R3','↑','↓','←','→']:['A','B','X','Y','LB','RB','LT','RT','VIEW','MENU','LS','RS','↑','↓','←','→'];
}
export function padButtons(pad){return new Set(Array.from(pad?.buttons||[]).flatMap((b,i)=>(b?.pressed||Number(b?.value)>.58)?[i]:[]));}
export function spatialIndex(rects,current,direction){
 if(!rects.length)return -1;if(current<0||current>=rects.length)return 0;
 const [x,y]=direction,vertical=Math.abs(y)>=Math.abs(x),sign=Math.sign(vertical?y:x);if(!sign)return current;
 const center=r=>[r.left+r.width/2,r.top+r.height/2],a=center(rects[current]);
 let best=current,min=Infinity;
 for(let i=0;i<rects.length;i++){
  if(i===current)continue;
  const b=center(rects[i]),dx=b[0]-a[0],dy=b[1]-a[1],primary=(vertical?dy:dx)*sign,cross=Math.abs(vertical?dx:dy);
  if(primary<3)continue;
  const overlap=vertical?Math.min(rects[current].right,rects[i].right)-Math.max(rects[current].left,rects[i].left):Math.min(rects[current].bottom,rects[i].bottom)-Math.max(rects[current].top,rects[i].top);
  const score=primary+cross*(overlap>0?.25:2.7);
  if(score<min){best=i;min=score;}
 }
 return best;
}
export function padProfile(pad,preference='auto'){return padGlyphs(pad,preference)[0]==='×'?'ps':'xbox';}

export function stickWithHysteresis(pad,dead=.28,engaged=false){
  const down=i=>Number(!!pad.buttons?.[i]?.pressed);
  let x=down(15)-down(14),y=down(13)-down(12);
  const dpad=x!==0||y!==0;
  if(!dpad){x=Number(pad.axes?.[0])||0;y=Number(pad.axes?.[1])||0;}
  const len=Math.hypot(x,y);
  if(!Number.isFinite(len)||len<(engaged?dead*.76:dead))return {dir:[0,0],engaged:false};
  return {dir:[x/len,y/len],engaged:!dpad};
}
export async function vibrate(pad,gain,kind='confirm'){
  const motor=pad?.vibrationActuator;
  if(!pad?.connected||!motor?.playEffect||!gain)return false;
  const [duration,weak,strong]=({confirm:[42,.27,.07],switch:[88,.38,.32],test:[240,.64,.48],star:[175,.46,.52]})[kind]||[];
  if(!duration)return false;
  try{
    const result=await motor.playEffect('dual-rumble',{startDelay:0,duration,weakMagnitude:weak*gain,strongMagnitude:strong*gain});
    return result!=='preempted';
  }catch{return false;}
}
