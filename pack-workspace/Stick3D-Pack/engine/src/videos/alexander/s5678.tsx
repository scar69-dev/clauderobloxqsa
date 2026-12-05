// S5 16.30-20.44 our timeline: lamp out, empty throne | S6 20.44-24.77 ring + Roxana | S7 24.77-30.36 whispering generals | S8 30.36-32.50 the fever breaks
import React from "react";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../../style/toon";
import { Person, V3, clamp, lerp } from "../../style/kit";
import { Glow, Shaft, Dust } from "../../style/props";
import { Cam, Key, hand } from "../../style/extra";
import { Plume } from "../../style/history";
import { drawPuppet, Pose } from "../../style/puppet";
import { PalaceWall, Column, OilLamp, Pool, Palm, Glint, FeverDome, Pyr, TexPlane, canvasTex, drawEmpireMap, mixHex, Amphora } from "../../style/ancient";
import { alexBed, perdiccas, ptolemy, seleucus, antipater, roxana } from "./cast";
import { Ctx, camPos, ikTo, toWorld, pop } from "./common";
import { Bedchamber, ModeLights, SkyGrad, ALEXB, LAMPP, LAMP_FLAME, SEAT } from "./sets";

/* =================== S5: (our timeline) he dies that evening with no named heir =================== */
const K5: Key[] = [
  { t: 16.1, pos: [-5.0, 2.5, 3.6], look: [-2.9, 2.0, -2.3], fov: 46 },
  { t: 17.6, pos: [-4.75, 2.45, 3.2], look: [-2.95, 2.0, -2.35], fov: 44 },
  { t: 18.9, pos: [2.6, 3.1, -1.4], look: [4.6, 2.2, -12], fov: 48 },
  { t: 19.75, pos: [4.6, 2.75, -8.4], look: [4.6, 1.9, -15.2], fov: 44 },
  { t: 20.7, pos: [4.6, 2.6, -9.5], look: [4.6, 1.85, -15.2], fov: 42 },
];
export const S5 = ({ t, f }: Ctx) => {
  const gutter = t < 17.42 ? 1 : t < 17.72 ? (1 - (t - 17.42) / 0.3) * (0.75 + 0.25 * Math.sin(t * 60)) : 0;
  const dusk = clamp((t - 17.7) / 1.3);
  return (<>
    <Cam t={t} keys={K5} />
    <ModeLights mode="dusk" lamp={LAMP_FLAME} lampK={gutter * 0.8} />
    <Bedchamber t={t} mode="dusk" lamp={gutter} brazier={0} skyTop={mixHex("#ff9a50", "#2a2a6a", dusk)} skyBot={mixHex("#ffd08a", "#a0607a", dusk)} />
    <Person p={ALEXB} look={alexBed} f={f} shadow={false} pose={{ mood: "worry", lids: 1, lookY: 0.4 }} />
    {t > 17.66 ? <Plume p={[LAMP_FLAME[0], LAMP_FLAME[1] + 0.05, LAMP_FLAME[2]]} t={t} t0={17.66} n={10} step={0.12} color="#cfc8d8" color2="#a8a0b8" r0={0.05} grow={0.12} rise={0.7} spread={0.06} drift={[0.12, 0, 0]} life={2.2} fade={1} /> : null}
    <Glint p={[SEAT[0] - 0.2, SEAT[1] + 0.25, SEAT[2] + 0.4]} k={t > 19.6 ? Math.sin(clamp((t - 19.6) / 0.6) * Math.PI) * 0.8 : 0} r={0.45} />
    <Dust t={t} n={10} area={[1.6, 5, 1.4]} color="rgba(255,236,190,.9)" />
  </>);
};

