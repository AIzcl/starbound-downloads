// Original vector icons rendered as a tiny in-world speech token. No fonts,
 // external images, scripts, remote data, or network state beyond the existing key.
const cache=new Map();
const definitions={
  heart:{ink:'#c66f80',draw(c){c.beginPath();c.moveTo(64,89);c.bezierCurveTo(55,80,29,65,30,47);c.bezierCurveTo(31,27,53,26,64,43);c.bezierCurveTo(75,26,97,27,98,47);c.bezierCurveTo(99,65,73,80,64,89);c.closePath();c.fill();}},
  wave:{ink:'#ae834d',draw(c){c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(56,79);c.lineTo(38,60);c.quadraticCurveTo(33,54,39,49);c.quadraticCurveTo(43,46,53,56);c.lineTo(48,35);c.lineTo(56,32);c.lineTo(61,48);c.lineTo(64,29);c.lineTo(72,30);c.lineTo(73,51);c.lineTo(81,36);c.lineTo(88,40);c.lineTo(82,63);c.quadraticCurveTo(82,79,66,85);c.stroke();c.lineWidth=4;c.beginPath();c.arc(83,42,25,-1.38,.22);c.stroke();}},
  laugh:{ink:'#c18054',draw(c){c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(38,53);c.quadraticCurveTo(45,44,53,53);c.moveTo(75,53);c.quadraticCurveTo(83,44,90,53);c.stroke();c.beginPath();c.moveTo(39,63);c.quadraticCurveTo(64,96,89,63);c.closePath();c.fill();}},
  idea:{ink:'#d19a3f',draw(c){c.beginPath();c.arc(64,50,21,0,Math.PI*2);c.fill();c.fillRect(54,66,20,12);c.fillRect(56,82,16,5);c.lineWidth=4;c.lineCap='round';for(let i=0;i<7;i++){let a=Math.PI+i*Math.PI/6;c.beginPath();c.moveTo(64+Math.cos(a)*29,50+Math.sin(a)*29);c.lineTo(64+Math.cos(a)*37,50+Math.sin(a)*37);c.stroke();}}},
  wait:{ink:'#5f8f99',draw(c){c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(64,58,30,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(64,38);c.lineTo(64,58);c.lineTo(79,68);c.stroke();}},
  celebrate:{ink:'#b38a42',draw(c){for(const [x,y,r] of [[64,54,31],[92,28,12],[35,82,13]]){c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+4,y-4,x+r,y);c.quadraticCurveTo(x+4,y+4,x,y+r);c.quadraticCurveTo(x-4,y+4,x-r,y);c.quadraticCurveTo(x-4,y-4,x,y-r);c.fill();}}}
};
function texture(key){
  if(cache.has(key))return cache.get(key);
  const def=definitions[key];if(!def||typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');if(!x)return null;
  x.fillStyle='#fff3d9';x.strokeStyle='#c6a876';x.lineWidth=3;
  x.beginPath();x.arc(64,56,48,0,Math.PI*2);x.fill();x.stroke();
  x.beginPath();x.moveTo(54,99);x.lineTo(64,115);x.lineTo(75,99);x.closePath();x.fill();
  x.fillStyle=def.ink;x.strokeStyle=def.ink;def.draw(x);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;cache.set(key,tex);return tex;
}
export function showCompanionEmote(avatar,key){
  const map=texture(key);if(!map||!avatar?.group)return false;
  let sprite=avatar._emoteSprite;
  if(!sprite){sprite=avatar._emoteSprite=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,opacity:0,depthTest:false,depthWrite:false}));sprite.name='Companion reaction';sprite.renderOrder=18;sprite.userData.noFrame=true;avatar.group.add(sprite);}
  avatar._emoteAge=0;avatar._emoteKey=key;sprite.material.map=map;sprite.material.needsUpdate=true;sprite.material.opacity=1;sprite.scale.set(.49,.49,1);sprite.position.set(0,1.66,0);sprite.visible=true;
  return true;
}
export function tickCompanionEmote(avatar,dt){
  const sprite=avatar?._emoteSprite;if(!sprite?.visible)return;
  avatar._emoteAge+=Math.max(0,Math.min(dt||0,.2));
  const t=avatar._emoteAge;if(t>=2.6){sprite.visible=false;return;}
  const scale=.49*(.94+.06*Math.min(1,t/.2));
  sprite.scale.set(scale,scale,1);sprite.position.y=1.66+.12*Math.min(1,t/.45)+.022*Math.sin(t*3);
  sprite.material.opacity=Math.min(1,(2.6-t)/.45);
}
export function clearCompanionEmote(avatar){if(avatar?._emoteSprite)avatar._emoteSprite.visible=false;avatar._emoteAge=0;avatar._emoteKey=null;}
