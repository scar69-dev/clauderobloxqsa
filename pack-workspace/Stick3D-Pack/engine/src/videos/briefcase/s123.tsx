// S1 0-9.45 boot bump + shove | S2 9.45-11.80 inside the case | S3 11.80-16.98 the silent phone
import React from "react";
import { Easing } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../../style/toon";
import { Person, Lights, Clock, Door, seg, lerp, clamp, V3 } from "../../style/kit";
import { Floor, WallDoor, Glow, Shaft, Plant, Frame, Rug, Dust } from "../../style/props";
import { Cam, Key, Bench } from "../../style/extra";
import { Cable, Telephone, Sky } from "../../style/history";
import { stauff, Ctx, WALK, track } from "./common";
import { RoomSet, RoomCast, CaseOnFloor } from "./room";

/* =================== S1 =================== */
const K1: Key[] = [
  { t: 0.0, pos: [3.4, 6.6, 8.6], look: [-1.8, 1.9, -3.0], fov: 54 },
  { t: 1.1, pos: [2.2, 4.8, 7.2], look: [-1.3, 2.2, -3.4], fov: 50 },
  { t: 2.2, pos: [0.9, 3.5, 5.7], look: [-1.0, 2.1, -3.6], fov: 48 },
  { t: 2.85, pos: [-0.1, 1.5, 3.8], look: [-1.1, 1.0, -3.7], fov: 48 },
  { t: 3.15, pos: [-0.8, 0.62, 2.7], look: [-1.25, 0.5, -3.7], fov: 48 },
  { t: 4.7, pos: [-1.1, 0.6, 2.5], look: [-1.5, 0.5, -3.7], fov: 48 },
  { t: 5.45, pos: [-1.25, 0.64, 2.4], look: [-1.75, 0.5, -3.7], fov: 48 },
  { t: 6.7, pos: [-2.6, 0.78, 3.0], look: [-3.0, 0.6, -3.5], fov: 50 },
  { t: 7.6, pos: [-3.0, 1.0, 4.2], look: [-3.5, 0.9, -3.0], fov: 52 },
  { t: 8.6, pos: [-3.5, 1.9, 7.4], look: [-4.6, 1.3, -2.5], fov: 52 },
  { t: 9.6, pos: [-4.0, 2.3, 7.8], look: [-4.9, 1.5, -2.2], fov: 50 },
];
export const S1 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K1} impacts={[[3.30, 0.012], [5.5, 0.006]]} />
  <RoomSet t={t} sash={0.5} mm={31} />
  <CaseOnFloor t={t} />
  <RoomCast t={t} f={f} />
</>);

