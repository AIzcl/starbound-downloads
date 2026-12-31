// Private, ephemeral communication within the current two-player room.
// Text is always assigned via textContent, never injected as HTML.
export const EMOTES={
  heart:{symbol:'♡',label:'爱你'},wave:{symbol:'👋',label:'你好'},laugh:{symbol:'😄',label:'好好笑'},
  idea:{symbol:'💡',label:'我想到啦'},wait:{symbol:'⏳',label:'等等我'},celebrate:{symbol:'✦',label:'太棒啦'}
};
export function cleanChat(value){
  if(typeof value!=='string')return '';
  return [...value.replace(/[\u0000-\u001f\u007f]/g,' ').trim()].slice(0,120).join('');
}
export function installSocial(coop){
  const root=document.createElement('section');
  root.id='social-dock';root.hidden=true;root.setAttribute('aria-label','伙伴交流');
  root.innerHTML='<button id="social-toggle" type="button" class="social-toggle" aria-expanded="false">♡ 同行交流</button><div class="social-panel" hidden><div class="social-head"><strong>旅伴的留言</strong><button type="button" class="social-close" aria-label="收起交流">×</button></div><div class="social-log" role="log" aria-live="polite"><p class="social-intro">用一句话或一个表情告诉旅伴你的想法。</p></div><div class="social-emotes" aria-label="快捷表情"></div><form class="social-compose"><input maxlength="240" autocomplete="off" placeholder="写给旅伴…" aria-label="聊天内容"><button type="submit">发送</button></form></div>';
  document.body.append(root);
  const toggle=root.querySelector('#social-toggle'),panel=root.querySelector('.social-panel'),log=root.querySelector('.social-log'),input=root.querySelector('input');
  const open=flag=>{panel.hidden=!flag;toggle.setAttribute('aria-expanded',String(flag));if(flag){toggle.classList.remove('unread');input.focus();}};
  toggle.addEventListener('click',()=>open(panel.hidden));
  root.querySelector('.social-close').addEventListener('click',()=>open(false));
  root.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const text=cleanChat(input.value);if(text&&coop.sendSocial('chat',text))input.value='';});
  for(const [key,em] of Object.entries(EMOTES)){
    const btn=document.createElement('button');btn.type='button';btn.textContent=em.symbol;btn.title=em.label;btn.setAttribute('aria-label',em.label);
    btn.dataset.emote=key;btn.addEventListener('click',()=>coop.sendSocial('emote',key));root.querySelector('.social-emotes').append(btn);
  }
  // Do not let typing or clicking controls cause a game action underneath.
  for(const type of ['pointerdown','pointerup','keydown','keyup','wheel'])root.addEventListener(type,e=>e.stopPropagation());
  function append(role,kind,value,remote){
    const line=document.createElement('p');line.className=remote?'social-entry remote':'social-entry local';
    const who=document.createElement('span');who.textContent=remote?'旅伴':(role===0?'星':'灯');
    const msg=document.createElement('span');msg.textContent=kind==='chat'?value:EMOTES[value].symbol+' '+EMOTES[value].label;
    line.append(who,msg);log.append(line);
    const entries=log.querySelectorAll('.social-entry');if(entries.length>40)entries[0].remove();log.scrollTop=log.scrollHeight;
    if(remote&&panel.hidden)toggle.classList.add('unread');
  }
  return {
    append,
    setActive(active){root.hidden=!active;if(!active)open(false);},
    clear(){for(const entry of log.querySelectorAll('.social-entry'))entry.remove();toggle.classList.remove('unread');},
    root
  };
}
