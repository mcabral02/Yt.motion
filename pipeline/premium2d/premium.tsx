// Curio.Create "Premium 2D" style kit — long-form What-If videos (16:9, 1920x1080, 60 fps).
// Look: flat vector shapes + soft gradients, rim light from one sun, glow, parallax depth, particles,
// smooth eased motion, logo inside the world. No outlines.
import React from 'react';
import {geoOrthographic, geoPath, geoCircle, geoDistance, geoContains} from 'd3-geo';
import {feature} from 'topojson-client';
// @ts-ignore
import land50 from 'world-atlas/land-50m.json';

export const C = {navy: '#0E1630', deep: '#070B1C', cyan: '#4FD6E8', amber: '#FFB547', white: '#F5F7FC',
  ocean1: '#2C8BD6', ocean2: '#14497F', land1: '#4CB774', land2: '#2E8B57', sand: '#E3C27A', ice: '#EEF6FF'};

// ---------- motion helpers ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- logo (official mark: amber open ring, cyan core, amber spark) ----------
export const Logo: React.FC<{x: number; y: number; size: number; bg?: string; opacity?: number}> = ({x, y, size, bg, opacity = 1}) => {
  const s = size / 200, a0 = 40 * Math.PI / 180, a1 = 320 * Math.PI / 180;
  const arc = `M ${100 + 62 * Math.cos(a0)} ${100 + 62 * Math.sin(a0)} A 62 62 0 1 1 ${100 + 62 * Math.cos(a1)} ${100 + 62 * Math.sin(a1)}`;
  return <g transform={`translate(${x - 100 * s} ${y - 100 * s}) scale(${s})`} opacity={opacity}>
    {bg && <circle cx={100} cy={100} r={118} fill={bg} />}
    <path d={arc} fill="none" stroke={C.amber} strokeWidth={30} strokeLinecap="round" />
    <circle cx={100} cy={100} r={19} fill={C.cyan} />
    <polygon points="170,76 174.5,95.5 194,100 174.5,104.5 170,124 165.5,104.5 146,100 165.5,95.5" fill={C.amber} />
  </g>;
};

// ---------- space backdrop: gradient, nebula, 3-layer parallax stars ----------
const STARS = (() => { const r = rng(7); return Array.from({length: 420}, () => ({x: r() * 2200 - 140, y: r() * 1300 - 110, z: r(), tw: r() * 6.28})); })();
export const Space: React.FC<{t: number; drift: number}> = ({t, drift}) => <g>
  <defs>
    <radialGradient id="sky" cx="30%" cy="35%" r="90%"><stop offset="0" stopColor="#16244F" /><stop offset="0.55" stopColor={C.navy} /><stop offset="1" stopColor={C.deep} /></radialGradient>
    <filter id="neb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90" /></filter>
  </defs>
  <rect width={1920} height={1080} fill="url(#sky)" />
  <g filter="url(#neb)" opacity={0.55}>
    <ellipse cx={420 - drift * 0.1} cy={820} rx={520} ry={240} fill="#5B3FA8" opacity={0.35} />
    <ellipse cx={1650 - drift * 0.1} cy={180} rx={420} ry={200} fill="#1F7FA8" opacity={0.35} />
    <ellipse cx={980 - drift * 0.1} cy={1000} rx={600} ry={160} fill="#2B4FB0" opacity={0.3} />
  </g>
  {STARS.map((s, i) => { const depth = 0.15 + s.z * 0.85; const x = s.x - drift * depth;
    const a = 0.35 + 0.65 * s.z * (0.75 + 0.25 * Math.sin(t * (1.5 + s.z * 3) + s.tw));
    return <circle key={i} cx={x} cy={s.y} r={0.6 + s.z * 1.6} fill={s.z > 0.92 ? '#FFE7B8' : '#DDE8FF'} opacity={a} />; })}
</g>;

// ---------- the Earth (real coastlines, orthographic globe) ----------
const LAND: any = feature(land50 as any, (land50 as any).objects.land);
const CITY = (() => { const r = rng(11), out: [number, number][] = [];
  while (out.length < 900) { const lon = r() * 360 - 180, lat = Math.asin(r() * 2 - 1) * 180 / Math.PI;
    if (lat < -55 || lat > 70) continue; if (geoContains(LAND, [lon, lat])) out.push([lon, lat]); } return out; })();