/* =================== S6: the signet ring is already with Perdiccas; Roxana is pregnant =================== */
const PERD: V3 = [3.2, 0, 0.6], ROX: V3 = [-5.5, 0, -7.0];
const K6: Key[] = [
  { t: 20.3, pos: [3.75, 2.05, 3.7], look: [3.55, 1.56, 0.6], fov: 42 }, // look low enough that his mouth stays above the caption band
  { t: 21.6, pos: [3.6, 2.1, 4.2], look: [3.45, 1.52, 0.6], fov: 44 },
  { t: 22.5, pos: [2.6, 2.3, 4.6], look: [2.4, 1.7, -0.2], fov: 46 },
  { t: 23.35, pos: [-3.5, 2.35, 0.9], look: [-5.3, 1.6, -7.0], fov: 40 },
  { t: 24.95, pos: [-4.4, 2.1, -1.6], look: [-5.5, 1.5, -7.0], fov: 32 },
];
export const SignetRing: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.028, 10, 24]} /><meshToonMaterial color="#f2c24a" /></mesh>
    <mesh><torusGeometry args={[0.1, 0.045, 10, 24]} /><meshBasicMaterial color={INK} side={1} /></mesh>
    <Box p={[0, 0.13, 0]} s={[0.13, 0.06, 0.1]} color="#f2c24a" line={2} /><Box p={[0, 0.17, 0.0]} s={[0.09, 0.025, 0.07]} color="#b3122e" line={1} />
  </group>
);
export const S6 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K6), raise = clamp((t - 20.4) / 0.4), arm: [number, number] = [lerp(0.16, 0.25, raise), lerp(0.42, 0.68, raise)];
  const ringP = toWorld(PERD, [arm[0] * 2.5, arm[1] * 2.5 + 0.12, 0.08], cam);
  const bob = t > 22.1 && t < 22.5 ? Math.sin(((t - 22.1) / 0.4) * Math.PI) * 0.06 : 0;
  return (<>
    <Cam t={t} keys={K6} />
    <ModeLights mode="dusk" />
    <SkyGrad p={[0, 10, -32]} s={[70, 34]} top="#2a2470" mid="#c8508a" bottom="#ffb36a" stars={0.55} />
    <Surface p={[0, 0, -3]} s={[30, 24]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#e6d2ae" b="#cdb48a" unit={2} />
    <Pool p={[-1.2, 0, -2.6]} s={[9.2, 2.6]} t={t} a="#2c2f7a" b="#f08a5a" />
    {/* colonnade + back wall with a lamp-lit doorway */}
    <PalaceWall p={[0, 0, -9.6]} w={30} arches={[{ x: ROX[0], w: 2.6, h: 4.2 }]} plaster="#e0b890" dado="#7a2a4a" />
    <Box p={[ROX[0], 3.0, -11.5]} s={[4, 6, 0.3]} color="#ffc070" line={2} /><Glow p={[ROX[0], 2.6, -10.2]} r={3.2} color="rgba(255,200,120,1)" o={0.55} />
    {Array.from({ length: 8 }, (_, i) => <Column key={i} p={[-10.4 + i * 2.95, 0, -7.6]} h={7.4} r={0.42} color="#f0e2c8" cap="#d9a84a" />)}
    <Box p={[0, 7.65, -7.6]} s={[23, 0.55, 1.6]} color="#e8d4b0" line={3} /><Box p={[0, 7.98, -8.6]} s={[23.4, 0.2, 2.8]} color="#a8442a" line={3} />
    <Palm p={[8.4, 1.1, -4.6]} h={6} t={t} /><Cyl p={[8.4, 0.6, -4.6]} rt={0.9} rb={0.6} h={1.2} color="#c0643a" line={3} />
    <Palm p={[-10, 1.1, 0.4]} h={6.5} t={t + 2} rotY={1.2} /><Cyl p={[-10, 0.6, 0.4]} rt={0.9} rb={0.6} h={1.2} color="#c0643a" line={3} />
    <OilLamp p={[6.4, 0, -6.6]} t={t} /><OilLamp p={[-3.0, 0, -6.6]} t={t + 1} /><OilLamp p={[1.6, 0, 1.8]} t={t + 2} stand={1.6} />
    <Amphora p={[-8.2, 0, -6.2]} s={0.9} /><Amphora p={[-7.5, 0, -6.6]} s={0.7} color="#b84a26" />
    {/* the two other generals watching from the colonnade */}
    <Person p={[5.0, 0, -7.0]} look={ptolemy} f={f} res={0.7} pose={{ mood: "deadpan", lookX: -0.8, armR: [0.19, 0.57], lids: 0.4 }} />
    <Person p={[6.5, 0, -7.2]} look={seleucus} f={f + 9} res={0.7} pose={{ mood: "grin", lookX: -1, lids: 0.3 }} />
    {/* Perdiccas admires the signet ring */}
    <Person p={PERD} look={perdiccas} f={f} res={1.6} pose={{ mood: t > 22.05 ? "grin" : "smile", armR: arm, lookX: 0.8, lookY: -0.6, lids: 0.25, squash: bob }} />
    <SignetRing p={ringP} s={1.2} />
    <Glint p={[ringP[0], ringP[1] + 0.2, ringP[2] + 0.05]} k={t > 20.95 ? Math.sin(clamp((t - 20.95) / 0.55) * Math.PI) * 1.1 : 0} r={0.5} />
    {/* Roxana under the colonnade, hands on her belly */}
    <Person p={ROX} look={roxana} f={f} res={1.3} pose={{ mood: "worry", armR: [0.05, 0.33], armL: [-0.05, 0.31], front: true, lookY: t > 23.6 ? 0.7 : 0, lids: 0.2 }} />
    <Dust t={t} n={8} area={[5, 4, 3]} color="rgba(255,220,180,.8)" />
  </>);
};

