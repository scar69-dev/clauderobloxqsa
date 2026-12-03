// S4 16.98-24.28 the barracks in the July heat (exterior -> window dive) | S5 24.28-31.56 the washroom | S6 31.56-36.48 the wall clock + the blast
import React from "react";
import { AbsoluteFill, Easing, Img } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../../style/toon";
import { Person, Lights, Door, seg, lerp, clamp, V3 } from "../../style/kit";
import { WallDoor, Glow } from "../../style/props";
import { Cam, Key, FaceGroup, hand } from "../../style/extra";
import { Hut, HUT, Furnish, Outside, Pine, Bunker, StaffCar, Thermo, Plume, Boom, RingFX, Cap, Briefcase as CaseProp, drawDial, ballistic } from "../../style/history";
import { guard, stauff, serg, Ctx, WALK, inOut, POS, track, toWorld } from "./common";
import { RoomSet, RoomCast, CaseOnFloor, LANE, CASE_X1, CASE_Z } from "./room";
import { Block } from "./s123";

/* =================== S4: heat, windows, the dive =================== */
const K4: Key[] = [
  { t: 16.9, pos: [-5.0, 2.4, 25.0], look: [-13.5, 2.3, 12.0], fov: 56 },
  { t: 17.6, pos: [-5.8, 2.5, 24.0], look: [-11.0, 2.4, 12.0], fov: 56 },
  { t: 18.5, pos: [-3.0, 2.7, 21.0], look: [-1.0, 3.2, 6.4], fov: 54 },
  { t: 19.7, pos: [0.5, 2.9, 17.0], look: [1.0, 3.4, 6.4], fov: 54 },
  { t: 21.0, pos: [1.6, 3.0, 15.2], look: [3.4, 8.6, -6.0], fov: 54 },
  { t: 21.9, pos: [2.6, 3.4, 11.4], look: [2.3, 3.5, 6.4], fov: 46 },
  { t: 22.55, pos: [4.0, 3.5, 11.0], look: [4.6, 3.6, 6.4], fov: 48 },
  { t: 23.15, pos: [4.6, 3.6, 7.6], look: [3.0, 3.2, 0.0], fov: 54 },
  { t: 23.65, pos: [4.2, 3.7, 4.2], look: [0.5, 2.4, -3.0], fov: 58 },
  { t: 24.7, pos: [3.6, 3.9, 5.4], look: [-0.6, 2.2, -3.2], fov: 58 },
];
const SUN: V3 = [10, 22, -30];
export const S4 = ({ t, f }: Ctx) => {
  const sash = 0.95 * seg(t, 19.85, 20.6, Easing.out(Easing.back(1.8))), thermo = 0.22 + 0.7 * seg(t, 21.7, 22.5, Easing.inOut(Easing.quad));
  const ZF = HUT.ZF, fan = Math.sin(t * 9);
  return (<>
    <Cam t={t} keys={K4} />
    <Lights warm="#fff0c0" />
    <Outside pines={7} ground={false} sun={false} />
    <Surface p={[0, -0.02, 0]} s={[240, 240]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#6aa04f" b="#6aa04f" />
    <Surface p={[0, 0.006, 24]} s={[4.4, 36]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#d2c49f" b="#d2c49f" /><Surface p={[0, 0.007, 8.8]} s={[7, 5]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#c4b58e" b="#c4b58e" />
    {/* sun + flare */}
    <Ball p={SUN} r={2.6} color="#fff7b0" ink={0} /><Glow p={SUN} r={9 + 1.5 * Math.sin(t * 2)} color="rgba(255,244,170,1)" o={0.9} />
    {/* compound: grey concrete bunker vs the wooden hut */}
    <Bunker p={[-14, 0, 12]} />
    {[[-10.5, 14.6], [-9.2, 14.9], [-17.8, 14.6]].map(([x, z], i) => <Box key={i} p={[x, 0.32, z]} s={[1.5, 0.64, 0.8]} color="#c9b88a" line={2} rot={[0, 0.1 * i, 0]} />)}
    <Hut sash={sash} roof front outer frontDoor /><Door p={[0, 0, ZF + 0.12]} color="#6a4126" open={0} />
    <Plume p={[5.6, HUT.WALL + 3.8, 1.5]} t={t} t0={16} n={9} step={0.5} color="#d9d9e0" color2="#bdbdc8" r0={0.25} grow={0.12} rise={0.8} drift={[0.7, 0, 0]} life={4.5} />
    <Thermo p={[2.3, 3.5, ZF + 0.06]} k={thermo} />
    <Box p={[2.3, 3.5, ZF + 0.02]} s={[1.05, 3.2, 0.05]} color="#2b3350" line={2} />
    <StaffCar p={[11, 0, 15]} rotY={-0.5} />
    <Cyl p={[14, 6.0, 4]} rt={0.09} h={12} color="#3a3a44" line={2} />{[3.5, 6.5, 9.5].map((y, i) => <Box key={i} p={[14, y, 4]} s={[2.4 - i * 0.5, 0.08, 0.08]} color="#3a3a44" line={1} />)}
    {[[-26, 4], [-22, -3], [24, 2], [27, -8], [-30, 20], [30, 18], [-24, 30], [26, 32], [-34, 10]].map(([x, z], i) => <Pine key={i} p={[x, 0, z]} s={1.6 + (i % 3) * 0.3} tone={i % 2} />)}
    {/* interior (seen through the windows and after the dive) */}
    <Furnish hh={12} mm={34} /><CaseOnFloor t={t} /><RoomCast t={t} f={f} />
    {/* sentries */}
    <Person p={[-2.4, 0, 10.0]} h={3.4} look={guard} f={f} pose={{ mood: t < 21.7 ? "worry" : "shock", sweat: 1, arms: "down", armR: [0.2 + 0.03 * fan, 0.56 + 0.06 * fan], armRK: 1, squash: 0.012 * Math.sin(t * 2.2), lookX: 0 }} />
    <FaceGroup p={[-2.4, 0, 10.0]}><Box p={hand(3.4, [0.2 + 0.03 * fan, 0.58 + 0.06 * fan], 0, false, 0.15)} s={[0.5, 0.36, 0.03]} color="#efe9d2" line={2} rot={[0.5 * fan, 0.4 * fan, 0.25]} /></FaceGroup>
    <Person p={[-16.2, 0, 14.8]} h={3.4} look={guard} f={f + 9} res={0.7} pose={{ mood: "deadpan", sweat: 0.6, lookX: 0.4 }} />
  </>);
};
export const S4Overlay = ({ t }: Ctx) => {
  const k = seg(t, 21.3, 21.52, Easing.out(Easing.cubic)) * (1 - seg(t, 21.9, 22.5, Easing.inOut(Easing.sin)));
  return k > 0.003 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 62% 30%, rgba(255,252,215,.95), rgba(255,236,150,.4) 34%, rgba(255,210,110,0) 66%)", opacity: k, mixBlendMode: "screen" }} /> : null;
};

/* =================== S5: the washroom =================== */
const WZ5 = -4.0, SP: V3 = [3.15, 0, -3.3], P5: V3 = [0.4, 0, -2.9], A5X = -0.5, B5X = 1.5, H5 = 3.4, WRIST: [number, number] = [-0.2, 0.42];
// final camera = straight onto the watch dial so the dial overlay (S5Overlay) lines up with the 3D watch exactly
const WATCH_CAM: V3 = (() => { let c: V3 = [2.5, 1.9, -0.6]; for (let i = 0; i < 5; i++) { const w = toWorld(SP, [WRIST[0] * H5, WRIST[1] * H5, 0.14], c); c = [w[0], w[1] + 0.45, w[2] + 2.5]; } return c; })();
const WATCH_AT: V3 = [WATCH_CAM[0], WATCH_CAM[1] - 0.45, WATCH_CAM[2] - 2.5];
const K5: Key[] = [
  { t: 24.1, pos: [0.5, 4.7, 8.0], look: [0.3, 1.9, -2.2], fov: 50 },
  { t: 25.3, pos: [0.1, 4.5, 6.0], look: [0.0, 1.8, -2.1], fov: 44 },
  { t: 26.2, pos: [-0.2, 4.3, 5.0], look: [-0.25, 1.7, -2.0], fov: 40 },
  { t: 27.1, pos: [1.0, 4.1, 5.2], look: [1.0, 1.8, -2.0], fov: 42 },
  { t: 27.95, pos: [0.9, 3.9, 6.4], look: [0.7, 2.2, -2.4], fov: 46 },
  { t: 28.7, pos: [1.8, 3.6, 5.6], look: [1.7, 2.4, -3.0], fov: 46 },
  { t: 29.6, pos: [2.9, 3.0, 3.4], look: [3.0, 2.0, -3.3], fov: 44 },
  { t: 30.85, pos: WATCH_CAM, look: WATCH_AT, fov: 40 },
];
const Parcel: React.FC<{ p: V3; led: number; ledOn?: boolean; rot?: number; s?: number }> = ({ p, led, ledOn, rot = 0, s = 0.46 }) => (
  <group position={p} rotation={[0, rot, 0]}><group scale={s}><Block p={[-0.5, 0.3, 0]} /><Block p={[0.55, 0.3, 0.1]} /><Block p={[0, 0.94, 0]} /><Box p={[0, 1.55, 0.1]} s={[1.1, 0.55, 0.8]} color="#46563a" line={3} /><Ball p={[0, 2.0, 0.1]} r={0.3} color={ledOn ? "#ff2b3b" : "#3b2a2a"} ink={0.05} /></group>
    {ledOn ? <Glow p={[0, 1.15, 0.3]} r={0.7 + led * 0.5} color="rgba(255,50,60,1)" o={0.3 + 0.55 * led} /> : null}</group>
);
export const S5 = ({ t, f }: Ctx) => {
  const H = H5, sq = -0.1, tbl = 1.48 / H, ledT = 25.9, ledOn = t > ledT, ledPulse = ledOn ? Math.exp(-((t - ledT) % 1.0) * 6) : 0;
  const knock = [28.15, 28.35, 28.55].reduce((a, k) => a + (t > k ? 0.03 * Math.exp(-(t - k) * 22) : 0), 0);
  const open = knock + (t > 28.86 ? 0.95 * seg(t, 28.86, 29.4, Easing.out(Easing.cubic)) : 0);
  const lid = t < 30.0 ? 1.95 : 1.95 * (1 - seg(t, 30.0, 30.7, Easing.inOut(Easing.cubic)));
  const startle = t > 28.15 && t < 28.6 ? Math.sin(clamp((t - 28.15) / 0.45) * Math.PI) : 0;
  // pliers hand (his screen-left hand) works on parcel A; free hand hovers over B on "two charges"; both go to the case at the end
  const cx = (CASEX - P5[0]) / H;
  const hxL = track(t, [[24.28, -0.2], [25.2, -0.25], [26.1, -0.25], [26.9, -0.13], [28.3, -0.13], [29.1, -0.2], [29.9, -0.25], [30.4, cx + 0.05], [30.9, cx + 0.05]]);
  const hyL = tbl / (1 + sq) + (t > 25.1 && t < 25.8 ? 0.012 * Math.sin(t * 20) : 0) + (t > 26.2 && t < 26.8 ? 0.05 * Math.sin(seg(t, 26.2, 26.8) * Math.PI) : 0) + (t > 30.0 && t < 30.4 ? 0.12 * Math.sin(seg(t, 30.0, 30.4) * Math.PI) : 0);
  const hxR = track(t, [[24.28, 0.25], [26.5, 0.25], [27.2, 0.31], [28.1, 0.31], [28.7, 0.18], [29.4, 0.12]]), hyR = tbl / (1 + sq) + (t > 27.2 && t < 28.1 ? 0.05 * Math.sin((t - 27.2) * 6) : 0);
  const caseLoad = seg(t, 29.9, 30.4, Easing.inOut(Easing.cubic)); // parcel A rides the left hand into the case
  const sergeant = t > 28.8, sz = lerp(-6.2, SP[2], seg(t, 28.86, 29.55, Easing.inOut(Easing.quad))), walking = sergeant && t < 29.55, tap = sergeant ? Math.sin(t * 15) : 0;
  const raise = seg(t, 29.6, 29.95), pliers = hand(H, [hxL, hyL], sq, false, 0.14);
  const aPos: V3 = [lerp(A5X, CASEX, caseLoad), lerp(1.48, 1.86, caseLoad) + 0.2 * Math.sin(caseLoad * Math.PI), lerp(-1.75, -1.95, caseLoad)];
  return (<>
    <Cam t={t} keys={K5} />
    <Lights warm="#e6fff4" />
    <Surface p={[0, 0, -0.5]} s={[9, 9]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#cfe3da" b="#8fb3a3" unit={1.5} />
    <WallDoor z={WZ5} W={9} kind={"tile" as never} a="#a9d4c4" b="#7fb5a1" unit={1.5} door={{ x: SP[0], w: 2.2, h: 4.0 }} base="#2f6f5e" />
    <Surface p={[-4.5, 4.5, -0.5]} s={[7, 9]} rot={[0, Math.PI / 2, 0]} kind="tile" a="#a9d4c4" b="#7fb5a1" unit={1.5} /><Surface p={[4.5, 4.5, -0.5]} s={[7, 9]} rot={[0, -Math.PI / 2, 0]} kind="tile" a="#a9d4c4" b="#7fb5a1" unit={1.5} />
    {/* tile border stripe: stops at the door opening (door x 2.05..4.25) so it never crosses the sergeant */}
    <Box p={[-1.225, 2.7, WZ5 + 0.04]} s={[6.55, 0.18, 0.08]} color="#2f6f5e" line={2} /><Box p={[4.375, 2.7, WZ5 + 0.04]} s={[0.25, 0.18, 0.08]} color="#2f6f5e" line={2} />
    {/* the corridor behind the door */}
    <Surface p={[2.6, 0.01, -6.0]} s={[6, 4]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#7a5a3a" b="#6a4a2c" unit={1.4} /><Surface p={[2.6, 3, -7.9]} s={[7, 6.2]} kind="plain" a="#7b8c96" b="#7b8c96" /><Glow p={[2.6, 3.0, -6.2]} r={3.2} color="rgba(255,236,170,1)" o={0.35} />
    <Door p={[SP[0], 0, WZ5 + 0.12]} w={2.2} h={4.0} color="#7a5a3a" open={open} />
    {/* sink, mirror, pipe, window, bulb, pail, mop */}
    <Cyl p={[-3.2, 0.9, -3.5]} rt={0.28} rb={0.4} h={1.8} color="#f5f7fa" /><Box p={[-3.2, 1.95, -3.45]} s={[1.5, 0.35, 1.0]} color="#f5f7fa" /><Cyl p={[-3.2, 2.45, -3.85]} rt={0.05} h={0.5} color="#c9c9cf" line={1} /><Cyl p={[-3.2, 2.7, -3.7]} rt={0.05} h={0.35} color="#c9c9cf" line={1} rot={[Math.PI / 2, 0, 0]} />
    <CanvasPlane p={[-3.2, 4.1, WZ5 + 0.06]} s={[1.4, 1.8]} px={[140, 180]} frame="#c9c9cf" once draw={(c, W, H2) => { const g = c.createLinearGradient(0, 0, W, H2); g.addColorStop(0, "#dff2ff"); g.addColorStop(1, "#9ec6dc"); c.fillStyle = g; c.fillRect(0, 0, W, H2); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 8; c.beginPath(); c.moveTo(20, 150); c.lineTo(80, 20); c.moveTo(50, 160); c.lineTo(110, 40); c.stroke(); }} />
    <CanvasPlane p={[0.3, 6.1, WZ5 + 0.04]} s={[1.8, 1.3]} px={[180, 130]} frame="#8c92a8" once draw={(c, W, H2) => { c.fillStyle = "#cfe9f6"; c.fillRect(0, 0, W, H2); c.strokeStyle = INK; c.lineWidth = 6; for (let x = 30; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H2); c.stroke(); } }} />
    <Cyl p={[0, 4.8, WZ5 + 0.2]} rt={0.14} h={9} color="#8c92a8" rot={[0, 0, Math.PI / 2]} line={2} /><Ball p={[-1.8, 4.8, WZ5 + 0.2]} r={0.24} color="#c9442f" ink={0.04} />
    <Cyl p={[0.5, 7.7, -1.4]} rt={0.02} h={4} color="#2b3350" line={1} /><Ball p={[0.5, 5.7, -1.4]} r={0.26} color="#fff3b0" ink={0.04} /><Glow p={[0.5, 5.7, -1.4]} r={2.4} color="rgba(255,244,190,1)" o={0.4} />
    <Cyl p={[-3.7, 0.4, -1.2]} rt={0.46} rb={0.36} h={0.8} color="#9aa0b8" /><Cyl p={[-4.0, 2.2, -3.3]} rt={0.05} h={4.2} color="#8a5a2c" line={1} rot={[0, 0, 0.15]} /><Box p={[-3.55, 0.2, -3.3]} s={[0.9, 0.3, 0.3]} color="#d9d4c0" line={2} />
    <CanvasPlane p={[-1.9, 3.1, WZ5 + 0.05]} s={[0.7, 1.1]} px={[70, 110]} once draw={(c, W, H2) => { c.fillStyle = "#f2efe2"; c.fillRect(0, 0, W, H2); c.fillStyle = "#c9442f"; c.fillRect(0, H2 * 0.7, W, 8); c.fillRect(0, H2 * 0.8, W, 8); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H2 - 4); }} />
    {/* the bench, the open case (lid back), parcel A (gets armed, rides into the case), parcel B (stays dark) */}
    <Box p={[0, 1.4, -1.7]} s={[4.4, 0.16, 1.4]} color="#a9743a" /><Box p={[-2.0, 0.7, -1.7]} s={[0.16, 1.4, 1.2]} color="#7a4a2a" line={2} /><Box p={[2.0, 0.7, -1.7]} s={[0.16, 1.4, 1.2]} color="#7a4a2a" line={2} />
    <Box p={[CASEX, 1.62, -1.95]} s={[1.3, 0.28, 0.9]} color="#7b4a22" /><group position={[CASEX, 1.76, -2.4]} rotation={[-lid, 0, 0]}><Box p={[0, 0.0, 0.45]} s={[1.3, 0.1, 0.9]} color="#6a3f1c" /></group>
    <Parcel p={aPos} led={ledPulse} ledOn={ledOn} s={0.46 - 0.04 * caseLoad} /><Parcel p={[B5X, 1.48, -1.75]} led={0} rot={0.3} />
    {t > ledT && t < ledT + 0.7 ? <RingFX p={[aPos[0], aPos[1] + 1.0, aPos[2] + 0.4]} r={0.2 + (t - ledT) * 3.2} w={0.05} color="255,70,80" o={1 - (t - ledT) / 0.7} /> : null}
    <Cyl p={[0.7, 1.5, -1.05]} rt={0.03} h={0.8} color="#d9d9e0" line={1} rot={[0, 0, Math.PI / 2 + 0.3]} />
    {/* Stauffenberg: arms parcel A with the pliers, hovers over B, startles at the knock, packs only A */}
    <Person p={P5} h={H} look={stauff} f={f} pose={{ mood: t < 28.15 ? "deadpan" : startle > 0.05 ? "shock" : t < 30 ? "worry" : "gulp", hunch: 1, squash: sq - 0.05 * startle, air: startle > 0.4 ? 0.6 : 0, nerv: t > 28.15 ? 0.5 : 0.1, sweat: t > 27 ? 0.8 : 0.2,
      armL: [hxL / (1 - sq * 0.55), hyL], armLK: 1, armR: [hxR / (1 - sq * 0.55), hyR], armRK: 1, lookX: t < 26.8 ? -0.5 : t < 28.15 ? 0.6 : t < 29.5 ? 1 : -0.4 }} />
    <FaceGroup p={P5}><Box p={pliers} s={[0.12, 0.5, 0.1]} color="#c9442f" line={2} rot={[0.1, 0, 1.2 + 0.1 * Math.sin(t * 14)]} /><Box p={[pliers[0] + 0.12, pliers[1] - 0.05, pliers[2]]} s={[0.1, 0.46, 0.09]} color="#d9d9e0" line={2} rot={[0.1, 0, 1.0]} /></FaceGroup>
    {sergeant ? <>
      <Person p={[SP[0], 0, sz]} h={H} look={serg} f={f + 5} pose={{ mood: "angry", walk: walking ? (sz + 6.2) * WALK : undefined, speed: walking ? 0.7 : 0, armL: WRIST, armLK: raise, armR: [WRIST[0] + 0.1 + 0.015 * tap, WRIST[1] + 0.02 + 0.01 * tap], armRK: raise, lookX: -1, tilt: -0.04 }} />
      <FaceGroup p={[SP[0], 0, sz]}><CanvasPlane p={hand(H, WRIST, 0, false, 0.14)} s={[0.62, 0.62]} px={[240, 240]} draw={(c, W, H2) => drawDial(c, W, H2, 12, 36, { face: "#f4f1e6", ring: "#6b6f78" })} /></FaceGroup>
    </> : null}
  </>);
};
const CASEX = -1.45;
// dial that grows to fill the frame (S5 end) — same dial as the 3D wall clock so the match cut lands
const WATCH_PX = 0.62 / (2 * 2.5 * Math.tan((40 / 2) * Math.PI / 180)) * 1280;
const DialImg: React.FC<{ d: number; o: number }> = ({ d, o }) => {
  const url = React.useMemo(() => { const cv = document.createElement("canvas"); cv.width = cv.height = 720; drawDial(cv.getContext("2d")!, 720, 720, 12, 36, {}); return cv.toDataURL("image/png"); }, []);
  return <Img src={url} style={{ position: "absolute", left: 360 - d / 2, top: 640 - d / 2, width: d, height: d, opacity: o }} />;
};
export const S5Overlay = ({ t }: Ctx) => {
  if (t < 30.85) return null; const k = seg(t, 30.85, 31.56, Easing.in(Easing.cubic));
  return <AbsoluteFill><DialImg d={lerp(WATCH_PX, 760, k)} o={seg(t, 30.85, 31.0, Easing.linear)} /></AbsoluteFill>;
};

/* =================== S6: the clock, then the blast =================== */
export const BL = 34.18;
const K6: Key[] = [
  { t: 31.56, pos: [-2.4, 3.8, -3.33], look: [-2.4, 3.8, -6.12], fov: 54 },
  { t: 32.2, pos: [-2.4, 3.8, -3.2], look: [-2.4, 3.8, -6.12], fov: 54 },
  { t: 33.3, pos: [-0.4, 2.4, 11.4], look: [-0.6, 2.5, -3.0], fov: 58 },
  { t: 34.15, pos: [-1.2, 2.2, 9.8], look: [-2.2, 2.0, -3.2], fov: 56 },
  { t: 34.5, pos: [-0.9, 2.3, 10.6], look: [-1.8, 2.0, -3.2], fov: 58 },
  { t: 36.7, pos: [0.4, 2.3, 9.8], look: [0.6, 0.5, -2.0], fov: 50 },
];
const CAPS = [
  { from: [-0.4, 3.3, LANE] as V3, land: [-1.0, 0.06, 0.6] as V3, tl: 35.05, col: "#5f7050", sp: 5 },
  { from: [0.9, 3.3, LANE - 0.08] as V3, land: [1.6, 0.06, -0.2] as V3, tl: 35.4, col: "#586a4c", sp: -6 },
  { from: [2.2, 3.3, LANE - 0.02] as V3, land: [3.0, 0.06, 0.9] as V3, tl: 35.75, col: "#667a58", sp: 7 },
  { from: [5.5, 3.3, -2.0] as V3, land: [4.3, 0.06, 0.3] as V3, tl: 36.1, col: "#5a6a58", sp: -5 },
];
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const S6 = ({ t, f }: Ctx) => {
  const dt = t - BL, mm = 36 + 6 * Easing.out(Easing.back(1.2))(clamp((t - 31.7) / 1.3)), cs = CASE_Z, cp: V3 = [CASE_X1, 0.35, cs];
  const sash = dt < 0 ? 0.95 : 0.95 + 0.25 * seg(dt, 0, 0.12), hop = dt > 0 ? 1.2 * Math.exp(-dt * 3.5) : 0;
  return (<>
    <Cam t={t} keys={K6} impacts={[[BL, 0.05]]} fovKick={[BL]} />
    <RoomSet t={t} sash={sash} mm={Math.min(42, mm)} hh={12} hop={hop} shafts={dt < 0.05} pines={4} />
    {dt < 0 ? <CaseOnFloor t={t} /> : null}
    {t > 31.9 ? <RoomCast t={t} f={f} victims={dt < 0.1} hitlerOn={false} /> : null}
    {dt >= 0 ? <>
      <Glow p={cp} r={7} color="rgba(255,230,160,1)" o={Math.max(0, 1 - dt * 1.4)} />
      <Boom p={[cp[0], 1.0, cp[2] + 0.5]} k={dt < 0.7 ? clamp(dt / 0.2) : 0} r={3.6} spin={dt * 2} />
      <RingFX p={[cp[0], 0.05, cp[2]]} r={0.6 + dt * 22} w={0.1} color="255,240,200" o={Math.max(0, 1 - dt * 1.6)} flat />
      <RingFX p={[cp[0], 1.2, cp[2] + 0.4]} r={0.5 + dt * 14} w={0.07} color="255,255,255" o={Math.max(0, 1 - dt * 2.2)} />
      <Plume p={[cp[0], 0.5, cp[2]]} t={t} t0={BL} n={7} step={0.05} color="#ff8a1c" color2="#ffd23a" r0={0.6} grow={1.4} rise={2.6} spread={0.9} life={0.9} fade={0.9} />
      <Plume p={[cp[0], 0.6, cp[2]]} t={t} t0={BL + 0.1} n={14} step={0.12} color="#8c857a" color2="#6f6a62" r0={0.45} grow={0.4} rise={1.9} spread={1.1} drift={[0.4, 0, 0.2]} life={3.0} fade={0.8} />
      <Plume p={[cp[0] + 0.5, 0.2, cp[2] + 0.5]} t={t} t0={BL + 0.1} n={8} step={0.12} color="#cbbd9c" color2="#b3a584" r0={0.4} grow={0.45} rise={0.4} spread={2.0} drift={[0.6, 0, 0.8]} life={2.0} fade={0.8} />
      {Array.from({ length: 10 }, (_, i) => { const p = ballistic([cp[0] + 0.3, 0.6, cp[2]], [1.5 + rnd(i, 1) * 6, 4 + rnd(i, 2) * 5, -1 + rnd(i, 3) * 5], dt - 0.02, 18, 0.1, 0.3); return <Box key={"d" + i} p={p} s={[0.55, 0.12, 0.14]} color={i % 2 ? "#a9743a" : "#7a4a2a"} rot={[dt * (3 + i), dt * 4 + i, i]} line={2} />; })}
      {Array.from({ length: 16 }, (_, i) => { const p = ballistic([-1 + rnd(i, 4) * 5, 1.75, -2.2 + rnd(i, 5) * 1.5], [-1.5 + rnd(i, 6) * 5, 4.5 + rnd(i, 7) * 6, -1 + rnd(i, 8) * 4], dt, 12, 0.05, 0.2); return <Box key={"p" + i} p={p} s={[0.5, 0.012, 0.36]} color="#f4f0e0" rot={[dt * (4 + i % 3), dt * 2.5 + i, 0.4 * i]} line={1} />; })}
      {Array.from({ length: 9 }, (_, i) => { const wx = HUT.WIN_X[i % 3], p: V3 = [wx - 0.8 + rnd(i, 9) * 1.6 + dt * (rnd(i, 10) - 0.5) * 5, 2.8 + rnd(i, 11) * 1.6 + dt * (2 + rnd(i, 12) * 3) - 9 * dt * dt, HUT.ZB - 0.2 - dt * (7 + rnd(i, 13) * 6)]; return p[1] > 0.1 ? <Box key={"g" + i} p={p} s={[0.5, 0.04, 0.36]} color="#bfe3ff" opacity={0.65} rot={[dt * 6 + i, dt * 5, i]} line={1} /> : null; })}
      {CAPS.map((cap, i) => { const tL = BL + 0.1, tau = cap.tl - tL, v: V3 = [(cap.land[0] - cap.from[0]) / tau, (cap.land[1] - cap.from[1] + 9 * tau * tau) / tau, (cap.land[2] - cap.from[2]) / tau]; if (dt < 0.1) return null; const p = ballistic(cap.from, v, t - tL, 18, 0.06, 0.25), air = clamp((cap.tl - t) / 0.5); return <Cap key={i} p={[p[0], p[1] - 0.06, p[2]]} yaw={cap.sp * 0.3} rot={[air * (t - tL) * cap.sp * 0.8, 0, air * (t - tL) * cap.sp * 0.5 + 0.12 * (1 - air)]} s={1.15} color={cap.col} />; })}
    </> : null}
  </>);
};
export const S6Overlay = ({ t }: Ctx) => {
  const dt = t - BL, flash = dt < 0 ? 0 : dt < 0.08 ? 1 : 1 - seg(dt, 0.08, 0.75, Easing.out(Easing.cubic)), haze = dt < 0 ? 0 : 0.42 * seg(dt, 0.05, 0.5) * (1 - 0.5 * seg(dt, 0.5, 2.4));
  return (<>{haze > 0.004 ? <AbsoluteFill style={{ background: `rgba(150,132,108,${haze})` }} /> : null}{flash > 0.004 ? <AbsoluteFill style={{ background: `rgba(255,250,235,${flash})` }} /> : null}</>);
};
