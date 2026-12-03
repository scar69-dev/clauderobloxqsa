// History pack props + FX (v5) for 20-July-1944 style stories: map table, barracks hut, briefcase, phone, clocks, bunker, pines, smoke, blast sprites.
// Everything is procedural (no assets). Logged in rules/ACTION-LIBRARY.md.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, Surface, Shadow, INK } from "./toon";
import { V3, clamp } from "./kit";
import { Extrude } from "./extra";
import { Glow, Shaft } from "./props";

const ramp = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

/* ---------------- tiny physics helper: ballistic path with floor bounces ---------------- */
export const ballistic = (p0: V3, v0: V3, dt: number, g = 18, floor = 0.06, bounce = 0.32): V3 => {
  const p: V3 = [p0[0], p0[1], p0[2]], v: V3 = [v0[0], v0[1], v0[2]]; let left = Math.max(0, dt); const h = 1 / 120;
  while (left > 1e-9) { const d = Math.min(h, left); v[1] -= g * d; p[0] += v[0] * d; p[1] += v[1] * d; p[2] += v[2] * d; if (p[1] < floor) { p[1] = floor; if (v[1] < 0) v[1] *= -bounce; v[0] *= 0.84; v[2] *= 0.84; } left -= d; }
  return p;
};

/* ---------------- briefcase (upright on its long edge; front = +z) ---------------- */
export const Briefcase: React.FC<{ p: V3; yaw?: number; s?: number; color?: string; shadow?: boolean; tilt?: number; ghost?: number }> = ({ p, yaw = 0, s = 1, color = "#7b4a22", shadow = true, tilt = 0, ghost = 1 }) => (
  <group position={p}>
    {shadow ? <Shadow p={[0, 0, 0]} r={0.66 * s} o={0.5 * ghost} /> : null}
    <group rotation={[0, yaw, tilt]} scale={s}>
      <Box p={[0, 0.31, 0]} s={[0.9, 0.62, 0.28]} color={color} opacity={ghost} />
      <Box p={[0, 0.44, 0.145]} s={[0.92, 0.03, 0.02]} color="#2b1a0e" line={2} opacity={ghost} />
      <Box p={[0, 0.66, 0]} s={[0.36, 0.05, 0.08]} color="#2b1a0e" line={2} opacity={ghost} />
      <Box p={[-0.17, 0.635, 0]} s={[0.04, 0.06, 0.07]} color="#2b1a0e" line={2} opacity={ghost} /><Box p={[0.17, 0.635, 0]} s={[0.04, 0.06, 0.07]} color="#2b1a0e" line={2} opacity={ghost} />
      {[-0.28, 0.28].map((x) => <Box key={x} p={[x, 0.45, 0.155]} s={[0.12, 0.1, 0.03]} color="#e0bf55" line={2} opacity={ghost} />)}
      {[-0.43, 0.43].map((x) => <Box key={"c" + x} p={[x, 0.31, 0.0]} s={[0.05, 0.64, 0.3]} color="#4a2c14" line={2} opacity={ghost} />)}
    </group>
  </group>
);

/* ---------------- officer cap lying on the floor ---------------- */
export const Cap: React.FC<{ p: V3; yaw?: number; rot?: V3; s?: number; color?: string }> = ({ p, yaw = 0, rot = [0, 0, 0], s = 1, color = "#5e6f52" }) => (
  <group position={p} rotation={[rot[0], yaw + rot[1], rot[2]]} scale={s}>
    <Cyl p={[0, 0.14, 0]} rt={0.44} rb={0.4} h={0.22} color={color} line={2} />
    <Cyl p={[0, 0.03, 0]} rt={0.42} rb={0.42} h={0.08} color="#17171f" line={2} />
    <Box p={[0, 0.0, 0.46]} s={[0.66, 0.04, 0.32]} color="#101018" line={2} />
    <Ball p={[0, 0.06, 0.42]} r={0.05} color="#e0bf55" ink={0.02} />
  </group>
);

/* ---------------- cable (tube along a Catmull-Rom curve, ink hull behind) ---------------- */
export const Cable: React.FC<{ pts: V3[]; r?: number; color?: string }> = ({ pts, r = 0.05, color = "#26262e" }) => {
  const key = JSON.stringify(pts);
  const [g1, g2] = useMemo(() => { const cv = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2]))); return [new THREE.TubeGeometry(cv, 48, r, 6, false), new THREE.TubeGeometry(cv, 48, r + 0.035, 6, false)]; }, [key, r]);
  return <group><mesh geometry={g1}><meshToonMaterial color={color} gradientMap={ramp} /></mesh><mesh geometry={g2}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh></group>;
};

