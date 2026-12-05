// S1 0-3.39 Babylon gate | S2 3.39-6.84 ten days of fever | S3 6.84-10.92 soldiers demand | S4 10.92-16.30 they file past his bed
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../../style/toon";
import { Person, V3, clamp, lerp } from "../../style/kit";
import { Glow, Shaft, Dust } from "../../style/props";
import { Cam, Key, Extrude } from "../../style/extra";
import { RingFX } from "../../style/history";
import { IshtarGate, Ziggurat, Palm, MudHouse, Stele, Spear, Shield, WaxTablet, CedarDoors, PalaceWall, Column, Torch, Amphora, TexExtrude, canvasTex, drawGlaze } from "../../style/ancient";
import { alexBed, soldiers, guardA, guardB, physician, servant } from "./cast";
import { Ctx, WALK, track, camPos, ikTo, toWorld } from "./common";
import { Bedchamber, ModeLights, SkyDome, ALEXB, PHYS, TABLET, SERV, BEDP } from "./sets";

// cylinder between two world points (poles, spear shafts)
export const Stick: React.FC<{ a: V3; b: V3; r?: number; color?: string }> = ({ a, b, r = 0.035, color = "#8a5a2e" }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <group position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q}><Cyl p={[0, 0, 0]} rt={r} h={L} color={color} line={2} /></group>;
};
const robe1 = { skin: "#d9a87a", body: "#c8642e", outfit: "robe" as const, shirt: "#e9c98a", skirt: "#c8642e", skirtLen: 1, hair: "short" as const, hairColor: "#1d120c", beard: "#1d120c", shoe: "#5a3a1e" };
const robe2 = { skin: "#c58c5c", body: "#2f8f8a", outfit: "robe" as const, shirt: "#f2e6c6", skirt: "#2f8f8a", skirtLen: 1, hair: "long" as const, hairColor: "#1a0f0a", shoe: "#5a3a1e" };

