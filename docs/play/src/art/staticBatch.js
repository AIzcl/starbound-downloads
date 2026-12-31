// Preserve exactly the authored transforms while combining opaque decorative
// meshes by material. Use only on static, non-interactive visual scenery.
export function batchStaticArt(root, name='Scenery') {
  root.updateMatrixWorld(true);
  const groups=new Map(),geos=new Set(),inv=root.matrixWorld.clone().invert();
  const p=new THREE.Vector3(),n=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3();
  let originalMeshes=0,triangles=0;
  root.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes?.position||!o.geometry.attributes.normal)return;
    const g=o.geometry, pos=g.attributes.position, normal=g.attributes.normal,idx=g.index;
    const bucket=groups.get(o.material)||{p:[],n:[]};groups.set(o.material,bucket);geos.add(g);
    m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);
    const count=idx?idx.count:pos.count;originalMeshes++;triangles+=count/3;
    for(let k=0;k<count;k++){
      const i=idx?idx.getX(k):k;
      p.fromBufferAttribute(pos,i).applyMatrix4(m);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(nm);
      bucket.p.push(p.x,p.y,p.z);bucket.n.push(n.x,n.y,n.z);
    }
  });
  root.clear();
  for(const [material,data] of groups){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(data.n,3));g.computeBoundingSphere();
    const o=new THREE.Mesh(g,material);o.name=name;o.userData.noFrame=true;root.add(o);
  }
  for(const g of geos)g.dispose();
  return {originalMeshes,batches:groups.size,triangles:Math.round(triangles)};
}
