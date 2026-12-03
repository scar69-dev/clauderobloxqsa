// S7a 36.48-40.40 Hitler staggers out | S7b 40.40-46.00 Stauffenberg watches the smoke | S8 46.00-49.51 blueprint: the oak leg | S9a 49.51-53.06 eighteen inches | S9b 53.06-55.36 globe
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../../style/toon";
import { Person, Lights, Door, seg, lerp, clamp, V3 } from "../../style/kit";
import { Glow } from "../../style/props";
import { Cam, Key } from "../../style/extra";
import { Hut, HUT, Outside, Pine, Bunker, StaffCar, Plume, RingFX, WorldGlobe, ballistic } from "../../style/history";
import { Stars } from "../../style/extra";
import { hitler, stauff, guard, offA, Ctx, WALK, inOut, track } from "./common";
import { RoomSet, CaseOnFloor, LANE, CASE_X1, CASE_Z, caseAt } from "./room";

const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ZF = HUT.ZF;

/* =================== S7a: the front of the barracks, smoke, Hitler staggers out =================== */
const K7a: Key[] = [
  { t: 36.4, pos: [6.2, 1.7, 16.0], look: [0.0, 2.2, 7.0], fov: 54 },
  { t: 37.4, pos: [3.6, 1.6, 15.2], look: [0.3, 2.2, 8.6], fov: 50 },
  { t: 38.3, pos: [1.5, 0.8, 14.0], look: [0.0, 1.1, 10.2], fov: 42 },
  { t: 39.3, pos: [0.6, 2.4, 16.4], look: [0.1, 2.12, 10.6], fov: 37 },
  { t: 40.6, pos: [0.5, 2.4, 15.8], look: [0.1, 2.12, 10.6], fov: 36 },
];
export const Compound: React.FC<{ t: number; door: number; sash: number; smokeT0: number; car?: boolean }> = ({ t, door, sash, smokeT0, car = true }) => (<>
  <Lights warm="#ffe9b8" />
  <Outside pines={7} ground={false} sun={false} />
  <Surface p={[0, -0.02, 0]} s={[240, 240]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#6aa04f" b="#6aa04f" />
  <Surface p={[0, 0.006, 24]} s={[4.4, 36]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#d2c49f" b="#d2c49f" /><Surface p={[0, 0.007, 8.8]} s={[7, 5]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#c4b58e" b="#c4b58e" />
  <Bunker p={[-14, 0, 12]} />
  {[[-10.5, 14.6], [-9.2, 14.9], [-17.8, 14.6]].map(([x, z], i) => <Box key={i} p={[x, 0.32, z]} s={[1.5, 0.64, 0.8]} color="#c9b88a" line={2} rot={[0, 0.1 * i, 0]} />)}
  <Hut sash={sash} roof front outer frontDoor /><Door p={[0, 0, ZF + 0.12]} color="#6a4126" open={door} />
  {/* smoky dark behind every opening */}
  <Box p={[0, 2.0, ZF - 0.5]} s={[2.5, 4.0, 0.08]} color="#26262c" />{[-4.6, 4.6].map((x) => <Box key={x} p={[x, 3.6, ZF - 0.5]} s={[2.5, 2.3, 0.08]} color="#26262c" />)}
  {[-4.6, 4.6].map((x, i) => <Plume key={x} p={[x, 3.3, ZF + 0.35]} t={t} t0={smokeT0 + 0.1 * i} n={26} step={0.3} color="#4a4a54" color2="#2d2d36" r0={0.45} grow={0.4} rise={1.5} spread={0.4} drift={[0.3 * (i ? 1 : -1), 0, 0.15]} life={3.0} fade={0.9} />)}
  <Plume p={[0, 3.6, ZF + 0.3]} t={t} t0={smokeT0 + 1.0} n={7} step={0.2} color="#5a5a62" color2="#38383f" r0={0.35} grow={0.3} rise={1.1} spread={0.25} drift={[0, 0, 0]} life={2.2} fade={0.9} />
  {Array.from({ length: 12 }, (_, i) => <Box key={"sh" + i} p={[(i % 2 ? 4.6 : -4.6) + (rnd(i, 1) - 0.5) * 3.4, 0.04, ZF + 0.8 + rnd(i, 2) * 3]} s={[0.4 + 0.3 * rnd(i, 3), 0.03, 0.3 + 0.2 * rnd(i, 4)]} color="#bfe3ff" opacity={0.7} rot={[0, rnd(i, 5) * 3, 0]} line={1} />)}
  {car ? <StaffCar p={[11, 0, 15]} rotY={-0.5} /> : null}
  {[[-26, 4], [-22, -3], [24, 2], [27, -8], [-30, 20], [30, 18], [-24, 30], [26, 32], [-34, 10]].map(([x, z], i) => <Pine key={i} p={[x, 0, z]} s={1.6 + (i % 3) * 0.3} tone={i % 2} />)}
</>);
export const S7a = ({ t, f }: Ctx) => {
  const door = -1.15 + 0.14 * Math.exp(-(t - 36.4) * 2.6) * Math.cos((t - 36.4) * 9);
  const hz = track(t, [[36.48, 5.7], [37.3, 7.9], [38.35, 10.0], [39.3, 10.6]]), hx = 0.5 * Math.sin((t - 36.5) * 2.9) * (1 - seg(t, 38.2, 39.2)), moving = t < 38.95;
  const burn = 0.75 + 0.25 * seg(t, 37.5, 38.5), armK = t > 38.8 ? seg(t, 38.8, 39.2) : 1;
  return (<>
    <Cam t={t} keys={K7a} />
    <Compound t={t} door={door} sash={1.25} smokeT0={34.5} />
    <Person p={[hx, 0, hz]} h={3.4} look={hitler} f={f} pose={{ mood: t < 39.0 ? "shock" : "worry", burn, dazed: 1, ring: seg(t, 38.9, 39.2), arms: t > 38.8 ? "head" : "down", armK, walk: (hz - 5.7) * WALK, speed: moving ? 0.5 : 0, tilt: 0.13 * Math.sin(t * 5.3) * (1 - 0.6 * seg(t, 38.6, 39.4)), hunch: 0.6, sweat: 0.3, lookX: 0.4 * Math.sin(t * 1.7) }} />
  </>);
};
export const S7aOverlay = ({ t }: Ctx) => {
  const k = seg(t, 39.0, 39.3) * (0.5 + 0.5 * Math.sin(t * 22)) * 0.16;
  return k > 0.004 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0) 35%, rgba(255,255,255,1) 130%)", opacity: k * 5, mixBlendMode: "screen" }} /> : null;
};