/* =================== S1: Babylon, June 323 BC =================== */
const K1: Key[] = [
  { t: 0.0, pos: [6.35, 1.72, 3.7], look: [6.05, 1.62, 0.5], fov: 44 },
  { t: 0.85, pos: [4.4, 2.2, 9.6], look: [2.2, 3.2, 0], fov: 48 },
  { t: 1.65, pos: [0.6, 1.85, 17.4], look: [-0.6, 3.2, 0], fov: 50 },
  { t: 2.6, pos: [0.6, 3.8, 21.5], look: [0.8, 8.0, -6], fov: 53 },
  { t: 3.55, pos: [-0.3, 6.0, 24.0], look: [9, 27, -50], fov: 56 },
];
export const S1 = ({ t, f }: Ctx) => {
  const w1 = -7 + 1.7 * t, w2 = 2.0 - 1.5 * t; // w2 stays out of the crane path and out of the caption band: enters from the left at ~1.2 s, passes behind the stele
  return (<>
    <Cam t={t} keys={K1} />
    <ambientLight intensity={1.55} color="#fff4e0" /><directionalLight position={[6, 12, 6]} intensity={1.45} color="#fff1c8" /><directionalLight position={[-6, 3, 4]} intensity={0.4} color="#9ab8ff" />
    <SkyDome top="#1d5fd0" mid="#62b4f2" bottom="#fff1c8" />
    <Glow p={[18, 40, -70]} r={34} color="rgba(255,248,205,1)" o={1} /><Glow p={[18, 40, -69]} r={14} color="rgba(255,255,240,1)" o={1} /><mesh position={[18, 40, -72]}><sphereGeometry args={[3.8, 24, 16]} /><meshBasicMaterial color="#fffef6" /></mesh>
    <Surface p={[0, 0, -10]} s={[160, 120]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#e3c48e" b="#e3c48e" unit={8} />
    <Surface p={[0, 0.01, 12]} s={[5.4, 26]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#f2ead6" b="#d9c7a3" unit={1.35} />
    <Surface p={[0, 0.01, -10]} s={[5.4, 18]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#f2ead6" b="#d9c7a3" unit={1.35} />
    <IshtarGate p={[0, 0, 0]} />
    <Ziggurat p={[-7, 0, -46]} s={1.05} rotY={0.25} />
    {[[-6, -16], [7, -18], [-13, -24], [14, -26], [-20, -12], [21, -14]].map(([x, z], i) => <MudHouse key={i} p={[x, 0, z]} s={[5, 3 + (i % 3), 4.5]} />)}
    {[[-4.8, 4], [4.9, 4.6], [-5.4, 10], [5.6, 11], [-6, 16.5], [6.3, 17.5]].map(([x, z], i) => <Palm key={i} p={[x, 0, z]} h={6 + (i % 3) * 0.6} t={t + i} rotY={i * 0.7} lean={0.1 + (i % 2) * 0.06} />)}
    {[[-11, 6], [12, 7.5]].map(([x, z], i) => <MudHouse key={"h" + i} p={[x, 0, z]} s={[5.5, 3.4, 5]} rotY={i ? -0.2 : 0.2} />)}
    <Amphora p={[-3.4, 0, 6.2]} s={0.8} /><Amphora p={[-3.0, 0, 6.9]} s={0.65} color="#b84a26" />
    <Stele p={[-0.5, 0, 11.0]} rotY={0.15} s={1.15} lines={["BABYLON", "323 BC"]} />
    {/* gate guards with upright spears */}
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <Person p={[s * 2.55, 0, 1.0]} look={s < 0 ? guardA : guardB} f={f} pose={{ mood: "deadpan", armR: [0.2, 0.5], flip: s < 0 }} />
      <Spear p={[s * 3.05, 0, 1.02]} len={3.6} />
    </React.Fragment>)}
    {/* townsfolk crossing the square (lateral walks only) */}
    <Person p={[w1, 0, 3.6]} look={robe1} f={f} pose={{ walk: (w1 + 7) * WALK, speed: 0.7, mood: "smile" }} />
    <group><Person p={[w2, 0, 5.4]} look={robe2} f={f} pose={{ walk: (2.0 - w2) * WALK, speed: 0.6, mood: "smile", flip: true, armR: [0.1, 0.86], armL: [-0.1, 0.86] }} />
      <Ball p={[w2, 2.45, 5.4]} r={0.3} s={[1, 1.15, 1]} color="#c8642e" ink={0.04} /></group>
    <Dust t={t} n={10} area={[6, 6, 4]} color="rgba(255,240,200,.85)" />
  </>);
};

/* =================== S2: Alexander has burned with fever for ten days =================== */
const K2: Key[] = [
  { t: 3.2, pos: [-2.0, 1.98, -1.1], look: [-2.25, 1.8, -3.2], fov: 56 },
  { t: 4.4, pos: [-0.2, 3.1, 3.4], look: [-1.6, 1.7, -3.0], fov: 52 },
  { t: 5.2, pos: [1.6, 2.4, 3.3], look: [1.4, 1.55, -1.7], fov: 48 },
  { t: 5.75, pos: [2.1, 2.05, 2.45], look: [1.72, 1.5, -1.62], fov: 46 },
  { t: 6.95, pos: [2.2, 2.0, 2.25], look: [1.74, 1.5, -1.62], fov: 45 },
];
export const FanPole: React.FC<{ base: V3; head: V3; t: number }> = ({ base, head, t }) => {
  const sw = Math.sin(t * 5.2) * 0.35;
  const fan: [number, number][] = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * 0.85, Math.sin(a) * 0.85] as [number, number]; });
  return (<>
    <Stick a={base} b={head} r={0.04} color="#7a5230" />
    <group position={head} rotation={[0, 0.35, sw]}>
      <Extrude pts={[[0, -0.06], ...fan]} depth={0.04} color="#3cb257" line={3} />
      {[0.25, 0.5, 0.75].map((k) => <Box key={k} p={[Math.cos(k * Math.PI) * 0.42, Math.sin(k * Math.PI) * 0.42, 0.03]} s={[0.04, 0.8, 0.02]} rot={[0, 0, k * Math.PI - Math.PI / 2]} color="#2a7a3a" line={1} />)}
      <Ball p={[0, 0, 0.02]} r={0.09} color="#e0b040" ink={0.02} />
    </group>
  </>);
};
export const S2 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K2), k10 = clamp((t - 5.55) / 0.32);
  const tip = (k: number): V3 => [TABLET[0] + lerp(-0.04, 0.18, k), TABLET[1] + lerp(-0.13, 0.13, k), TABLET[2] + 0.04];
  const stylus = t < 5.4 ? tip(0) : t < 5.55 ? tip(0) : tip(k10);
  const idle: V3 = [TABLET[0] + 0.3, TABLET[1] - 0.25, TABLET[2] + 0.2], hp = t < 5.25 ? idle : t < 5.55 ? (lerp(0, 1, clamp((t - 5.25) / 0.3)) < 1 ? [lerp(idle[0], stylus[0], clamp((t - 5.25) / 0.3)), lerp(idle[1], stylus[1], clamp((t - 5.25) / 0.3)), lerp(idle[2], stylus[2], clamp((t - 5.25) / 0.3))] as V3 : stylus) : stylus;
  const physArm = ikTo(PHYS, 2.5, hp, cam);
  const servHand = toWorld(SERV, [0.2 * 2.5, 0.54 * 2.5, 0.06], cam);
  const fanHead: V3 = [-2.6 + Math.sin(t * 2.6) * 0.15, 3.55, -3.35];
  return (<>
    <Cam t={t} keys={K2} />
    <ModeLights mode="day" />
    <Bedchamber t={t} mode="day" lamp={1} brazier={1} />
    <Person p={ALEXB} look={alexBed} f={f} shadow={false} pose={{ mood: "worry", lids: 0.6, flush: 1, sweat: 0.85, lookY: 0.25, lookX: -0.2 }} />
    <Glow p={[ALEXB[0], 1.85, ALEXB[2] - 0.2]} r={1.9} color="rgba(255,80,40,1)" o={0.32 + 0.06 * Math.sin(t * 6)} />
    {[0, 1, 2].map((i) => { const u = ((t - 3.3) / 1.25 + i / 3) % 1; return <RingFX key={i} p={[ALEXB[0], 1.82, ALEXB[2] + 0.05]} r={0.5 + u * 1.3} w={0.1} color="255,120,60" o={(1 - u) * 0.75} />; })}
    <Person p={SERV} look={servant} f={f} pose={{ mood: "worry", armR: [0.2, 0.54], lids: 0.35 }} />
    <FanPole base={servHand} head={fanHead} t={t} />
    <WaxTablet p={TABLET} n={9} k={k10} cord={0.4} />
    <Box p={[TABLET[0] - 0.1, TABLET[1] + 0.75, TABLET[2] - 0.05]} s={[0.12, 0.08, 0.12]} color="#c9973a" line={2} />
    <Person p={PHYS} look={physician} f={f} pose={{ mood: "worry", armL: physArm, lids: 0.3, lookX: -0.7, lookY: 0.3 }} />
    <Stick a={hp} b={[hp[0] + 0.12, hp[1] + 0.26, hp[2] + 0.06]} r={0.018} color="#e0bc56" />
  </>);
};