const CLOUDS = (() => { const r = rng(23); return Array.from({length: 46}, () => { const lon = r() * 360 - 180, lat = (r() * 2 - 1) * 62;
  const n = 3 + Math.floor(r() * 4); return Array.from({length: n}, (_, k) => ({lon: lon + (k - n / 2) * (2.2 + r() * 2.4), lat: lat + (r() - 0.5) * 3.5, rad: 1.6 + r() * 3.2})); }); })();
const WIND = (() => { const r = rng(31); return Array.from({length: 130}, () => ({lon: r() * 360 - 180, lat: (r() * 2 - 1) * 70, len: 10 + r() * 18, sp: 0.7 + r() * 0.6, ph: r()})); })();
const PATCH = { // tint patches clipped to land
  sand: [[10, 23, 13], [45, 22, 8], [133, -25, 11], [105, 43, 7], [22, -23, 5], [-112, 33, 5], [-70, -24, 4]],
  forest: [[-62, -5, 11], [22, 0, 7], [110, 2, 7], [-90, 50, 9], [60, 58, 14], [15, 52, 6]],
  ice: [[-42, 73, 10], [0, -90, 26]],
};
const LIGHT = (() => { const v = [-0.62, -0.42, 0.66], m = Math.hypot(...v); return v.map(c => c / m); })();

export const Earth: React.FC<{cx: number; cy: number; R: number; spin: number; tilt?: number; cloudSpin: number; trail: number; wind: number; t: number}> =
({cx, cy, R, spin, tilt = -18, cloudSpin, trail, wind, t}) => {
  const proj = geoOrthographic().translate([cx, cy]).scale(R).rotate([spin, tilt]).clipAngle(90);
  const path = geoPath(proj); const center: [number, number] = [-spin, -tilt];
  const circ = (lon: number, lat: number, rad: number) => path(geoCircle().center([lon, lat]).radius(rad)() as any) || '';
  const shade = (x: number, y: number) => { const nx = (x - cx) / R, ny = (y - cy) / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]; };
  const cloudPath = (off: number) => { const p = geoOrthographic().translate([cx, cy]).scale(R * 1.012).rotate([spin, tilt]).clipAngle(90); const gp = geoPath(p);
    return CLOUDS.map(cl => cl.map(b => gp(geoCircle().center([b.lon + cloudSpin - off, b.lat]).radius(b.rad)() as any) || '').join(' ')).join(' '); };
  const lx = cx + LIGHT[0] * R * 0.55, ly = cy + LIGHT[1] * R * 0.55;
  return <g>
    <defs>
      <radialGradient id="ocean" cx="38%" cy="34%" r="75%"><stop offset="0" stopColor={C.ocean1} /><stop offset="1" stopColor={C.ocean2} /></radialGradient>
      <radialGradient id="atmo" cx="50%" cy="50%" r="50%"><stop offset="0.86" stopColor={C.cyan} stopOpacity="0" /><stop offset="0.905" stopColor="#7FE8FF" stopOpacity="0.55" /><stop offset="1" stopColor={C.cyan} stopOpacity="0" /></radialGradient>
      <radialGradient id="night" cx={`${50 - LIGHT[0] * 42}%`} cy={`${50 - LIGHT[1] * 42}%`} r="78%">
        <stop offset="0" stopColor="#030716" stopOpacity="0.9" /><stop offset="0.45" stopColor="#050B22" stopOpacity="0.78" /><stop offset="0.72" stopColor="#0A1438" stopOpacity="0.15" /><stop offset="1" stopColor="#0A1438" stopOpacity="0" /></radialGradient>
      <radialGradient id="spec" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
      <radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0.55" stopColor={C.cyan} stopOpacity="0.10" /><stop offset="1" stopColor={C.cyan} stopOpacity="0" /></radialGradient>
      <filter id="patch" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
      <clipPath id="disc"><circle cx={cx} cy={cy} r={R} /></clipPath>
      <clipPath id="landclip"><path d={path(LAND) || ''} /></clipPath>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
    </defs>
    {/* outer glow */}
    <circle cx={cx} cy={cy} r={R * 1.11} fill="url(#atmo)" />
    <circle cx={cx} cy={cy} r={R * 1.7} fill="url(#halo)" />
    <circle cx={cx} cy={cy} r={R} fill="url(#ocean)" />
    <g clipPath="url(#disc)">
      {/* ocean depth bands */}
      <path d={path(LAND) || ''} fill="none" stroke="#5FB4EE" strokeWidth={14} strokeOpacity={0.28} strokeLinejoin="round" />
      <path d={path(LAND) || ''} fill={C.land1} />
      <g clipPath="url(#landclip)"><g filter="url(#patch)">
        {PATCH.forest.map(([a, b, r], i) => <path key={'f' + i} d={circ(a, b, r)} fill={C.land2} opacity={0.75} />)}
        {PATCH.sand.map(([a, b, r], i) => <path key={'s' + i} d={circ(a, b, r)} fill={C.sand} opacity={0.9} />)}
        </g>{PATCH.ice.map(([a, b, r], i) => <path key={'i' + i} d={circ(a, b, r)} fill={C.ice} />)}
      </g>
      <path d={path(LAND) || ''} fill="none" stroke="#86E0A4" strokeWidth={1.6} strokeOpacity={0.55} />
      <path d={circ(0, 90, 11)} fill={C.ice} opacity={0.92} />
      {/* cloud shadows, cloud motion trail, clouds */}
      <path d={cloudPath(0)} fill="#0A2B55" opacity={0.16} transform="translate(9 11)" />
      {trail > 0 && [5, 4, 3, 2, 1].map(k => <path key={k} d={cloudPath(k * 2.6 * trail)} fill="#FFFFFF" opacity={0.1 * (6 - k) / 5 * trail} />)}
      <path d={cloudPath(0)} fill="#FFFFFF" opacity={0.88} />
      {/* wind streaks after the stop */}
      {wind > 0 && WIND.map((w, i) => { const head = w.lon + cloudSpin * w.sp + ((t * 0.7 + w.ph) % 1) * 30;
        const d = path({type: 'LineString', coordinates: [[head - w.len, w.lat], [head - w.len / 2, w.lat + 0.6], [head, w.lat]]} as any);
        return d ? <path key={i} d={d} fill="none" stroke="#E8FCFF" strokeWidth={3.4} strokeLinecap="round" opacity={0.85 * wind} /> : null; })}
      {/* day / night */}
      <circle cx={cx} cy={cy} r={R} fill="url(#night)" />
      <g filter="url(#glow)">
        {CITY.map(([lon, lat], i) => { if (geoDistance([lon, lat], center) > 1.5) return null; const p = proj([lon, lat]); if (!p) return null;
          const s = shade(p[0], p[1]); if (s > -0.02) return null; const a = clamp((-s - 0.02) * 4);
          return <circle key={i} cx={p[0]} cy={p[1]} r={1.7} fill="#FFD27A" opacity={a} />; })}
      </g>
      <ellipse cx={lx} cy={ly} rx={R * 0.5} ry={R * 0.38} fill="url(#spec)" transform={`rotate(-30 ${lx} ${ly})`} />
    </g>
    {/* sun-side rim light */}
    <circle cx={cx} cy={cy} r={R - 1.5} fill="none" stroke="#BFF6FF" strokeWidth={3} strokeDasharray={`${R * 2.3} ${R * 6.3}`}
      transform={`rotate(150 ${cx} ${cy})`} opacity={0.8} />
  </g>;
};