/* =================== S7b: Stauffenberg on the rise, the black column over the trees =================== */
const SB: V3 = [-0.4, 0, 29.5];
const K7b: Key[] = [
  { t: 40.3, pos: [1.2, 2.8, 38.0], look: [-1.0, 4.6, 12.0], fov: 54 },
  { t: 41.6, pos: [1.0, 2.6, 37.6], look: [-1.2, 4.8, 12.0], fov: 54 },
  { t: 42.2, pos: [0.4, 2.2, 37.0], look: [-3.2, 12.0, 8.0], fov: 56 },
  { t: 43.0, pos: [0.8, 2.6, 40.5], look: [-1.2, 7.0, 12.0], fov: 58 },
  { t: 44.0, pos: [0.8, 2.6, 36.0], look: [-0.4, 2.6, 29.5], fov: 42 },
  { t: 45.0, pos: [0.4, 2.5, 34.2], look: [-0.35, 2.3, 29.5], fov: 37 },
  { t: 46.0, pos: [1.8, 2.4, 35.0], look: [1.6, 2.2, 29.5], fov: 44 },
];
export const S7b = ({ t, f }: Ctx) => {
  const lower = seg(t, 44.75, 45.25, inOut), turn = seg(t, 45.3, 45.5), walkX = seg(t, 45.4, 46.2, Easing.inOut(Easing.quad)) * 3.4;
  return (<>
    <Cam t={t} keys={K7b} />
    <Compound t={t} door={-1.15} sash={1.25} smokeT0={34.5} car={false} />
    {/* the black column (grows since the blast) */}
    <Plume p={[0, 6.5, 0.5]} t={t} t0={34.2} n={44} step={0.28} color="#3a3a42" color2="#1f1f26" r0={1.4} grow={0.55} rise={3.0} spread={1.2} drift={[-1.0, 0, 0.4]} life={9} />
    {/* a row of pines in front of the hut so the column rises over the trees */}
    {Array.from({ length: 11 }, (_, i) => <Pine key={"r" + i} p={[-20 + i * 4 + rnd(i, 8) * 1.2, 0, 14 + (i % 2) * 2.2]} s={1.9 + 0.5 * rnd(i, 9)} tone={i % 2} />)}
    <StaffCar p={[4.6, 0, 31.4]} rotY={-0.35} />
    <Person p={[SB[0] + walkX, 0, SB[2]]} h={3.4} look={stauff} f={f} pose={{ mood: t < 43.3 ? "deadpan" : t < 44.7 ? "worry" : "gulp", hunch: 0.35 + 0.7 * lower, tilt: -0.1 * lower, arms: "down", walk: walkX * WALK, speed: walkX > 0.02 && walkX < 3.35 ? 0.7 : 0, sweat: 0.3, lookX: t < 45.3 ? -0.9 : 1 - 2 * (1 - turn) * 0 }} />
    <Person p={[2.6, 0, 33.6]} h={3.2} look={guard} f={f + 9} res={0.8} pose={{ mood: "shock", arms: "down", lookX: -0.8, sweat: 0.4 }} />
  </>);
};

