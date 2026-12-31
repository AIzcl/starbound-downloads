import {sound} from '../audio.js';
// Platform-neutral control/settings UI; on Windows use the Electron shell.
export function installDesktopUI(game, levels, desktop=true) {
 const shell=window.starboundDesktop,doc=document;
 if(desktop)doc.documentElement.classList.add('desktop-mode');
 const actions=doc.querySelector('.title-actions'),top=doc.querySelector('.title-top-actions'),toolbar=doc.getElementById('game-tools');
 function button(label,cl,parent,action){const el=doc.createElement('button');el.type='button';el.className=cl;el.textContent=label;el.addEventListener('click',action);parent.append(el);return el;}
 const settings=doc.createElement('dialog');settings.id='desktop-settings';settings.setAttribute('aria-label','游戏设置');
 settings.innerHTML=`<form method="dialog"><div class="desktop-dialog-head"><h2>游戏设置</h2><button class="desktop-close" aria-label="关闭">×</button></div>
 <div class="desktop-setting"><label for="desktop-quality">画面品质</label><select id="desktop-quality"><option value="high">高 · 全部细节</option><option value="balanced">均衡 · 动态分辨率</option><option value="low">流畅 · 减少开销</option></select></div>
 <div class="desktop-setting"><span>显示模式</span><button type="button" id="desktop-fullscreen">切换全屏</button></div>
 <div class="desktop-setting"><label for="music-level">音乐音量</label><select id="music-level"></select></div>
 <div class="desktop-setting"><label for="effects-level">音效音量</label><select id="effects-level"></select></div>
 <div class="desktop-setting"><label for="gamepad-deadzone">摇杆死区</label><select id="gamepad-deadzone"><option value=".18">灵敏</option><option value=".28">标准</option><option value=".40">防漂移</option></select></div>
 <div class="desktop-setting"><label for="gamepad-glyphs">手柄按键图示</label><select id="gamepad-glyphs"><option value="auto">自动</option><option value="xbox">Xbox / 通用</option><option value="ps">PlayStation</option></select></div>
 <div class="desktop-setting"><label for="pad-rumble">手柄振动</label><select id="pad-rumble"><option value="0">关闭</option><option value=".5">轻柔</option><option value="1">标准</option></select><button type="button" id="pad-rumble-test">测试</button></div>
 <output id="pad-result" aria-live="polite"></output>
 <div id="gamepad-settings-status" role="status">尚未检测到手柄</div><div id="gamepad-test" aria-label="手柄按键检测"></div>
 <p class="desktop-settings-help">将蓝牙手柄与系统配对，或通过 USB 连接，然后按一下手柄任意键。支持系统识别为标准 Gamepad 的设备。房间服务器地址和自由聊天仍可使用键盘填写。</p><button class="desktop-confirm" value="close">返回</button></form>`;
 doc.body.append(settings);
 if(shell?.update){
  const line=doc.createElement('div');line.className='desktop-setting';
  const status=doc.createElement('span');status.setAttribute('role','status');line.append(status);
  const refresh=async(action)=>{try{status.textContent=await shell.update(action);}catch{status.textContent='更新服务暂不可用';}};
  const check=button('检查更新','',line,async()=>{check.disabled=true;await refresh('check');check.disabled=false;});
  settings.querySelector('.desktop-settings-help').before(line);
  let timer;
  settings.addEventListener('close',()=>clearInterval(timer));
  settings.addEventListener('toggle',()=>{clearInterval(timer);if(settings.open){refresh();timer=setInterval(()=>refresh(),1800);}});
  refresh();
 }
 const quality=settings.querySelector('#desktop-quality'),dz=doc.getElementById('gamepad-deadzone'),glyph=doc.getElementById('gamepad-glyphs');
 function read(k,d){try{return localStorage.getItem(k)||d;}catch{return d;}}
 function put(k,v){try{localStorage.setItem(k,v);}catch{}}
 quality.value=read('sbt_desktop_quality','balanced');if(!quality.value)quality.value='balanced';
 const apply=()=>{game.setRenderQuality(quality.value);put('sbt_desktop_quality',quality.value);};quality.addEventListener('change',apply);apply();
 dz.value=read('sbt_pad_deadzone','.28');if(!dz.value)dz.value='.28';
 glyph.value=read('sbt_pad_glyphs','auto');if(!glyph.value)glyph.value='auto';
 const rumble=doc.getElementById('pad-rumble');
 rumble.value=read('sbt_pad_rumble','.5');
 rumble.onchange=()=>{game.controls.rumbleGain=Number(rumble.value);put('sbt_pad_rumble',rumble.value);};
 rumble.onchange();
 doc.getElementById('pad-rumble-test').onclick=async()=>{
   doc.getElementById('pad-result').textContent=!Number(rumble.value)?'振动已关闭':await game.controls.rumble('test')?'振动指令已完成':'未连接手柄或设备不支持双马达振动';
 };
 for(const channel of ['music','effects']){
   const el=doc.getElementById(channel+'-level'),key='sbt_'+channel;
   for(let i=0;i<=10;i++)el.add(new Option(i*10+'%',String(i/10)));
   el.value=read(key,'1');if(!el.value)el.value='1';
   el.onchange=()=>{sound.setLevel(channel,Number(el.value));put(key,el.value);};el.onchange();
 }
 const savePad=()=>{game.controls.deadzone=Number(dz.value);game.controls.glyphPreference=glyph.value;put('sbt_pad_deadzone',dz.value);put('sbt_pad_glyphs',glyph.value);};
 dz.addEventListener('change',savePad);glyph.addEventListener('change',savePad);savePad();
 settings.querySelector('#desktop-fullscreen').addEventListener('click',async()=>{try{if(shell)await shell.display('fullscreen');else if(doc.fullscreenElement)await doc.exitFullscreen();else await doc.documentElement.requestFullscreen();}catch{}});
 const open=()=>{if(!settings.open)settings.showModal();};
 button('设置','desktop-text-button',top,open);
 const menu=doc.createElement('dialog');menu.id='journey-menu';menu.setAttribute('aria-label','旅程选项');
 menu.innerHTML='<div class="journey-menu-inner"><div class="desktop-dialog-head"><h2>旅程选项</h2><button type="button" class="desktop-close" aria-label="关闭">×</button></div><div class="journey-menu-grid"></div><p class="menu-note">联机时菜单不会暂停旅伴的游戏。</p></div>';doc.body.append(menu);
 menu.querySelector('.desktop-close').onclick=()=>menu.close();
 const grid=menu.querySelector('.journey-menu-grid');
 const commands=[
 ['继续游戏',null],['下一步提示','btn-next-hint'],['近景 / 全景','btn-palace-focus'],
 ['使用技能','resonance-skill'],['反向技能','resonance-left'],['发送密信','resonance-share'],['同行交流','social-toggle'],['旅伴语音','voice-open'],
 ['章节选择','btn-menu'],['双人房间','btn-coop-in-game'],['游戏设置','settings'],['声音开关','btn-mute'],['重新开始本章','btn-restart'],['返回主界面','btn-home']
 ];
 function eligible(id){if(!id||id==='settings')return true;const el=doc.getElementById(id);if(!el||el.disabled||el.hidden||el.closest('[hidden]'))return false;return true;}
 for(const [label,id] of commands){const b=button(label,'',grid,()=>{menu.close();if(id==='settings')open();else if(id&&eligible(id))doc.getElementById(id).click();});b.dataset.command=id||'continue';}
 function openMenu(){if(menu.open||game.isOnTitleScreen||game.curtainActive||game.reunion?.active)return false;for(const b of grid.children)b.hidden=!eligible(b.dataset.command==='continue'?null:b.dataset.command);menu.showModal();return true;}
 game.controls.openActionMenu=openMenu;
 button('菜单','desktop-utility icon-btn',toolbar,openMenu).id='btn-journey-menu';
 if(shell)button('退出游戏','desktop-quit',actions,()=>shell.quit());
 // Make the compact mobile toolbar and desktop chapter heading consistent.
 const chapter=doc.createElement('div');chapter.id='desktop-chapter';chapter.innerHTML='<h2></h2><span class="chapter-en"></span>';
 doc.querySelector('.game-header').prepend(chapter);
 const update=e=>{const id=e?.detail?.levelId||game.currentLevel?.id||1,level=levels.find(v=>v.id===id);if(!level)return;chapter.dataset.chapter=String(id);chapter.dataset.act=String(e?.detail?.actId??game.activeAct??0);chapter.querySelector('h2').textContent=level.title;chapter.querySelector('.chapter-en').textContent=level.subtitle;};
 update();window.addEventListener('levelChanged',update);window.addEventListener('actChanged',update);
 if(shell)shell.version().then(v=>{const tag=doc.createElement('span');tag.className='desktop-build';tag.textContent='v'+v;doc.querySelector('#title-screen').append(tag);}).catch(()=>{});
}
