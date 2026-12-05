// Alexander sets: royal bedchamber (+ throne hall behind its arch), open-air map court, Babylon skyline, skies.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../../style/toon";
import { V3 } from "../../style/kit";
import { Glow, Shaft, Rug, Dust } from "../../style/props";
import { Curtain } from "../../style/extra";
import { Plume } from "../../style/history";
import { PalaceWall, Bed, BED, OilLamp, Brazier, Column, Amphora, Torch, AncientThrone, Diadem, Palm, Ziggurat, IshtarGate, MudHouse, Lathe, TexPlane, canvasTex } from "../../style/ancient";

export type Mode = "day" | "dusk" | "night";
export const BEDP: V3 = [-1.2, 0, -3.2];
export const ALEXB: V3 = [BEDP[0] + BED.sitX, BED.sitY, BEDP[2]]; // Alexander sitting up in bed (puppet feet; blanket hides below mid-chest)
export const LAMPP: V3 = [-4.4, 0, -1.4];
export const LAMP_FLAME: V3 = [LAMPP[0] + 0.33, 2.4, LAMPP[2]];
export const PHYS: V3 = [2.15, 0, -1.45];
export const TABLET: V3 = [1.3, 1.62, -1.66];
export const SERV: V3 = [-4.7, 0, -3.7];
export const THRONEP: V3 = [4.6, 0.5, -15.2];
export const SEAT: V3 = [THRONEP[0], THRONEP[1] + 1.25, THRONEP[2]];

