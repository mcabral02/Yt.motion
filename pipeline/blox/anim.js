// Studio step 1 (2026-12-14 nightly upgrade): real motion from the 89 CC0 Quaternius clips (assets/anim) inside the v7 kit.
// Deterministic: every frame is a pure function of t (no clock): each scheduled clip's time is set from t, cross-fades are weights.
// usage (in an async build): const A = await loadAnim('anim/mannequin_f.glb', 'anim/ual2_standard.glb'); scene.add(A.root);
//        per frame: A.at(t, [[0, 'Walk_Loop'], [2.0, 'Idle_No_Loop'], [3.5, 'Yes']], { fade: 0.25 });
import { THREE } from './kit.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
const cache = new Map();
const load = (url) => { if (!cache.has(url)) cache.set(url, new GLTFLoader().loadAsync(url)); return cache.get(url); };
export async function loadAnim(bodyUrl, clipsUrl, o = {}) {
  const body = await load(bodyUrl), lib = clipsUrl ? await load(clipsUrl) : body;
  const root = SkeletonUtils.clone(body.scene); root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
  if (o.height) { const b = new THREE.Box3().setFromObject(root); root.scale.setScalar(o.height / (b.max.y - b.min.y)); }
  const wrap = new THREE.Group(); wrap.add(root);
  const mixer = new THREE.AnimationMixer(root), clips = {}, acts = {};
  for (const c of [...lib.animations, ...body.animations]) clips[c.name] = c;
  const act = (name) => { if (!acts[name]) { const c = clips[name]; if (!c) throw new Error('no clip ' + name + ' (have: ' + Object.keys(clips).slice(0, 12).join(', ') + '...)'); const a = mixer.clipAction(c); a.play(); acts[name] = a; } return acts[name]; };
  // sched = [[startTime, clipName], ...] sorted; loops wrap, one-shots clamp on their last frame
  function at(t, sched, o2 = {}) {
    const fade = o2.fade ?? 0.25; let i = 0; while (i + 1 < sched.length && t >= sched[i + 1][0]) i++;
    Object.values(acts).forEach((a) => a.setEffectiveWeight(0));
    const set = (k, w) => { if (k < 0 || w <= 0) return; const [t0, name] = sched[k], a = act(name), d = a.getClip().duration, u = t - t0;
      a.enabled = true; a.setEffectiveWeight(w); a.time = /Loop/.test(name) ? ((u % d) + d) % d : Math.min(Math.max(u, 0), d - 1e-3); };
    const w = Math.min(1, Math.max(0, (t - sched[i][0]) / fade)); set(i, i > 0 ? w : 1); if (i > 0 && w < 1) set(i - 1, 1 - w);
    mixer.update(0);
  }
  return { root: wrap, at, clips: Object.keys(clips), mixer };
}