/* =================== S8: blueprint — the oak leg takes the blast =================== */
const O8: V3 = [CASE_X1, 0, CASE_Z], SLAB = { x0: -4.4, x1: -3.3, z0: -3.3, z1: -0.7 }, NANG = 360;
const rayRect = (ox: number, oz: number, dx: number, dz: number) => {
  let t0 = 0, t1 = Infinity;
  for (const [o, d, a, b] of [[ox, dx, SLAB.x0, SLAB.x1], [oz, dz, SLAB.z0, SLAB.z1]] as [number, number, number, number][]) {
    if (Math.abs(d) < 1e-9) { if (o < a || o > b) return Infinity; } else { let ta = (a - o) / d, tb = (b - o) / d; if (ta > tb) { const q = ta; ta = tb; tb = q; } t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return Infinity; }
  }
  return t0;
};
const DIST = Array.from({ length: NANG }, (_, i) => { const th = (i / NANG) * Math.PI * 2; return rayRect(O8[0], O8[2], Math.cos(th), Math.sin(th)); });
const SX = 18, SZ = 13, XC = -2.5, ZC = -2.0;
const Shock: React.FC<{ k: number }> = ({ k }) => (
  <CanvasPlane p={[XC, 0.03, ZC]} rot={[-Math.PI / 2, 0, 0]} s={[SX, SZ]} px={[720, 520]} additive draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); if (k <= 0) return;
    const px = (x: number, z: number): [number, number] => [((x - (XC - SX / 2)) / SX) * W, ((z - (ZC - SZ / 2)) / SZ) * H];
    for (let ring = 0; ring < 5; ring++) {
      const R = k * 7.2 - ring * 0.9; if (R < 0.15) continue; const a = Math.max(0, 1 - R / 9) * (1 - ring * 0.13);
      c.strokeStyle = `rgba(150,240,255,${Math.min(1, a * 1.3)})`; c.lineWidth = 11 - ring * 1.3; c.beginPath(); let pen = false;
      for (let i = 0; i <= NANG; i++) { const th = (i / NANG) * Math.PI * 2, d = DIST[i % NANG]; if (R <= d) { const [x, y] = px(O8[0] + R * Math.cos(th), O8[2] + R * Math.sin(th)); if (!pen) { c.moveTo(x, y); pen = true; } else c.lineTo(x, y); } else pen = false; }
      c.stroke();
      // splash where the front meets the slab
      c.fillStyle = `rgba(255,170,60,${Math.min(1, a * 1.6)})`;
      for (let i = 0; i < NANG; i += 3) { const d = DIST[i]; if (isFinite(d) && Math.abs(R - d) < 0.1) { const th = (i / NANG) * Math.PI * 2, [x, y] = px(O8[0] + d * Math.cos(th), O8[2] + d * Math.sin(th)); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } }
    }
  }} />
);
const orbit = (az: number, el: number, R: number, C: V3): V3 => [C[0] + R * Math.sin(az) * Math.cos(el), C[1] + R * Math.sin(el), C[2] + R * Math.cos(az) * Math.cos(el)];
const C8: V3 = [-4.3, 0.9, -2.2];
const K8: Key[] = [16, 25, 34, 43, 52, 60].map((deg, i) => ({ t: 45.9 + i * 0.7, pos: orbit((deg * Math.PI) / 180, 0.78 - 0.03 * i, 13.0 - 0.5 * i, C8), look: [-4.6, 1.0, -2.6] as V3, fov: 50 }));
export const S8 = ({ t, f }: Ctx) => {
  const lit = seg(t, 46.3, 46.95, Easing.out(Easing.cubic)), kb = t - 47.2, mix = (a: number, b: number, k: number) => Math.round(lerp(a, b, k));
  const slab = `rgb(${mix(0x2d, 0xff, lit)},${mix(0x6b, 0x9a, lit)},${mix(0xd6, 0x2e, lit)})`, pocket = seg(t, 48.35, 48.8);
  return (<>
    <Cam t={t} keys={K8} />
    <ambientLight intensity={2.2} /><directionalLight position={[3, 9, 6]} intensity={1.2} color="#bcd8ff" />
    <CanvasPlane p={[XC, 0.01, ZC]} rot={[-Math.PI / 2, 0, 0]} s={[60, 54]} px={[1440, 1296]} once draw={(c, W, H) => {
      c.fillStyle = "#0c2a63"; c.fillRect(0, 0, W, H); c.lineWidth = 2; for (let x = 0; x <= W; x += 24) { c.strokeStyle = x % 120 === 0 ? "rgba(140,200,255,.6)" : "rgba(110,170,255,.28)"; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 24) { c.strokeStyle = y % 120 === 0 ? "rgba(140,200,255,.6)" : "rgba(110,170,255,.28)"; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    }} />
    {/* table: translucent blue, the oak leg turns warm */}
    <Box p={[0, 1.74, -2.0]} s={[9.8, 0.1, 2.8]} color="#2d6bd6" opacity={0.55} line={3} />
    <Box p={[3.85, 0.8, -2.0]} s={[1.1, 1.62, 2.6]} color="#2d6bd6" opacity={0.7} line={3} />
    <Box p={[-3.85, 0.84, -2.0]} s={[1.1, 1.68, 2.6]} color={slab} line={4} />
    <Glow p={[-3.85, 1.0, -0.6]} r={2.6 * lit} color="rgba(255,150,40,1)" o={0.6 * lit} />
    <group position={[O8[0], 0, O8[2]]}><Box p={[0, 0.31, 0]} s={[0.9, 0.62, 0.28]} color="#dff0ff" line={3} rot={[0, 0.3, 0]} /></group>
    {kb > 0 && kb < 0.4 ? <Glow p={[O8[0], 0.5, O8[2]]} r={1.0 + kb * 6} color="rgba(255,235,170,1)" o={1 - kb / 0.4} /> : null}
    <Shock k={kb} />
    <Person p={[-5.8, 0, -2.0]} h={3.4} look={hitler} f={f} tint="rgba(110,170,255,.5)" pose={{ mood: pocket > 0.5 ? "gulp" : "deadpan", hunch: 0.5, lookX: 0, armR: [0.3, 0.436], armRK: 1 }} />
    {pocket > 0 ? <><RingFX p={[-5.8, 0.05, -2.0]} r={1.6 + 0.1 * Math.sin(t * 6)} w={0.07} color="120,255,230" o={pocket} flat /><RingFX p={[-5.8, 0.05, -2.0]} r={2.3 + 0.15 * Math.sin(t * 6 + 1)} w={0.04} color="120,255,230" o={0.6 * pocket} flat /><Glow p={[-5.8, 1.9, -2.2]} r={2.8} color="rgba(120,255,230,1)" o={0.55 * pocket} /></> : null}
    {/* frozen debris hanging in the air */}
    {Array.from({ length: 14 }, (_, i) => <Box key={i} p={[O8[0] + (rnd(i, 1) - 0.4) * 3.6, 0.5 + rnd(i, 2) * 2.4, O8[2] + (rnd(i, 3) - 0.2) * 3.2]} s={[0.35, 0.03, 0.25]} color={i % 3 ? "#e6f1ff" : "#ff9a2e"} rot={[rnd(i, 4) * 3 + t * 0.1, rnd(i, 5) * 3, rnd(i, 6) * 3]} line={1} />)}
  </>);
};

/* =================== S9a: eighteen inches (camera behind the lane: case -> leg -> Hitler in one line) =================== */
const K9a: Key[] = [
  { t: 49.4, pos: [-1.0, 1.9, -8.6], look: [-4.6, 1.3, -2.6], fov: 50 },
  { t: 51.0, pos: [-1.8, 1.9, -7.8], look: [-4.2, 1.0, -3.4], fov: 46 },
  { t: 52.8, pos: [-3.0, 2.0, -7.4], look: [-4.7, 1.2, -3.0], fov: 46 },
  { t: 53.4, pos: [-3.2, 2.0, -7.4], look: [-4.8, 1.2, -3.0], fov: 46 },
];
const TAPE_LEN = 1.5;
export const S9a = ({ t, f }: Ctx) => {
  const c0 = caseAt(9).p, slide = seg(t, 51.95, 52.7, Easing.inOut(Easing.cubic)), cx = lerp(c0[0], c0[0] - TAPE_LEN, slide);
  const tape = seg(t, 50.6, 51.4, Easing.out(Easing.cubic)), label = seg(t, 51.3, 51.6, Easing.out(Easing.back(2))), dots = seg(t, 52.7, 53.1);
  const TZ = c0[2] - 0.75, tw = TAPE_LEN * tape, ghostO = 0.42 * seg(slide, 0.03, 0.3) * (1 - seg(slide, 0.75, 1)); // the afterimage only shows once the real case has left its old spot
  return (<>
    <Cam t={t} keys={K9a} />
    <RoomSet t={t} sash={0.5} mm={31} shafts={false} />
    <Person p={[-5.8, 0, -2.0]} h={3.4} look={hitler} f={f} pose={{ mood: slide > 0.85 ? "worry" : "deadpan", hunch: 0.5, lookX: 0, armR: [0.3, 0.436], armRK: 1 }} />
    {/* the case: its old spot (ghost) + the real one sliding to the other side of the leg */}
    {ghostO > 0.01 ? <CaseGhost p={[c0[0], 0, c0[2]]} o={ghostO} yaw={caseAt(9).yaw} /> : null}
    <group position={[cx - c0[0], 0, 0]}><CaseOnFloor t={9} /></group>
    {/* tape measure (stands up so it reads from the camera) */}
    {tape > 0.02 ? <>
      <Box p={[c0[0] + 0.1, 0.95, TZ]} s={[0.36, 0.34, 0.2]} color="#1d1d28" line={3} />
      <CanvasPlane p={[c0[0] - 0.08 - tw / 2, 0.95, TZ]} s={[tw + 0.001, 0.26]} px={[Math.max(8, Math.round(tw * 240)), 62]} face draw={(c, W, H) => {
        c.fillStyle = "#ffd23a"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, W - 4, H - 4); c.lineWidth = 3; for (let i = 0; i <= 18; i++) { const x = (i / 18) * 240 * TAPE_LEN; if (x > W) break; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, i % 6 === 0 ? 32 : 18); c.stroke(); }
      }} />
      <Box p={[c0[0] - 0.08 - tw, 0.95, TZ]} s={[0.05, 0.4, 0.05]} color="#d9342b" line={2} />
    </> : null}
    {label > 0 ? <CanvasPlane p={[c0[0] - 0.08 - TAPE_LEN / 2, 1.28 + 0.05 * label, TZ + 0.02]} s={[0.95 * label, 0.44 * label]} px={[240, 110]} face draw={(c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 9; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = "#1a2a66"; c.font = "900 66px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("18 in", W / 2, H / 2 + 3); }} /> : null}
    {/* the line from the case to Hitler is now open */}
    {Array.from({ length: 9 }, (_, i) => { const k = (i + 1) / 10; return dots > i / 9 ? <Ball key={i} p={[lerp(cx, -5.8, k), lerp(0.5, 1.6, k), lerp(c0[2], -2.0, k)]} r={0.1 + 0.03 * Math.sin(t * 12 + i)} color="#ff3b4a" ink={0.03} /> : null; })}
  </>);
};
const CaseGhost: React.FC<{ p: V3; o: number; yaw?: number }> = ({ p, o, yaw = 0 }) => <group position={p} rotation={[0, yaw, 0]}><Box p={[0, 0.31, 0]} s={[0.9, 0.62, 0.28]} color="#ffffff" opacity={o} line={2} /></group>;

/* =================== S9b: the century ends differently =================== */
export const S9b = ({ t }: Ctx) => {
  const k = seg(t, 53.4, 54.6), alt = t >= 54.71, push = seg(t, 53.0, 55.4), flash = t >= 54.71 ? 1 - seg(t, 54.71, 55.05) : 0;
  const ticks = 100, on = Math.floor(k * ticks);
  return (<>
    <Cam t={t} keys={[{ t: 53.0, pos: [0, 1.5, 14.0], look: [0, 0.4, 0], fov: 46 }, { t: 55.5, pos: [0, 1.5, 12.2], look: [0, 0.4, 0], fov: 46 }]} />
    <Lights warm="#fff2d8" />
    <Stars p={[0, 0, -30]} s={[90, 120]} t={t} top="#05031a" bottom={alt ? "#4a1670" : "#0f2a66"} n={220} />
    <WorldGlobe p={[0, 1.5, 0]} r={2.3} rotY={t * 0.5} alt={alt} />
    <CanvasPlane p={[0, 1.5, 0.2]} s={[6.0, 6.0]} px={[640, 640]} face additive draw={(c, W, H) => {
      c.clearRect(0, 0, W, H); const cx = W / 2, cy = H / 2, R = W * 0.45;
      for (let i = 0; i < ticks; i++) { const a = -Math.PI / 2 + (i / ticks) * Math.PI * 2, lit = i < on, big = i % 10 === 0; c.strokeStyle = lit ? (alt ? "rgba(255,200,90,.95)" : "rgba(130,235,255,.95)") : "rgba(255,255,255,.22)"; c.lineWidth = big ? 7 : 3.5; c.beginPath(); c.moveTo(cx + Math.cos(a) * (R - (big ? 26 : 14)), cy + Math.sin(a) * (R - (big ? 26 : 14))); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); }
    }} />
    <Glow p={[0, 1.5, -0.5]} r={4.4} color={alt ? "rgba(255,170,60,1)" : "rgba(90,170,255,1)"} o={0.28} />
    {void push}
    {flash > 0 ? <Glow p={[0, 1.5, 2.0]} r={7} color="rgba(255,255,255,1)" o={flash} /> : null}
  </>);
};
export const S9bOverlay = ({ t }: Ctx) => {
  const fl = t >= 54.71 ? 1 - seg(t, 54.71, 55.0) : 0;
  return fl > 0.01 ? <AbsoluteFill style={{ background: "#fff", opacity: fl * 0.85 }} /> : null;
};
void Cyl; void Ball; void clamp; void ballistic; void LANE; void offA;