/* ---------- skies ---------- */
export const SkyGrad: React.FC<{ p: V3; s: [number, number]; top: string; mid?: string; bottom: string; rot?: V3; stars?: number; sun?: { x: number; y: number; r: number; color: string } }> = ({ p, s, top, mid, bottom, rot, stars = 0, sun }) => (
  <CanvasPlane p={p} s={s} rot={rot} px={[256, 256]} draw={(c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); if (mid) g.addColorStop(0.6, mid); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (stars > 0) { c.fillStyle = `rgba(255,255,255,${stars})`; for (let i = 0; i < 70; i++) { const x = (i * 97.3) % W, y = (i * 57.1) % (H * 0.7), z = i % 4 ? 1.5 : 2.6; c.fillRect(x, y, z, z); } }
    if (sun) { const x = sun.x * W, y = sun.y * H, rg = c.createRadialGradient(x, y, 1, x, y, sun.r * 4); rg.addColorStop(0, "rgba(255,240,190,.9)"); rg.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.fillStyle = sun.color; c.beginPath(); c.arc(x, y, sun.r, 0, 7); c.fill(); }
  }} />
);
export const SkyDome: React.FC<{ top: string; mid?: string; bottom: string; r?: number; stars?: number }> = ({ top, mid, bottom, r = 170, stars = 0 }) => {
  const { cv, tex } = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return { cv, tex }; }, []);
  const g = cv.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); if (mid) gr.addColorStop(0.32, mid); gr.addColorStop(0.48, bottom); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  if (stars > 0) { g.fillStyle = `rgba(255,255,255,${stars})`; for (let i = 0; i < 80; i++) g.fillRect((i * 37.7) % 128, (i * 23.3) % 110, i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
  tex.needsUpdate = true;
  return <mesh><sphereGeometry args={[r, 32, 16]} /><meshBasicMaterial map={tex} side={THREE.BackSide} depthWrite={false} /></mesh>;
};
export const ModeLights: React.FC<{ mode: Mode; lamp?: V3; lampK?: number }> = ({ mode, lamp, lampK = 0 }) => (<>
  {mode === "day" ? <><ambientLight intensity={1.45} color="#fff4e0" /><directionalLight position={[4, 8, 5]} intensity={1.3} color="#fff0d0" /><directionalLight position={[-5, 3, 2]} intensity={0.45} color="#9ab8ff" /></> : null}
  {mode === "dusk" ? <><ambientLight intensity={1.15} color="#ffd8c0" /><directionalLight position={[-8, 4, -2]} intensity={1.5} color="#ff9a50" /><directionalLight position={[5, 3, 4]} intensity={0.45} color="#8a7aff" /></> : null}
  {mode === "night" ? <><ambientLight intensity={0.75} color="#8a9cff" /><directionalLight position={[-6, 8, -2]} intensity={0.6} color="#9ab8ff" /></> : null}
  {lamp && lampK > 0 ? <pointLight position={lamp} intensity={lampK * 22} distance={14} decay={1.4} color="#ffb060" /> : null}
</>);

/* ---------- bedchamber ---------- */
const nightC = (day: string, night: string, mode: Mode) => (mode === "night" ? night : day);
export const Bedchamber: React.FC<{ t: number; mode: Mode; lamp?: number; brazier?: number; hall?: boolean; skyTop?: string; skyBot?: string; dust?: boolean }> = ({ t, mode, lamp = 1, brazier = 1, hall = true, skyTop, skyBot, dust = true }) => {
  const n = mode === "night";
  return (<>
    <Surface p={[0, 0, -1]} s={[26, 20]} rot={[-Math.PI / 2, 0, 0]} kind="marble" a={nightC("#efe3c8", "#6a7092", mode)} b={nightC("#d8c49c", "#575d80", mode)} unit={2.2} />
    <PalaceWall p={[0, 0, -6]} w={26} arches={[{ x: -5.2, w: 2.6, h: 5.0, y0: 2.4 }, { x: 4.6, w: 3.2, h: 4.8 }]} plaster={nightC("#efd9ae", "#8088ad", mode)} dado={nightC("#8e2a22", "#4a2a44", mode)} />
    <PalaceWall p={[-10.6, 0, -1]} rotY={Math.PI / 2} w={20} plaster={nightC("#e9cfa0", "#7880a5", mode)} dado={nightC("#8e2a22", "#4a2a44", mode)} />
    <PalaceWall p={[10.6, 0, -1]} rotY={-Math.PI / 2} w={20} plaster={nightC("#e9cfa0", "#7880a5", mode)} dado={nightC("#8e2a22", "#4a2a44", mode)} />
    <Box p={[0, 9.2, -1]} s={[22, 0.4, 20]} color={nightC("#5a3216", "#2a2240", mode)} line={3} />
    {[-6, -2, 2, 6].map((x) => <Box key={x} p={[x, 8.85, -1]} s={[0.4, 0.4, 20]} color={nightC("#7a4a22", "#3a3050", mode)} line={2} />)}
    {/* window view: sky, palms, the ziggurat far away */}
    <SkyGrad p={[-6, 6, -26]} s={[30, 22]} top={skyTop ?? nightC("#3f8fe0", "#0c1030", mode)} mid={skyBot} bottom={skyBot ?? nightC("#ffe3a8", "#2a2a66", mode)} stars={n ? 0.9 : 0} />
    <Ziggurat p={[-11, -9, -48]} s={0.55} />
    <Palm p={[-7.6, -2, -12]} h={6.5} t={t} /><Palm p={[-3.6, -2.5, -15]} h={6} t={t + 2} rotY={1} />
    <Curtain p={[-6.95, 4.6, -5.92]} s={[0.95, 5.2]} color={nightC("#1f7a6a", "#1b3a4a", mode)} /><Curtain p={[-3.45, 4.6, -5.92]} s={[0.95, 5.2]} color={nightC("#1f7a6a", "#1b3a4a", mode)} />
    {mode !== "night" ? <Shaft p={[-4.6, 2.4, -3.7]} s={[2.8, 6.5]} rot={[-0.95, 0.25, 0]} color={mode === "dusk" ? "255,170,90" : "255,236,170"} o={0.3} /> : <Shaft p={[-4.6, 2.4, -3.7]} s={[2.8, 6.5]} rot={[-0.95, 0.25, 0]} color="150,180,255" o={0.22} />}
    {/* the bed and its corner */}
    <Bed p={BEDP} blanket={nightC("#5b2a8c", "#3a2a6a", mode)} drape={nightC("#b3122e", "#5a1a3a", mode)} />
    <OilLamp p={LAMPP} t={t} on={lamp} />
    <group position={[-3.3, 0, -0.85]}>
      {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return <Cyl key={i} p={[Math.cos(a) * 0.32, 0.55, Math.sin(a) * 0.32]} rt={0.05} h={1.1} color="#6b3a1c" line={2} />; })}
      <Cyl p={[0, 1.12, 0]} rt={0.6} h={0.1} color="#8a5a2a" line={3} />
      <Lathe p={[-0.18, 1.17, 0.1]} prof={[[0.001, 0], [0.18, 0.02], [0.26, 0.14], [0.28, 0.2]]} color="#c8642e" />
      <Cyl p={[0.25, 1.27, -0.12]} rt={0.09} rb={0.07} h={0.2} color="#e0bc56" line={2} /><Box p={[0.12, 1.2, 0.3]} s={[0.4, 0.05, 0.22]} color="#f4f0e0" line={2} />
    </group>
    <Brazier p={[4.7, 0, -3.0]} t={t} k={brazier} s={0.9} />
    {[[-8.3, -5.1], [8.4, -5.1], [-8.3, 1.8], [8.4, 1.8]].map(([x, z]) => <Column key={x + "," + z} p={[x, 0, z]} h={8.8} r={0.48} color={nightC("#efe6d2", "#9298b8", mode)} cap={nightC("#d9b25a", "#7a7090", mode)} />)}
    <Amphora p={[7.3, 0, -5.3]} s={0.95} /><Amphora p={[7.95, 0, -4.7]} s={0.8} color="#b84a26" />
    <group position={[-7.1, 0, -5.0]}><Box p={[0, 0.5, 0]} s={[1.7, 1.0, 0.9]} color="#7a4a22" line={3} /><Box p={[0, 1.05, 0]} s={[1.8, 0.12, 1.0]} color="#e0b040" line={2} /><Box p={[0, 0.55, 0.46]} s={[0.24, 0.3, 0.04]} color="#e0b040" line={2} /></group>
    <group position={[-6.6, 0, -2.2]}>{[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return <Cyl key={i} p={[Math.cos(a) * 0.16, 0.45, Math.sin(a) * 0.16]} rt={0.025} h={0.9} color="#a8792a" line={1} />; })}<Cyl p={[0, 0.95, 0]} rt={0.26} rb={0.14} h={0.18} color="#c9973a" line={2} /></group>
    <Plume p={[-6.6, 1.05, -2.2]} t={t} t0={t - 3.2} n={9} step={0.35} color="#e8e0f0" color2="#d0c8e0" r0={0.06} grow={0.09} rise={0.55} spread={0.12} drift={[0.08, 0, 0]} life={3.2} fade={1} />
    <Rug p={[-1.2, 0, 0.1]} s={[6.2, 2.6]} a={nightC("#a3202e", "#4a1a3a", mode)} b={nightC("#f0b83a", "#8a7a5a", mode)} />
    <group position={[10.3, 3.9, -2.4]} rotation={[0, -Math.PI / 2, 0]}><Torch p={[0, 0, 0]} t={t} k={n ? 0.8 : 1} /></group>
    {dust ? <Dust t={t} n={14} area={[4, 4.2, 2.4]} color={n ? "rgba(190,210,255,.8)" : "rgba(255,236,190,.95)"} /> : null}
    {hall ? <ThroneHall t={t} mode={mode} /> : null}
  </>);
};

