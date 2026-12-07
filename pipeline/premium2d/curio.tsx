// "Curio" v2 — Curio.Create's host character for the long-form Premium 2D style.
// THE LOGO IS HIS HEAD: the amber open ring is his helmet shell (gap on the right), the cyan core became his glowing
// screen face (eyes + mouth on a dark glass screen), the amber spark floats in the gap as his antenna.
// Light comes from the upper left: every part has a base gradient, a shadow side, a rim highlight and small details.
import React from 'react';
import {C, Logo, clamp} from './premium';

export type CurioPose = {
  x: number; y: number; s: number;          // feet position, scale
  rot?: number; sx?: number; sy?: number;    // body tilt (deg), squash/stretch
  look?: [number, number];                   // face offset -1..1 (eyes slide on the screen)
  blink?: number;                            // 0 open .. 1 closed
  happy?: number;                            // 0..1 ^ ^ eyes
  wide?: number;                             // 0..1 shock (big round eyes)
  mouth?: 'smile' | 'o' | 'flat'; mouthOpen?: number;
  brow?: number;                             // -1 worried .. 1 raised (small light bars)
  armR?: number; armL?: number;              // arm angles (deg, 0 = down, + = up across the body, - = up and out)
  cup?: boolean; t?: number; ghost?: number; // ghost = opacity for afterimages
  walk?: number;                             // walk-cycle phase in radians (undefined = standing)
  helmet?: number;                           // 0..1 space bubble helmet + air tank (Planets series)
  frost?: number;                            // 0..1 frost on the helmet glass
};

const A = {a1: '#FFD27A', a2: '#FFB547', a3: '#D98A22', a4: '#A9651A'};          // amber ramp
const N = {n1: '#3550A8', n2: '#24387E', n3: '#18265A', n4: '#0F1940'};          // navy ramp
const glowC = '#7FF0FF';

const Defs: React.FC = () => <defs>
  <linearGradient id="cu-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={A.a1} /><stop offset="0.45" stopColor={A.a2} /><stop offset="1" stopColor={A.a4} /></linearGradient>
  <radialGradient id="cu-screen" cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#1A2A5C" /><stop offset="0.7" stopColor="#0B1230" /><stop offset="1" stopColor="#050916" /></radialGradient>
  <linearGradient id="cu-torso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={N.n1} /><stop offset="0.5" stopColor={N.n2} /><stop offset="1" stopColor={N.n4} /></linearGradient>
  <linearGradient id="cu-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4562C2" /><stop offset="1" stopColor="#2A3F8C" /></linearGradient>
  <linearGradient id="cu-amb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={A.a1} /><stop offset="1" stopColor={A.a3} /></linearGradient>
  <linearGradient id="cu-boot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#C9D3EA" /></linearGradient>
  <linearGradient id="cu-limb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={N.n1} /><stop offset="1" stopColor={N.n3} /></linearGradient>
  <filter id="cu-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" /></filter>
  <filter id="cu-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2" /></filter>
  <clipPath id="cu-screenclip"><circle cx={0} cy={-338} r={104} /></clipPath>
  <clipPath id="cu-torsoclip"><path d="M -60 -206 Q -68 -268 -92 -306 Q -92 -336 -44 -342 L 44 -342 Q 92 -336 92 -306 Q 68 -268 60 -206 Q 0 -198 -60 -206 Z" /></clipPath>
</defs>;

const arcPath = (r: number, a0: number, a1: number, cy = -338) => {
  const p = (a: number) => `${r * Math.cos(a * Math.PI / 180)} ${cy + r * Math.sin(a * Math.PI / 180)}`;
  const large = ((a1 - a0) % 360 + 360) % 360 > 180 ? 1 : 0;
  return `M ${p(a0)} A ${r} ${r} 0 ${large} 1 ${p(a1)}`;
};

