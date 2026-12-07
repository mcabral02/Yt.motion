// "What If You Tried to Survive 24 Hours on Every Planet?" — cold open + chapter 1 (Mercury). 1920x1080, 30 fps.
// Timing: estimated from the script (2.55 words/s) until the ElevenLabs narration exists (Dec 15); then replace LINES' times from alignment.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Space, Dust, Logo, Subtitle, clamp, smooth, easeOut, ramp, rng} from './premium';
import {Curio} from './curio';
import {Planet, Sun, SurvivalCard, ChapterCard, AirGauge, MercuryGround, PKind} from './planets';

const TEASER = 2.6;
const SCRIPT = [
  'You have one spacesuit.', 'Twenty-four hours of air.', 'And eight planets.', 'Your mission: survive one full day on any of them.',
  "Sounds easy? On most of them, you won't last a minute.", "This is Curio. He's going to do it… so you don't have to.", "Let's start the clock.",
  'First stop: Mercury, the closest planet to the Sun.', 'No air at all.', 'In sunlight, the ground hits 430 degrees.', "That's hot enough to melt lead.",
  'Step into the shadows, and it drops to minus 180.', "So you're dead either way… right? Not quite.",
  'Mercury spins so slowly that one sunrise to the next takes 176 Earth days.',
  'That means the line between day and night crawls across the ground at about 3.6 kilometers per hour.', 'Walking speed.', 'So you walk.',
  'You stay in the twilight, not too hot, not too cold, for 24 hours straight.', "That's 86 kilometers.", 'Planet one: survived.',
  'And honestly? It only gets worse from here.'];