/* =================== S7: generals whispering: who gets Egypt, Asia, the army =================== */
const GEN: { look: typeof perdiccas; p: V3; side: number }[] = [
  { look: perdiccas, p: [-1.4, 0, 0.15], side: -1 }, { look: ptolemy, p: [-0.62, 0, -1.2], side: -1 },
  { look: seleucus, p: [0.72, 0, -1.25], side: 1 }, { look: antipater, p: [1.45, 0, 0.1], side: 1 },
];
const TABLE: V3 = [0, 1.16, -0.45], LAMP7: V3 = [0.2, 1.4, -0.45];
const onMap = (lon: number, lat: number): V3 => [-0.95 + ((lon - 8) / 76) * 1.9, TABLE[1] + 0.02, TABLE[2] - ((lat - 29) / 42) * 1.2];
const K7: Key[] = [
  { t: 24.6, pos: [-2.9, 2.7, 5.2], look: [0, 1.75, -0.8], fov: 48 },
  { t: 26.6, pos: [-1.0, 3.2, 3.9], look: [0, 1.6, -0.6], fov: 45 },
  { t: 28.5, pos: [0.6, 3.3, 3.7], look: [0.05, 1.6, -0.6], fov: 43 },
  { t: 30.5, pos: [1.8, 3.1, 3.8], look: [0.1, 1.62, -0.6], fov: 42 },
];
// [token kind, spot, pop time, general index]
const TOKENS: ["pyr" | "palace" | "helm", V3, number, number][] = [["pyr", onMap(31.2, 29.9), 27.54, 1], ["palace", onMap(52, 32.5), 28.59, 2], ["helm", onMap(40, 16), 29.74, 0]];
const Token: React.FC<{ kind: "pyr" | "palace" | "helm"; p: V3; s: number }> = ({ kind, p, s }) => (
  <group position={p} scale={s}>
    {kind === "pyr" ? <Pyr p={[0, 0, 0]} r={0.2} h={0.26} color="#f2c46a" line={2} /> : null}
    {kind === "palace" ? <><Box p={[0, 0.06, 0]} s={[0.34, 0.12, 0.24]} color="#e8dcc0" line={2} />{[-0.12, 0, 0.12].map((x) => <Cyl key={x} p={[x, 0.18, 0.08]} rt={0.025} h={0.14} color="#f4ecd8" line={1} />)}<Box p={[0, 0.27, 0]} s={[0.38, 0.05, 0.28]} color="#2459c4" line={2} /></> : null}
    {kind === "helm" ? <><Ball p={[0, 0.08, 0]} r={0.12} s={[1, 0.9, 1]} color="#c9913c" ink={0.02} /><Box p={[0, 0.24, 0]} s={[0.04, 0.12, 0.22]} color="#c8202e" line={2} /></> : null}
  </group>
);
// giant wall shadows of the two generals between the lamp and the wall (projected from the lamp onto the wall plane z = WZ)
const WZ = -3.15;
const WallShadows: React.FC<{ f: number; who: { look: typeof perdiccas; p: V3; pose: Omit<Pose, "t"> }[] }> = ({ f, who }) => (
  <CanvasPlane p={[0, 4, WZ]} s={[12, 8]} px={[720, 480]} draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); const u = W / 12;
    for (const g of who) {
      const k = (WZ - LAMP7[2]) / (g.p[2] - LAMP7[2]); const hw = 2.5 * k; // shadow height (world) of a 2.5 puppet
      const xw = LAMP7[0] + (g.p[0] - LAMP7[0]) * k, yFeet = LAMP7[1] + (0 - LAMP7[1]) * k;
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 384; const pc = cv.getContext("2d")!; drawPuppet(pc, 256, 384, g.look, { ...g.pose, t: f });
      pc.globalCompositeOperation = "source-in"; pc.fillStyle = "rgba(8,6,26,.62)"; pc.fillRect(0, 0, 256, 384);
      const ph = hw * u, pw = ph * (256 / 384), px = (xw + 6) * u - pw / 2, py = H - (yFeet - 0) * u - ph; c.drawImage(cv, px, py, pw, ph);
    }
  }} />
);
export const S7 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K7);
  const poses = GEN.map((g, i) => {
    let arm: [number, number] = [g.side * 0.19, 0.56]; let tok: { kind: "pyr" | "palace" | "helm"; p: V3; s: number } | null = null;
    for (const [kind, spot, t0, gi] of TOKENS) { if (gi !== i || t < t0) continue; const s = pop(t, t0, 0.3) * 1.6, reach = clamp((t - t0 - 0.32) / 0.22), back = clamp((t - t0 - 0.56) / 0.35);
      const spotIk = ikTo(g.p, 2.5, [spot[0], spot[1] + 0.05, spot[2]], cam), chest: [number, number] = [g.side * -0.02, 0.5];
      const ik: [number, number] = back > 0 ? [lerp(spotIk[0], chest[0], back), lerp(spotIk[1], chest[1], back)] : [lerp(arm[0], spotIk[0], reach), lerp(arm[1], spotIk[1], reach)];
      arm = ik; const hp = back > 0 ? toWorld(g.p, [ik[0] * 2.5, ik[1] * 2.5 + 0.02, 0.1], cam) : spot; tok = { kind, p: hp, s }; }
    const lean = Math.sin(t * 1.3 + i) * 0.02;
    const pose: Omit<Pose, "t"> = { mood: i === 1 || i === 2 ? "grin" : "deadpan", lids: 0.45, lookX: -g.side * 0.9, tilt: -g.side * 0.09 + lean, ...(g.side > 0 ? { armR: arm } : { armL: arm }), front: true, hunch: 0.5 };
    return { pose, tok };
  });
  return (<>
    <Cam t={t} keys={K7} />
    <ModeLights mode="night" lamp={[LAMP7[0], LAMP7[1] + 0.3, LAMP7[2]]} lampK={1} />
    <Surface p={[0, 0, -1]} s={[22, 16]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#3a4170" b="#2a3058" unit={1.6} />
    <PalaceWall p={[0, 0, -3.2]} w={22} plaster="#5a6290" dado="#2a1a3a" />
    <Glow p={[0.2, 2.6, -3.0]} r={4.5} color="rgba(255,170,80,1)" o={0.35} />
    <WallShadows f={f} who={[1, 2].map((i) => ({ look: GEN[i].look, p: GEN[i].p, pose: poses[i].pose }))} />
    {[-6.6, 6.6].map((x) => <Column key={x} p={[x, 0, -2.4]} h={8.8} r={0.48} color="#8a90b8" cap="#6a6488" />)}
    {[-3.9, 3.9].map((x) => <Column key={"f" + x} p={[x, 0, 2.6]} h={8.8} r={0.5} color="#4a5080" cap="#3a3460" />)}
    {[-5.4, 5.4].map((x) => <CanvasPlane key={"b" + x} p={[x, 5.0, -3.1]} s={[1.4, 4.2]} px={[140, 420]} once draw={(c, W, H) => { c.fillStyle = "#3a1a5a"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 7; c.strokeRect(3, 3, W - 6, H - 6); c.fillStyle = "#b08a3a"; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 16 : 48; c.lineTo(W / 2 + Math.cos(a) * r, H * 0.35 + Math.sin(a) * r); } c.closePath(); c.fill(); }} />)}
    {/* the table + map + lamp */}
    <group position={[TABLE[0], 0, TABLE[2]]}>{[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 + 0.4; return <Cyl key={i} p={[Math.cos(a) * 0.6, 0.56, Math.sin(a) * 0.6]} rt={0.06} h={1.12} color="#4a2a14" line={2} />; })}<Cyl p={[0, 1.13, 0]} rt={1.12} h={0.06} color="#5a3216" line={3} /></group>
    <TexPlane p={[0, TABLE[1] + 0.005, TABLE[2]]} s={[1.9, 1.2]} rot={[-Math.PI / 2, 0, 0]} tex={canvasTex("empire-map", 2048, 1280, drawEmpireMap)} lit />
    <OilLamp p={[0, TABLE[1], TABLE[2] + 0.05]} t={t} stand={0} glow={1.1} s={0.9} />
    {GEN.map((g, i) => <Person key={i} p={g.p} look={g.look} f={f + i * 11} pose={poses[i].pose} tint="rgba(30,40,120,.18)" />)}
    {poses.map((q, i) => (q.tok ? <Token key={"tk" + i} kind={q.tok.kind} p={q.tok.p} s={q.tok.s} /> : null))}
    {TOKENS.map(([, spot, t0], i) => <Glint key={"g" + i} p={[spot[0], spot[1] + 0.2, spot[2]]} k={t > t0 ? Math.sin(clamp((t - t0) / 0.4) * Math.PI) * 0.8 : 0} r={0.35} color="255,220,150" />)}
  </>);
};