/* =================== S3: his soldiers demand to see him =================== */
const K3: Key[] = [
  { t: 6.7, pos: [8.2, 1.75, 7.6], look: [1.2, 2.1, -3.2], fov: 52 },
  { t: 8.3, pos: [6.6, 1.9, 5.8], look: [1.8, 2.0, -2.2], fov: 50 },
  { t: 9.7, pos: [5.0, 1.75, 3.9], look: [2.4, 2.0, -1.2], fov: 49 },
  { t: 10.35, pos: [2.6, 2.3, 3.8], look: [-2.0, 2.8, -5.2], fov: 52 },
  { t: 11.1, pos: [1.4, 2.5, 3.0], look: [-2.5, 2.9, -6.2], fov: 52 },
];
const CROWD: [number, number][] = [[1.0, -1.1], [2.6, -0.35], [4.2, -1.25], [5.8, -0.2], [1.8, -3.1], [3.4, -2.7], [5.1, -3.25], [6.8, -2.5]];
const DOOR: V3 = [-2.5, 0, -6.25];
export const S3 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K3);
  const open = clamp((t - 10.28) / 0.75), openE = open * open * (3 - 2 * open);
  const cross = 1 - clamp((t - 10.1) / 0.35);
  const bow = clamp((t - 8.0) / 0.5) * (1 - clamp((t - 9.45) / 0.2));
  const angry = clamp((t - 9.5) / 0.15), surprise = clamp((t - 10.55) / 0.15);
  const step = clamp((t - 9.62) / 0.5) * 0.55;
  const glazeU = canvasTex("glaze", 256, 256, drawGlaze, [1 / 1.6, 1 / 1.6]);
  const tymp: [number, number][] = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return [Math.cos(a) * 1.72, Math.sin(a) * 1.72] as [number, number]; });
  const guardP: V3[] = [[-4.4, 0, -5.0], [-0.6, 0, -5.0]];
  return (<>
    <Cam t={t} keys={K3} />
    <ModeLights mode="day" lamp={[-2.5, 3, -4.5]} lampK={openE * 0.6} />
    <Surface p={[0, 0, -1]} s={[26, 22]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#2f8f8a" b="#efe3c8" unit={1.6} />
    <PalaceWall p={[0, 0, -6]} w={26} arches={[{ x: -2.5, w: 3.44, h: 5.3 }]} plaster="#e8cf9e" dado="#1f5f6a" />
    <TexExtrude pts={[[-1.72, 0], ...tymp.slice(1, -1).reverse().map(([x, y]) => [-x, y] as [number, number]), [1.72, 0]]} depth={0.3} tex={glazeU} side="#2152b8" p={[-2.5, 5.3, -6.4]} line={3} />
    <PalaceWall p={[-9.5, 0, -1]} rotY={Math.PI / 2} w={22} plaster="#e8cf9e" dado="#1f5f6a" /><PalaceWall p={[10.5, 0, -1]} rotY={-Math.PI / 2} w={22} plaster="#e8cf9e" dado="#1f5f6a" />
    <Box p={[0, 9.2, -1]} s={[22, 0.4, 22]} color="#5a3216" line={3} />
    {/* the room behind the doors: warm light */}
    <Box p={[-2.5, 4.5, -11]} s={[9, 9, 0.4]} color="#ffd890" line={2} /><Surface p={[-2.5, 0.01, -8.6]} s={[8, 4.6]} rot={[-Math.PI / 2, 0, 0]} kind="marble" a="#fff0d0" b="#f0d8a8" unit={2} />
    <Glow p={[-2.5, 2.8, -8.0]} r={5} color="rgba(255,220,150,1)" o={0.6 * openE} />
    <CedarDoors p={DOOR} w={3.2} h={5.2} open={openE} />
    {openE > 0.02 ? <CanvasPlane p={[-2.5, 0.03, -3.6]} s={[3.6 * (0.6 + 0.4 * openE), 5.2]} rot={[-Math.PI / 2, 0, 0]} px={[64, 128]} additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,220,150,${0.55 * openE})`); g.addColorStop(1, "rgba(255,220,150,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(W * 0.3, 0); c.lineTo(W * 0.7, 0); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); }} /> : null}
    {[-4.8, -0.2].map((x) => <Torch key={x} p={[x, 3.5, -5.95]} t={t + x} />)}
    {[2.8, 7.6].map((x) => <Column key={x} p={[x, 0, -4.6]} h={8.8} r={0.46} />)}
    {[4.4, 9.2].map((x) => <CanvasPlane key={"bn" + x} p={[x, 5.4, -5.7]} s={[1.5, 4.6]} px={[150, 460]} once draw={(c, W, H) => { c.fillStyle = "#5a1f8a"; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(W / 2, H * 0.9); c.lineTo(0, H); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.fillStyle = "#f0b83a"; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 18 : 52; c.lineTo(W / 2 + Math.cos(a) * r, H * 0.35 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); }} />)}
    <group position={[10.2, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>{[-1.4, 0, 1.4].map((x, i) => <Shield key={x} p={[x, 1.0, 0.2]} r={0.6} rot={[-0.15, 0, 0]} color={i % 2 ? "#2f5fae" : "#b3122e"} />)}</group>
    <Amphora p={[8.6, 0, 1.6]} s={0.9} />
    {/* guards: spears crossed in front of the doors, uncrossing before the doors swing */}
    {guardP.map((gp, i) => { const sd = i ? -1 : 1, th = 0.5 * cross, butt: V3 = [gp[0] + sd * 0.42, 0, gp[2] - 0.2], grip: V3 = [butt[0] + sd * 1.3 * Math.tan(th), 1.3, butt[2]];
      return <React.Fragment key={i}>
        <Person p={gp} look={i ? guardB : guardA} f={f} pose={{ mood: surprise > 0.5 ? "shock" : "deadpan", ...(i ? { armL: ikTo(gp, 2.5, grip, cam) } : { armR: ikTo(gp, 2.5, grip, cam) }), lookX: angry > 0.5 && surprise < 0.5 ? (i ? -0.6 : 0.8) : 0 }} />
        <Spear p={butt} len={3.9} rot={[0, 0, -sd * th]} />
      </React.Fragment>; })}
    {/* the crowd */}
    {CROWD.map(([x, z], i) => { const ph = i * 1.3, back = i >= 4, pump = Math.max(0, Math.sin((t - 9.6) * 9 + ph)), xs = x - step * (back ? 0.7 : 1);
      const pose = angry > 0.5
        ? { mood: (surprise > 0.5 ? "shock" : "angry") as "shock" | "angry", armR: (surprise > 0.5 ? undefined : [0.25, 0.86 + 0.07 * pump]) as [number, number] | undefined, lookX: -1, walk: step * WALK * 2 + ph, speed: t < 10.15 ? 0.5 : 0, flip: true }
        : { mood: "worry" as const, hunch: bow * 0.9, lids: 0.15 + bow * 0.4, lookY: bow * 0.8, lookX: bow > 0.5 ? 0 : -0.6, armR: (i === 1 && bow > 0.5 ? [0.05, 0.62] : undefined) as [number, number] | undefined, nerv: i === 1 ? bow * 0.3 : 0 };
      return <Person key={i} p={[xs, 0, z]} look={soldiers[i % soldiers.length]} f={f + i * 7} res={back ? 0.7 : 1} pose={pose} />; })}
  </>);
};

/* =================== S4: they file past his bed in silence =================== */
const K4: Key[] = [
  { t: 10.8, pos: [4.6, 7.0, 7.4], look: [-1.5, 1.4, -2.7], fov: 50 },
  { t: 12.6, pos: [2.2, 5.9, 5.5], look: [-1.9, 1.6, -3.0], fov: 40 },
  { t: 14.3, pos: [0.0, 5.0, 4.4], look: [-2.2, 1.82, -3.2], fov: 27 },
  { t: 16.45, pos: [-0.6, 4.6, 3.8], look: [-2.25, 1.86, -3.2], fov: 21 },
];
const ARR = [11.9, 13.0, 14.75, 15.85, 16.9], BOWX = ALEXB[0], PATHZ = 0.3, V = 1.8, PAUSE = 0.5;
const sx = (t: number, a: number) => (t < a ? BOWX + V * (a - t) : t < a + PAUSE ? BOWX : BOWX - V * (t - a - PAUSE));
export const S4 = ({ t, f }: Ctx) => {
  const xs = ARR.map((a) => sx(t, a));
  // eyes follow the nearest soldier, lift on "lift his eyes" (14.30)
  let near = xs[0]; for (const x of xs) if (Math.abs(x - BOWX) < Math.abs(near - BOWX)) near = x;
  const lift = clamp((t - 14.25) / 0.45), dart = t > 15.3 && t < 15.85 ? Math.sin((t - 15.3) * 18) * 0.5 : 0;
  return (<>
    <Cam t={t} keys={K4} />
    <ModeLights mode="day" />
    <Bedchamber t={t} mode="day" lamp={1} brazier={0.7} skyBot="#ffd6a0" />
    <Person p={ALEXB} look={alexBed} f={f} shadow={false} pose={{ mood: "worry", lids: lerp(0.62, 0.28, lift), flush: 0.75, sweat: 0.35, lookX: clamp((near - BOWX) / 1.7, -1, 1) * (1 - lift * 0.4) + dart, lookY: lerp(0.45, -0.75, lift) }} />
    <Glow p={[ALEXB[0], 1.85, ALEXB[2] - 0.2]} r={1.6} color="rgba(255,90,50,1)" o={0.22} />
    {xs.map((x, i) => { if (x < -9 || x > 7) return null; const a = ARR[i], bowing = t >= a - 0.05 && t < a + PAUSE + 0.05, bk = bowing ? Math.sin(clamp((t - a) / PAUSE) * Math.PI) : 0, dist = Math.max(0, BOWX + V * (a - 11) - x);
      return <Person key={i} p={[x, 0, PATHZ]} look={soldiers[(i + 2) % soldiers.length]} f={f + i * 5} pose={{ mood: "worry", walk: dist * WALK * 0.8, speed: bowing ? 0 : 0.45, flip: true, hunch: bk, lookY: 0.3 + bk * 0.6, lids: 0.3 + bk * 0.5, armR: [0.06, 0.5], front: true }} />; })}
  </>);
};
