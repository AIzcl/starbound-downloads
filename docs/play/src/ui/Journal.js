// Supabase public browser client. Privileged keys never belong in the game.
const origin='https://wildupzqxomodsdxszyl.supabase.co';
const key='sb_publishable_XnQt-etUdctgPH9OyfxfXw_rCEqO6u8';
const icons=['✦','☾','❀','♢','☀','✧'];
export function mergeBest(local,remote){
 const out={...local};
 for(const [i,r] of Object.entries(remote||{})){
  if(!/^(?:[1-9]|1[0-9])$/.test(i)||r?.cleared!==true||!Number.isFinite(r.bestTimeMs)||r.bestTimeMs<0)continue;
  if(!out[i]||r.bestTimeMs<(out[i].bestTimeMs??out[i].timeMs))out[i]=r;
 }
 return out;
}
export function installJournal(game){
 const $=s=>document.querySelector(s),stats=game.stats,guest=stats.storage;
 const button=document.createElement('button');button.id='journal-open';button.className='glass-btn';
 $('#title-screen .title-top-actions').prepend(button);
 const dialog=document.createElement('dialog');dialog.id='journal';
 dialog.innerHTML=`<header><small>STARBOUND　 /　 旅人手记</small><button id="j-close" aria-label="关闭">×</button></header>
 <h2 id="j-name"></h2><div id="j-track"></div><p id="j-count"></p>
 <form id="j-auth"><label>邮箱<input type="email" autocomplete="username" required placeholder="你的邮箱地址"></label>
 <label>密码<input type="password" autocomplete="current-password" minlength="8" maxlength="72" required placeholder="至少 8 位"></label>
 <div class="j-row"><button class="gold">登录</button><button value="new">注册</button></div>
 <p>游客进度保存在本机。注册后请打开验证邮件，点击确认链接再回到游戏登录。登录后可手动合并游客进度。</p></form>
 <section hidden id="j-account">
 <div class="j-row"><span id="j-code"></span><button id="j-copy">复制好友码</button></div>
 <form id="j-profile"><div id="j-icons"></div><div class="j-row"><input required maxlength="14" placeholder="旅人昵称" aria-label="旅人昵称"><button>保存资料</button></div></form>
 <div class="j-row"><button id="j-import">合并游客进度</button><button id="j-sync">同步存档</button><button id="j-out">退出账号</button></div>
 <h3>我的旅伴</h3><form id="j-add" class="j-row"><input aria-label="好友码" placeholder="输入 12 位好友码" required pattern="[0-9a-fA-F]{12}" maxlength="12"><button>添加好友</button></form>
 <div id="j-list"></div></section><output aria-live="polite"></output>`;
 document.body.append(dialog);
 const say=m=>dialog.querySelector('output').textContent=m;
 const client=globalThis.supabase?.createClient(origin,key,{auth:{detectSessionInUrl:false,flowType:'pkce',storageKey:'sbt-session-47'}});
 let user=null,profile=null,portrait=0,serial=Promise.resolve(),dirty=false;
 function display(){
   const n=Object.keys(stats.stats).length;
   const label=user?(profile?icons[profile.avatar]+' '+profile.name:'云端旅人'):'游客';
   button.textContent=label+' · 存档与好友';
   $('#j-name').textContent=label;
   $('#j-count').textContent='已点亮 '+n+' / 19 章　·　'+(user?(dirty?'等待同步':'账号存档'):'本机存档');
   $('#j-track').replaceChildren(...Array.from({length:19},(_,i)=>{let e=document.createElement('i');if(stats.stats[i+1])e.className='lit';return e}));
   $('#j-auth').hidden=!!user;$('#j-account').hidden=!user;
   game.screens.refreshTitleControls();game.screens.renderLevelGrid();
 }
 function choose(i){portrait=i;[...$('#j-icons').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))}
 for(const [i,icon] of icons.entries()){
  const b=document.createElement('button');b.type='button';b.textContent=icon;b.onclick=()=>choose(i);$('#j-icons').append(b);
 }
 function renderProfile(p){
   profile=p;$('#j-code').textContent=p.code;$('#j-profile input').value=p.name;choose(p.avatar);
   const list=$('#j-list');list.replaceChildren();
   if(!p.friends.length)list.textContent='把好友码分享给一起探险的人。';
   for(const f of p.friends){
    const row=document.createElement('div');row.className='j-row';
    const label=document.createElement('span');label.textContent=icons[f.avatar]+' '+f.name+' · '+({received:'待回应',sent:'已申请',friend:'好友'})[f.state];row.append(label);
    const action=(name,op)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{if(f.state!=='friend'||confirm('移除这位好友？'))queue(op,{code:f.code})};row.append(b)};
    if(f.state==='received')action('接受','accept');
    action(({received:'拒绝',sent:'撤回',friend:'移除'})[f.state],'remove');list.append(row);
   }
 }
 function queue(op='save',arg={}){
  const id=user;if(!id)return;
  serial=serial.then(async()=>{
    if(user!==id)return;
    const auth=await client.auth.getSession();
    if(auth.data.session?.user.id!==id)return;
    // Bind this operation to the same session that owns the save, even if another tab changes users.
    const response=await fetch(origin+'/rest/v1/rpc/star_journal',{method:'POST',
     headers:{apikey:key,Authorization:'Bearer '+auth.data.session.access_token,'Content-Type':'application/json'},
     body:JSON.stringify({op,arg:op==='save'?stats.stats:arg}),signal:AbortSignal.timeout(12000)});
    const result=await response.json(),p=response.ok?result:null,error=response.ok?null:result;
    if(user!==id)return;
    if(error||p?.error){say(p?.error?'好友码无效，不能添加自己。':error?.message==='rate'?'操作太快，请稍后再试。':'同步失败，请检查网络后重试。');return}
    stats.stats=mergeBest(stats.stats,p.progress);stats.save();
    stats.journeyCompleted=stats._loadJourneyCompleted();stats._saveJourneyCompleted();
    if(op==='save')dirty=false;
    renderProfile(p);display();say('已同步 · '+new Date().toLocaleTimeString());
  }).catch(()=>say('网络不可用，进度保存在本机。'));
  return serial;
 }
 function switchUser(id){
  if(user===id)return;
  user=id;profile=null;dirty=!!id;say('');$('#j-list').replaceChildren();$('#j-code').textContent='';$('#j-profile').reset();choose(0);
  const prefix='sbt:'+id+':';
  stats.storage=id?{getItem:k=>guest?.getItem(prefix+k),setItem:(k,v)=>guest?.setItem(prefix+k,v)}:guest;
  stats.stats=stats.load();stats.journeyCompleted=stats._loadJourneyCompleted();display();queue();
 }
 $('#j-close').onclick=()=>dialog.close();
 dialog.onclose=()=>$('#j-auth').reset();
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 button.onclick=()=>{display();dialog.showModal();queue()};
 $('#j-auth').onsubmit=async e=>{
   e.preventDefault();if(!client)return say('当前设备未加载账号服务。');
   const [email,password]=e.target.querySelectorAll('input');
   const signup=e.submitter?.value==='new';
   say('正在连接…');
   try{
     const {error,data}=await client.auth[signup?'signUp':'signInWithPassword']({email:email.value.trim(),password:password.value});
     if(error)return say(signup?'注册未完成，请检查邮箱、发信限制或稍后再试。':'登录失败，请检查邮箱、密码和验证状态。');
     if(!data.session)return say('请查收验证邮件（包括垃圾邮件），确认后回到游戏登录。');
     switchUser(data.session.user.id);
   }catch{say('账号服务暂时不可用。')}finally{password.value=''}
 };
 $('#j-copy').onclick=async()=>{try{await navigator.clipboard.writeText(profile.code);say('好友码已复制')}catch{say('请手动复制上方好友码')}};
 $('#j-profile').onsubmit=e=>{e.preventDefault();const name=$('#j-profile input').value.trim();if(name)queue('profile',{name,avatar:portrait})};
 $('#j-add').onsubmit=e=>{e.preventDefault();queue('add',{code:$('#j-add input').value.trim()})};
 $('#j-sync').onclick=()=>queue();
 $('#j-import').onclick=()=>{
   const s=stats.storage;stats.storage=guest;const old=stats.load();stats.storage=s;
   stats.stats=mergeBest(stats.stats,old);stats.save();dirty=true;display();queue();
 };
 $('#j-out').onclick=async()=>{if(dirty&&!confirm('尚有未同步的本机进度。仍要退出吗？'))return;
   const {error}=await client.auth.signOut({scope:'local'});if(error)return say('退出失败，请稍后重试。');switchUser(null)};
 const record=stats.recordCompletion.bind(stats);
 stats.recordCompletion=(...args)=>{record(...args);if(user){dirty=true;queue()}};
 window.addEventListener('online',()=>queue());window.addEventListener('titleScreenShown',()=>{display();queue()});
 display();
 client?.auth.onAuthStateChange((ev,session)=>{if(['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT'].includes(ev))setTimeout(()=>switchUser(session?.user.id||null),0)});
}