/* =================== S8: tonight, the fever breaks =================== */
const K8: Key[] = [
  { t: 30.36, pos: [-2.25, 2.7, 3.4], look: [-2.25, 1.8, -3.2], fov: 46 },
  { t: 31.5, pos: [-2.25, 2.25, 0.5], look: [-2.25, 1.84, -3.2], fov: 44 },
  { t: 32.65, pos: [-2.25, 2.1, -0.4], look: [-2.25, 1.86, -3.2], fov: 44 },
];
export const S8 = ({ t, f }: Ctx) => {
  const BR = 31.56, burst = t - BR, crack = clamp((t - 31.1) / 0.46);
  const awake = clamp((t - 31.58) / 0.08), relight = t < 31.78 ? 0 : Math.min(1.15, (t - 31.78) / 0.18) - Math.max(0, (t - 31.96) / 0.3) * 0.15;
  const cool = 1 - clamp((t - 31.6) / 0.8);
  return (<>
    <Cam t={t} keys={K8} impacts={[[BR, 0.008]]} fovKick={[BR]} />
    <ModeLights mode="night" lamp={LAMP_FLAME} lampK={Math.max(0, relight)} />
    <Bedchamber t={t} mode="night" lamp={Math.max(0, relight)} brazier={0} />
    <Person p={ALEXB} look={alexBed} f={f} shadow={false} tint={`rgba(30,40,120,${0.28 * cool})`} pose={{ mood: awake > 0.5 ? (t < 32.0 ? "shock" : "smile") : "worry", lids: lerp(0.85, 0, awake), flush: lerp(1, 0, clamp((t - 31.6) / 0.6)), sweat: 0.6 * cool, lookY: awake > 0.5 ? -0.3 : 0.3 }} />
    <FeverDome p={[ALEXB[0], 1.72, ALEXB[2] + 0.05]} r={0.95} t={t} crack={crack} burst={burst} />
    <Glow p={[-2.6, 6.5, -5.7]} r={1.4} color="rgba(220,230,255,1)" o={0.4} />
  </>);
};
