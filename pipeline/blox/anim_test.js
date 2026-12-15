// studio step 1 test: CC0 mannequin walking -> "no" -> "yes" in the v7 kit lighting (stills only)
import { THREE, makeStage, room, rbox, at } from './kit.js';
import { loadAnim } from './anim.js';
export const FPS = 30, DURATION = 6;
export async function build(gl, W, H, opt = {}) {
  const st = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 10 });
  room(st.scene, { w: 12, d: 10, window: 'back', wall: '#f2e6c9', floor: '#8a5a33' });
  const p = new THREE.PointLight('#fff2dc', 16, 30, 1.4); p.position.set(0, 4.6, 1); st.scene.add(p);
  const A = await loadAnim('anim/mannequin_f.glb', 'anim/ual2_standard.glb', { height: 2.3 }); st.scene.add(A.root);
  console.log('CLIPS ' + A.clips.join(','));
  const S = [[0, 'Walk_Carry_Loop'], [2.2, 'Idle_No_Loop'], [4.0, 'Yes']];
  return { frame(t) { const walk = Math.min(t, 2.2) * 1.1; A.root.position.set(0, 0, -2.4 + walk); A.at(t, S.filter(([, n]) => A.clips.includes(n)).length === 3 ? S : [[0, A.clips[0]]]);
    st.camera.position.set(2.2, 1.7, 5.2); st.camera.lookAt(0, 1.1, -0.5); st.aim(new THREE.Vector3(0, 0, 0)); st.render(); } };
}
