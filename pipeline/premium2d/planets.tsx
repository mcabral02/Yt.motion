// Planets series kit (Premium 2D): stylized planets, a two-row survival counter, a gauge, title cards.
import React from 'react';
import {C, clamp, smooth, easeOut, ramp, rng} from './premium';

export type PKind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
const PAL: Record<PKind, [string, string, string]> = {
  mercury: ['#C9C3BC', '#8E8780', '#5B5550'], venus: ['#F6DFA0', '#E2B45C', '#A8742E'], earth: ['#5FB4EE', '#2C8BD6', '#14497F'],
  mars: ['#F08A5D', '#C8553D', '#7E2E22'], jupiter: ['#F3D9B1', '#D9A066', '#9C6338'], saturn: ['#F7E6B5', '#E0C27A', '#A88A48'],
  uranus: ['#C9F3F2', '#86D9DC', '#4A9DA8'], neptune: ['#7FA8FF', '#3D63D9', '#1F2F8F'],
};
// One planet, lit from the upper left. id makes gradient ids unique per instance.
export const Planet: React.FC<{kind: PKind; x: number; y: number; r: number; id: string; spin?: number; opacity?: number}> = ({kind, x, y, r, id, spin = 0, opacity = 1}) => {
  const [a, b, c] = PAL[kind]; const R = rng(kind.length * 7);
  const bands = kind === 'jupiter' || kind === 'saturn' || kind === 'neptune' || kind === 'venus';
  return <g opacity={opacity}>
    <defs>
      <radialGradient id={`pg-${id}`} cx="35%" cy="32%" r="80%"><stop offset="0" stopColor={a} /><stop offset="0.55" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>
      <radialGradient id={`ps-${id}`} cx="80%" cy="80%" r="75%"><stop offset="0" stopColor="#050916" stopOpacity="0.75" /><stop offset="0.6" stopColor="#050916" stopOpacity="0.15" /><stop offset="1" stopColor="#050916" stopOpacity="0" /></radialGradient>
      <clipPath id={`pc-${id}`}><circle cx={x} cy={y} r={r} /></clipPath>
    </defs>
    {kind === 'saturn' && <ellipse cx={x} cy={y} rx={r * 2.1} ry={r * 0.42} fill="none" stroke="#D9C38E" strokeWidth={r * 0.16} opacity={0.55} transform={`rotate(-12 ${x} ${y})`} />}
    <circle cx={x} cy={y} r={r * 1.08} fill={a} opacity={kind === 'mercury' ? 0 : 0.12} />
    <circle cx={x} cy={y} r={r} fill={`url(#pg-${id})`} />
    <g clipPath={`url(#pc-${id})`}>
      {bands && Array.from({length: 7}).map((_, i) => <rect key={i} x={x - r * 1.2 + ((spin * r * 0.02) % (r * 0.2))} y={y - r + (i + 0.3) * r * 0.28} width={r * 2.6} height={r * (0.06 + R() * 0.08)} fill={i % 2 ? c : a} opacity={kind === 'venus' ? 0.18 : 0.32} />)}
      {kind === 'jupiter' && <ellipse cx={x + r * 0.35} cy={y + r * 0.35} rx={r * 0.2} ry={r * 0.11} fill="#C0583A" opacity={0.8} />}
      {(kind === 'mercury' || kind === 'mars') && Array.from({length: 11}).map((_, i) => { const px = x + (R() - 0.5) * r * 1.6, py = y + (R() - 0.5) * r * 1.6, cr = r * (0.05 + R() * 0.1);
        return <g key={i}><circle cx={px} cy={py} r={cr} fill={c} opacity={0.5} /><circle cx={px - cr * 0.2} cy={py - cr * 0.2} r={cr * 0.7} fill={b} opacity={0.6} /></g>; })}
      {kind === 'mars' && <ellipse cx={x} cy={y - r * 0.92} rx={r * 0.35} ry={r * 0.12} fill="#FFFFFF" opacity={0.85} />}
      {kind === 'earth' && [[-0.3, -0.2, 0.35], [0.35, 0.25, 0.28], [0.1, -0.5, 0.18]].map(([dx, dy, rr], i) => <ellipse key={i} cx={x + dx * r} cy={y + dy * r} rx={rr * r} ry={rr * r * 0.7} fill="#4CB774" />)}
      <circle cx={x} cy={y} r={r} fill={`url(#ps-${id})`} />
    </g>
    {kind === 'saturn' && <ellipse cx={x} cy={y} rx={r * 2.1} ry={r * 0.42} fill="none" stroke="#E9D7A6" strokeWidth={r * 0.16} opacity={0.85} transform={`rotate(-12 ${x} ${y})`} strokeDasharray={`${r * 6.6} ${r * 20}`} strokeDashoffset={-r * 0.2} />}
    <circle cx={x} cy={y} r={r - 2} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={3} strokeDasharray={`${r * 2.2} ${r * 9}`} transform={`rotate(160 ${x} ${y})`} />
  </g>;
};