/* ---------------- telephone (front = +z) ---------------- */
export const Telephone: React.FC<{ p: V3; rotY?: number; s?: number; ring?: number }> = ({ p, rotY = 0, s = 1, ring = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Box p={[0, 0.17, 0]} s={[0.95, 0.34, 0.72]} color="#18181f" />
    <Box p={[0, 0.37, -0.05]} s={[0.72, 0.1, 0.5]} color="#222230" line={2} />
    <CanvasPlane p={[0, 0.2, 0.365]} s={[0.5, 0.5]} px={[160, 160]} once draw={(c, W, H) => {
      c.fillStyle = "#f2efe2"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(W / 2, H / 2, W * 0.46, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#18181f"; for (let i = 0; i < 10; i++) { const a = 0.9 + i * 0.5; c.beginPath(); c.arc(W / 2 + Math.cos(a) * W * 0.31, H / 2 + Math.sin(a) * H * 0.31, W * 0.065, 0, 7); c.fill(); }
      c.beginPath(); c.arc(W / 2, H / 2, W * 0.1, 0, 7); c.fill();
    }} />
    <group position={[0, 0.5 + ring * Math.sin(ring * 40) * 0.01, 0]}>
      <Box p={[0, 0, 0]} s={[1.08, 0.11, 0.2]} color="#18181f" line={3} />
      <Cyl p={[-0.52, 0.02, 0]} rt={0.16} rb={0.13} h={0.2} color="#18181f" line={3} /><Cyl p={[0.52, 0.02, 0]} rt={0.16} rb={0.13} h={0.2} color="#18181f" line={3} />
    </group>
    <Box p={[0, 0.34, 0.12]} s={[0.2, 0.2, 0.05]} color="#2c2c3a" line={2} />
  </group>
);

/* ---------------- dial (shared by wall clock + wrist watch overlay) ---------------- */
export function drawDial(c: CanvasRenderingContext2D, W: number, H: number, hh: number, mm: number, o: { face?: string; ring?: string; sec?: number; clear?: boolean } = {}) {
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2;
  if (o.clear !== false) c.clearRect(0, 0, W, H);
  c.lineJoin = "round"; c.strokeStyle = INK;
  c.fillStyle = o.ring ?? "#4a2e16"; c.lineWidth = R * 0.05; c.beginPath(); c.arc(cx, cy, R * 0.97, 0, 7); c.fill(); c.stroke();
  c.fillStyle = o.face ?? "#f7f0dc"; c.lineWidth = R * 0.03; c.beginPath(); c.arc(cx, cy, R * 0.86, 0, 7); c.fill(); c.stroke();
  c.fillStyle = INK; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${R * 0.2}px Inter, Arial`;
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0; c.lineWidth = R * (big ? 0.035 : 0.014); c.beginPath(); c.moveTo(cx + Math.sin(a) * R * (big ? 0.72 : 0.78), cy - Math.cos(a) * R * (big ? 0.72 : 0.78)); c.lineTo(cx + Math.sin(a) * R * 0.82, cy - Math.cos(a) * R * 0.82); c.stroke(); }
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), cx + Math.sin(a) * R * 0.57, cy - Math.cos(a) * R * 0.57 + R * 0.01); }
  const hand = (a: number, l: number, w: number, col: string, tail = 0.12) => { c.strokeStyle = col; c.lineWidth = R * w; c.lineCap = "round"; c.beginPath(); c.moveTo(cx - Math.sin(a) * R * tail, cy + Math.cos(a) * R * tail); c.lineTo(cx + Math.sin(a) * R * l, cy - Math.cos(a) * R * l); c.stroke(); };
  hand((((hh % 12) + mm / 60) / 12) * Math.PI * 2, 0.42, 0.06, INK); hand((mm / 60) * Math.PI * 2, 0.67, 0.04, INK);
  if (o.sec !== undefined) hand((o.sec / 60) * Math.PI * 2, 0.74, 0.016, "#d8232f", 0.18);
  c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, R * 0.055, 0, 7); c.fill();
}
export const WallClock: React.FC<{ p: V3; r?: number; hh: number; mm: number; sec?: number }> = ({ p, r = 0.8, hh, mm, sec }) => (
  <group position={p}>
    <Cyl p={[0, 0, -0.03]} rt={r * 1.04} h={0.16} color="#5a3a1c" rot={[Math.PI / 2, 0, 0]} />
    <CanvasPlane p={[0, 0, 0.065]} s={[r * 2, r * 2]} px={[720, 720]} draw={(c, W, H) => drawDial(c, W, H, hh, mm, { sec })} />
  </group>
);

/* ---------------- thermometer board ---------------- */
export const Thermo: React.FC<{ p: V3; k: number; s?: number }> = ({ p, k, s = 1 }) => (
  <group position={p} scale={s}>
    <CanvasPlane p={[0, 0, 0]} s={[0.9, 3.0]} px={[180, 600]} frame="#2b3350" draw={(c, W, H) => {
      c.fillStyle = "#f4efe0"; c.fillRect(0, 0, W, H);
      const tx = W * 0.4, top = H * 0.08, bot = H * 0.78, tw = W * 0.13;
      c.strokeStyle = INK; c.fillStyle = "#e5233a"; c.lineWidth = 8; c.beginPath(); c.arc(tx, bot + W * 0.12, W * 0.22, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#fff"; c.beginPath(); c.roundRect(tx - tw, top, tw * 2, bot - top + 8, tw); c.fill(); c.stroke();
      const lvl = bot - (bot - top) * (0.1 + 0.85 * clamp(k)); c.fillStyle = "#e5233a"; c.fillRect(tx - tw * 0.55, lvl, tw * 1.1, bot + 14 - lvl);
      c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = INK; c.font = "800 26px Inter, Arial"; c.textAlign = "left";
      for (let i = 0; i <= 8; i++) { const y = bot - (bot - top) * (0.1 + 0.85 * i / 8); c.beginPath(); c.moveTo(tx + tw + 8, y); c.lineTo(tx + tw + (i % 2 ? 22 : 38), y); c.stroke(); if (i % 2 === 0) c.fillText(String(i * 5 + 10), tx + tw + 44, y + 9); }
    }} />
  </group>
);

/* ---------------- exterior pieces ---------------- */
export const Pine: React.FC<{ p: V3; s?: number; tone?: number }> = ({ p, s = 1, tone = 0 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.7, 0]} rt={0.18} rb={0.27} h={1.4} color="#5a3a22" line={2} />
    <Cyl p={[0, 2.2, 0]} rt={0} rb={1.5} h={2.6} color={tone ? "#2d6b3b" : "#26603a"} line={2} />
    <Cyl p={[0, 3.6, 0]} rt={0} rb={1.1} h={2.0} color={tone ? "#357a44" : "#2e6f40"} line={2} />
    <Cyl p={[0, 4.7, 0]} rt={0} rb={0.75} h={1.6} color={tone ? "#3f8a4d" : "#37804a"} line={2} />
  </group>
);
export const Bunker: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Box p={[0, 1.5, 0]} s={[7, 3, 5]} color="#9c9da4" />
    <Box p={[0, 3.3, 0]} s={[7.6, 0.7, 5.6]} color="#84858d" />
    <Box p={[0, 3.85, 0]} s={[6.2, 0.45, 4.6]} color="#6d8f58" line={2} />
    <Box p={[-1.8, 1.25, 2.52]} s={[1.5, 2.5, 0.16]} color="#3f4650" /><Box p={[-1.35, 1.2, 2.62]} s={[0.12, 0.3, 0.1]} color="#c9c9cf" line={2} />
    <Box p={[1.6, 2.2, 2.52]} s={[2.2, 0.3, 0.16]} color="#14161c" line={2} /><Box p={[2.5, 1.0, 2.52]} s={[1.0, 0.26, 0.16]} color="#14161c" line={2} />
    <Cyl p={[2.4, 4.7, -1.2]} rt={0.28} h={1.6} color="#55565e" line={2} />
    <CanvasPlane p={[0, 1.5, 2.515]} s={[6.9, 2.9]} px={[552, 232]} once draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = "rgba(40,40,50,.35)"; c.lineWidth = 3; for (let y = 38; y < H; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let i = 0; i < 14; i++) { c.fillStyle = "rgba(60,60,70,.16)"; c.beginPath(); c.ellipse((i * 211) % W, 20 + (i * 97) % H, 30 + (i % 4) * 14, 10 + (i % 3) * 8, 0, 0, 7); c.fill(); } }} />
  </group>
);
export const StaffCar: React.FC<{ p: V3; rotY?: number; s?: number }> = ({ p, rotY = 0, s = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Box p={[0, 0.85, 0]} s={[4.6, 0.9, 2.0]} color="#5b6847" /><Box p={[-0.35, 1.6, 0]} s={[2.5, 0.75, 1.8]} color="#5b6847" />
    <Box p={[-0.35, 1.62, 0.92]} s={[2.1, 0.5, 0.03]} color="#9fc9e8" line={2} /><Box p={[-0.35, 1.62, -0.92]} s={[2.1, 0.5, 0.03]} color="#9fc9e8" line={2} /><Box p={[0.92, 1.62, 0]} s={[0.03, 0.5, 1.5]} color="#9fc9e8" line={2} />
    <Box p={[2.32, 0.95, 0]} s={[0.1, 0.5, 1.3]} color="#c9c9cf" line={2} /><Box p={[2.36, 0.6, 0]} s={[0.2, 0.14, 2.1]} color="#2a2a32" line={2} />
    {[-1.45, 1.45].map((x) => [-1.0, 1.0].map((z) => <group key={x + "," + z}><Cyl p={[x, 0.48, z]} rt={0.5} h={0.34} color="#1b1b2a" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[x, 0.48, z * 1.02]} rt={0.22} h={0.36} color="#a9a9b4" line={1} rot={[Math.PI / 2, 0, 0]} /></group>))}
    <Ball p={[2.34, 1.05, 0.6]} r={0.16} color="#fff6c0" ink={0.03} /><Ball p={[2.34, 1.05, -0.6]} r={0.16} color="#fff6c0" ink={0.03} />
  </group>
);

/* ---------------- sky + outside backdrop (what the open windows look onto) ---------------- */
export const Sky: React.FC<{ p?: V3; s?: [number, number]; top?: string; bottom?: string; sun?: [number, number]; rot?: V3 }> = ({ p = [0, 24, -70], s = [260, 110], top = "#4aa6ee", bottom = "#d9efff", sun, rot }) => (
  <CanvasPlane p={p} s={s} rot={rot} px={[512, 256]} once draw={(c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 7; i++) { const x = (i * 197) % W, y = H * (0.32 + ((i * 53) % 40) / 100); for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 26, y + (k % 2) * 8, 38 + k * 6, 16, 0, 0, 7); c.fill(); } }
    if (sun) { const rg = c.createRadialGradient(W * sun[0], H * sun[1], 4, W * sun[0], H * sun[1], W * 0.2); rg.addColorStop(0, "rgba(255,250,200,1)"); rg.addColorStop(0.2, "rgba(255,240,160,.8)"); rg.addColorStop(1, "rgba(255,230,140,0)"); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.fillStyle = "#fffbe0"; c.beginPath(); c.arc(W * sun[0], H * sun[1], 20, 0, 7); c.fill(); }
  }} />
);

/* ---------------- map table: top, two chunky oak end supports ("the leg" = left one), printed map ---------------- */
export const TABLE = { top: 1.67, x0: -4.9, x1: 4.9, z0: -3.4, z1: -0.6, legL: -3.85, legR: 3.85, legW: 1.1, legZ0: -3.3, legZ1: -0.7 };
const drawMap = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#e8d9ae"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(150,105,45,${0.025 + (i % 4) * 0.012})`; c.beginPath(); c.ellipse((i * 977) % W, (i * 389) % H, 30 + (i % 5) * 18, 16 + (i % 3) * 14, i, 0, 7); c.fill(); }
  c.fillStyle = "#a6cbd9"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.2, 0); c.bezierCurveTo(W * 0.28, H * 0.3, W * 0.14, H * 0.62, W * 0.24, H); c.lineTo(0, H); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#b9cf8e"; c.beginPath(); c.moveTo(W * 0.3, H * 0.12); c.bezierCurveTo(W * 0.45, H * 0.0, W * 0.6, H * 0.2, W * 0.5, H * 0.45); c.bezierCurveTo(W * 0.42, H * 0.7, W * 0.32, H * 0.5, W * 0.3, H * 0.12); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(W * 0.62, H * 0.55); c.bezierCurveTo(W * 0.75, H * 0.35, W * 0.92, H * 0.5, W * 0.88, H * 0.8); c.bezierCurveTo(W * 0.8, H * 0.95, W * 0.66, H * 0.85, W * 0.62, H * 0.55); c.fill(); c.stroke();
  c.strokeStyle = "rgba(60,40,20,.3)"; c.lineWidth = 2; for (let x = 0; x <= W; x += W / 18) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += H / 5) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.strokeStyle = "#6fa5be"; c.lineWidth = 8; c.beginPath(); c.moveTo(W * 0.4, H * 0.1); c.bezierCurveTo(W * 0.5, H * 0.35, W * 0.38, H * 0.55, W * 0.52, H * 0.9); c.stroke();
  const arrow = (x0: number, y0: number, x1: number, y1: number, col: string) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 30, x1, y1); c.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x1 + Math.cos(a) * 24, y1 + Math.sin(a) * 24); c.lineTo(x1 + Math.cos(a + 2.4) * 22, y1 + Math.sin(a + 2.4) * 22); c.lineTo(x1 + Math.cos(a - 2.4) * 22, y1 + Math.sin(a - 2.4) * 22); c.closePath(); c.fill(); };
  arrow(W * 0.66, H * 0.8, W * 0.52, H * 0.55, "#b3342a"); arrow(W * 0.78, H * 0.28, W * 0.62, H * 0.4, "#b3342a"); arrow(W * 0.36, H * 0.82, W * 0.46, H * 0.62, "#2d5aa8"); arrow(W * 0.3, H * 0.3, W * 0.4, H * 0.22, "#2d5aa8");
  c.strokeStyle = "#b3342a"; c.lineWidth = 7; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(W * 0.55, 0); c.bezierCurveTo(W * 0.5, H * 0.3, W * 0.7, H * 0.5, W * 0.58, H); c.stroke(); c.setLineDash([]);
  for (const [x, y, col] of [[0.5, 0.33, "#b3342a"], [0.72, 0.62, "#b3342a"], [0.38, 0.55, "#2d5aa8"], [0.34, 0.2, "#2d5aa8"], [0.85, 0.18, "#b3342a"]] as [number, number, string][]) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(W * x, H * y, 13, 0, 7); c.fill(); c.stroke(); }
};
export const MapTable: React.FC = () => (
  <group>
    <Box p={[0, TABLE.top - 0.11, -2.0]} s={[TABLE.x1 - TABLE.x0, 0.22, TABLE.z1 - TABLE.z0]} color="#b98042" />
    <CanvasPlane p={[0, TABLE.top + 0.004, -2.0]} rot={[-Math.PI / 2, 0, 0]} s={[8.6, 2.4]} px={[1032, 288]} once draw={drawMap} />
    {[TABLE.legL, TABLE.legR].map((x) => <group key={x}>
      <Box p={[x, 0.725, -2.0]} s={[TABLE.legW, 1.45, 2.6]} color="#96612f" />
      <CanvasPlane p={[x, 0.725, -0.69]} s={[TABLE.legW - 0.12, 1.34]} px={[132, 160]} once draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = "rgba(60,32,10,.5)"; c.lineWidth = 4; for (let i = 0; i < 9; i++) { const x0 = 8 + i * 14; c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 + 10, H * 0.3, x0 - 8, H * 0.6, x0 + 4, H); c.stroke(); } c.strokeStyle = "rgba(255,225,170,.35)"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const x0 = 15 + i * 20; c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 - 8, H * 0.4, x0 + 9, H * 0.7, x0, H); c.stroke(); } c.fillStyle = "rgba(60,32,10,.55)"; c.beginPath(); c.ellipse(W * 0.62, H * 0.35, 12, 18, 0.2, 0, 7); c.fill(); }} />
    </group>)}
  </group>
);

