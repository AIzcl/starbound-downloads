// Procedural paper theatre. One logical stage, separate depth planes and articulated travellers.
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
const tones=['#699c98','#708ab4','#388896','#a6819d','#b27072','#467f6b','#7891ba','#648ba0','#434883','#c78959','#557398','#5969ae','#396580','#ba8766','#635690','#537f96','#326e63','#956576','#346e8f'];
const lines=['路转了个弯，灯还在等你。','两道倒影，走出同一扇门。','水面记住了天上的路。','天平静下来，刚好容得下两个人。','城里的钟，又走了一格。','一声鸟鸣，落在你肩上。','灯火照见了水上的脚印。','潮水退去，信留了下来。','两片天空，共用一颗星。','我听见了风里的回答。','星图合上了，路却亮了。','月亮陪着渡台靠岸。','那是你借给我的光。','日影重合，晨钟响了。','这一次，我们同时听见。','镜中的路连在了一起。','两棵树的根，在地底相遇。','这一封，写着我们的名字。','越过裂谷，我们把星灯带回了家。'];
export function paintFilm(canvas,id,u,end=false,reduced=false){
 const W=canvas.clientWidth||960,H=canvas.clientHeight||540,scale=Math.min(1.5,devicePixelRatio||1,1600/W,1050/H);
 const w=Math.round(W*scale),h=Math.round(H*scale);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const c=canvas.getContext('2d'),aspect=w/h;
 const t=reduced?.76:u, time=t*(end?5.6:10.8),walk=ease(t/.39),raise=ease((t-.3)/.22),rise=ease((t-.51)/.36);
 c.setTransform(h/600,0,0,h/600,w/2,0);
 const half=aspect*300,A=tones[id-1],gold='#ffdb88',ivory='#fff3c4',ink='#10223b';
 const fill=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
 function oval(color,x,y,a,b=a){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()}
 function path(color,d,stroke=0){let p=new Path2D(d);if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke(p)}else{c.fillStyle=color;c.fill(p)}}
 const stack=(x,y,s,r,fn)=>{c.save();c.translate(x,y);c.scale(s,s);c.rotate(r);fn();c.restore()};
 function shine(x,y,r,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,217,119,'+a+')');g.addColorStop(1,'rgba(255,180,58,0)');fill(g,x-r,y-r,r*2,r*2)}
 function star(x,y,r,color=ivory){stack(x,y,r,0,()=>path(color,'M0 -1 Q.07 -.09 .78 0 Q.08 .09 0 1 Q-.08 .09 -.78 0 Q-.08 -.09 0 -1'))}
 c.lineJoin=c.lineCap='round';
 const pearl='#e2f4f3',slate='#7cb1c8',night='#071328';
 function pen(d,col=pearl,n=.85){path(col,d,n)}
 function plate(d,col=ink,edge=pearl,n=1){path(col,d);pen(d,edge,n)}
 function arc(x,y,r,col,start=0,len=tau,n=.7){c.beginPath();c.arc(x,y,r,start,start+len);c.strokeStyle=col;c.lineWidth=n;c.stroke()}
 const sky=c.createLinearGradient(0,0,0,400);sky.addColorStop(0,'#030818');sky.addColorStop(.5,'#102542');sky.addColorStop(1,A);fill(sky,-half,0,half*2,600);
 for(let j=1;j<180;j++){const x=(((j*137.51+id*42)%1024)/512-1)*half,y=9+j*j*73%336;c.globalAlpha=.55+.34*sin(j+time);if(j%13)oval(pearl,x,y,.35+j%5*.17);else star(x,y,3+j%3)}
 c.globalAlpha=1;
 for(const d of [-1,1])stack(d*half,0,1,0,()=>{
  c.scale(-d*half/530,1);
  for(let k=0;k<7;k++)stack(0,k*k*.83+3*sin(time*.4+k*.3),1,0,()=>pen('M-20 51 C94 172 197 -21 379 146 S592 181 728 136',k===1?'#ffe8ac92':'#a4d9ed41',.65));
  for(let k=0;k<4;k++){let x=43+k*55,y=113+33*sin(k*5+d);fill('#fbe9b16b',x,0,.6,y);star(x,y,3+k);arc(x,y,8+k,'#fbe9b196')}
 });
 c.save();c.translate(0,306);const z=Math.min(1,aspect/.91)*(1+.055*walk-.045*rise);c.scale(z,z);c.translate(0,-306);
 const extent=half/z+80;
 for(let i=0;i<4;i++){
  const ridge=x=>309+i*24+24*cos(x*.016+i+id)+11*cos(.037*x+i)-Math.min(155,Math.abs(x)*.32)+4*sin(.11*x+id);
  c.save();c.translate(-walk*(i+1)*6,0);
  c.beginPath();c.moveTo(-extent,590);
  for(let x=-extent;x<=extent;x+=5)c.lineTo(x,ridge(x));
  c.lineTo(extent,590);c.fillStyle=['#1d385c70','#19334daa','#122741dd','#091831'][i];c.fill();c.strokeStyle='#c3ebf1ac';c.lineWidth=.8;c.stroke();
  c.beginPath();for(let x=-extent;x<extent;x+=6){let y=ridge(x)+4;c.moveTo(x,y);c.quadraticCurveTo(x-6,y+12,x-8,y+14+8*sin(x))}c.strokeStyle='#cee9ff33';c.lineWidth=.55;c.stroke();c.restore()
 }
 const forest=[1,6,17].includes(id),cave=[13,19].includes(id);
 for(const d of [-1,1])stack(0,0,1,0,()=>{
  c.scale(d,1);
  for(let k=0;k<7;k++)stack(197+k*62-12*walk,360,.64+.19*k+.19*sin(k*4+id+d),0,()=>{
   if(forest){
    plate('M-5 0 Q7 -84 -3 -198 Q-1 -87 5 0Z',night,slate);
    for(let i=0;i<13;i++)stack(-2,-180+i*11,.2+i*.079,0,()=>{
     c.scale(i%2?1:-1,1);pen('M0 0 Q24 -3 68 -46 M23 -9 L31 -39 M42 -23 L66 -26',pearl,1.3);
     for(let j=0;j<8;j++)stack(10+7*j,-4-j*j*.51,.48,j*.11,()=>path(j%3?slate:gold,'M0 0Q-11 -8 0 -21Q6 -7 0 0'))
    })
   }else if(cave){
    plate('M-34 0L-22 -127L7 -181L29 -123L34 0',night,slate);pen('M-22 -127L0 -109L7 -181M0 -109L29 -123M0 -109L12 0',slate);star(7,-181,5)
   }else{
    plate('M-23 0V-120H-30Q-6 -132 0 -179Q8 -132 30 -120H23V0',night,slate);
    pen('M0 -194V-179L-12 -120H12L0 -179M-25 -116H25M-26 -80H26M-28 -77H28',gold);
    for(let j=-1;j<=1;j++)stack(j*13,-88,1,0,()=>pen('M-3 0V-18Q0 -24 3 -18V0Z M-3 20V69',slate));
    star(0,-194,4)
   }
  })
 });
 fill('#091932',-extent,356,2*extent,290);
 for(let j=0;j<150;j++){const x=sin(j*31)*extent+6*sin(time+j),y=358+j%69;fill(Math.abs(x)<58?'#ffdb88af':'#b6e1f577',x,y,6+j%11*3,.7)}
 // Two fine rotating plates, with a constellation traced by the rising spark.
 const Y=(end?368-49*raise-134*rise:176+143*ease(t/.56)+9*rise)+2*sin(time*2);
 stack(0,219,1,time*.04,()=>{
  for(const r of [85,89,102])arc(0,0,r,'#ffeca785',-.8,tau*.89);
  for(let j=0;j<60;j++)stack(0,0,1,j*tau/60,()=>{fill(gold,0,85,.7,j%5?3:12);if(j%10===0)star(0,102,4)});
  const progress=end?rise:ease(t/.35);
  let prev;
  for(let i=0;i<8;i++){let x=(i-3.5)*17,y=25*sin(i*1.8+id)-12,f=clamp(progress*8-i);
   if(prev&&f)pen('M'+prev+'L'+(prev[0]+f*17)+','+(prev[1]+f*(y-prev[1])),gold);
   if(f)star(x,y,(i%3+3)*f);prev=[x,y]}
 });
 for(const d of [-1,1])stack(0,425,1,0,()=>{
  c.scale(d,1);path(night,'M0 0H1900V240H150Q143 31 0 31Z');
  pen('M0 0H1900M0 5H1900M0 27H1900M0 31Q143 31 150 240M0 37Q137 37 142 240',gold);
  for(let j=0;j<extent/36;j++)stack(18+36*j,16,1,0,()=>{pen('M-18 0Q-5 -2 0 -10Q5 -2 18 0Q5 2 0 10Q-5 2 -18 0Z',slate);star(0,0,3)})
 });
 function traveller(d){
  const left=d<0,trim=left?'#a1f5ef':'#ffda9c',cloth=left?'#10334a':'#33243c';
  const phase=t*47+(left?0:.8),stride=sin(phase)*(1-walk),x=d*(177-120*walk);
  stack(x,424,left?.97:1.04,0,()=>{
   c.scale(-d,1);
   for(const j of [-1,1])stack(j*7,-32,1,j*stride*.54,()=>plate('M-5 0L-4 30Q2 33 12 31Q12 28 5 25L5 0',night,trim));
   stack(0,-87-3*Math.abs(stride)+1.1*sin(time*2+d),1,.06*stride-.06*rise,()=>{
    stack(-11,1,1,.09*sin(time*2+d),()=>{
     plate('M0 0C-70 -57 -68 48 -146 4C-68 67 -64 -32 0 8',cloth,trim);
     pen('M0 3C-67 -43 -72 56 -146 4',trim,.7)
    });
    stack(0,0,1,.035*sin(time*2),()=>{
     plate('M-17 -5C-22 24 -31 43 -56 53Q-20 69 28 56L13 0Z',cloth,trim,1.4);
     pen('M-16 1Q-10 43 -40 53M-7 4Q-3 43 -22 59M-47 49Q-20 61 26 51M-44 46Q-16 57 24 48M10 1L16 49',trim);
     for(let j=0;j<5;j++)star(3-j*2,14+j*7,j===2?5:1.4)
    });
    stack(0,-28,1,-.33*(end?rise:1-raise)+.06*stride,()=>{
     plate(left?'M-26 24Q-38 -13 -54 -39Q-22 -33 -7 -42Q23 -41 30 -10L21 26Z':'M-26 24C-47 -16 -15 -51 14 -34Q31 -25 30 -7L21 26Z',cloth,trim,1.4);
     plate('M21 25C-17 27 -12 -25 17 -23Q33 -21 32 4Q32 19 21 25',night,trim);
     pen('M-18 16Q-23 -28 14 -28M-9 17Q-20 -17 4 -24M17 -19Q-1 -11 2 6',trim,.75);
     if(!left)pen('M-13 -30Q-19 -53 -11 -62Q-1 -52 -13 -30M-12 -31Q-3 -58 9 -55Q7 -41 -12 -31',gold);
     oval(ivory,20,4,1.6,sin(time*3+d)>.99?.4:4);star(-22,-7,6,gold);pen('M-22 0V18',gold);oval(gold,-22,19,2)
    });
    plate('M-26 -7Q-6 -1 22 -6L24 2Q-4 12 -28 1Z',cloth,trim);
    stack(2,10,1,.98-raise*1.35+.18*stride+.24*rise,()=>{
     plate('M-3 -9Q8 -6 36 -11L38 10Q10 16 -5 9',cloth,trim);
     pen('M30 -10L32 11M26 -9L28 11M38 3Q52 6 57 -5L44 -1L49 -6L38 -3',ivory,1.5)
    })
   })
  })
 }
 traveller(-1);traveller(1);
 shine(0,Y,64+102*rise,.65);
 stack(0,Y,.63+.26*raise+rise*.55,time*.12,()=>{
  for(let i=0;i<8;i++)stack(0,0,1,i*tau/8,()=>pen('M0 0Q-13 -15 0 -32Q13 -15 0 0M0 -33V-43',gold));
  star(0,0,26,'white');arc(0,0,23,ivory)
 });
 for(let j=0;j<42;j++){
  const burst=end?rise:1-walk,a=j*2.4+rise*.6,r=(38+j%13*16)*burst;
  if(burst)star(cos(a)*r,Y+sin(a)*r*.58,(1+j%4)*burst,ivory)
 }
 c.restore();
 if(z<1)fill(ink,-half,306+292*z,half*2,300);
 // A dark paper foreground frames the scene and keeps captions legible.
 const edge=c.createLinearGradient(0,422,0,600);edge.addColorStop(0,'#07132c00');edge.addColorStop(.8,'#07132cf5');fill(edge,-half,422,2*half,178);
 for(const d of [-1,1])stack(half*d,605,1,0,()=>{
  c.scale(-d,1);for(let i=0;i<16;i++)stack(i*11,-3,1,i*.09+.04*sin(time),()=>{let l=160-i*7;path('#08182a','M0 0Q-20 -40 2 -'+l+'Q22 -46 0 0')});
 });
}
export class PaperFilm{
 constructor(game,end=false){this.game=game;this.end=end;this.active=false}
 start(spec,done){
  this.cancel();this.spec=spec;this.done=done;this.active=true;this.startAt=performance.now();this.duration=this.end?5600:10800;
  this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box=this.box=document.createElement('section');box.id='paper-film';
  box.innerHTML='<canvas></canvas><div><small></small><h2></h2></div><p></p><button class="prelude-skip">跳过 ›</button><i></i>';
  box.querySelector('small').textContent=(this.end?'✦　归 途　 /　':'CHAPTER　')+String(spec.id).padStart(2,'0');
  box.querySelector('h2').textContent=spec.name;box.querySelector('button').onclick=e=>{e.stopPropagation();this.skip()};
  document.body.append(box);document.body.classList.add('prelude-playing');
  this.game.levelFlow.sound?.setCinematic?.(true);this.render(this.startAt);
  if(this.end){this.game.levelFlow.sound?.playWin();this.timer=setTimeout(()=>this.skip(),this.duration)}
  return true
 }
 render(now=performance.now()){
  if(!this.active)return false;
  const u=clamp((now-this.startAt)/this.duration),box=this.box;
  if(this.end&&u>=1){this.skip();return false}
  paintFilm(box.querySelector('canvas'),this.spec.id,u,this.end,this.reduce);
  const caption=box.querySelector('p'),line=this.end?lines[this.spec.id-1]:this.spec.lines[Math.min(2,Math.floor(u*3))];
  if(caption.textContent!==line){caption.textContent=line;if(!this.reduce)caption.animate([{opacity:0},{opacity:1}],{duration:480})}
  box.querySelector('i').style.transform='scaleX('+u+')';
  if(!this.end)box.style.opacity=1-ease((u-.9)/.1);
  return this.end||u<.89;
 }
 skip(){if(!this.active)return;const fn=this.done;this.cancel();if(this.end)fn?.();else this.game.dismissCurtain()}
 cancel(){
  if(!this.active)return;
  clearTimeout(this.timer);this.active=false;this.box.remove();this.done=null;
  document.body.classList.remove('prelude-playing');this.game.levelFlow.sound?.setCinematic?.(false);
  if(!this.end){const layer=document.querySelector('#chapter-curtain');layer.classList.remove('paper-under');layer.classList.add('prelude-complete')}
 }
}

