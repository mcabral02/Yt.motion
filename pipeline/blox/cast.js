// Curio's Catalogue recurring cast (STORY_WORLD.md): ONE source of truth for every world, so the same faces read the same in every
// episode (World #45 drew Mia with a pink top and a bob; World #46/48 with the red hoodie: that drift ends here). Studio step 3a (2026-12-16):
// the future CC0-rig dressing (WORKSPACE.md) reads its colours from CAST too.
// usage: import { castChar } from './cast.js'; const hero = castChar('me'); const gpa = castChar('lou');
import { THREE, makeChar, rbox, at, rot, PAL } from './kit.js';

export const CAST = {
  me:   { name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#1f2f55', top: 'jacket', inner: '#e8e4da', sash: '#FFB547', badge: true, face: 'blk', pants: '#2b3550' },
  mia:  { name: 'mia', height: 0.84, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkMessy', shirt: '#d62828', top: 'hoodie', face: 'blkSoft', lash: true, glasses: true, pants: '#3d5a80' },
  lou:  { name: 'gpa', skin: PAL.skins[1], hair: '#ececec', style: 'blkBuzz', shirt: '#2f7d38', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, pants: '#5a4632', extra: 'beard' },
  hart: { name: 'hart', height: 1.1, skin: PAL.skins[0], hair: '#8a8a92', hair2: '#a5a5ad', style: 'blkSwoop', shirt: '#6b6f78', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', pants: '#4a4e56', shoe: '#1d1b1f', extra: 'moustache' },
  dex:  { name: 'dex', height: 0.95, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#f4a261', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' },
};
// meshes the drawn blk faces can't show (tested on World #45-50)
export function beard(c, s = 1, col = '#ececec') { const b = new THREE.Group(); b.add(at(rbox(0.95, 0.42, 0.22, col, 0.12), 0, 0.2, 0.66)); b.add(at(rbox(0.6, 0.25, 0.2, col, 0.1), 0, -0.02, 0.62)); b.scale.setScalar(s); c.head.add(b); return b; }
export function moustache(c, col = '#8a8a92') { const m = new THREE.Group(); for (const s of [-1, 1]) m.add(rot(at(rbox(0.36, 0.13, 0.1, col, 0.05), s * 0.16, 0, 0), 0, 0, s * -0.22)); m.position.set(0, 0.5, 0.71); c.head.add(m); return m; }
export function castChar(key, over = {}) {
  const { extra, ...o } = { ...CAST[key], ...over }; const c = makeChar(o);
  if (extra === 'beard') beard(c); if (extra === 'moustache') moustache(c, o.hair);
  return c;
}