const HOT = /(\d[\d,.]*|minus|one full day|mission|Curio|Mercury|survived|walk|lead|twilight)/i;
export const LINES = (() => { let t = TEASER; return SCRIPT.map((s) => { const d = Math.max(1.1, s.split(/\s+/).length / 2.55); const a = t; t += d + 0.38; return {s, a, b: a + d}; }); })();
export const CH01_DUR = LINES[LINES.length - 1].b + 1.8;
const S0 = (i: number) => LINES[i].a, S1 = (i: number) => LINES[i].b, MID = (i: number, f = 0.5) => S0(i) + (S1(i) - S0(i)) * f;
const lineAt = (t: number) => { for (let i = LINES.length - 1; i >= 0; i--) if (t >= LINES[i].a - 0.05) return i; return -1; };
const PLANETS: PKind[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

const chunks = (s: string) => { const out: string[] = []; let cur = ''; for (const w of s.split(' ')) { if ((cur + ' ' + w).trim().length > 44 && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); return out; };
const chunkAt = (s: string, p: number) => { const cs = chunks(s); const tot = cs.reduce((a, c) => a + c.length, 0); let acc = 0; for (const c of cs) { acc += c.length; if (p * tot <= acc) return c; } return cs[cs.length - 1]; };
const words = (s: string): [string, boolean][] => s.split(/(\s+)/).map((w) => [w, HOT.test(w)]);
const cam = (t: number, a: number, b: number, z0: number, z1: number) => { const u = smooth(ramp(t, a, b)); return z0 + (z1 - z0) * u; };

export const Ch01: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const li = lineAt(t);
  const drift = t * 16; let scene: React.ReactNode = null; let card: React.ReactNode = null; let bright = false;
  // ---------- teaser: Venus, boots hiss and glow, smash cut ----------
  if (t < TEASER) {
    const g = ramp(t, 0.3, 2.2);
    scene = <g>
      <rect width={1920} height={1080} fill="#E0A24A" /><rect width={1920} height={560} fill="#F2C474" opacity={0.7} />
      <path d="M -50 760 Q 480 700 960 740 T 1970 720 L 1970 1100 L -50 1100 Z" fill="#B8742E" />
      <g transform={`translate(960 ${1020 + 520 * smooth(ramp(t, 1.0, 1.5))}) scale(2.2)`}><Curio x={0} y={0} s={1} t={t} wide={easeOut(ramp(t, 1.2, 1.5))} mouth={t > 1.3 ? 'o' : 'flat'} mouthOpen={0.5} helmet={1} look={[0, 0.6]} /></g>
      {Array.from({length: 18}).map((_, i) => { const x = 820 + (i * 37) % 290, y = 1000 - ((t * 140 + i * 47) % 260); return <circle key={i} cx={x} cy={y} r={10 + (i % 4) * 5} fill="#FFFFFF" opacity={0.25 * g} />; })}
      <ellipse cx={960} cy={1015 + 520 * smooth(ramp(t, 1.0, 1.5))} rx={260} ry={40} fill="#FF5A1F" opacity={0.6 * g} filter="url(#bokeh)" />
      <rect width={1920} height={1080} fill="#000" opacity={t > TEASER - 0.12 ? 1 : 0} />
    </g>;
  }
  // ---------- cold open ----------
  else if (li <= 6) {
    const sky = <><Space t={t} drift={drift} /></>;
    if (li <= 0) { // the spacesuit: helmet drops onto Curio under a spotlight
      const h = easeOut(ramp(t, S0(0) + 0.2, S0(0) + 0.9)); const z = cam(t, S0(0), S1(0) + 0.4, 1.15, 1.25);
      scene = <g>{sky}<g transform={`translate(960 600) scale(${z}) translate(-960 -600)`}>
        <ellipse cx={960} cy={940} rx={360} ry={60} fill={C.cyan} opacity={0.15} /><path d="M 760 -50 L 1160 -50 L 1300 960 L 620 960 Z" fill="#FFFFFF" opacity={0.05} />
        <Curio x={960} y={940} s={0.95} t={t} helmet={1} look={[0, -0.3 * (1 - h)]} happy={h > 0.98 ? 1 : 0} />
        {h < 1 && <ellipse cx={960} cy={940 - 0.95 * 462 - (1 - h) * 500} rx={0.95 * 150} ry={0.95 * 150} fill="none" stroke="#E6FBFF" strokeWidth={5} opacity={0.7} />}
      </g></g>;
    } else if (li === 1) { // 24 hours of air
      const frac = 1; scene = <g>{sky}<AirGauge x={960} y={520} r={230} frac={frac * easeOut(ramp(t, S0(1), S0(1) + 0.8))} label="24:00:00" />
        <Curio x={1470} y={1010} s={0.7} t={t} helmet={1} look={[-0.8, 0]} /></g>;
    } else if (li === 2 || li === 3) { // eight planets, then the mission stamp
      const pan = cam(t, S0(2), S1(3), 0, -380);
      scene = <g>{sky}<Sun x={-160 + pan * 0.2} y={540} size={120} t={t} />
        {PLANETS.map((k, i) => { const x = 260 + i * 245 + pan, r = [26, 44, 46, 34, 110, 92, 64, 62][i]; const pop = easeOut(ramp(t, S0(2) + i * 0.12, S0(2) + i * 0.12 + 0.4));
          return <g key={k} transform={`translate(${x} 540) scale(${pop}) translate(${-x} -540)`}><Planet kind={k} id={`row${i}`} x={x} y={540} r={r} spin={t * 20} /></g>; })}
        {li === 3 && <g opacity={easeOut(ramp(t, S0(3) + 0.2, S0(3) + 0.5))} transform={`rotate(-6 960 860) translate(960 860) scale(${1 + 0.5 * (1 - easeOut(ramp(t, S0(3) + 0.2, S0(3) + 0.45)))}) translate(-960 -860)`} fontFamily="Inter">
          <rect x={560} y={790} width={800} height={130} rx={14} fill="none" stroke={C.amber} strokeWidth={8} />
          <text x={960} y={878} textAnchor="middle" fontSize={64} fontWeight={900} letterSpacing={6} fill={C.amber}>SURVIVE 24 HOURS</text></g>}
      </g>;
    } else if (li === 4) { // you won't last a minute
      const k = Math.floor(ramp(t, S0(4), S1(4)) * 4.999); const kind = (['venus', 'jupiter', 'uranus', 'neptune', 'saturn'] as PKind[])[k];
      scene = <g>{sky}<Planet kind={kind} id="flash" x={960} y={520} r={260} spin={t * 30} />
        <g fontFamily="Inter"><rect x={720} y={840} width={480} height={110} rx={18} fill="#2A0A10" opacity={0.85} />
          <text x={960} y={918} textAnchor="middle" fontSize={70} fontWeight={900} fill="#FF5A4D">{`00:00:${String(59 - k * 13).padStart(2, '0')}`}</text></g></g>;
    } else if (li === 5) { // meet Curio
      const z = cam(t, S0(5), S1(5) + 0.4, 1.0, 1.12); const wave = Math.sin(t * 8) * 22;
      scene = <g>{sky}<g transform={`translate(960 640) scale(${z}) translate(-960 -640)`}>
        <ellipse cx={960} cy={1000} rx={380} ry={60} fill={C.cyan} opacity={0.12} />
        <Curio x={960} y={1000} s={1.05} t={t} helmet={1} happy={t > MID(5, 0.55) ? 1 : 0} armR={-140 + wave} mouth="smile" mouthOpen={0.4} />
        <g opacity={easeOut(ramp(t, S0(5) + 0.3, S0(5) + 0.6))} fontFamily="Inter"><rect x={1220} y={420} width={300} height={84} rx={42} fill={C.navy} stroke={C.amber} strokeWidth={4} />
          <text x={1370} y={476} textAnchor="middle" fontSize={44} fontWeight={900} letterSpacing={5} fill={C.white}>CURIO</text>
          <path d="M 1220 462 L 1150 520" stroke={C.amber} strokeWidth={4} /></g></g></g>;
    } else { // start the clock + title
      const p = ramp(t, S0(6), S0(7) - 0.1);
      scene = <g>{sky}<g fontFamily="Inter" opacity={clamp(p * 5)}>
        <Logo x={960} y={300} size={150} />
        <text x={960} y={520} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.white}>WHAT IF YOU TRIED TO SURVIVE</text>
        <text x={960} y={620} textAnchor="middle" fontSize={92} fontWeight={900} fill={C.amber}>24 HOURS</text>
        <text x={960} y={710} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.white}>ON EVERY PLANET?</text></g></g>;
      card = <SurvivalCard time={0} temp={null} opacity={easeOut(ramp(t, S0(6), S0(6) + 0.4))} />;
    }
  }
  // ---------- chapter 1: Mercury ----------
  else {
    const T0 = S0(7); const sunX = 180, sunY = 660;
    const surface = (heat: number, cold: number, extra?: React.ReactNode, cz = 1, cx = 960, cy = 620) => <g>
      <rect width={1920} height={1080} fill="#03050D" /><Space t={t} drift={drift * 0.3} />
      <g transform={`translate(960 600) scale(${cz}) translate(${-cx} ${-cy})`}>
        <Sun x={sunX} y={sunY} size={190} t={t} />
        <MercuryGround drift={drift * 2} heat={heat} cold={cold} />
        {extra}
      </g></g>;
    if (li === 7) { // Mercury from space, chapter card
      const z = cam(t, S0(7), S1(7) + 0.4, 1, 1.2);
      scene = <g><Space t={t} drift={drift} /><Sun x={-120} y={420} size={150} t={t} />
        <g transform={`translate(1260 560) scale(${z}) translate(-1260 -560)`}><Planet kind="mercury" id="m1" x={1260} y={560} r={300} spin={t * 3} /></g>
        <g transform="translate(-480 0)"><ChapterCard n="PLANET 1" name="MERCURY" p={ramp(t, S0(7), S1(7) + 0.3)} /></g></g>;
      card = <SurvivalCard time={0} temp={null} />;
    } else if (li === 8) { // lands: no air
      const land = easeOut(ramp(t, S0(8) - 0.2, S0(8) + 0.5));
      scene = surface(0.2, 0, <g><Curio x={1040} y={960 - (1 - land) * 600} s={0.9} t={t} helmet={1} look={[-0.6, 0]} mouth="flat" />
        <g fontFamily="Inter" opacity={easeOut(ramp(t, S0(8) + 0.3, S0(8) + 0.6))}><circle cx={1400} cy={400} r={70} fill="#0A1230" stroke="#FF6A4D" strokeWidth={6} />
          <text x={1400} y={415} textAnchor="middle" fontSize={40} fontWeight={900} fill="#FF6A4D">O₂</text><line x1={1350} y1={350} x2={1450} y2={450} stroke="#FF6A4D" strokeWidth={8} /></g></g>);
    } else if (li === 9 || li === 10) { // the hot side, the lead block melts
      const heat = easeOut(ramp(t, S0(9), S1(9))); const melt = ramp(t, S0(10), S1(10) + 0.3);
      scene = surface(heat, 0, <g>
        <Curio x={1100} y={960} s={0.9} t={t} helmet={1} wide={heat > 0.6 ? 0.6 : 0} mouth={heat > 0.6 ? 'o' : 'flat'} mouthOpen={0.3} look={[-0.7, 0.4]} />
        <g transform="translate(760 960)"><rect x={-60} y={-90 + 70 * melt} width={120} height={90 - 70 * melt} rx={8 + 20 * melt} fill="#9AA0AE" />
          <ellipse cx={0} cy={0} rx={60 + 90 * melt} ry={10 + 8 * melt} fill="#B8BECB" opacity={0.6 + 0.4 * melt} />
          <text x={0} y={-110 + 60 * melt} textAnchor="middle" fontFamily="Inter" fontSize={30} fontWeight={900} fill={C.white} opacity={1 - melt}>LEAD</text></g>
        {Array.from({length: 10}).map((_, i) => <path key={i} d={`M ${300 + i * 160} 860 q 20 -40 0 -80 q -20 -40 0 -80`} fill="none" stroke="#FFD6A0" strokeWidth={4} opacity={0.25 * heat} transform={`translate(0 ${-((t * 60 + i * 30) % 80)})`} />)}
      </g>, 1.05);
      card = <SurvivalCard time={(t - T0) * 40} temp={100 + 330 * heat} alert={heat} />;
    } else if (li === 11) { // the dark side: freezing
      const cold = easeOut(ramp(t, S0(11), S1(11)));
      scene = <g><rect width={1920} height={1080} fill="#02040A" /><Space t={t} drift={drift * 0.3} /><MercuryGround drift={drift * 2} cold={1} />
        <Curio x={960} y={960} s={0.95} t={t} helmet={1} frost={cold} brow={-1} mouth="flat" armL={40} armR={40} rot={Math.sin(t * 40) * 1.2 * cold} /></g>;
      card = <SurvivalCard time={(t - T0) * 40} temp={430 - 610 * cold} alert={cold} />;
    } else if (li === 12) { // dead either way... not quite (he spots the twilight line)
      const turn = easeOut(ramp(t, MID(12, 0.5), MID(12, 0.75)));
      scene = surface(0.5, 0.3, <g>
        <rect x={0} y={640} width={1920} height={440} fill="url(#twl)" opacity={0.0} />
        <Curio x={960} y={960} s={0.95} t={t} helmet={1} look={[0.8 * turn, 0]} wide={turn > 0.5 ? 0.4 : 0} mouth={turn > 0.5 ? 'smile' : 'flat'} brow={turn > 0.5 ? 1 : 0} armR={turn > 0.5 ? -60 : 8} />
        <ellipse cx={1560} cy={800} rx={420} ry={34} fill="#FFD27A" opacity={0.45 * turn} filter="url(#bokeh)" /><text x={1560} y={720} textAnchor="middle" fontFamily="Inter" fontSize={34} fontWeight={900} letterSpacing={4} fill="#FFE7A8" opacity={turn}>TWILIGHT</text></g>);
      card = <SurvivalCard time={(t - T0) * 40} temp={20} />;
    } else if (li === 13) { // 176 Earth days from sunrise to sunrise
      scene = <g><Space t={t} drift={drift} /><Sun x={-80} y={540} size={140} t={t} />
        <Planet kind="mercury" id="m2" x={1000} y={540} r={280} spin={(t - S0(13)) * 6} />
        <g fontFamily="Inter" opacity={easeOut(ramp(t, MID(13, 0.45), MID(13, 0.65)))}><rect x={1340} y={760} width={420} height={140} rx={20} fill="#0A1230" opacity={0.85} />
          <text x={1550} y={830} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.amber}>{Math.round(176 * easeOut(ramp(t, MID(13, 0.5), S1(13))))}</text>
          <text x={1550} y={876} textAnchor="middle" fontSize={26} fontWeight={700} letterSpacing={3} fill={C.white}>EARTH DAYS = 1 DAY</text></g></g>;
    } else if (li <= 16) { // the day/night line crawls at walking speed; he walks with it
      const walking = li >= 15; const ph = walking ? (t - S0(15)) * 7 : undefined;
      const lineX = 1100 - (t - S0(14)) * 18;
      scene = <g><rect width={1920} height={1080} fill="#03050D" /><Space t={t} drift={drift * 0.3} /><Sun x={sunX} y={sunY} size={190} t={t} />
        <defs><linearGradient id="term" x1="0" x2="1"><stop offset="0" stopColor="#FF8A3C" stopOpacity="0.45" /><stop offset="0.45" stopColor="#FFD27A" stopOpacity="0.15" /><stop offset="0.55" stopColor="#1A2A66" stopOpacity="0.2" /><stop offset="1" stopColor="#0A1438" stopOpacity="0.75" /></linearGradient></defs>
        <MercuryGround drift={walking ? drift * 6 : drift * 2} heat={0.3} />
        <rect x={lineX - 900} y={770} width={1800} height={310} fill="url(#term)" />
        <rect x={lineX - 4} y={770} width={8} height={310} fill="#FFE7A8" opacity={0.7} />
        <Curio x={lineX - 30} y={960} s={0.85} t={t} helmet={1} walk={ph} armL={walking ? 18 * Math.sin((ph || 0) + Math.PI) : -10} armR={walking ? 18 * Math.sin(ph || 0) : 10} happy={li === 16 ? 1 : 0} look={[-0.4, 0]} />
        <g fontFamily="Inter" opacity={easeOut(ramp(t, MID(14, 0.5), MID(14, 0.7)))}><rect x={1360} y={300} width={360} height={150} rx={18} fill="#0A1230" opacity={0.85} stroke={C.cyan} strokeWidth={3} />
          <text x={1540} y={385} textAnchor="middle" fontSize={68} fontWeight={900} fill={C.white}>3.6</text><text x={1540} y={428} textAnchor="middle" fontSize={26} fontWeight={700} letterSpacing={3} fill={C.cyan}>KM / H</text></g></g>;
      card = <SurvivalCard time={(t - T0) * 40} temp={20} />;
    } else if (li <= 18) { // time-lapse: 24 hours, 86 km
      const p = ramp(t, S0(17), S1(18)); const ph = (t - S0(17)) * 14;
      scene = <g><rect width={1920} height={1080} fill="#03050D" /><Space t={t * 6} drift={drift * 4} /><Sun x={sunX} y={sunY} size={190} t={t} />
        <MercuryGround drift={drift * 14} heat={0.3} />
        <Curio x={960} y={960} s={0.85} t={t} helmet={1} walk={ph} armL={18 * Math.sin(ph + Math.PI)} armR={18 * Math.sin(ph)} mouth="flat" brow={-0.4} />
        <g fontFamily="Inter"><rect x={1420} y={300} width={360} height={150} rx={18} fill="#0A1230" opacity={0.85} stroke={C.amber} strokeWidth={3} />
          <text x={1600} y={385} textAnchor="middle" fontSize={68} fontWeight={900} fill={C.white}>{Math.round(86 * easeOut(p))}</text>
          <text x={1600} y={428} textAnchor="middle" fontSize={26} fontWeight={700} letterSpacing={3} fill={C.amber}>KM WALKED</text></g>
        {Array.from({length: 6}).map((_, i) => <circle key={i} cx={960 + (i - 3) * 90} cy={1010} r={14} fill="#B9B2AA" opacity={0.25} transform={`translate(${-((t * 300 + i * 50) % 300)} 0)`} />)}</g>;
      card = <SurvivalCard time={Math.min(86400, 1800 + easeOut(p) * 84600)} temp={20} />;
    } else if (li === 19) { // survived: plant the flag
      const flag = easeOut(ramp(t, S0(19), S0(19) + 0.5));
      scene = surface(0.3, 0, <g>
        <Curio x={900} y={960} s={0.95} t={t} helmet={1} happy={1} armR={-150} armL={-40} mouth="smile" mouthOpen={0.6} />
        <g transform={`translate(1180 ${960 + (1 - flag) * 300})`}><rect x={-5} y={-330} width={10} height={330} fill="#C9D2E8" /><rect x={5} y={-330} width={190} height={120} fill={C.navy} stroke="#FFFFFF" strokeWidth={5} /><Logo x={100} y={-270} size={90} /></g>
        {Array.from({length: 24}).map((_, i) => { const a = (i / 24) * Math.PI * 2, d = 120 + easeOut(ramp(t, S0(19), S1(19))) * 260;
          return <circle key={i} cx={900 + Math.cos(a) * d} cy={520 + Math.sin(a) * d * 0.6} r={8} fill={i % 2 ? C.amber : C.cyan} opacity={1 - ramp(t, S0(19) + 0.4, S1(19) + 0.5)} />; })}</g>);
      card = <SurvivalCard time={86400} temp={20} ok />;
    } else { // it only gets worse: Venus rises behind him
      const rise = easeOut(ramp(t, S0(20), S1(20) + 1));
      scene = surface(0.3, 0, <g><Planet kind="venus" id="vtease" x={1450} y={720 - rise * 380} r={150} spin={t * 4} />
        <Curio x={800} y={960} s={0.95} t={t} helmet={1} look={[0.9, -0.6]} wide={rise > 0.5 ? 0.5 : 0} mouth="o" mouthOpen={0.3} brow={-1} /></g>);
      card = <SurvivalCard time={86400} temp={20} ok />;
    }
    bright = false;
  }
  const L = li >= 0 ? LINES[li] : null; const subOp = L ? clamp((t - L.a + 0.05) / 0.15) * clamp((L.b + 0.3 - t) / 0.15) : 0;
  return <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    {scene}
    <Dust drift={drift} />
    {card}
    {L && t >= TEASER && <Subtitle pill parts={words(chunkAt(L.s, ramp(t, L.a, L.b)))} opacity={subOp} />}
  </svg>;
};