// The Sun, partly off-screen. size = core radius.
export const Sun: React.FC<{x: number; y: number; size: number; t: number}> = ({x, y, size, t}) => <g>
  <defs><radialGradient id="sunCore"><stop offset="0" stopColor="#FFFDF2" /><stop offset="0.25" stopColor="#FFF0B8" /><stop offset="0.5" stopColor="#FFC85A" stopOpacity="0.85" /><stop offset="1" stopColor="#FF9A3C" stopOpacity="0" /></radialGradient></defs>
  <circle cx={x} cy={y} r={size * 3.2 * (1 + 0.02 * Math.sin(t * 2))} fill="url(#sunCore)" />
  <circle cx={x} cy={y} r={size} fill="#FFF8E0" />
</g>;

// Survival counter: TIME SURVIVED (hh:mm:ss) + temperature. alert 0..1 turns it amber/red.
export const fmtTime = (sec: number) => { const s = Math.max(0, Math.floor(sec)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
  return [h, m, ss].map(v => String(v).padStart(2, '0')).join(':'); };
export const SurvivalCard: React.FC<{time: number; temp: number | null; alert?: number; opacity?: number; ok?: boolean}> = ({time, temp, alert = 0, opacity = 1, ok}) => {
  const col = ok ? '#5BE38A' : alert > 0.5 ? '#FF6A4D' : C.cyan;
  return <g transform="translate(70 64)" fontFamily="Inter" opacity={opacity}>
    <rect width={430} height={176} rx={22} fill="#0A1230" opacity={0.78} />
    <rect width={430} height={176} rx={22} fill="none" stroke={col} strokeOpacity={0.6} strokeWidth={2.5} />
    <text x={28} y={44} fontSize={19} fontWeight={700} letterSpacing={3.5} fill={col}>TIME SURVIVED</text>
    <text x={26} y={108} fontSize={66} fontWeight={900} fill={C.white} letterSpacing={1}>{fmtTime(time)}</text>
    {temp !== null && <g><text x={28} y={150} fontSize={19} fontWeight={700} letterSpacing={3} fill="#8E9AC0">TEMP</text>
      <text x={98} y={151} fontSize={26} fontWeight={900} fill={temp > 100 ? '#FF8A4D' : temp < -50 ? '#8FD8FF' : C.white}>{`${temp > 0 ? '+' : ''}${Math.round(temp)} °C`}</text></g>}
    {ok && <path d="M 370 112 l 16 18 l 30 -40" fill="none" stroke="#5BE38A" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
  </g>;
};

// Chapter title card ("1 · MERCURY")
export const ChapterCard: React.FC<{n: string; name: string; p: number}> = ({n, name, p}) => {
  const o = clamp(p * 4) * clamp((1 - p) * 4); const dy = (1 - easeOut(clamp(p * 3))) * 30;
  return <g opacity={o} fontFamily="Inter" transform={`translate(0 ${dy})`}>
    <text x={960} y={470} textAnchor="middle" fontSize={34} fontWeight={800} letterSpacing={10} fill={C.amber}>{n}</text>
    <text x={960} y={560} textAnchor="middle" fontSize={110} fontWeight={900} letterSpacing={6} fill={C.white}>{name}</text>
    <rect x={960 - 160 * easeOut(clamp(p * 3))} y={590} width={320 * easeOut(clamp(p * 3))} height={6} rx={3} fill={C.cyan} />
  </g>;
};

// Round air gauge (24 h of air)
export const AirGauge: React.FC<{x: number; y: number; r: number; frac: number; label: string}> = ({x, y, r, frac, label}) => {
  const a0 = Math.PI * 0.75, a1 = a0 + Math.PI * 1.5 * clamp(frac); const P = (a: number, rr: number) => `${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`;
  return <g fontFamily="Inter">
    <circle cx={x} cy={y} r={r * 1.12} fill="#0A1230" />
    <circle cx={x} cy={y} r={r * 1.12} fill="none" stroke="#3A4A80" strokeWidth={6} />
    <path d={`M ${P(a0, r)} A ${r} ${r} 0 1 1 ${P(Math.PI * 2.25, r)}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.1} strokeWidth={r * 0.14} strokeLinecap="round" />
    <path d={`M ${P(a0, r)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${P(a1, r)}`} fill="none" stroke={C.cyan} strokeWidth={r * 0.14} strokeLinecap="round" />
    <text x={x} y={y + r * 0.12} textAnchor="middle" fontSize={r * 0.34} fontWeight={900} fill={C.white}>{label}</text>
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontSize={r * 0.12} fontWeight={700} letterSpacing={4} fill={C.cyan}>AIR LEFT</text>
  </g>;
};

// Mercury surface: cratered ground in layers. heat 0..1 tints it orange-hot, cold 0..1 tints it icy blue.
export const MercuryGround: React.FC<{drift: number; heat?: number; cold?: number; horizon?: number}> = ({drift, heat = 0, cold = 0, horizon = 760}) => {
  const R = rng(99); const layer = (y0: number, amp: number, col: string, k: number, n: number) => {
    let d = `M -200 1200 L -200 ${y0}`; for (let i = 0; i <= 24; i++) { const x = -200 + i * 100; d += ` L ${x - ((drift * k) % 100)} ${y0 + Math.sin(i * 1.7 + n) * amp}`; } return <path d={d + ' L 2200 1200 Z'} fill={col} />; };
  const mix = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',')})`;
  const g1 = mix(mix2([120, 114, 108], [190, 110, 70], heat), [70, 95, 140], cold), g2 = mix(mix2([92, 86, 82], [160, 80, 50], heat), [50, 72, 115], cold), g3 = mix(mix2([70, 66, 63], [120, 55, 35], heat), [35, 52, 92], cold);
  function mix2(a: number[], b: number[], u: number) { return a.map((v, i) => Math.round(v + (b[i] - v) * u)); }
  return <g>
    {layer(horizon, 14, g1, 0.25, 0)}
    {layer(horizon + 70, 20, g2, 0.55, 2)}
    {Array.from({length: 14}).map((_, i) => { const cx = ((R() * 2400 - drift * 0.9) % 2400 + 2400) % 2400 - 200, cy = horizon + 140 + R() * 220, rx = 40 + R() * 110;
      return <g key={i}><ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.22} fill={g3} /><ellipse cx={cx + rx * 0.08} cy={cy - rx * 0.03} rx={rx * 0.8} ry={rx * 0.15} fill={g2} /></g>; })}
    {layer(horizon + 300, 26, g3, 1.2, 4)}
  </g>;
};
