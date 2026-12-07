import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Logo, Counter, Subtitle, clamp, smooth, easeOut, ramp, rng} from './premium';
import {Curio} from './curio';

// Sample 2: "What if Earth stopped spinning?" — close-up with the host character Curio, on the equator.
// 5 s, 1920x1080, 30 fps.
const GROUND = 860;
const BLD = (() => { const r = rng(5); const cols = ['#F28B6B', '#5CC2B4', '#F4D58D', '#E98AA4', '#7FB2E8', '#F6B26B'];
  let x = -200; const out: any[] = []; while (x < 2400) { const w = 170 + r() * 150, h = 260 + r() * 300;
    out.push({x, w, h, c: cols[out.length % cols.length], win: Math.floor(2 + r() * 2), bal: r() > 0.5}); x += w + 6; } return out; })();
const LEAVES = (() => { const r = rng(9); return Array.from({length: 26}, () => ({x: r() * 1900, y: 650 + r() * 300, rot: r() * 360, s: 0.6 + r() * 0.8, c: r() > 0.5 ? '#3E9A58' : '#E3A94A'})); })();
const LINES = (() => { const r = rng(13); return Array.from({length: 40}, () => ({y: r() * 1080, len: 200 + r() * 600, sp: 1 + r(), ph: r()})); })();

