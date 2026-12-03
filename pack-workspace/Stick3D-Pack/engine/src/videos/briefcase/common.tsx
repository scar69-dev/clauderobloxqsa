// Briefcase (20 July 1944) — shared bits: scene wrapper (7 transition kinds), cast looks, math helpers.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Look } from "../../style/puppet";
import { clamp, lerp, V3 } from "../../style/kit";

export const FPS = 30, LEAD = 6, TAIL = 8, WALK = 3.4;
export type Ctx = { t: number; f: number };
export type Trans = "ghost" | "zoom" | "flash" | "whip" | "whipL" | "cut";

/* ---------- scene wrapper: LEAD frames of overlap in front, TAIL behind; "cut" = hard cut with no lead ---------- */
export const Scene: React.FC<{ start: number; end: number; first?: boolean; trans?: Trans; bg: string; overlay?: (c: Ctx) => React.ReactNode; children: (c: Ctx) => React.ReactNode }> = ({ start, end, first, trans = "ghost", bg, overlay, children }) => {
  const lead = first || trans === "cut" ? 0 : LEAD;
  const from = Math.round(start * FPS) - lead, dur = Math.round(end * FPS) - from + TAIL;
  return <Sequence from={from} durationInFrames={dur} layout="none"><Inner from={from} lead={lead} trans={trans} bg={bg} overlay={overlay} children={children} /></Sequence>;
};
const Inner: React.FC<{ from: number; lead: number; trans: Trans; bg: string; overlay?: (c: Ctx) => React.ReactNode; children: (c: Ctx) => React.ReactNode }> = ({ from, lead, trans, bg, overlay, children }) => {
  const f = useCurrentFrame(), t = (f + from) / FPS;
  const instant = lead === 0, k = instant ? 1 : clamp(f / (LEAD + 2)), ke = Easing.out(Easing.cubic)(k);
  const sc = !instant && trans === "zoom" ? lerp(1.35, 1, ke) : 1;
  const dir = trans === "whipL" ? -1 : 1, whip = !instant && (trans === "whip" || trans === "whipL");
  const tx = whip ? dir * (1 - ke) * 720 : 0, blur = whip ? (1 - ke) * 14 : 0;
  return (
    <AbsoluteFill style={{ opacity: instant || trans === "flash" || whip ? 1 : k, transform: `translateX(${tx}px) scale(${sc})`, background: bg, filter: `saturate(1.32) contrast(1.07) brightness(1.02)${blur > 0.2 ? ` blur(${blur.toFixed(1)}px)` : ""}` }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: 60, position: [0, 2, 8], near: 0.1, far: 300 }} gl={{ antialias: true }}>
        <color attach="background" args={[bg]} />{children({ t, f })}
      </ThreeCanvas>
      {overlay ? overlay({ t, f }) : null}
      {!instant && trans === "flash" ? <AbsoluteFill style={{ background: "#fff", opacity: 1 - clamp(f / 7) }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------- cast (no insignia, no symbols: generic period uniforms) ---------- */
export const brandt: Look = { skin: "#f1d1b0", body: "#5f7050", outfit: "uniform", shirt: "#d9d4c0", collar: "#b7a14a", hair: "grey", pants: "#4b5a42", cap: "#5f7050", shoe: "#1a1410" };
export const hitler: Look = { skin: "#f4d9c0", body: "#6d727e", outfit: "uniform", shirt: "#e4dfd0", collar: "#8d8f99", hair: "swept", hairColor: "#2a1a12", stache: "#17120e", pants: "#3b3e48", shoe: "#16110d" };
export const stauff: Look = { skin: "#eac9a6", body: "#9a875a", outfit: "uniform", shirt: "#dcd3b4", collar: "#c2ad5a", hair: "short", hairColor: "#2b1d14", patch: true, pants: "#85734a", shoe: "#1a1410" };
export const serg: Look = { skin: "#f0c9a4", body: "#6a6f5c", outfit: "uniform", shirt: "#d6d2bd", collar: "#9c9c70", hair: "short", hairColor: "#6a4a2a", pants: "#4f5547", cap: "#6a6f5c", shoe: "#1a1410" };
export const offA: Look = { skin: "#f3d6bb", body: "#586a4c", outfit: "uniform", shirt: "#d9d4c0", collar: "#a99a52", hair: "short", hairColor: "#3b2a1a", pants: "#48573f", cap: "#586a4c", shoe: "#1a1410" };
export const offB: Look = { skin: "#e2b894", body: "#667a58", outfit: "uniform", shirt: "#dedac6", collar: "#b7a14a", hair: "grey", pants: "#4f6046", cap: "#667a58", shoe: "#1a1410" };
export const offC: Look = { skin: "#f0cfae", body: "#5a6a58", outfit: "uniform", shirt: "#d3d0bd", collar: "#9c9c70", hair: "short", hairColor: "#222", glasses: true, pants: "#455244", cap: "#5a6a58", shoe: "#1a1410" };
export const guard: Look = { skin: "#f0c9a4", body: "#6b7659", outfit: "uniform", shirt: "#d6d2bd", collar: "#8d8d62", hair: "short", hairColor: "#4a3320", pants: "#505a47", hat: "#6b7659", shoe: "#1a1410" };

/* ---------- math ---------- */
export const yawTo = (cam: V3, p: V3) => Math.atan2(cam[0] - p[0], cam[2] - p[2]);
// local (billboard) offset -> world for a puppet at p seen from cam
export const toWorld = (p: V3, loc: V3, cam: V3): V3 => { const y = yawTo(cam, p); return [p[0] + loc[0] * Math.cos(y) + loc[2] * Math.sin(y), p[1] + loc[1], p[2] - loc[0] * Math.sin(y) + loc[2] * Math.cos(y)]; };
export const inOut = Easing.inOut(Easing.sin);
// piece-wise sampled motion: pts = [t, value][] linear between, eased by e
export const track = (t: number, pts: [number, number][], e: (x: number) => number = inOut) => {
  if (t <= pts[0][0]) return pts[0][1]; for (let i = 0; i < pts.length - 1; i++) if (t < pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], e((t - pts[i][0]) / (pts[i + 1][0] - pts[i][0]))); return pts[pts.length - 1][1];
};

/* ---------- the room's cast positions (shared by S1, S4, S6) ---------- */
export const POS = { brandt: [-0.36, 0, -3.95] as V3, o1: [0.9, 0, -4.1] as V3, o2: [2.2, 0, -3.9] as V3, o3: [4.8, 0, -2.4] as V3, hitler: [-5.8, 0, -2.0] as V3, H: 3.4 };
export const TOPK = 1.67 / 3.4; // table-top height in puppet-height units (IK hands)