/* ---------- throne hall (behind the bedchamber's right arch), throne faces +z ---------- */
export const ThroneHall: React.FC<{ t: number; mode: Mode; diadem?: boolean }> = ({ t, mode, diadem = true }) => {
  const cx = THRONEP[0], n = mode === "night";
  return (<>
    <Surface p={[cx, 0.005, -14.3]} s={[16.6, 15.8]} rot={[-Math.PI / 2, 0, 0]} kind="marble" a={nightC("#e6dcc6", "#5a6088", mode)} b={nightC("#a33a2a", "#3a2a4a", mode)} unit={2.4} />
    <PalaceWall p={[cx, 0, -22]} w={17} plaster={nightC("#e3c48e", "#6a7094", mode)} dado={nightC("#5a2a7a", "#3a2050", mode)} />
    <PalaceWall p={[cx - 8.3, 0, -14.3]} rotY={Math.PI / 2} w={16} plaster={nightC("#e3c48e", "#6a7094", mode)} dado={nightC("#5a2a7a", "#3a2050", mode)} />
    <PalaceWall p={[cx + 8.3, 0, -14.3]} rotY={-Math.PI / 2} w={16} plaster={nightC("#e3c48e", "#6a7094", mode)} dado={nightC("#5a2a7a", "#3a2050", mode)} />
    <Box p={[cx, 9.2, -14.3]} s={[17, 0.4, 16]} color={nightC("#4a2a14", "#22203a", mode)} line={3} />
    <Box p={[cx, 0.25, -15.8]} s={[6.4, 0.5, 4.6]} color={nightC("#c9973a", "#6a6070", mode)} line={4} /><Box p={[cx, 0.12, -13.2]} s={[4.2, 0.24, 0.8]} color={nightC("#e0bc56", "#7a7080", mode)} line={3} />
    <AncientThrone p={THRONEP} />
    {diadem ? <Diadem p={[SEAT[0], SEAT[1] + 0.06, SEAT[2] + 0.1]} rot={[0, 0.4, 0]} /> : null}
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <CanvasPlane p={[cx + s * 3.6, 5.6, -21.7]} s={[1.8, 5.6]} px={[180, 560]} once draw={(c, W, H) => { c.fillStyle = "#5a1f8a"; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(W / 2, H * 0.9); c.lineTo(0, H); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.fillStyle = "#f0b83a"; c.fillRect(0, 18, W, 14); c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 22 : 62; c.lineTo(W / 2 + Math.cos(a) * r, H * 0.36 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); }} />
      <Column p={[cx + s * 6.4, 0, -10.2]} h={8.8} r={0.5} /><Column p={[cx + s * 6.4, 0, -18.6]} h={8.8} r={0.5} />
      <OilLamp p={[cx + s * 2.7, 0.5, -15.4]} t={t + s} stand={1.9} />
    </React.Fragment>)}
    <Shaft p={[cx, 4.4, -15.0]} s={[3.4, 8.6]} rot={[0, 0, 0]} color={n ? "160,180,255" : "255,236,170"} o={0.24} />
    <Glow p={[SEAT[0], SEAT[1] + 0.6, SEAT[2]]} r={2.4} color="rgba(255,226,150,1)" o={0.3} />
  </>);
};