const Street: React.FC<{t: number; shake: number; dof: number}> = ({t, shake, dof}) => <g>
  <defs>
    <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5CB6E8" /><stop offset="0.6" stopColor="#A8DDF0" /><stop offset="1" stopColor="#FFE2C2" /></linearGradient>
    <filter id="dof1"><feGaussianBlur stdDeviation={2 + 3 * dof} /></filter>
    <filter id="dof2"><feGaussianBlur stdDeviation={0.3 + 2 * dof} /></filter>
    <radialGradient id="sunG"><stop offset="0" stopColor="#FFF6DA" /><stop offset="0.3" stopColor="#FFE9A8" stopOpacity="0.6" /><stop offset="1" stopColor="#FFE9A8" stopOpacity="0" /></radialGradient>
  </defs>
  <rect x={-300} y={-300} width={2520} height={1700} fill="url(#sky2)" />
  <circle cx={1540} cy={200} r={300} fill="url(#sunG)" />
  <g filter="url(#dof1)">
    {/* Andes */}
    <path d="M -300 640 L 80 330 L 300 470 L 560 260 L 820 480 L 1060 300 L 1340 500 L 1600 280 L 1900 460 L 2220 340 L 2220 760 L -300 760 Z" fill="#7FA9C8" />
    <path d="M 560 260 L 620 310 L 590 330 L 540 300 Z M 1600 280 L 1660 330 L 1620 345 L 1570 315 Z" fill="#EAF4FB" />
    <path d="M -300 700 L 200 520 L 480 640 L 900 500 L 1250 650 L 1700 520 L 2220 640 L 2220 800 L -300 800 Z" fill="#6E9A9E" />
  </g>
  <g filter="url(#dof2)">
    {BLD.map((b, i) => <g key={i}>
      <rect x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill={b.c} />
      <rect x={b.x} y={GROUND - b.h} width={b.w} height={18} fill="#FFFFFF" opacity={0.25} />
      <rect x={b.x + b.w - 22} y={GROUND - b.h} width={22} height={b.h} fill="#000" opacity={0.08} />
      {Array.from({length: Math.floor((b.h - 60) / 90)}).map((_, r) => Array.from({length: b.win}).map((_, c) => {
        const ww = (b.w - 40) / b.win - 18; const wx = b.x + 22 + c * ((b.w - 40) / b.win), wy = GROUND - b.h + 44 + r * 90;
        return <g key={`${r}-${c}`}><rect x={wx} y={wy} width={ww} height={52} rx={6} fill="#2B4A6E" opacity={0.75} />
          <rect x={wx} y={wy} width={ww} height={14} rx={4} fill="#BFE6FF" opacity={0.35} />
          {b.bal && r % 2 === 1 && <rect x={wx - 6} y={wy + 52} width={ww + 12} height={8} rx={3} fill="#FFFFFF" opacity={0.7} />}</g>; }))}
    </g>)}
    {/* billboard with the logo */}
    <g transform="translate(1270 300)"><rect x={-10} y={120} width={14} height={160} fill="#55607E" /><rect x={-130} y={0} width={250} height={130} rx={12} fill={C.navy} />
      <Logo x={-70} y={65} size={80} /><text x={-20} y={60} fontFamily="Inter" fontWeight={900} fontSize={30} fill={C.white}>Curio</text>
      <text x={-20} y={94} fontFamily="Inter" fontWeight={900} fontSize={30} fill={C.amber}>.Create</text></g>
  </g>
  {/* palm tree + street lamp (attached to the ground: they only shake) */}
  <g transform={`translate(${shake * 0.6} 0) rotate(${shake * 0.4} 260 ${GROUND})`}>
    <path d={`M 260 ${GROUND} Q 240 640 290 470`} fill="none" stroke="#9A6B43" strokeWidth={34} strokeLinecap="round" />
    {[-150, -100, -40, 20, 70, 130].map((a, i) => <path key={i} d={`M 290 470 q ${Math.cos(a * Math.PI / 180) * 110} ${Math.sin(a * Math.PI / 180) * 70 - 40} ${Math.cos(a * Math.PI / 180) * 210} ${Math.sin(a * Math.PI / 180) * 120 + 30}`}
      fill="none" stroke={i % 2 ? '#3E9A58' : '#2F7F49'} strokeWidth={36} strokeLinecap="round" />)}
  </g>
  {/* sidewalk + road */}
  <rect x={-300} y={GROUND} width={2520} height={400} fill="#D9C7B2" />
  <rect x={-300} y={GROUND} width={2520} height={14} fill="#B9A58E" />
  {Array.from({length: 14}).map((_, i) => <line key={i} x1={-300 + i * 190} y1={GROUND} x2={-300 + i * 190 - 120} y2={1080} stroke="#C4B19B" strokeWidth={4} />)}
  {/* the equator line */}
  <rect x={-300} y={GROUND + 70} width={2520} height={20} fill="#F2C230" />
  <text x={420} y={GROUND + 140} fontFamily="Inter" fontWeight={900} fontSize={34} fill="#C9A021" opacity={0.85} letterSpacing={6}>EQUATOR · 0°00′00″</text>
  {/* signpost */}
  <g transform={`translate(1500 0) rotate(${shake * 1.4 * Math.sin(t * 30)} 0 ${GROUND})`}>
    <rect x={-6} y={GROUND - 300} width={12} height={300} fill="#6B7896" />
    <rect x={-120} y={GROUND - 330} width={240} height={70} rx={10} fill="#2F6F4F" stroke="#FFFFFF" strokeWidth={5} />
    <text x={0} y={GROUND - 284} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#FFFFFF">LATITUDE 0°</text>
  </g>
</g>;

