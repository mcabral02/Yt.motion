import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Space, SunFlare, Dust, Earth, Moon, Satellite, Counter, Subtitle, C, clamp, smooth, easeOut, ramp} from './premium';

// Sample: "What if Earth stopped spinning for 1 second?" — 5 s, 1920x1080, 60 fps
const STOP = 2.5;
export const Sample: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const after = Math.max(0, t - STOP);
  // ground spin: steady, then halts within ~0.12 s
  const stopK = 0.12, spin0 = 16;
  const spin = t < STOP ? spin0 * t : spin0 * STOP + spin0 * (after < stopK ? after - after * after / (2 * stopK) : stopK / 2);
  // the air keeps going: clouds race ahead of the stopped ground
  const cloudSpin = 60 * Math.pow(after, 1.15);
  const trail = easeOut(ramp(after, 0, 0.35));
  const wind = easeOut(ramp(after, 0.05, 0.5));
  // camera: slow push-in, punch + shake at the stop
  const push = 1 + 0.045 * smooth(t / 5) + 0.05 * easeOut(ramp(after, 0, 0.5));
  const shakeA = after > 0 ? 16 * Math.exp(-after * 5) : 0;
  const sx = shakeA * Math.sin(after * 71), sy = shakeA * Math.cos(after * 53);
  const drift = t * 18;
  // counter
  const speed = t < STOP ? 1670 : Math.round(1670 * (1 - easeOut(ramp(after, 0, 0.45))));
  const alert = after > 0 ? 1 : 0;
  const flash = after > 0 ? Math.exp(-after * 9) : 0;
  const ring = ramp(after, 0, 0.8);
  const sub1 = clamp(ramp(t, 0.2, 0.5)) * (1 - ramp(t, 2.25, 2.45));
  const sub2 = ramp(t, 2.55, 2.8);
  const ex = 1080, ey = 545, R = 370;
  return <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <Space t={t} drift={drift} />
    <SunFlare t={t} />
    <g transform={`translate(${960 + sx} ${540 + sy}) scale(${push}) translate(-960 -540)`}>
      <Moon x={1720 - drift * 0.35} y={250} r={44} />
      <Earth cx={ex} cy={ey} R={R} spin={spin} cloudSpin={cloudSpin} trail={trail} wind={wind} t={t} />
      {ring > 0 && ring < 1 && <circle cx={ex} cy={ey} r={R * (1.02 + 0.55 * easeOut(ring))} fill="none" stroke={C.cyan} strokeWidth={10 * (1 - ring)} opacity={0.8 * (1 - ring)} />}
    </g>
    <g transform={`translate(${sx * 1.4} ${sy * 1.4})`}>
      <Satellite x={1690 - t * 38} y={850 - t * 9} s={0.78} rot={-14 + t * 2.2} />
    </g>
    <Dust drift={drift} />
    <rect width={1920} height={1080} fill="#DFF8FF" opacity={0.35 * flash} />
    <Counter label="EARTH'S SPIN SPEED" value={speed.toLocaleString('en-US')} unit="km/h" sub={alert ? 'the ground stopped. the air did not.' : 'at the equator'}
      frac={speed / 1670} alert={alert} />
    <Subtitle opacity={sub1} parts={[['Right now, you are moving at ', false], ['1,670 km/h', true], ['.', false]]} />
    <Subtitle opacity={sub2} parts={[['Now imagine the Earth just… ', false], ['stops', true], ['.', false]]} />
  </svg>;
};