/* ---------- open-air map court (the map slab itself is placed by each scene, centred on the origin) ---------- */
export const MapCourt: React.FC<{ t: number; top: string; bottom: string; stars?: number; fire?: number }> = ({ t, top, bottom, stars = 0, fire = 1 }) => (<>
  <SkyDome top={top} bottom={bottom} stars={stars} />
  <Surface p={[0, 0, -4]} s={[70, 60]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#d9c39a" b="#c8ae80" unit={2.4} />
  {[[0, -5.6, 18.4, 1.2], [0, 5.6, 18.4, 1.2], [-8.6, 0, 1.2, 10], [8.6, 0, 1.2, 10]].map(([x, z, w, d], i) => <Box key={i} p={[x, 0.12, z]} s={[w, 0.24, d]} color="#9a7a52" line={3} />)}
  {[-12, -6, 0, 6, 12].map((x) => <Column key={"b" + x} p={[x, 0, -11]} h={7.6} r={0.5} />)}
  {[-6, -1, 4].map((z) => <React.Fragment key={"s" + z}><Column p={[-14, 0, z]} h={7.6} r={0.5} /><Column p={[14, 0, z]} h={7.6} r={0.5} /></React.Fragment>)}
  <Box p={[0, 7.75, -11]} s={[25.5, 0.5, 1.3]} color="#e8dcc0" line={3} /><Box p={[-14, 7.75, -1]} s={[1.3, 0.5, 11]} color="#e8dcc0" line={3} /><Box p={[14, 7.75, -1]} s={[1.3, 0.5, 11]} color="#e8dcc0" line={3} />
  {[[-9.7, -6.6], [9.7, -6.6], [-9.7, 6.6], [9.7, 6.6]].map(([x, z]) => <Brazier key={x + "," + z} p={[x, 0, z]} t={t + x} s={0.85} k={fire} />)}
  {[[-16, -12], [16, -12], [-17, 6], [17, 6]].map(([x, z], i) => <group key={"pl" + i}><Cyl p={[x, 0.6, z]} rt={0.9} rb={0.6} h={1.2} color="#c0643a" line={3} /><Palm p={[x, 1.1, z]} h={6.5} t={t + i} rotY={i} /></group>)}
  <Ziggurat p={[-34, 0, -70]} s={1.1} /><IshtarGate p={[30, 0, -78]} s={0.9} />
  {[[-14, -40], [-4, -46], [8, -42], [18, -50]].map(([x, z], i) => <MudHouse key={i} p={[x, 0, z]} s={[5 + (i % 2) * 2, 3 + (i % 3), 4]} />)}
</>);

/* ---------- Babylon far below a terrace (S13 backdrop) or in front of the gate ---------- */
export const BabylonFar: React.FC<{ t: number; y?: number }> = ({ t, y = -14 }) => (<group position={[0, y, 0]}>
  <Surface p={[0, 0, -60]} s={[220, 140]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#c99a62" b="#c99a62" unit={10} />
  <CanvasPlane p={[-10, 0.05, -70]} s={[16, 140]} rot={[-Math.PI / 2, 0, 0.5]} px={[64, 512]} once draw={(c, W, H) => { c.fillStyle = "#2f7fb0"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.25)"; for (let i = 0; i < 30; i++) c.fillRect((i * 13) % W, (i * 47) % H, 14, 3); }} />
  <IshtarGate p={[14, 0, -46]} s={0.75} rotY={-0.25} /><Ziggurat p={[-30, 0, -80]} s={1.2} />
  {Array.from({ length: 16 }, (_, i) => <MudHouse key={i} p={[-40 + (i % 8) * 11 + (i > 7 ? 5 : 0), 0, -30 - Math.floor(i / 8) * 18 - (i % 3) * 3]} s={[5 + (i % 3), 3 + (i % 4), 5]} color={i % 2 ? "#d9b27a" : "#e2c08a"} rotY={(i % 5) * 0.1} />)}
  {Array.from({ length: 10 }, (_, i) => <Palm key={"p" + i} p={[-46 + i * 10, 0, -22 - (i % 3) * 6]} h={7} t={t + i} rotY={i} />)}
</group>);