/* =================== S2: inside the case =================== */
const K2: Key[] = [
  { t: 9.3, pos: [0.5, 3.2, 6.8], look: [0, 1.2, -1.4], fov: 56 },
  { t: 10.5, pos: [0.2, 2.5, 4.5], look: [0, 1.2, -1.2], fov: 52 },
  { t: 12.0, pos: [0, 1.9, 2.8], look: [0, 1.25, -1.2], fov: 46 },
];
export const Block: React.FC<{ p: V3; rot?: V3 }> = ({ p, rot }) => <group position={p} rotation={rot}><Box p={[0, 0, 0]} s={[0.95, 0.62, 1.7]} color="#dccfa3" line={3} /><Box p={[0, 0, 0.3]} s={[0.99, 0.66, 0.3]} color="#a8753c" line={2} /></group>;
export const S2 = ({ t }: Ctx) => {
  const tk = t - 10.3, step = tk > 0 ? Math.floor(tk / 0.5) : -1, ph = tk > 0 ? tk % 0.5 : 1, pulse = tk > 0 ? Math.exp(-ph * 14) : 0;
  const hand = step < 0 ? 0 : (step + Easing.out(Easing.back(3))(clamp(ph / 0.09))) * (Math.PI / 6);
  return (<>
    <Cam t={t} keys={K2} />
    <Lights warm="#ffcf9a" />
    {/* the inside of the case: red leather lining */}
    <Box p={[0, -0.2, 0]} s={[13, 0.4, 16]} color="#3c1912" line={2} /><Box p={[0, 3.6, -7.2]} s={[13, 7.6, 0.4]} color="#4d2118" line={2} />
    <Box p={[-6.4, 3.6, 0]} s={[0.4, 7.6, 16]} color="#431c14" line={2} /><Box p={[6.4, 3.6, 0]} s={[0.4, 7.6, 16]} color="#431c14" line={2} /><Box p={[0, 7.4, 0]} s={[13, 0.4, 16]} color="#4d2118" line={2} />
    <Box p={[0, 3.4, -6.95]} s={[10, 0.45, 0.1]} color="#1c1a22" line={2} />{[-3.5, 3.5].map((x) => <Box key={x} p={[x, 3.4, -6.88]} s={[0.4, 0.55, 0.12]} color="#d9b64a" line={2} />)}
    {/* light slit under the lid */}
    <CanvasPlane p={[0, 6.1, -6.97]} s={[11.4, 0.2]} px={[256, 8]} additive draw={(c, W, H) => { c.fillStyle = "#fff4c0"; c.fillRect(0, 0, W, H); }} />
    <Shaft p={[0, 3.3, -4.6]} s={[10.5, 6.2]} rot={[-0.5, 0, 0]} color="255,232,170" o={0.3} /><Dust t={t} n={16} area={[4.5, 3.4, 2.6]} color="rgba(255,236,180,.95)" />
    {/* parcel A (armed: LED red) and parcel B (never armed: dark LED, wire stops short) */}
    <group position={[-3.2, 0.35, -1.3]}><Block p={[-0.5, 0, 0]} rot={[0, 0.05, 0]} /><Block p={[0.55, 0, 0.1]} rot={[0, -0.06, 0]} /><Block p={[0, 0.64, 0]} rot={[0, 0.1, 0]} />
      <Box p={[0, 1.25, 0.1]} s={[1.0, 0.5, 0.7]} color="#46563a" line={3} /><Ball p={[0, 1.65, 0.1]} r={0.17} color="#ff2b3b" ink={0.04} /></group>
    <Glow p={[-3.2, 2.1, -1.1]} r={1.5 + pulse * 0.6} color="rgba(255,50,60,1)" o={0.35 + 0.5 * pulse} />
    <group position={[3.2, 0.35, -1.3]}><Block p={[-0.5, 0, 0]} rot={[0, -0.04, 0]} /><Block p={[0.55, 0, 0.1]} rot={[0, 0.07, 0]} /><Block p={[0, 0.64, 0]} rot={[0, -0.1, 0]} />
      <Box p={[0, 1.25, 0.1]} s={[1.0, 0.5, 0.7]} color="#46563a" line={3} /><Ball p={[0, 1.65, 0.1]} r={0.17} color="#3b2a2a" ink={0.04} /></group>
    {/* the alarm-clock timer (ticks every half second) */}
    <group position={[0, 0.0, -1.3]} scale={1 + pulse * 0.035}>
      <Cyl p={[0, 1.3, 0]} rt={1.15} rb={1.15} h={0.8} color="#c9442f" rot={[Math.PI / 2, 0, 0]} />
      <CanvasPlane p={[0, 1.3, 0.42]} s={[1.95, 1.95]} px={[300, 300]} draw={(c, W, H) => {
        c.clearRect(0, 0, W, H); c.fillStyle = "#f6efd8"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(W / 2, H / 2, W * 0.47, 0, 7); c.fill(); c.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(W / 2 + Math.sin(a) * W * 0.34, H / 2 - Math.cos(a) * W * 0.34); c.lineTo(W / 2 + Math.sin(a) * W * 0.42, H / 2 - Math.cos(a) * W * 0.42); c.stroke(); }
        c.fillStyle = "rgba(229,35,58,.85)"; c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, W * 0.3, -Math.PI / 2, -Math.PI / 2 + Math.max(0.2, 2.6 - Math.max(0, t - 9.4) * 0.5)); c.closePath(); c.fill();
        c.strokeStyle = INK; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.sin(hand) * W * 0.38, H / 2 - Math.cos(hand) * W * 0.38); c.stroke();
        c.lineWidth = 14; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.sin(0.5) * W * 0.22, H / 2 - Math.cos(0.5) * W * 0.22); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(W / 2, H / 2, 11, 0, 7); c.fill();
      }} />
      {[-1, 1].map((s) => <group key={s}><Ball p={[s * 0.75, 2.5 + pulse * 0.05, 0]} r={0.42} color="#e0bf55" s={[1, 0.7, 1]} /><Cyl p={[s * 0.5, 2.2, 0]} rt={0.05} h={0.5} color="#2b3350" line={1} rot={[0, 0, s * 0.5]} /></group>)}
      {[-0.8, 0.8].map((x) => <Cyl key={x} p={[x, 0.1, 0]} rt={0.14} rb={0.22} h={0.3} color="#2b3350" line={2} />)}
    </group>
    {/* wires: A is connected, B's wire ends short of the parcel (bare copper tip) */}
    <Cable pts={[[-0.9, 1.5, -1.3], [-1.6, 0.6, -0.4], [-2.4, 0.4, -0.7], [-3.1, 1.6, -1.1]]} r={0.07} color="#e5233a" /><Cable pts={[[-0.9, 1.1, -1.3], [-1.7, 0.2, 0.2], [-2.6, 0.25, -0.1], [-3.0, 1.2, -1.0]]} r={0.07} color="#2d5aa8" />
    <Cable pts={[[0.9, 1.4, -1.3], [1.5, 0.6, -0.5], [1.9, 0.3, -0.7]]} r={0.07} color="#e5233a" /><Ball p={[1.92, 0.3, -0.72]} r={0.1} color="#d98a3a" ink={0.03} />
    <Cable pts={[[0.9, 1.0, -1.3], [1.4, 0.2, 0.1], [1.7, 0.2, -0.2]]} r={0.07} color="#2d5aa8" />
    {/* papers + battery + pencil */}
    <Box p={[-4.7, 0.2, -4.6]} s={[2.4, 0.4, 1.7]} color="#efe9d6" line={2} rot={[0, 0.2, 0]} /><Box p={[-4.5, 0.5, -4.5]} s={[2.0, 0.2, 1.5]} color="#d9c9a0" line={2} rot={[0, 0.35, 0]} />
    <Cyl p={[4.6, 0.4, -4.2]} rt={0.45} h={0.8} color="#2f4a6a" line={2} /><Cyl p={[4.6, 0.85, -4.2]} rt={0.18} h={0.12} color="#c9c9cf" line={1} /><Cyl p={[1.0, 0.1, 2.0]} rt={0.05} h={1.4} color="#e5b43a" line={1} rot={[0, 0, Math.PI / 2 - 0.2]} />
  </>);
};