// ---------- the Moon ----------
export const Moon: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <g>
  <defs><radialGradient id="moonG" cx="35%" cy="32%" r="80%"><stop offset="0" stopColor="#E9ECF5" /><stop offset="0.6" stopColor="#A9B0C6" /><stop offset="1" stopColor="#3B4363" /></radialGradient></defs>
  <circle cx={x} cy={y} r={r * 1.5} fill="#AFC4FF" opacity={0.06} />
  <circle cx={x} cy={y} r={r} fill="url(#moonG)" />
  {[[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.4, 0.12], [0.35, -0.35, 0.1]].map(([a, b, c], i) =>
    <circle key={i} cx={x + a * r} cy={y + b * r} r={c * r} fill="#8C93AB" opacity={0.55} />)}
</g>;

// ---------- satellite with the channel logo ----------
export const Satellite: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => {
  const panel = (dx: number) => <g transform={`translate(${dx} 0)`}>
    <rect x={-80} y={-30} width={160} height={60} rx={4} fill="#163A7A" stroke="#7FA8E8" strokeWidth={2} />
    {[-40, 0, 40].map(v => <line key={v} x1={v} y1={-30} x2={v} y2={30} stroke="#3E6CC0" strokeWidth={2} />)}
    <line x1={-80} y1={0} x2={80} y2={0} stroke="#3E6CC0" strokeWidth={2} />
    <rect x={-80} y={-30} width={160} height={22} fill="#FFFFFF" opacity={0.08} />
  </g>;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <defs><linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE29A" /><stop offset="0.5" stopColor="#D9A441" /><stop offset="1" stopColor="#8A5E1E" /></linearGradient></defs>
    <line x1={-200} y1={0} x2={200} y2={0} stroke="#9AA6C4" strokeWidth={6} />
    {panel(-150)}{panel(150)}
    <rect x={-48} y={-44} width={96} height={88} rx={10} fill="url(#foil)" />
    <path d="M -48 -10 L 48 -18 M -48 16 L 48 10" stroke="#B9862E" strokeWidth={2} opacity={0.6} />
    <rect x={-48} y={-44} width={96} height={88} rx={10} fill="none" stroke="#FFF1C8" strokeWidth={2} opacity={0.6} />
    <Logo x={0} y={0} size={58} bg={C.navy} />
    <line x1={0} y1={-44} x2={10} y2={-78} stroke="#C9D2E8" strokeWidth={4} />
    <ellipse cx={16} cy={-86} rx={26} ry={10} fill="#E6ECF8" transform="rotate(-20 16 -86)" />
  </g>;
};

