// Curio's Catalogue episode engine (studio step 3b, 2026-12-17). Everything every World episode repeated by copy-paste
// (World #45-50: ~120 lines each) lives here once: shot list + double pass, camera rig (shoot / camLerp / close-up), cast helpers
// (place, sitOn, pose P, inHand), 2D overlays (speech bubbles, chest tags, flowing streams, sparks, label pill, flash),
// one-word captions, the WORLD #N corner stamp (0-0.7 s) and the catalogue-card end cameo. An episode only builds its sets,
// takes its cast from cast.js and writes its shots.
// usage:
//   const E = makeWorld({ W, H, num: 51, SENT, WORDS, VDUR, hot: [...], cast: [hero, mia], props: [box], stages: [DY, IN] });
//   E.shot(t0, IN, (t) => { E.place(hero, 0, 0, 0); E.P(hero, t, [[t0, 'shock']], gesture('holdHead', t, t0, 1)); E.close(IN, hero, t, a, b); E.items(hero); });
//   return E.finish({ reset: () => {...}, overlay: (ctx, t) => {...} });
import { THREE, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, handheld, seg, lerp, clamp, backOut } from './kit.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function makeWorld({ W, H, num, SENT, WORDS, VDUR, hot = [], cast = [], props = [], stages = [], DURATION }) {
  const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
  const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };
  const E = { S0, S1, D, MID, WT, cast, props, label: null, flashA: 0, allow: [], stage: stages[0] };
  let items = [], sparks = [], bubs = [], tags = [], streams = [];
  const SH = [];
  E.shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  E.place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  E.SC = (c) => 0.45 * (c.height / 2.34);
  E.sitOn = (c, x, z, yaw, seat = 0.45) => E.place(c, x, z, yaw, seat - 0.56 * E.SC(c));
  E.shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  E.camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); E.shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  E.headP = (c) => { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; };
  // close-up: camera d0 -> d1 from the face (+1.05 x height ratio, so heads never get cut), side = yaw offset from the face direction
  E.close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    c.root.updateMatrixWorld(true); const hp = E.headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k) + 1.05 * (c.height / 2.34); ly += 0.1;
    const look = hp.clone().add(V(0, ly, 0)); E.shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  E.items = (...cs) => { items = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c, floor: c.root.position.y })); };
  E.P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  E.inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5, tilt = 0) => { c.root.updateMatrixWorld(true); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  E.spark = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  E.bub = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) bubs.push([c, txt, t0, o.col ?? '#0E1630', o.s ?? 1]); };
  E.say = (c, txt, t, t0, end, col) => E.bub(c, txt, t, t0, { end, s: 0.62, col });
  E.tag = (c, txt, col = '#FFB547') => tags.push([c, txt, col]);
  E.flow = (a, b, col = '#FFB547', kind = 'rings') => streams.push([a, b, col, kind]); // glowing stream from a's head to b's head
  E.flash = (t, t0, a = 0.55, d = 0.25) => { if (t > t0 && t < t0 + d) E.flashA = Math.max(E.flashA, a * (1 - (t - t0) / d)); };

  const proj = (o, dy = 0) => { const p = o.head ? E.headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(E.stage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  E.proj = proj;
  E.finish = ({ reset, overlay, overlayTop } = {}) => {
    SH.sort((a, b) => a[0] - b[0]);
    const R = stages[0].renderer;
    const clear = () => { cast.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); props.forEach((o) => { o.visible = false; });
      items = []; sparks = []; bubs = []; tags = []; streams = []; E.label = null; E.flashA = 0; E.allow = []; if (reset) reset(); };
    return {
      frame(t) {
        let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
        E.stage = SH[i][1]; clear(); SH[i][2](t);              // pass 1 moves the camera, pass 2 lets face()/close() see it
        cast.forEach((c) => { if (c.root.parent !== E.stage.scene) E.stage.scene.add(c.root); });
        clear(); SH[i][2](t);
        R.toneMappingExposure = E.stage.expo ?? 1;
        const c = E.stage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); E.stage.aim(c.position.clone().addScaledVector(dir, 6));
        E.stage.render();
      },
      captions: (ctx, t) => {
        if (overlay) overlay(ctx, t);
        for (const [a, b, col, kind] of streams) { const p = proj(a, -0.12 * a.height / 2.34), q = proj(b, -0.12 * b.height / 2.34); if (!p || !q) continue; ctx.save();
          for (let j = 0; j < 9; j++) { const u = (t * 0.9 + j / 9) % 1, x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u) - Math.sin(Math.PI * u) * W * 0.12, r = W * (0.025 + 0.02 * Math.sin(Math.PI * u));
            ctx.globalAlpha = 0.9 * Math.sin(Math.PI * u); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = W * 0.009; ctx.shadowColor = col; ctx.shadowBlur = W * 0.02; const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
            if (kind === 'orbs') { ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.fill(); continue; }
            ctx.beginPath(); ctx.arc(x, y, r, ang - 0.9, ang + 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x - Math.cos(ang) * r * 0.6, y - Math.sin(ang) * r * 0.6, r * 0.55, ang - 0.9, ang + 0.9); ctx.stroke(); }
          ctx.restore(); }
        for (const [o, t0] of sparks) { const q = proj(o, 0.1); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#FFD23F'; for (let k = 0; k < 8; k++) { const a = k * 0.785, r = W * (0.03 + 0.09 * u); ctx.beginPath(); ctx.arc(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, W * 0.012 * (1 - u), 0, 7); ctx.fill(); } ctx.restore(); }
        for (const [o, txt, col] of tags) { const q = proj(o, -0.62 * (o.height / 2.34)); if (!q) continue; const p2 = proj(o, -1.62 * (o.height / 2.34)); if (!p2) continue; const u = Math.abs(p2[1] - q[1]); ctx.save(); const fs = clamp(u * 0.2, W * 0.038, W * 0.065); ctx.font = `900 ${fs}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + fs * 0.9, h = fs * 1.5; q[0] = clamp(q[0], w / 2 + W * 0.02, W * 0.98 - w / 2); if (Math.abs(q[1] - H * 0.62) < H * 0.05) q[1] = q[1] < H * 0.635 ? H * 0.565 : H * 0.685; ctx.fillStyle = col; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.roundRect(q[0] - w / 2, q[1] - h / 2, w, h, fs * 0.35); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#0b0f1e'; ctx.fillText(txt, q[0], q[1] + fs * 0.05); ctx.restore(); }
        for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, o.money ? 0.70 + 0.55 * (o.money.s ?? 1) : 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
          const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
          ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
          ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
          ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
        if (overlayTop) overlayTop(ctx, t);
        if (E.label) { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(E.label).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(E.label).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(E.label, W / 2, y + h * 0.04); ctx.restore(); }
        if (E.flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${E.flashA})`; ctx.fillRect(0, 0, W, H); }
        drawWordCaptions(ctx, W, H, t, WORDS, { hot });
        // WORLD #N stamp (first 0.7 s) and the catalogue card closing on the last line
        if (num && t < 0.7) { const a = 1 - seg(t, 0.5, 0.7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.008, W * 0.36, W * 0.1, W * 0.05); ctx.fill(); drawLogo(ctx, W * 0.09, H * 0.008 + W * 0.05, W * 0.075); ctx.font = `900 ${W * 0.048}px Nunito`; ctx.fillStyle = '#FFB547'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD #' + num, W * 0.14, H * 0.008 + W * 0.053); ctx.restore(); }
        { const te = S1(SENT.length - 1) - 0.1; if (num && t > te) { const u = backOut(clamp((t - te) / 0.45)); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.08); ctx.scale(u, u); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-W * 0.27, -W * 0.16, W * 0.54, W * 0.32, W * 0.03); ctx.fill(); ctx.stroke(); drawLogo(ctx, -W * 0.15, 0, W * 0.15); ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD', W * 0.09, -W * 0.05); ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.fillText('#' + num, W * 0.09, W * 0.04); ctx.restore(); } }
      },
      check: (t) => overlapCheck(t, items, { camera: E.stage.camera, capY: 0.62, allow: E.allow }),
    };
  };
  return E;
}

// shadow double: a flat black silhouette of another character (World #52: your shadow = whoever thinks about you most).
// onWall: stand it flattened against a wall (z = wall plane); the caller places/poses it like any character.
export function silhouette(c, alpha = 1, color = '#262935') { // opaque by default: a see-through double shows its overlapping parts
  const m = new THREE.MeshBasicMaterial({ color, transparent: alpha < 1, opacity: alpha, depthWrite: alpha < 1 ? false : true });
  c.root.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2; } });
  c.isShadow = true; return c;
}
export function noCast(c, on = true) { c.root.traverse((o) => { if (o.isMesh && o.userData.cs === undefined) o.userData.cs = o.castShadow; if (o.isMesh) o.castShadow = on ? false : o.userData.cs; }); }
