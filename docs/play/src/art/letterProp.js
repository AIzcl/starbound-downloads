// Original envelope prop shared by the palace desk and chapter films.
export function makeLetter(tint=0xead7b5,seal=0x66b7ad){
 const g=new THREE.Group();g.name='Sealed letter';
 const paper=new THREE.MeshStandardMaterial({color:tint,roughness:.92,side:THREE.DoubleSide});
 const fold=new THREE.MeshStandardMaterial({color:new THREE.Color(tint).multiplyScalar(.77),roughness:.88,side:THREE.DoubleSide});
 const wax=new THREE.MeshStandardMaterial({color:seal,roughness:.48,emissive:seal,emissiveIntensity:.18});
 const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;};
 add(new THREE.BoxGeometry(.43,.29,.025),paper,0,0,0);
 for(const d of [-1,1]){
  const sh=new THREE.Shape();sh.moveTo(d*.215,-.145);sh.lineTo(0,0);sh.lineTo(d*.215,.145);sh.closePath();add(new THREE.ShapeGeometry(sh),fold,0,0,.015);
 }
 const flap=new THREE.Shape();flap.moveTo(-.215,.145);flap.lineTo(.215,.145);flap.lineTo(0,-.028);flap.closePath();
 add(new THREE.ShapeGeometry(flap),paper,0,0,.018);
 const q=add(new THREE.CylinderGeometry(.046,.053,.020,16),wax,0,-.024,.032);q.rotation.x=Math.PI/2;
 const star=add(new THREE.OctahedronGeometry(.028),wax,0,-.024,.047);star.scale.set(.80,1.15,.23);
 return g;
}
