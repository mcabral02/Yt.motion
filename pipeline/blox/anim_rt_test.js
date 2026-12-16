// studio step 2 test: UAL1 clips (Walk_Loop, Sitting_Talking_Loop, Jump) retargeted onto the UAL2 mannequin, next to a native UAL2 clip
import { THREE, makeStage, room } from './kit.js';
import { loadAnim } from './anim.js';
export const FPS = 30, DURATION = 6;
export async function build(gl, W, H, opt = {}) {
  const st = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 10 });
  room(st.scene, { w: 12, d: 10, window: 'back', wall: '#f2e6c9', floor: '#8a5a33' });
  const p = new THREE.PointLight('#fff2dc', 16, 30, 1.4); p.position.set(0, 4.6, 1); st.scene.add(p);
  const A = await loadAnim('anim/mannequin_f.glb', 'anim/ual2_standard.glb', { height: 2.3, ual1: 'anim/ual1_standard.glb' }); st.scene.add(A.root);
  const B = await loadAnim('anim/mannequin_f.glb', 'anim/ual2_standard.glb', { height: 2.3 }); st.scene.add(B.root); B.root.position.set(1.2, 0, -1.6);
  const S = [[0, 'Walk_Loop'], [2.0, 'Jog_Fwd_Loop'], [3.5, 'Idle_Talking_Loop'], [5.0, 'Dance_Loop']];
  return { frame(t) { A.root.position.set(-0.8, 0, -1.5); A.at(t, S); B.at(t, [[0, 'Idle_FoldArms_Loop']]);
    st.camera.position.set(0.2, 1.5, 6.2); st.camera.lookAt(0.2, 1.1, -1); st.aim(new THREE.Vector3(0, 0, 0)); st.render(); } };
}
