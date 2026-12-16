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
  // studio step 2 (2026-12-15): UAL1 clips (Rigify "DEF-" rig) retargeted onto the UAL2 rig, so all 89 clips play on one body.
  // o.ual1 = url of ual1_standard.glb; clips are retargeted lazily the first time they are used (name kept, e.g. 'Walk_Loop').
  let u1 = null; if (o.ual1) { const g = await load(o.ual1); const sm = (sc) => { let m = null; sc.traverse((x) => { if (!m && x.isSkinnedMesh) m = x; }); return m; };
    u1 = { src: sm(g.scene), tgt: sm(root), anims: Object.fromEntries(g.animations.map((c) => [c.name, c])) }; }
  const getClip = (name) => { if (clips[name]) return clips[name]; if (u1 && u1.anims[name]) {
      // local-space delta retarget: q_target = rest_target * inverse(rest_source) * q_source (rigs share bone frames closely)
      const src = u1.anims[name], restS = {}, restT = {}; u1.src.skeleton.bones.forEach((bn) => { restS[bn.name] = bn.userData.rest ??= bn.quaternion.clone(); });
      u1.tgt.skeleton.bones.forEach((bn) => { restT[bn.name] = bn.userData.rest ??= bn.quaternion.clone(); });
      const SN = THREE.PropertyBinding.sanitizeNodeName, inv = Object.fromEntries(Object.entries(UAL2_FROM_UAL1).map(([t, s2]) => [SN(s2), SN(t)])), tracks = [], q = new THREE.Quaternion(), d = new THREE.Quaternion();
      for (const tr of src.tracks) { const cut = tr.name.lastIndexOf('.'), bone = tr.name.slice(0, cut), prop = tr.name.slice(cut + 1); const tn = inv[bone]; if (!tn || !restT[tn]) continue;
        if (prop === 'quaternion') { const v = tr.values.slice(); const rs = restS[bone].clone().invert();
          for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i); d.copy(rs).multiply(q); q.copy(restT[tn]).multiply(d); q.toArray(v, i); }
          tracks.push(new THREE.QuaternionKeyframeTrack(tn + '.quaternion', tr.times, v)); }
        else if (prop === 'position' && tn === 'pelvis') { const tb = u1.tgt.skeleton.getBoneByName('pelvis'), sb = u1.src.skeleton.getBoneByName(bone);
          const k = (tb.userData.restP ??= tb.position.clone()).length() / Math.max(1e-6, (sb.userData.restP ??= sb.position.clone()).length()), v = tr.values.slice();
          const rp = sb.userData.restP, tp = tb.userData.restP; for (let i = 0; i < v.length; i += 3) { v[i] = tp.x + (v[i] - rp.x) * k; v[i + 1] = tp.y + (v[i + 1] - rp.y) * k; v[i + 2] = tp.z + (v[i + 2] - rp.z) * k; }
          tracks.push(new THREE.VectorKeyframeTrack('pelvis.position', tr.times, v)); } }
      const c = new THREE.AnimationClip(name, src.duration, tracks); c.name = name; clips[name] = c; return c; } return null; };
  const act = (name) => { if (!acts[name]) { const c = getClip(name); if (!c) throw new Error('no clip ' + name + ' (have: ' + Object.keys(clips).slice(0, 12).join(', ') + '...)'); const a = mixer.clipAction(c); a.play(); acts[name] = a; } return acts[name]; };
  // sched = [[startTime, clipName], ...] sorted; loops wrap, one-shots clamp on their last frame
  function at(t, sched, o2 = {}) {
    const fade = o2.fade ?? 0.25; let i = 0; while (i + 1 < sched.length && t >= sched[i + 1][0]) i++;
    Object.values(acts).forEach((a) => a.setEffectiveWeight(0));
    const set = (k, w) => { if (k < 0 || w <= 0) return; const [t0, name] = sched[k], a = act(name), d = a.getClip().duration, u = t - t0;
      a.enabled = true; a.setEffectiveWeight(w); a.time = /Loop/.test(name) ? ((u % d) + d) % d : Math.min(Math.max(u, 0), d - 1e-3); };
    const w = Math.min(1, Math.max(0, (t - sched[i][0]) / fade)); set(i, i > 0 ? w : 1); if (i > 0 && w < 1) set(i - 1, 1 - w);
    mixer.update(0);
  }
  return { root: wrap, at, clips: [...Object.keys(clips), ...(u1 ? Object.keys(u1.anims) : [])], mixer };
}

// UAL2 (Unreal-style) bone name -> UAL1 (Rigify DEF-) bone name. 1:1, the UAL2 *_04_leaf / ball_leaf bones have no source.
export const UAL2_FROM_UAL1 = (() => { const m = { root: 'root', pelvis: 'DEF-hips', spine_01: 'DEF-spine.001', spine_02: 'DEF-spine.002', spine_03: 'DEF-spine.003', neck_01: 'DEF-neck', Head: 'DEF-head' };
  for (const [s, S] of [['l', 'L'], ['r', 'R']]) { Object.assign(m, { ['clavicle_' + s]: 'DEF-shoulder.' + S, ['upperarm_' + s]: 'DEF-upper_arm.' + S, ['lowerarm_' + s]: 'DEF-forearm.' + S, ['hand_' + s]: 'DEF-hand.' + S,
      ['thigh_' + s]: 'DEF-thigh.' + S, ['calf_' + s]: 'DEF-shin.' + S, ['foot_' + s]: 'DEF-foot.' + S, ['ball_' + s]: 'DEF-toe.' + S });
    for (const f of ['index', 'middle', 'pinky', 'ring']) for (const k of [1, 2, 3]) m[`${f}_0${k}_${s}`] = `DEF-f_${f}.0${k}.${S}`;
    for (const k of [1, 2, 3]) m[`thumb_0${k}_${s}`] = `DEF-thumb.0${k}.${S}`; }
  return m; })();