/* =================== S3: the silent phone =================== */
const DX = 3.8, PHX = 0.9, WZ = -4.2;
const K3: Key[] = [
  { t: 11.7, pos: [-0.8, 2.3, 8.2], look: [0.8, 2.1, -3.6], fov: 55 },
  { t: 13.3, pos: [1.8, 2.3, 7.4], look: [2.6, 2.2, -3.8], fov: 55 },
  { t: 14.5, pos: [2.4, 2.5, 6.6], look: [3.4, 2.3, -4.2], fov: 54 },
  { t: 15.4, pos: [0.8, 2.0, 3.9], look: [0.2, 1.6, -3.5], fov: 52 },
  { t: 16.3, pos: [-0.2, 1.15, 2.5], look: [-0.5, 0.75, -3.6], fov: 50 },
  { t: 17.3, pos: [-0.5, 0.9, 2.2], look: [-0.8, 0.25, -3.7], fov: 48 },
];
export const S3 = ({ t, f }: Ctx) => {
  const H = 3.4, wk0 = 11.83, wk1 = 13.45;
  const sx = track(t, [[wk0, -2.2], [wk1, DX - 0.15]], Easing.linear), walking = t > wk0 && t < wk1;
  const reach = seg(t, 13.45, 13.7), open = t < 13.6 ? 0 : t < 14.5 ? seg(t, 13.6, 14.05, Easing.inOut(Easing.cubic)) : 1 - seg(t, 14.7, 15.05, Easing.in(Easing.cubic));
  const thru = seg(t, 14.0, 14.65, Easing.linear), sz = lerp(-2.4, -6.0, thru), gone = t > 14.66;
  const dist = (sx + 2.2) + (thru > 0 ? thru * 3.2 : 0), moving = walking || (thru > 0 && thru < 1);
  const plug: V3 = [-0.55, 0.07, -3.75];
  return (<>
    <Cam t={t} keys={K3} impacts={[[15.05, 0.008]]} />
    <Lights warm="#d8f4ff" />
    <Floor kind="plank" a="#6e5236" b="#614730" unit={2.2} w={30} d={30} />
    <WallDoor z={WZ} W={30} kind="wood" a="#2f7f86" b="#2a737a" door={{ x: DX, w: 2.4, h: 4.2 }} unit={1.5} base="#18434a" />
    {/* sunlit yard beyond the door */}
    <Sky p={[DX, 6, -10]} s={[16, 14]} top="#8fd0ff" bottom="#fff3c4" sun={[0.5, 0.45]} />
    <Surface p={[DX, 0.012, -7.4]} s={[10, 6.4]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#d8dd9a" b="#d8dd9a" />
    <Glow p={[DX, 2.4, -4.6]} r={3.4} color="rgba(255,244,200,1)" o={0.5 + 0.2 * open} />
    <Door p={[DX, 0, WZ + 0.12]} color="#8a5a2c" open={open} />
    <SideLight open={open} x={DX} />
    {/* hall dressing */}
    <Rug p={[0.5, -0.012, -1.6]} s={[15, 2.4]} a="#7a2f2f" b="#d7b36a" />
    <Frame p={[-2.6, 4.4, WZ + 0.06]} s={[1.5, 1.1]} art={1} /><Frame p={[-4.5, 4.1, WZ + 0.06]} s={[1.0, 1.3]} art={2} /><Clock p={[0.4, 4.9, WZ + 0.1]} r={0.55} t={t} />
    <group position={[-4.6, 0, -3.5]}><Cyl p={[0, 2.2, 0]} rt={0.07} h={4.4} color="#3a2a1a" line={2} /><Box p={[0, 4.35, 0]} s={[0.9, 0.08, 0.08]} color="#3a2a1a" line={2} /><Box p={[-0.35, 3.3, 0.1]} s={[0.7, 2.2, 0.35]} color="#6b7659" /><Box p={[0.35, 3.1, 0.1]} s={[0.7, 2.4, 0.35]} color="#5a6a58" /></group>
    <Bench p={[-6.6, 0, -3.5]} /><Plant p={[-7.8, 0, -3.4]} s={1.3} /><Plant p={[7.4, 0, -3.5]} s={1.2} />
    {[-3.0, 6.4].map((x) => <group key={x} position={[x, 3.6, WZ + 0.15]}><Box p={[0, 0, 0]} s={[0.4, 0.7, 0.2]} color="#2b3350" line={2} /><Glow p={[0, 0.1, 0.3]} r={1.1} color="rgba(255,220,150,1)" o={0.4} /></group>)}
    {/* telephone on a little table, cable trailing to a plug lying loose near an EMPTY wall socket */}
    <Box p={[PHX, 1.4, -3.7]} s={[1.9, 0.14, 0.9]} color="#8a5a2c" /><Box p={[PHX - 0.8, 0.7, -3.7]} s={[0.12, 1.4, 0.8]} color="#6a4220" line={2} /><Box p={[PHX + 0.8, 0.7, -3.7]} s={[0.12, 1.4, 0.8]} color="#6a4220" line={2} />
    <Telephone p={[PHX, 1.47, -3.7]} s={0.85} />
    <Cable pts={[[PHX - 0.2, 1.52, -3.95], [PHX - 0.5, 1.2, -4.0], [PHX - 0.8, 0.5, -3.95], [-0.1, 0.06, -3.6], plug]} r={0.045} color="#26262e" />
    <Box p={[plug[0], 0.08, plug[2]]} s={[0.34, 0.16, 0.22]} color="#26262e" line={2} /><Box p={[plug[0] - 0.22, 0.08, plug[2] - 0.05]} s={[0.12, 0.03, 0.03]} color="#d9d9e0" line={1} /><Box p={[plug[0] - 0.22, 0.08, plug[2] + 0.06]} s={[0.12, 0.03, 0.03]} color="#d9d9e0" line={1} />
    <Box p={[-1.5, 0.7, WZ + 0.1]} s={[0.46, 0.46, 0.1]} color="#efe6d2" line={2} /><Box p={[-1.5, 0.78, WZ + 0.16]} s={[0.05, 0.1, 0.03]} color={INK} line={1} /><Box p={[-1.5, 0.62, WZ + 0.16]} s={[0.05, 0.1, 0.03]} color={INK} line={1} />
    <Glow p={[plug[0] - 0.2, 0.2, plug[2] + 0.2]} r={0.5} color="rgba(255,255,230,1)" o={t > 15.8 && t < 17.3 ? 0.35 + 0.25 * Math.sin(t * 7) : 0} />
    <Dust t={t} n={10} area={[6, 4, 3]} color="rgba(255,244,210,.9)" />
    {!gone ? <Person p={[sx, 0, sz]} h={H} look={stauff} f={f} res={thru > 0.85 ? 0.7 : 1} pose={{ mood: t < 12.6 ? "deadpan" : t < 13.4 ? "worry" : "gulp", nerv: t > 12.6 ? 0.4 : 0, sweat: t > 12.9 ? 0.6 : 0, walk: moving ? dist * WALK : undefined, speed: moving ? 0.85 : 0, hunch: 0.3,
      armR: reach > 0.01 && thru < 0.3 ? [0.21, 0.59] : undefined, armRK: reach * (1 - seg(t, 14.0, 14.2)), lookX: t > 12.2 && t < 12.9 ? -1 : t > 13.5 ? 1 : 0.4 }} /> : null}
  </>);
};
const SideLight: React.FC<{ open: number; x: number }> = ({ open, x }) => open > 0.02 ? <Shaft p={[x - 0.6, 2.2, -2.4]} s={[2.6, 5.2]} rot={[1.2, 0, 0.0]} color="255,246,200" o={0.3 * open} /> : null;
void Box; void Ball; void clamp;