// ---------- HUD counter card ----------
export const Counter: React.FC<{label: string; value: string; unit: string; sub: string; frac: number; alert: number}> = ({label, value, unit, sub, frac, alert}) => {
  const col = alert > 0.5 ? C.amber : C.cyan;
  return <g transform="translate(84 84)" fontFamily="Inter">
    <rect width={500} height={190} rx={22} fill="#0A1230" opacity={0.72} />
    <rect width={500} height={190} rx={22} fill="none" stroke={col} strokeOpacity={0.45 + 0.4 * alert} strokeWidth={2} />
    <text x={32} y={50} fontSize={20} fontWeight={700} letterSpacing={3.5} fill={col}>{label}</text>
    <text x={30} y={124} fontSize={74} fontWeight={900} fill={C.white}>{value}<tspan fontSize={34} fontWeight={700} fill="#AEB8D6" dx={10}>{unit}</tspan></text>
    <rect x={32} y={146} width={436} height={8} rx={4} fill="#FFFFFF" opacity={0.1} />
    <rect x={32} y={146} width={Math.max(8, 436 * frac)} height={8} rx={4} fill={col} />
    <text x={32} y={178} fontSize={17} fontWeight={500} fill="#8E9AC0">{sub}</text>
  </g>;
};

// ---------- subtitle line (long-form: one calm line, keyword in amber) ----------
export const Subtitle: React.FC<{parts: [string, boolean][]; opacity: number; pill?: boolean}> = ({parts, opacity, pill}) => {
  const w = parts.reduce((a, [s]) => a + s.length, 0) * 21.5 + 64;
  return <g opacity={opacity} fontFamily="Inter" fontSize={42} fontWeight={700}>
    {pill && <rect x={960 - w / 2} y={968} width={w} height={74} rx={37} fill="#0A1230" opacity={0.62} />}
    <text x={960} y={1022} textAnchor="middle" fill="#000" opacity={0.45} transform="translate(0 3)" filter="url(#subshadow)">{parts.map(([s], i) => <tspan key={i}>{s}</tspan>)}</text>
    <text x={960} y={1022} textAnchor="middle" fill={C.white}>{parts.map(([s, hi], i) => <tspan key={i} fill={hi ? C.amber : C.white}>{s}</tspan>)}</text>
    <defs><filter id="subshadow"><feGaussianBlur stdDeviation="4" /></filter></defs>
  </g>; };

// ---------- sun flare (light source, upper left) ----------
export const SunFlare: React.FC<{t: number}> = ({t}) => { const p = 1 + 0.03 * Math.sin(t * 2);
  return <g>
    <defs><radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFF8E6" /><stop offset="0.12" stopColor="#FFE6A8" stopOpacity="0.95" /><stop offset="0.35" stopColor="#FFB547" stopOpacity="0.28" /><stop offset="1" stopColor="#FFB547" stopOpacity="0" /></radialGradient></defs>
    <circle cx={-60} cy={-80} r={520 * p} fill="url(#sun)" />
  </g>; };
// ---------- foreground dust (depth) ----------
const DUST = (() => { const r = rng(41); return Array.from({length: 38}, () => ({x: r() * 2300 - 200, y: r() * 1080, z: r()})); })();
export const Dust: React.FC<{drift: number}> = ({drift}) => <g>
  <defs><filter id="bokeh"><feGaussianBlur stdDeviation="3" /></filter></defs>
  <g filter="url(#bokeh)">{DUST.map((d, i) => <circle key={i} cx={((d.x - drift * (1.6 + d.z)) % 2300 + 2300) % 2300 - 200} cy={d.y} r={2 + d.z * 5} fill="#CFE9FF" opacity={0.12 + d.z * 0.18} />)}</g>
</g>;
