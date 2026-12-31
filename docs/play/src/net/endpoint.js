export const PUBLIC_RELAY='wss://starbound-together.onrender.com/ws';
// Bare public domains always use TLS. Keep direct IP connections for LAN hosts.
export function endpoint(raw, port=38746){
  let value=String(raw||'').trim();
  if(!value)return '';
  try{
    const bare=!/^(?:wss?|https?):\/\//i.test(value);
    const u=new URL(bare?'wss://'+value:value.replace(/^http/i,'ws'));
    if(!/^wss?:$/.test(u.protocol)||u.username||u.password||u.hash||u.search)return '';
    const lan=/^(?:localhost|127\.|192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.|\[::1\])/.test(u.hostname)||u.hostname.endsWith('.local');
    if(bare&&lan){u.protocol='ws:';if(!u.port)u.port=String(port);}
    if(!lan&&u.protocol!=='wss:')return '';
    if(u.pathname==='/')u.pathname='/ws';
    return u.href;
  }catch{return '';}
}
export function invitation(text){
  const code=text.match(/房间码\s*[:：]?\s*([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})\b/i)?.[1];
  const url=endpoint(text.match(/wss?:\/\/[^\s，。]+/i)?.[0]);
  return code&&url?{code:code.toUpperCase(),url}:null;
}
export function diagnostics(samples){
  const times=samples.map(s=>s.rtt).sort((a,b)=>a-b);
  if(!times.length)return '';
  const median=times[Math.floor(times.length/2)],spread=times.at(-1)-times[0];
  const level=median>230?'延迟较高':spread>90?'网络波动':median<100?'流畅':'正常';
  return level+' · 中继往返 '+Math.round(median)+' ms'+(times.length>1?' · 波动范围 '+Math.round(spread)+' ms':'');
}

