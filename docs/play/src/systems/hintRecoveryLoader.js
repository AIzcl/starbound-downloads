// Only expand the current chapter, never block the renderer startup.
const chapters=new Set([6,8,9]);
let activeId=null,loaded=null,request=null,generation=0,status='idle';
export function recoveryStatus(id){return id===activeId?status:chapters.has(id)?'idle':'unavailable';}
export function lookupRecovery(id,state,tile,pack=loaded){
 if(id!==activeId||!pack||!Object.hasOwn(pack.states,state))return null;
 const group=pack.groups[pack.states[state]];
 return group&&Object.hasOwn(group,tile)?pack.actions[group[tile]]||null:null;
}
export function warmRecoveryChapter(id,fetcher=globalThis.fetch){
 if(id===activeId&&request)return request;
 activeId=id;loaded=null;request=null;status=chapters.has(id)?'loading':'unavailable';const tag=++generation;
 if(!chapters.has(id))return Promise.resolve(null);
 request=(async()=>{try{
   await Promise.resolve();
   const response=await fetcher(new URL('../assets/hint-recovery/chapter-'+id+'.bin',import.meta.url));
   if(!response.ok)throw Error('Hint pack HTTP '+response.status);
   const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
   const pack=JSON.parse(await new Response(stream).text());
   if(pack.version!==1||!Array.isArray(pack.actions)||!Array.isArray(pack.groups)||!pack.states)throw Error('Invalid hint pack');
   if(tag===generation){loaded=pack;status='ready';}return tag===generation?pack:null;
 }catch(error){if(tag===generation){status='failed';console.warn('Recovery data unavailable',id,error);}return null;}})();
 return request;
}