export const Sample2: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const STOP = 2.3, GO = 2.55;
  const after = Math.max(0, t - STOP), fly = Math.max(0, t - GO);
  const shake = after > 0 ? 18 * Math.exp(-after * 3.5) * Math.sin(after * 60) : 0;
  // camera: starts on Curio's face, pulls back at the stop to show the launch
  const zoom = 1.55 - 0.5 * smooth(ramp(t, 2.35, 2.9)) + 0.02 * t;
  const camX = 860 + 160 * smooth(ramp(t, 2.35, 2.9)), camY = 450 + 190 * smooth(ramp(t, 2.35, 2.9));
  // Curio's acting
  const sip = smooth(ramp(t, 0.5, 0.85)) * (1 - smooth(ramp(t, 1.3, 1.65)));
  const blink = t > 1.95 && t < 2.07 ? 1 : 0;
  const wide = easeOut(ramp(t, STOP, STOP + 0.12));
  const X0 = 860, a = 15000;
  const cx = (tt: number) => X0 + (tt > GO ? 0.5 * a * Math.pow(tt - GO, 2) : 0) - (tt > STOP && tt < GO ? 18 * smooth(ramp(tt, STOP, GO)) : 0);
  const v = fly > 0 ? a * fly : 0;
  const stretch = 1 + Math.min(0.55, v / 9000);
  const pose = (tt: number, ghost = 1) => <Curio x={cx(tt)} y={GROUND + 5} s={1.0} t={tt} ghost={ghost}
    sx={stretch} sy={1 / Math.sqrt(stretch)} rot={tt > STOP ? (tt > GO ? 12 : -6 * smooth(ramp(tt, STOP, GO))) : Math.sin(tt * 2.2) * 1.2}
    look={tt > STOP ? [0, -0.2] : [sip > 0.5 ? 0 : -0.25 + 0.5 * smooth(ramp(tt, 1.7, 2.0)), sip > 0.5 ? 0.3 : 0.1]}
    blink={blink} happy={sip > 0.6 ? 1 : 0} wide={wide} brow={tt > STOP ? 1 : 0.1}
    mouth={tt > STOP ? 'o' : sip > 0.6 ? 'flat' : 'smile'} mouthOpen={tt > STOP ? 0.6 + 0.4 * Math.sin(tt * 20) : 0}
    armR={tt > STOP ? -125 + 18 * Math.sin(tt * 18) : 8 + 137 * sip} armL={tt > STOP ? -120 + 15 * Math.cos(tt * 17) : -10 + 3 * Math.sin(tt * 2)} cup />;
  const wind = ramp(after, 0, 0.3);
  const counterVal = t < STOP ? 0 : Math.round(1670 * easeOut(ramp(after, 0, 0.35)));
  const flash = after > 0 ? Math.exp(-after * 10) : 0;
  return <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={`translate(${960 + shake} ${540 + shake * 0.5}) scale(${zoom}) translate(${-camX} ${-camY})`}>
      <Street t={t} shake={shake} dof={clamp((zoom - 1) / 0.55)} />
      {/* leaves and papers fly east with everything loose */}
      {LEAVES.map((l, i) => { const lx = l.x + (fly > 0 ? 0.5 * a * 0.7 * Math.pow(fly, 2) * (0.6 + (i % 5) * 0.1) : 0);
        return <ellipse key={i} cx={lx} cy={l.y + Math.sin(t * 2 + i) * 4} rx={14 * l.s * (1 + wind)} ry={6 * l.s} fill={l.c}
          transform={`rotate(${l.rot + t * 30} ${lx} ${l.y})`} opacity={0.9} />; })}
      {fly > 0 && [0.06, 0.04, 0.02].map((d, k) => pose(t - d, 0.12 + k * 0.08))}
      {pose(t)}
    </g>
    {/* speed lines while everything loose rushes east */}
    {wind > 0 && LINES.map((l, i) => { const xx = ((t * 2600 * l.sp + l.ph * 2400) % 2400) - 300;
      return <line key={i} x1={xx} y1={l.y} x2={xx - l.len} y2={l.y} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.35 * wind * (1 - ramp(t, 4.2, 5))} />; })}
    <rect width={1920} height={1080} fill="#FFFFFF" opacity={0.4 * flash} />
    <Counter label="YOUR SPEED vs THE GROUND" value={counterVal.toLocaleString('en-US')} unit="km/h"
      sub={t < STOP ? 'you, the air, the ground: all spinning together' : "the ground stopped. you didn't."} frac={Math.max(0.02, counterVal / 1670)} alert={t < STOP ? 0 : 1} />
    <Subtitle opacity={ramp(t, 0.15, 0.4) * (1 - ramp(t, 2.1, 2.3))} pill parts={[["At the equator, you're spinning at ", false], ['1,670 km/h', true], ['.', false]]} />
    <Subtitle opacity={ramp(t, 2.6, 2.85)} pill parts={[['If the ground stopped… ', false], ["you wouldn't", true], ['.', false]]} />
  </svg>;
};