/* ---------------- barracks hut: walls with real window holes, hinged glazed sashes, optional roof/front/outer faces ---------------- */
export const HUT = { HX: 8.5, ZB: -6.2, ZF: 6.4, WALL: 5.6, WIN_X: [-4.6, -0.2, 4.2], WW: 2.4, WY0: 2.5, WY1: 4.7, DOOR_W: 2.4, DOOR_H: 4.0 };
type Hole = [number, number, number, number];
function wallPieces(W: number, H: number, holes: Hole[]) {
  const xs = Array.from(new Set([-W / 2, W / 2, ...holes.flatMap((h) => [h[0], h[1]])])).sort((a, b) => a - b); const out: Hole[] = [];
  for (let i = 0; i < xs.length - 1; i++) { const xa = xs[i], xb = xs[i + 1], xm = (xa + xb) / 2, hs = holes.filter((h) => xm > h[0] && xm < h[1]).sort((a, b) => a[2] - b[2]); let y = 0; for (const h of hs) { if (h[2] > y) out.push([xa, xb, y, h[2]]); y = h[3]; } if (y < H) out.push([xa, xb, y, H]); }
  return out;
}
const WoodWall: React.FC<{ p: V3; rotY: number; W: number; H: number; holes: Hole[]; a?: string; b?: string }> = ({ p, rotY, W, H, holes, a = "#c9915a", b = "#b9824b" }) => (
  <group position={p} rotation={[0, rotY, 0]}>{wallPieces(W, H, holes).map(([x0, x1, y0, y1], i) => <Surface key={i} p={[(x0 + x1) / 2, (y0 + y1) / 2, 0]} s={[x1 - x0, y1 - y0]} kind="wood" a={a} b={b} unit={1.7} />)}</group>
);
const mirror = (hs: Hole[]): Hole[] => hs.map((h) => [-h[1], -h[0], h[2], h[3]]);
const Sash: React.FC<{ cx: number; z: number; open: number; side: -1 | 1; dir?: -1 | 1 }> = ({ cx, z, open, side, dir = -1 }) => {
  const th = open * 1.42; const hx = cx + side * HUT.WW / 2;
  const draw = (c: CanvasRenderingContext2D, W: number, H: number) => { c.clearRect(0, 0, W, H); c.fillStyle = "rgba(170,215,245,.38)"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.fillStyle = "#f1e8d2"; c.lineWidth = 5; const f = 12; c.fillRect(0, 0, W, f); c.fillRect(0, H - f, W, f); c.fillRect(0, 0, f, H); c.fillRect(W - f, 0, f, H); c.fillRect(W / 2 - 4, 0, 8, H); c.fillRect(0, H / 2 - 4, W, 8); c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 5; c.beginPath(); c.moveTo(W * 0.18, H * 0.28); c.lineTo(W * 0.34, H * 0.12); c.moveTo(W * 0.18, H * 0.42); c.lineTo(W * 0.42, H * 0.12); c.stroke(); };
  return (<group position={[hx, HUT.WY0, z + 0.015]} rotation={[0, side * th * dir, 0]}>
    <CanvasPlane p={[-side * HUT.WW / 4, (HUT.WY1 - HUT.WY0) / 2, 0]} s={[HUT.WW / 2, HUT.WY1 - HUT.WY0]} px={[120, 220]} once draw={draw} />
    <CanvasPlane p={[-side * HUT.WW / 4, (HUT.WY1 - HUT.WY0) / 2, -0.01]} rot={[0, Math.PI, 0]} s={[HUT.WW / 2, HUT.WY1 - HUT.WY0]} px={[120, 220]} once draw={draw} />
  </group>);
};
export const Hut: React.FC<{ sash?: number; roof?: boolean; front?: boolean; outer?: boolean; floor?: boolean; frontDoor?: boolean }> = ({ sash = 1, roof, front, outer, floor = true, frontDoor }) => {
  const { HX, ZB, ZF, WALL, WIN_X, WW, WY0, WY1 } = HUT; const mid = (ZB + ZF) / 2, L = ZF - ZB;
  const wh: Hole[] = WIN_X.map((x) => [x - WW / 2, x + WW / 2, WY0, WY1]);
  const fh: Hole[] = [[-HUT.DOOR_W / 2, HUT.DOOR_W / 2, 0, HUT.DOOR_H], [-4.6 - WW / 2, -4.6 + WW / 2, WY0, WY1], [4.6 - WW / 2, 4.6 + WW / 2, WY0, WY1]];
  return (<>
    {floor ? <Surface p={[0, 0.002, mid]} s={[2 * HX, L]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#98653a" b="#8a5a32" unit={2.2} /> : null}
    <WoodWall p={[0, 0, ZB]} rotY={0} W={2 * HX} H={WALL} holes={wh} />
    <WoodWall p={[-HX, 0, mid]} rotY={Math.PI / 2} W={L} H={WALL} holes={[]} /><WoodWall p={[HX, 0, mid]} rotY={-Math.PI / 2} W={L} H={WALL} holes={[]} />
    {outer ? <>
      <WoodWall p={[0, 0, ZB - 0.03]} rotY={Math.PI} W={2 * HX} H={WALL} holes={mirror(wh)} />
      <WoodWall p={[-HX - 0.03, 0, mid]} rotY={-Math.PI / 2} W={L} H={WALL} holes={[]} /><WoodWall p={[HX + 0.03, 0, mid]} rotY={Math.PI / 2} W={L} H={WALL} holes={[]} />
    </> : null}
    {front ? <WoodWall p={[0, 0, ZF]} rotY={0} W={2 * HX} H={WALL} holes={frontDoor ? fh : fh.slice(1)} /> : null}
    {WIN_X.map((x) => <group key={x}>
      <Box p={[x, WY1 + 0.08, ZB + 0.02]} s={[WW + 0.4, 0.16, 0.2]} color="#f1e8d2" line={3} /><Box p={[x, WY0 - 0.08, ZB + 0.06]} s={[WW + 0.5, 0.16, 0.3]} color="#f1e8d2" line={3} />
      <Box p={[x - WW / 2 - 0.08, (WY0 + WY1) / 2, ZB + 0.02]} s={[0.16, WY1 - WY0, 0.2]} color="#f1e8d2" line={3} /><Box p={[x + WW / 2 + 0.08, (WY0 + WY1) / 2, ZB + 0.02]} s={[0.16, WY1 - WY0, 0.2]} color="#f1e8d2" line={3} />
      <Sash cx={x} z={ZB} open={sash} side={-1} /><Sash cx={x} z={ZB} open={sash} side={1} />
    </group>)}
    {front ? [-4.6, 4.6].map((x) => <group key={"f" + x}>
      <Box p={[x, WY1 + 0.08, ZF + 0.02]} s={[WW + 0.4, 0.16, 0.2]} color="#f1e8d2" line={3} /><Box p={[x, WY0 - 0.08, ZF + 0.06]} s={[WW + 0.5, 0.16, 0.3]} color="#f1e8d2" line={3} />
      <Box p={[x - WW / 2 - 0.08, (WY0 + WY1) / 2, ZF + 0.02]} s={[0.16, WY1 - WY0, 0.2]} color="#f1e8d2" line={3} /><Box p={[x + WW / 2 + 0.08, (WY0 + WY1) / 2, ZF + 0.02]} s={[0.16, WY1 - WY0, 0.2]} color="#f1e8d2" line={3} />
      <Sash cx={x} z={ZF} open={sash} side={-1} dir={1} /><Sash cx={x} z={ZF} open={sash} side={1} dir={1} />
    </group>) : null}
    {roof ? <>
      <Extrude pts={[[-HX - 0.9, 0], [HX + 0.9, 0], [0, 3.1]]} depth={L + 1.6} color="#6d3b2b" p={[0, WALL, mid]} line={4} />
      <Box p={[5.6, WALL + 2.7, 1.5]} s={[0.9, 2.0, 0.9]} color="#a9503a" />
    </> : null}
  </>);
};

/* ---------------- room dressing (keeps one palette: warm wood, olive, brass) ---------------- */
export const Furnish: React.FC<{ hh?: number; mm?: number; hop?: number }> = ({ hh = 12, mm = 31, hop = 0 }) => {
  const { ZB } = HUT; const jig = (i: number) => hop * (0.6 + 0.4 * Math.sin(i * 2.3));
  return (<>
    <MapTable />
    {/* printed rug under the table */}
    <CanvasPlane p={[0, 0.008, -2.0]} rot={[-Math.PI / 2, 0, 0]} s={[12.5, 6.8]} px={[500, 272]} once draw={(c, W, H) => { c.fillStyle = "#7d3535"; c.fillRect(0, 0, W, H); c.strokeStyle = "#d7b36a"; c.lineWidth = 14; c.strokeRect(20, 20, W - 40, H - 40); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 8); c.strokeStyle = "rgba(215,179,106,.7)"; c.lineWidth = 5; c.strokeRect(54, 54, W - 108, H - 108); }} />
    {/* pendant lamp over the table */}
    <group position={[0.4, 4.9 + jig(0) * 0.2, -2.0]}><Cyl p={[0, 3, 0]} rt={0.03} h={6} color="#2b3350" line={1} /><Cyl p={[0, 0, 0]} rt={0.35} rb={1.15} h={0.7} color="#2f4a2a" /><Glow p={[0, -0.5, 0]} r={1.9} color="rgba(255,226,150,1)" o={0.5} /></group>
    {/* wall clock + map board on the back wall */}
    <WallClock p={[-2.4, 3.8, ZB + 0.08]} r={0.8} hh={hh} mm={mm} />
    <CanvasPlane p={[2.0, 3.6, ZB + 0.05]} s={[1.9, 2.3]} px={[190, 230]} frame="#5a3a1c" once draw={(c, W, H) => { c.fillStyle = "#cdb98a"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(60,40,20,.5)"; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, H * i / 6); c.lineTo(W, H * i / 6); c.stroke(); } for (const [x, y, col] of [[0.3, 0.3, "#b3342a"], [0.6, 0.55, "#2d5aa8"], [0.45, 0.78, "#b3342a"], [0.72, 0.25, "#2d5aa8"]] as [number, number, string][]) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(W * x, H * y, 9, 0, 7); c.fill(); c.stroke(); } c.strokeStyle = "#b3342a"; c.lineWidth = 6; c.beginPath(); c.moveTo(W * 0.3, H * 0.3); c.lineTo(W * 0.6, H * 0.55); c.lineTo(W * 0.45, H * 0.78); c.stroke(); }} />
    {/* chairs against the left wall (one carries a cap) */}
    {[-2.6, 0.0, 2.4].map((z, i) => <group key={i} position={[0, jig(i + 1) * 0.6, 0]}><Box p={[-7.5, 0.55, z]} s={[0.9, 1.1, 0.9]} color={["#6b4a2a", "#5a3d22", "#7a5630"][i]} /><Box p={[-7.95, 1.35, z]} s={[0.14, 1.1, 0.9]} color={["#6b4a2a", "#5a3d22", "#7a5630"][i]} /></group>)}
    <Cap p={[-7.45, 1.18, 0.0]} yaw={1.3} s={0.8} color="#6c7a5e" />
    {/* cabinet + shelf + stove + stand + crates */}
    <Box p={[-7.0, 1.1, ZB + 0.55]} s={[1.9, 2.2, 0.9]} color="#8a96b8" /><Box p={[-7.0, 0.7, ZB + 1.03]} s={[1.5, 0.06, 0.04]} color={INK} line={2} /><Box p={[-7.0, 1.5, ZB + 1.03]} s={[1.5, 0.06, 0.04]} color={INK} line={2} />
    <Box p={[6.9, 1.0, ZB + 0.5]} s={[2.6, 2.0, 0.8]} color="#7a4a2a" /><Box p={[6.9, 1.3, ZB + 0.92]} s={[2.3, 0.7, 0.06]} color="#cdb98a" line={2} />
    <Cyl p={[7.6, 0.9, -3.4]} rt={0.7} h={1.8} color="#2b2b33" /><Cyl p={[7.6, 3.4, -3.4]} rt={0.17} h={3.2} color="#3a3a44" line={2} />
    <Cyl p={[6.7, 1.9, -1.0]} rt={0.07} h={3.8} color="#3a2a1a" line={2} /><Box p={[6.7, 3.55, -1.0]} s={[0.7, 0.07, 0.07]} color="#3a2a1a" line={2} /><Box p={[7.2, 1.2, 3.2]} s={[1.4, 1.0, 1.2]} color="#a9743a" /><Box p={[7.3, 2.0, 3.25]} s={[1.0, 0.7, 0.9]} color="#b8834a" /><Box p={[6.0, 0.4, 4.1]} s={[1.0, 0.8, 1.0]} color="#a9743a" />
    {/* things on the table */}
    <Box p={[-1.8, TABLE.top + 0.03, -1.4]} s={[0.9, 0.04, 0.65]} color="#f4f0e0" line={2} rot={[0, 0.2, 0]} /><Box p={[2.6, TABLE.top + 0.03, -2.6]} s={[0.8, 0.05, 0.6]} color="#f4f0e0" line={2} rot={[0, -0.3, 0]} />
    <Cyl p={[-2.3, TABLE.top + 0.05, -1.5]} rt={0.035} h={0.9} color="#d9b64a" line={1} rot={[0, 0.9, Math.PI / 2]} /><Cyl p={[3.9, TABLE.top + 0.05, -1.3]} rt={0.035} h={0.8} color="#b3342a" line={1} rot={[0, -0.6, Math.PI / 2]} />
    <Cyl p={[3.0, TABLE.top + 0.2, -1.2]} rt={0.17} rb={0.15} h={0.36} color="#fff" line={2} /><Cyl p={[1.2, TABLE.top + 0.2, -2.8]} rt={0.17} rb={0.15} h={0.36} color="#d9d4c0" line={2} /><Ball p={[-3.0, TABLE.top + 0.14, -2.7]} r={0.14} color="#1c2a5a" ink={0.03} />
  </>);
};
export const Outside: React.FC<{ pines?: number; sun?: boolean; ground?: boolean }> = ({ pines = 6, sun = true, ground = true }) => (<>
  <Sky p={[0, 26, -64]} s={[260, 110]} sun={sun ? [0.62, 0.6] : undefined} />
  {ground ? <Surface p={[0, -0.04, -36]} s={[200, 70]} rot={[-Math.PI / 2, 0, 0]} kind="plain" a="#5f8f4a" b="#5f8f4a" /> : null}
  {Array.from({ length: pines }, (_, i) => <Pine key={i} p={[-17 + i * (34 / Math.max(1, pines - 1)) + ((i * 7) % 3) * 0.8, 0, -17 - (i % 3) * 3.2]} s={1.5 + (i % 3) * 0.35} tone={i % 2} />)}
</>);

/* ---------------- FX ---------------- */
// toon smoke / fire plume: n puffs emitted every `step` s from t0
export const Plume: React.FC<{ p: V3; t: number; t0: number; n?: number; step?: number; color?: string; color2?: string; r0?: number; grow?: number; rise?: number; spread?: number; drift?: V3; life?: number; fade?: number }> = ({ p, t, t0, n = 12, step = 0.12, color = "#55555e", color2 = "#2d2d36", r0 = 0.3, grow = 0.5, rise = 1.6, spread = 0.5, drift = [0, 0, 0], life = 3.2, fade = 0 }) => (
  <>{Array.from({ length: n }, (_, i) => {
    const age = t - t0 - i * step; if (age < 0 || (fade > 0 && age > life)) return null; const u = clamp(age / life), r = (r0 + grow * Math.min(age, life * 0.9)) * (1 - 0.3 * u * u - fade * u * u * u), a = i * 2.399; if (r < 0.04) return null;
    return <Ball key={i} p={[p[0] + Math.cos(a) * spread * (0.3 + u) + drift[0] * age, p[1] + rise * age * (1 - 0.3 * u) + r * 0.35, p[2] + Math.sin(a) * spread * (0.3 + u) * 0.6 + drift[2] * age]} r={r} color={i % 3 === 0 ? color2 : color} ink={0.06} />;
  })}</>
);
// starburst sprite that always faces the camera (k = 0..1 growth)
export const Boom: React.FC<{ p: V3; k: number; r?: number; spin?: number }> = ({ p, k, r = 3, spin = 0 }) => {
  if (k <= 0) return null; const sc = r * (0.25 + 0.75 * Math.min(1, k * 1.6));
  return <CanvasPlane p={p} s={[sc * 2, sc * 2]} px={[256, 256]} face draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); const cx = W / 2, cy = H / 2, star = (R1: number, R2: number, n: number, rot: number) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? R2 : R1 * (0.88 + 0.12 * Math.sin(i * 7.3)); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
    c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 9; c.fillStyle = "#ff7a1c"; star(W * 0.48, W * 0.26, 11, spin); c.fill(); c.stroke();
    c.lineWidth = 6; c.fillStyle = "#ffcf3a"; star(W * 0.36, W * 0.2, 9, spin + 0.2); c.fill(); c.stroke(); c.fillStyle = "#fff7c8"; star(W * 0.22, W * 0.14, 8, spin + 0.4); c.fill();
  }} />;
};
// expanding ring (face = billboard ring, else flat on the floor)
export const RingFX: React.FC<{ p: V3; r: number; w?: number; color?: string; o?: number; flat?: boolean }> = ({ p, r, w = 0.12, color = "255,255,255", o = 1, flat }) => {
  if (r <= 0.02 || o <= 0) return null;
  return <CanvasPlane p={p} rot={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} face={!flat} s={[r * 2.2, r * 2.2]} px={[256, 256]} additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = `rgba(${color},${o})`; c.lineWidth = W * w * 0.45; c.beginPath(); c.arc(W / 2, H / 2, W * 0.45, 0, 7); c.stroke(); }} />;
};
export { Glow, Shaft };

