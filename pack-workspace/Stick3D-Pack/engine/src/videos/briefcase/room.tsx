// The conference barracks (shared by S1, S4, S6, S8, S9): set + cast + the briefcase path (bump 3.30, shove 5.50).
import React from "react";
import { Easing } from "remotion";
import { Person, Lights, seg, clamp, V3 } from "../../style/kit";
import { Hut, Furnish, Outside, Briefcase, Plume } from "../../style/history";
import { Shaft, Dust } from "../../style/props";
import { brandt, hitler, offA, offB, offC, POS, TOPK, Ctx, inOut } from "./common";

export const LANE = -3.62; // far side of the table: everybody stands just behind its back edge
export const CASE_Z = -3.74, CASE_X0 = -1.35, CASE_X1 = -3.05;
// hands flat on the table top, corrected for the squash transform (squash scales the whole puppet about its feet)
export const onTable = (x: number, sq = 0): [number, number] => [x / (1 - sq * 0.55), TOPK / (1 + sq)];

// the case: nudged on the boot bump, slid ~1.5 u on the shove (linear friction decel), tipping a little on each hit
export const caseAt = (t: number) => {
  const b = seg(t, 3.30, 3.62, Easing.out(Easing.cubic)), u = clamp((t - 5.5) / 1.25), d = 3.0 * (u - u * u / 2);
  const tilt1 = t > 3.3 ? 0.3 * Math.exp(-(t - 3.3) * 9) * Math.sin(Math.min(1, (t - 3.3) * 14) * 1.6) : 0;
  const tilt2 = t > 5.5 ? 0.2 * Math.exp(-(t - 5.5) * 5) * Math.sin(Math.min(1, (t - 5.5) * 8) * 1.6) : 0;
  return { p: [CASE_X0 - 0.2 * b - d, 0, CASE_Z + 0.02 * b] as V3, yaw: 0.1 + 0.15 * b + 0.2 * (d / 1.5), tilt: tilt1 + tilt2 };
};

export const RoomSet: React.FC<{ t: number; sash?: number; mm?: number; hh?: number; hop?: number; shafts?: boolean; roof?: boolean; front?: boolean; outer?: boolean; warm?: string; pines?: number }> = ({ t, sash = 0.5, mm = 31, hh = 12, hop = 0, shafts = true, roof, front, outer, warm = "#ffe3b0", pines = 6 }) => (<>
  <Lights warm={warm} />
  <Outside pines={pines} />
  <Hut sash={sash} roof={roof} front={front} outer={outer} />
  <Furnish hh={hh} mm={mm} hop={hop} />
  {shafts ? <><Shaft p={[-2.3, 3.4, -4.4]} s={[1.7, 6.4]} rot={[0, 0, 0.36]} color="255,238,170" o={0.2} /><Shaft p={[2.1, 3.4, -4.4]} s={[1.7, 6.4]} rot={[0, 0, 0.36]} color="255,238,170" o={0.18} /><Dust t={t} n={12} area={[6, 5, 3]} color="rgba(255,238,190,.9)" /></> : null}
</>);

// Brandt, Hitler stand-in and three officers. Valid for any t (events saturate). victims=false hides Brandt + the three officers.
export const RoomCast: React.FC<Ctx & { victims?: boolean; hitlerOn?: boolean; hitlerPose?: Record<string, unknown> }> = ({ t, f, victims = true, hitlerOn = true }) => {
  const H = POS.H, lean = seg(t, 0.93, 1.5), sq = -0.1 * lean;
  const k1 = seg(t, 2.78, 3.28, inOut) * (1 - seg(t, 3.36, 3.9)), k2 = seg(t, 5.28, 5.52, inOut) * (1 - seg(t, 5.62, 6.2));
  const kick = Math.max(k1, k2), bx = POS.brandt[0] - 0.18 * seg(t, 5.2, 5.5) * (1 - seg(t, 6.2, 6.8));
  const mood = t < 3.3 ? "deadpan" : t < 5.3 ? "angry" : t < 6.3 ? "deadpan" : "smile";
  const hl = seg(t, 0.3, 0.9), look9 = seg(t, 8.9, 9.1);
  return (<>
    {victims ? <>
      <Person p={[bx, 0, LANE]} h={H} look={brandt} f={f} pose={{ mood, hunch: lean, squash: sq, armR: onTable(0.13, sq), armL: onTable(-0.16, sq), armRK: lean, armLK: lean, kick, kickDir: -1, lookX: t > 3.3 && t < 5.4 ? -1 : t < 0.9 ? 0.4 : 0.2 * Math.sin(t * 0.8), tilt: kick * -0.03 }} />
      <Person p={[POS.o1[0], 0, LANE - 0.08]} h={H} look={offA} f={f + 7} res={0.85} pose={{ mood: "deadpan", hunch: 1, squash: -0.1, armR: onTable(0.1 + 0.05 * Math.sin(t * 0.9 + 1), -0.1), armL: onTable(-0.16, -0.1), armRK: 1, armLK: 1, lookX: Math.sin(t * 0.5) }} />
      <Person p={[POS.o2[0], 0, LANE - 0.02]} h={H} look={offB} f={f + 13} res={0.85} pose={{ mood: "deadpan", hunch: 0.8, squash: -0.08, armR: onTable(0.14 + 0.08 * Math.sin(t * 0.7), -0.08), armRK: 1, arms: "chest", armK: 0.6, armL: onTable(-0.12, -0.08), armLK: 1, lookX: -0.6 }} />
      <Person p={[5.5, 0, -2.0]} h={H} look={offC} f={f + 21} res={0.85} pose={{ mood: "deadpan", hunch: 0.8, tilt: -0.07, squash: -0.06, armL: onTable(-0.24, -0.06), armLK: 1, armR: onTable(0.1, -0.06), armRK: 0, lookX: -1 }} />
    </> : null}
    {hitlerOn ? <Person p={[POS.hitler[0], 0, POS.hitler[2]]} h={H} look={hitler} f={f + 3} pose={{ mood: "deadpan", hunch: 0.7, tilt: 0.07, squash: -0.06, armR: onTable(0.3, -0.06), armRK: hl, armL: [-0.1, 0.36], armLK: hl, lookX: look9 > 0.5 ? 0 : 1 }} /> : null}
  </>);
};

export const CaseOnFloor: React.FC<{ t: number; ghost?: number }> = ({ t, ghost = 1 }) => { const c = caseAt(t); return <><Briefcase p={c.p} yaw={c.yaw} tilt={c.tilt} ghost={ghost} />{t > 5.5 && t < 6.7 ? <Plume p={[c.p[0] + 0.5, 0.08, c.p[2] + 0.2]} t={t} t0={5.5} n={5} step={0.1} color="#cdbd9d" color2="#b9a98a" r0={0.1} grow={0.22} rise={0.35} spread={0.3} life={0.9} drift={[-0.4, 0, 0]} /> : null}</>; };
