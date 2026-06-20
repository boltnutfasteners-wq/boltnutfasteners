/* Three.js 3D rotating bolt & nut scene (loaded via CDN module) */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('three-canvas');
if(canvas){
  const scene = new THREE.Scene();
  const w = canvas.clientWidth, h = 360;
  const camera = new THREE.PerspectiveCamera(45, w/h, 0.1, 100);
  camera.position.set(0, 0, 9);

  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setSize(w, h, false);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const dir = new THREE.DirectionalLight(0xffffff, 1.1); dir.position.set(5,6,8); scene.add(dir);
  const blue = new THREE.PointLight(0x3aa0e3, 1.2, 40); blue.position.set(-6,-3,4); scene.add(blue);

  const steel = new THREE.MeshStandardMaterial({color:0xbfd4e6, metalness:0.9, roughness:0.25});
  const blueMat = new THREE.MeshStandardMaterial({color:0x3aa0e3, metalness:0.7, roughness:0.3});
  const group = new THREE.Group();

  function makeBolt(x, mat){
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,0.6,6), mat);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,2.4,24), mat);
    shaft.position.y = -1.5;
    g.add(head, shaft); g.position.x = x; return g;
  }
  function makeNut(x, mat){
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7,0.32,8,6), mat);
    ring.rotation.x = Math.PI/2; ring.position.x = x; return ring;
  }

  const b1 = makeBolt(-3, steel);
  const n1 = makeNut(0, blueMat);
  const b2 = makeBolt(3, steel);
  group.add(b1, n1, b2);
  scene.add(group);

  let t=0;
  function animate(){
    requestAnimationFrame(animate);
    t += 0.01;
    group.rotation.y += 0.012;
    b1.rotation.y += 0.03;
    b2.rotation.y -= 0.03;
    n1.rotation.z += 0.04;
    group.position.y = Math.sin(t)*0.25;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', ()=>{
    const nw = canvas.clientWidth;
    camera.aspect = nw/h; camera.updateProjectionMatrix();
    renderer.setSize(nw, h, false);
  });
}
