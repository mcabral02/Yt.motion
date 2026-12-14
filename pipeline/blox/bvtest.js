import { THREE, makeStage } from './kit.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeBeaver } from './beaver.js';
export const FPS = 30, DURATION = 4;
export async function build(canvas, W, H, opt = {}) {
  const st = makeStage(canvas, W, H, { fov: 28, sky1: '#2a3d63', sky2: '#070b16', sun: [0.45, 0.8, 0.55], sunI: 3.4, hemi: 0.8, exposure: 1.3, ...opt }); st.scene.fog = null;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#4b3a2a' })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; st.scene.add(g);
  const B = makeBeaver(await new GLTFLoader().loadAsync('./beaver.glb')); st.scene.add(B.root);
  return { frame(t) { const k = Math.floor(t); B.pose({ t, gnaw: k === 3 ? 1 : 0 });
    const views = [[[0, 4, 40], [0, 1.5, 0]], [[22, 9, 26], [0, 1.2, 0]], [[-20, 8, 30], [0, 1.2, 0]], [[9, 3, 5.5], [4.2, 1.9, 0]]][k];
    st.camera.position.set(...views[0]); st.camera.lookAt(...views[1]); st.aim(new THREE.Vector3()); st.render(); } };
}