export const Curio: React.FC<CurioPose> = (p) => {
  const {x, y, s, rot = 0, sx = 1, sy = 1, look = [0, 0], blink = 0, happy = 0, wide = 0, mouth = 'smile', mouthOpen = 0,
    brow = 0, armR = 10, armL = -12, cup = false, t = 0, ghost = 1, walk, helmet = 0, frost = 0} = p;
  const W = walk === undefined ? 0 : 1, ph = walk ?? 0;
  const legA = (side: number) => W * 26 * Math.sin(ph + (side > 0 ? Math.PI : 0)), bodyBob = W * Math.abs(Math.sin(ph)) * -8;
  const HY = -338;                                         // head centre
  const bob = Math.sin(t * 2.4) * 4;
  const fx = look[0] * 12, fy = look[1] * 10;              // face slides on the screen

  // ---------- screen face (drawn twice: blurred glow + crisp) ----------
  const face = (crisp: boolean) => {
    const col = crisp ? '#B8F7FF' : glowC;
    const eye = (ex: number) => {
      const cx = ex + fx, cy = HY - 12 + fy;
      if (happy > 0.5) return <path d={`M ${cx - 20} ${cy + 8} Q ${cx} ${cy - 18} ${cx + 20} ${cy + 8}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" />;
      if (wide > 0.3) return <g><circle cx={cx} cy={cy} r={22 + 6 * wide} fill="none" stroke={col} strokeWidth={8} /><circle cx={cx} cy={cy} r={6} fill={col} /></g>;
      const h = Math.max(5, 44 * clamp(1 - blink)); return <rect x={cx - 14} y={cy - h / 2} width={28} height={h} rx={14} fill={col} />;
    };
    const mx = fx * 0.8, my = HY + 46 + fy * 0.8;
    const m = mouth === 'o' ? <ellipse cx={mx} cy={my + 4} rx={11 + 7 * mouthOpen} ry={13 + 11 * mouthOpen} fill="none" stroke={col} strokeWidth={7} />
      : mouth === 'flat' ? <path d={`M ${mx - 16} ${my} L ${mx + 16} ${my}`} stroke={col} strokeWidth={7} strokeLinecap="round" />
      : <path d={`M ${mx - 24} ${my - 4} Q ${mx} ${my + 18 + 10 * mouthOpen} ${mx + 24} ${my - 4}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" />;
    const br = brow !== 0 && happy < 0.5 ? [-38, 38].map(ex => { const tilt = brow < 0 ? (ex < 0 ? 6 : -6) : 0; const by = HY - 52 + fy - brow * 6;
      return <path key={ex} d={`M ${ex + fx - 14} ${by + tilt} L ${ex + fx + 14} ${by - tilt}`} stroke={col} strokeWidth={6} strokeLinecap="round" opacity={0.85} />; }) : null;
    return <g filter={crisp ? undefined : 'url(#cu-glow)'}>{eye(-38)}{eye(38)}{m}{br}</g>;
  };

  // ---------- arms: shoulder -> elbow -> glove ----------
  const arm = (side: 1 | -1, ang: number, holding: boolean, front: boolean) => {
    const S: [number, number] = [side * 86, -318]; const L = 140; const a = ang * Math.PI / 180;
    const H: [number, number] = [S[0] - side * L * Math.sin(a), S[1] + L * Math.cos(a)];
    const mxp = (S[0] + H[0]) / 2, myp = (S[1] + H[1]) / 2; const dx = H[0] - S[0], dy = H[1] - S[1], dl = Math.hypot(dx, dy) || 1;
    const out = side * (ang < 0 ? -1 : 1);
    const E: [number, number] = [mxp + (-dy / dl) * 16 * out, myp + (dx / dl) * 22 * out];
    const gAng = Math.atan2(H[1] - E[1], H[0] - E[0]) * 180 / Math.PI - 90;
    return <g>
      <path d={`M ${S[0]} ${S[1]} L ${E[0]} ${E[1]}`} stroke={front ? N.n2 : N.n3} strokeWidth={28} strokeLinecap="round" />
      <path d={`M ${E[0]} ${E[1]} L ${H[0]} ${H[1]}`} stroke={front ? N.n1 : N.n2} strokeWidth={24} strokeLinecap="round" />
      <path d={`M ${S[0] - 6} ${S[1] + 2} L ${E[0] - 6} ${E[1]}`} stroke="#5E7FE0" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
      <circle cx={E[0]} cy={E[1]} r={14} fill="#5A6688" /><circle cx={E[0] - 4} cy={E[1] - 4} r={5} fill="#9AA6C8" opacity={0.7} />
      <g transform={`translate(${H[0]} ${H[1]}) rotate(${gAng})`}>
        <rect x={-17} y={-14} width={34} height={13} rx={5} fill="url(#cu-amb)" />
        <ellipse cx={0} cy={10} rx={20} ry={19} fill="url(#cu-boot)" />
        {[-11, 0, 11].map(fxp => <ellipse key={fxp} cx={fxp} cy={26} rx={6.5} ry={9} fill="url(#cu-boot)" />)}
        <ellipse cx={side * -17} cy={8} rx={7} ry={10} fill="#E3E9F6" transform={`rotate(${side * -30} ${side * -17} 8)`} />
        <path d="M -12 2 Q 0 -4 12 2" stroke="#AEB9D6" strokeWidth={2} fill="none" />
      </g>
      {holding && <g transform={`translate(${H[0]} ${H[1] - 12})`}>
        <path d="M -24 -58 L 24 -58 L 19 22 L -19 22 Z" fill="#FFFFFF" /><path d="M 10 -58 L 24 -58 L 19 22 L 7 22 Z" fill="#D7DEEE" />
        <rect x={-27} y={-70} width={54} height={14} rx={6} fill="url(#cu-amb)" />
        <rect x={-23} y={-36} width={46} height={30} fill={C.navy} /><Logo x={0} y={-21} size={26} />
        {[0, 1].map(k => <path key={k} d={`M ${-6 + k * 12} -78 q ${8 * Math.sin(t * 3 + k)} -14 0 -28 q ${-8 * Math.sin(t * 3 + k + 1)} -14 0 -28`}
          fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.45} />)}
      </g>}
      <ellipse cx={S[0]} cy={S[1] - 2} rx={30} ry={22} fill="url(#cu-amb)" />
      <ellipse cx={S[0] - 7} cy={S[1] - 9} rx={14} ry={6} fill="#FFF0C8" opacity={0.55} />
      <circle cx={S[0] + side * 12} cy={S[1] + 4} r={3.5} fill={A.a4} />
    </g>;
  };

  const leg = (lx: number) => <g>
    <rect x={lx - 20} y={-196} width={40} height={96} rx={17} fill="url(#cu-limb)" />
    <rect x={lx - 13} y={-190} width={8} height={80} rx={4} fill="#5E7FE0" opacity={0.3} />
    <rect x={lx - 17} y={-108} width={34} height={84} rx={14} fill={N.n2} />
    <circle cx={lx} cy={-106} r={17} fill="url(#cu-amb)" /><circle cx={lx - 5} cy={-111} r={6} fill="#FFF0C8" opacity={0.6} />
    <path d={`M ${lx - 26} -4 Q ${lx - 28} -30 ${lx - 10} -32 L ${lx + 14} -32 Q ${lx + 34} -28 ${lx + 34} -6 L ${lx + 34} 0 L ${lx - 26} 0 Z`} fill="url(#cu-boot)" />
    <rect x={lx - 27} y={-7} width={62} height={9} rx={4} fill={N.n3} />
    {[0, 1, 2, 3, 4].map(k => <rect key={k} x={lx - 22 + k * 12} y={-1} width={6} height={4} fill={N.n4} />)}
    <path d={`M ${lx - 8} -27 L ${lx + 16} -27`} stroke={C.cyan} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
  </g>;

  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * sx} ${s * sy})`} opacity={ghost}>
    <Defs />
    <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.2 * ghost} />
    {arm(-1, armL, false, false)}
    <g transform={`rotate(${legA(-1)} -30 -196)`}>{leg(-30)}</g><g transform={`rotate(${legA(1)} 30 -196)`}>{leg(30)}</g>
    <g transform={`translate(0 ${bodyBob})`}>
    {/* pelvis */}
    <path d="M -58 -214 L 58 -214 Q 60 -184 34 -176 L -34 -176 Q -60 -184 -58 -214 Z" fill={N.n3} />
    {/* backpack edges */}
    <rect x={-100} y={-330} width={20} height={92} rx={9} fill={N.n4} /><rect x={80} y={-330} width={20} height={92} rx={9} fill={N.n4} />
    {/* torso: broad chest, narrow waist */}
    <path d="M -60 -206 Q -68 -268 -92 -306 Q -92 -336 -44 -342 L 44 -342 Q 92 -336 92 -306 Q 68 -268 60 -206 Q 0 -198 -60 -206 Z" fill="url(#cu-torso)" />
    <g clipPath="url(#cu-torsoclip)">
      <ellipse cx={78} cy={-270} rx={40} ry={100} fill="#000" opacity={0.18} />
      <path d="M -86 -300 Q -86 -334 -20 -340" stroke="#6C8BEA" strokeWidth={6} fill="none" opacity={0.45} />
      <path d="M -40 -246 Q 0 -236 40 -246" stroke={N.n4} strokeWidth={3} fill="none" opacity={0.5} />
      <path d="M 0 -246 L 0 -214" stroke={N.n4} strokeWidth={3} opacity={0.4} />
    </g>
    {/* chest plate (two pecs) with the cyan core */}
    <path d="M -58 -326 Q -60 -286 -36 -270 Q -14 -262 0 -272 Q 14 -262 36 -270 Q 60 -286 58 -326 Q 0 -334 -58 -326 Z" fill="url(#cu-plate)" />
    <path d="M -54 -324 Q 0 -332 54 -324 L 52 -314 Q 0 -322 -52 -314 Z" fill="#FFFFFF" opacity={0.14} />
    <circle cx={0} cy={-298} r={24} fill={C.cyan} opacity={0.22} filter="url(#cu-glow)" />
    <circle cx={0} cy={-298} r={15} fill={N.n4} /><circle cx={0} cy={-298} r={10} fill={C.cyan} /><circle cx={-3} cy={-301} r={3.5} fill="#E6FDFF" />
    <text x={-40} y={-280} fontFamily="Inter" fontWeight={800} fontSize={10} fill="#8FA6EA" opacity={0.8}>C-01</text>
    {/* belt with logo buckle */}
    <rect x={-64} y={-222} width={128} height={20} rx={9} fill="url(#cu-amb)" />
    <rect x={-64} y={-222} width={128} height={5} rx={3} fill="#FFF0C8" opacity={0.45} />
    <rect x={-18} y={-226} width={36} height={28} rx={7} fill={N.n4} /><Logo x={0} y={-212} size={22} />
    {/* neck */}
    <rect x={-18} y={-372} width={36} height={36} rx={8} fill="#4A5578" /><rect x={-18} y={-372} width={9} height={36} rx={4} fill="#7280A8" opacity={0.5} />
    {[-362, -352, -344].map(ny => <line key={ny} x1={-18} y1={ny} x2={18} y2={ny} stroke="#2E3756" strokeWidth={2} />)}
    {/* ===== HEAD = THE LOGO ===== */}
    <g transform={`translate(0 ${-462 + bob * 0.4}) scale(0.8) translate(0 ${-HY})`}>
      <circle cx={0} cy={HY} r={108} fill="#0A1028" />
      <circle cx={0} cy={HY} r={104} fill="url(#cu-screen)" />
      <g clipPath="url(#cu-screenclip)">
        {Array.from({length: 34}).map((_, i) => <line key={i} x1={-110} y1={HY - 104 + i * 6.2} x2={110} y2={HY - 104 + i * 6.2} stroke={C.cyan} strokeWidth={1} opacity={0.05} />)}
        <circle cx={fx} cy={HY + fy} r={70} fill={C.cyan} opacity={0.07} filter="url(#cu-glow)" />
        {face(false)}{face(true)}
        {[-62, 62].map(cxk => <ellipse key={cxk} cx={cxk + fx} cy={HY + 24 + fy} rx={16} ry={9} fill="#FF8FB1" opacity={happy > 0.5 ? 0.45 : 0.22} filter="url(#cu-soft)" />)}
        <path d={`M -110 ${HY - 40} L -40 ${HY - 110} L -10 ${HY - 110} L -110 ${HY - 10} Z`} fill="#FFFFFF" opacity={0.07} />
        <path d={`M -110 ${HY + 5} L 5 ${HY - 110} L 15 ${HY - 110} L -110 ${HY + 15} Z`} fill="#FFFFFF" opacity={0.05} />
      </g>
      <path d={arcPath(127, 40, 320)} fill="none" stroke={A.a4} strokeWidth={50} strokeLinecap="round" transform="translate(3 4)" opacity={0.55} />
      <path d={arcPath(127, 40, 320)} fill="none" stroke="url(#cu-ring)" strokeWidth={46} strokeLinecap="round" />
      <path d={arcPath(106, 48, 312)} fill="none" stroke={A.a4} strokeWidth={5} opacity={0.7} />
      <path d={arcPath(147, 150, 255)} fill="none" stroke="#FFE7B0" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
      <path d={arcPath(127, 165, 225)} fill="none" stroke="#FFF4D6" strokeWidth={8} strokeLinecap="round" opacity={0.45} />
      <path d={arcPath(106, 90, 140)} fill="none" stroke={glowC} strokeWidth={4} opacity={0.35} filter="url(#cu-soft)" />
      {[75, 135, 225, 285].map(d => { const rx = 127 * Math.cos(d * Math.PI / 180), ry = HY + 127 * Math.sin(d * Math.PI / 180);
        return <g key={d}><circle cx={rx} cy={ry} r={6} fill={A.a3} /><circle cx={rx - 1.5} cy={ry - 1.5} r={2.5} fill="#FFF0C8" /></g>; })}
      {[180, 270].map(d => { const a = d * Math.PI / 180;
        return <line key={d} x1={104 * Math.cos(a)} y1={HY + 104 * Math.sin(a)} x2={150 * Math.cos(a)} y2={HY + 150 * Math.sin(a)} stroke={A.a4} strokeWidth={3} opacity={0.55} />; })}
      {[40, 320].map(d => { const a = d * Math.PI / 180; return <circle key={d} cx={127 * Math.cos(a)} cy={HY + 127 * Math.sin(a)} r={12} fill={A.a3} opacity={0.8} />; })}
      <g transform={`translate(${176} ${HY + bob * 1.5}) rotate(${Math.sin(t * 1.5) * 12})`}>
        <circle r={34} fill={A.a2} opacity={0.18} filter="url(#cu-glow)" />
        <polygon points="0,-30 6,-6 30,0 6,6 0,30 -6,6 -30,0 -6,-6" fill="url(#cu-ring)" />
        <polygon points="0,-30 6,-6 0,0 -6,-6" fill="#FFF1C8" opacity={0.7} />
        <circle r={5} fill="#FFF8E6" />
      </g>
    </g>
    {arm(1, armR, cup, true)}
    {helmet > 0 && <g opacity={helmet}>
      <rect x={-64} y={-330} width={128} height={110} rx={20} fill="#C9D3EA" opacity={0} />
      <ellipse cx={0} cy={-462} rx={150} ry={150} fill="#BFEFFF" opacity={0.10} />
      <ellipse cx={0} cy={-462} rx={150} ry={150} fill="none" stroke="#E6FBFF" strokeWidth={5} opacity={0.7} />
      <path d="M -110 -540 A 150 150 0 0 1 -20 -606" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
      <ellipse cx={0} cy={-318} rx={70} ry={14} fill="#9AA6C4" />
      {frost > 0 && <g opacity={frost}>{Array.from({length: 14}).map((_, i) => { const a = i / 14 * Math.PI * 2; return <path key={i} d={`M ${Math.cos(a) * 150} ${-462 + Math.sin(a) * 150} L ${Math.cos(a) * (150 - 30 - (i % 3) * 14)} ${-462 + Math.sin(a) * (150 - 30 - (i % 3) * 14)}`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.85} />; })}
        <ellipse cx={0} cy={-462} rx={150} ry={150} fill="#E8F6FF" opacity={0.25} /></g>}
    </g>}
    </g>
  </g>;
};
