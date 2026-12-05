// Alexander lives (Babylon, June 323 BC) — shared: scene wrapper (adds the sepia "our timeline" look), cuts, helpers.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { clamp, lerp, V3 } from "../../style/kit";
import { camAt, Key } from "../../style/extra";
export { track, toWorld, yawTo, inOut } from "../briefcase/common";
import { yawTo } from "../briefcase/common";

export const FPS = 30, LEAD = 6, TAIL = 8, WALK = 3.4;
export type Ctx = { t: number; f: number };
export type Trans = "ghost" | "zoom" | "flash" | "whip" | "whipL" | "cut";
// scene cuts (s): S1..S13; the last value = composition end
export const CUTS = [0, 3.39, 6.84, 10.92, 16.30, 20.44, 24.77, 30.36, 32.50, 39.81, 46.18, 51.07, 53.53, 60.17];

/* scene wrapper: LEAD frames overlap in front, TAIL behind; past = sepia history-book look (our timeline) */
export const Scene: React.FC<{ start: number; end: number; first?: boolean; trans?: Trans; bg: string; past?: boolean; overlay?: (c: Ctx) => React.ReactNode; children: (c: Ctx) => React.ReactNode }> = ({ start, end, first, trans = "ghost", bg, past, overlay, children }) => {
  const lead = first || trans === "cut" ? 0 : LEAD;
  const from = Math.round(start * FPS) - lead, dur = Math.round(end * FPS) - from + TAIL;
  return <Sequence from={from} durationInFrames={dur} layout="none"><Inner from={from} lead={lead} trans={trans} bg={bg} past={past} overlay={overlay} children={children} /></Sequence>;
};
const Inner: React.FC<{ from: number; lead: number; trans: Trans; bg: string; past?: boolean; overlay?: (c: Ctx) => React.ReactNode; children: (c: Ctx) => React.ReactNode }> = ({ from, lead, trans, bg, past, overlay, children }) => {
  const f = useCurrentFrame(), t = (f + from) / FPS;
  const instant = lead === 0, k = instant ? 1 : clamp(f / (LEAD + 2)), ke = Easing.out(Easing.cubic)(k);
  const sc = !instant && trans === "zoom" ? lerp(1.35, 1, ke) : 1;
  const dir = trans === "whipL" ? -1 : 1, whip = !instant && (trans === "whip" || trans === "whipL");
  const tx = whip ? dir * (1 - ke) * 720 : 0, blur = whip ? (1 - ke) * 14 : 0;
  const filt = past ? "sepia(.68) saturate(1.15) contrast(1.12) brightness(.97)" : "saturate(1.32) contrast(1.07) brightness(1.02)";
  return (
    <AbsoluteFill style={{ opacity: instant || trans === "flash" || whip ? 1 : k, transform: `translateX(${tx}px) scale(${sc})`, background: bg, filter: `${filt}${blur > 0.2 ? ` blur(${blur.toFixed(1)}px)` : ""}` }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: 60, position: [0, 2, 8], near: 0.1, far: 300 }} gl={{ antialias: true }}>
        <color attach="background" args={[bg]} />{children({ t, f })}
      </ThreeCanvas>
      {past ? <PastFX f={f + from} /> : null}
      {overlay ? overlay({ t, f }) : null}
      {!instant && trans === "flash" ? <AbsoluteFill style={{ background: "#fff", opacity: 1 - clamp(f / 7) }} /> : null}
    </AbsoluteFill>
  );
};
// old-film / history-book layer: paper vignette, 2 drifting scratches, faint grain flicker
const PastFX: React.FC<{ f: number }> = ({ f }) => {
  const r = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const s1 = 80 + r(Math.floor(f / 3)) * 560, s2 = 120 + r(Math.floor(f / 4) + 7) * 480, fl = 0.05 + 0.03 * r(f);
  return (<>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(60,32,8,.55) 100%)" }} />
    <AbsoluteFill style={{ background: `rgba(255,236,190,${fl})`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: s1, top: 0, width: 2, height: 1280, background: "rgba(255,245,220,.28)" }} />
    {f % 5 < 3 ? <div style={{ position: "absolute", left: s2, top: 200 + r(f) * 300, width: 1.5, height: 520, background: "rgba(40,20,0,.25)" }} /> : null}
  </>);
};

/* ---------- helpers ---------- */
export const camPos = (t: number, keys: Key[]): V3 => camAt(t, keys).pos as V3;
// IK target (puppet-height units, as Pose.armR) that puts the hand of a puppet at p (height h) on a WORLD point, seen from cam
export const ikTo = (p: V3, h: number, target: V3, cam: V3): [number, number] => { const y = yawTo(cam, p); const dx = target[0] - p[0], dz = target[2] - p[2]; return [(dx * Math.cos(y) - dz * Math.sin(y)) / h, (target[1] - p[1]) / h]; };
// walk along x with a pause: returns [x, moving 0/1]
export const easeOutBack = (x: number, s = 1.7) => { const u = clamp(x) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
export const pop = (t: number, t0: number, d = 0.35) => (t < t0 ? 0 : easeOutBack((t - t0) / d));
// jump arc: anticipation squash before t0, flight t0..t1 (height hgt), landing squash after
export const jump = (t: number, t0: number, t1: number, hgt: number) => {
  const u = (t - t0) / (t1 - t0);
  const y = u > 0 && u < 1 ? 4 * hgt * u * (1 - u) : 0;
  const sq = t < t0 && t > t0 - 0.18 ? -0.18 * Math.sin(((t - (t0 - 0.18)) / 0.18) * Math.PI * 0.5) : u > 0 && u < 1 ? 0.12 * (1 - Math.abs(2 * u - 1)) : t >= t1 && t < t1 + 0.2 ? -0.2 * Math.sin(((t - t1) / 0.2) * Math.PI) : 0;
  return { y, sq, u: clamp(u), air: u > 0 && u < 1 };
};
