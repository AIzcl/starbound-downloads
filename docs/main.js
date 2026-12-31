const $=s=>document.querySelector(s);
const nav=[...document.querySelectorAll('nav a')],header=$('header');
function highlight(){
 header.classList.toggle('solid',scrollY>24);
 const active=nav.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.38).at(-1)||nav[0];
 for(const a of nav)a.classList.toggle('on',a===active);
}
window.addEventListener('scroll',highlight,{passive:true});highlight();
function menu(open){header.classList.toggle('expanded',open);$('#menu').setAttribute('aria-expanded',String(open))}
$('#menu').onclick=()=>menu(!header.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
window.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('#install').onclick=()=>$('#setup').open=true;
const song=$('#song');song.volume=.45;
$('#music').onclick=async()=>{
 if(song.paused)try{await song.play()}catch{$('#notice').textContent='音乐暂时无法播放';setTimeout(()=>$('#notice').textContent='',3000)}
 else song.pause();
};
for(const event of ['play','pause'])song.addEventListener(event,()=>{
 const btn=$('#music');btn.setAttribute('aria-pressed',String(!song.paused));
 btn.title=song.paused?'播放游戏主题曲':'暂停游戏主题曲';btn.setAttribute('aria-label',btn.title);
});
const scenes=[
 ['light','第一章 · 实时过场','折角花园','一场风暴折叠了花园里的路。转动视角，让错开的石阶相接，带着星灯走到彼此身边。'],
 ['palace','第十八章 · 场景全景','无寄之宫','信件在宫殿的回廊里迷了路。沿着双翼的楼梯登高，在不同的楼层寻找彼此缺失的那半封信。'],
 ['coop','第十八章 · 双人实机','星与灯的密信','星旅伴走向西翼，灯旅伴走向东翼。两封密信里各藏着一半星数，只有交换线索，才能读懂完整的答案。'],
 ['rift','第十九章 · 场景全景','沉光裂谷','两面光镜隔着深谷相望。你在镜中看见的光，正是旅伴脚下尚未出现的路。']
];
let selected=0;
function show(n){
 selected=(n+scenes.length)%scenes.length;
 const [img,tag,name,caption]=scenes[selected];
 $('#scene').src='media/'+img+'.jpg';$('#scene').alt=name+'，'+tag;
 $('#chapter').textContent=tag;$('#name').textContent=name;$('#caption').textContent=caption;
 $('#count').textContent='0'+(selected+1)+' / 04';
 [...$('.thumbs').children].forEach((it,i)=>it.setAttribute('aria-current',String(i===selected)));
 if($('#viewer').open)$('#viewer img').src=$('#scene').src;
}
scenes.forEach(([img,tag,name],i)=>{
 const b=document.createElement('button');b.innerHTML='<img loading="lazy" src="media/'+img+'.jpg" alt="">';
 b.setAttribute('aria-label',tag+' '+name);b.onclick=()=>show(i);$('.thumbs').append(b);
});
show(0);$('#prev').onclick=()=>show(selected-1);$('#next').onclick=()=>show(selected+1);
$('#zoom').onclick=()=>{$('#viewer img').src=$('#scene').src;$('#viewer').showModal()};
window.addEventListener('keydown',e=>{
 if(!$('#viewer').open&&!e.target.closest('#gallery'))return;
 if(e.key==='ArrowLeft')show(selected-1);
 if(e.key==='ArrowRight')show(selected+1);
});
for(const d of document.querySelectorAll('dialog')){
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d)d.close()};
}
const url=location.protocol==='https:'?location.origin+location.pathname:'https://aizcl.github.io/starbound-downloads/';
for(const b of document.querySelectorAll('[data-share]'))b.onclick=()=>{
 $('#sharebox input').value=url;$('#copied').textContent='';$('#sharebox').showModal();
 if(!$('#qrcode').children.length&&window.qrcode){
 const qr=qrcode(0,'M');qr.addData(url);qr.make();$('#qrcode').innerHTML=qr.createSvgTag(5,20);
 }
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(url);$('#copied').textContent='官网链接已复制，可发送给朋友。'}
 catch{$('#sharebox input').select();$('#copied').textContent='链接已选中，请手动复制。'}
};
for(let i=0;i<42;i++){
 const el=document.createElement('i'),size=1+Math.random()*2.6;
 el.style.cssText='width:'+size+'px;height:'+size+'px;left:'+Math.random()*96+'%;top:'+(10+Math.random()*88)+'%;animation-delay:-'+Math.random()*10+'s;animation-duration:'+(5+Math.random()*6)+'s';
 $('#lights').append(el);
}