/* ---------------- globe with two worlds (alt = the "ends differently" palette + other coastlines) ---------------- */
export const WorldGlobe: React.FC<{ p: V3; r: number; rotY?: number; tilt?: number; alt?: boolean }> = ({ p, r, rotY = 0, tilt = 0.25, alt }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
    const sea = alt ? ["#3d1a78", "#5a2aa8", "#3d1a78"] : ["#2f7de0", "#1f62d0", "#2f7de0"], land = alt ? "#f0a028" : "#3fbf5a", hi = alt ? "#ffd86a" : "#7ad66a";
    const grd = g.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, sea[0]); grd.addColorStop(0.5, sea[1]); grd.addColorStop(1, sea[2]); g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
    const blobs: [number, number, number, number][] = alt
      ? [[150, 200, 110, 80], [300, 330, 90, 100], [480, 120, 90, 80], [600, 250, 120, 90], [820, 150, 140, 70], [780, 350, 90, 60], [420, 380, 60, 50], [960, 260, 60, 70], [60, 100, 50, 50]]
      : [[180, 160, 120, 90], [240, 300, 70, 120], [520, 150, 110, 70], [560, 290, 80, 120], [760, 170, 170, 90], [850, 360, 70, 50], [430, 60, 60, 25], [980, 140, 60, 50], [60, 120, 50, 60]];
    for (const [x, y, rx, ry] of blobs) { g.fillStyle = land; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2, w = 1 + 0.22 * Math.sin(a * 3 + x) + 0.12 * Math.sin(a * 7 + y); const px = x + Math.cos(a) * rx * w, py = y + Math.sin(a) * ry * w; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = hi; g.beginPath(); g.ellipse(x - rx * 0.2, y - ry * 0.2, rx * 0.35, ry * 0.3, 0, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 3; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(0, k * 512 / 6); g.lineTo(1024, k * 512 / 6); g.stroke(); } for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(k * 1024 / 12, 0); g.lineTo(k * 1024 / 12, 512); g.stroke(); }
    g.fillStyle = "#f2f6ff"; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 490, 1024, 22);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }, [alt]);
  return (<group position={p} rotation={[tilt * 0.3, 0, tilt]}>
    <mesh rotation={[0, rotY, 0]}><sphereGeometry args={[r, 64, 40]} /><meshToonMaterial map={tex} gradientMap={ramp} /></mesh>
    <mesh><sphereGeometry args={[r + 0.12, 48, 32]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  </group>);
};
