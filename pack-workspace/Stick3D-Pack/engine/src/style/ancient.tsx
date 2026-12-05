// Ancient-world kit (v7, "Alexander lives"). All reusable, logged in rules/ACTION-LIBRARY.md.
// Babylon: IshtarGate (glazed bricks + gold lion/bull reliefs, real arched passage), Ziggurat, Palm, MudHouse, Stele, Column.
// Palace: Bed (canopy; a sitter's puppet stands INSIDE the blanket box so only the upper body shows), OilLamp/Flame, Brazier, WaxTablet (tally),
// CedarDoors (leaves open away from camera), AncientThrone, Diadem, Amphora, Hourglass, Torch, Pool, PalaceWall texture.
// Arms: Spear, Shield, Sword. FX: Glint star, FeverDome (cracks + shards), SlashFX. Kingdoms: Trireme, Pharos, Elephant, Temple, Pyr (pyramid).
// Map: empire map texture from Natural Earth coastlines (geo/empire-land.json), MapSlab = extruded map piece (UV = map), PIECES, EMPIRE outline, PathArrow.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3, clamp, lerp } from "./kit";
import { Glow } from "./props";
import { Extrude } from "./extra";
import LAND from "./geo/empire-land.json";
const RINGS = LAND.rings as unknown as [number, number][][];

const ramp = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const useInk = (geo: THREE.BufferGeometry, line: number, angle = 30) => {
  const { size } = useThree();
  return useMemo(() => { const e = new LineSegmentsGeometry(); e.setPositions(new THREE.EdgesGeometry(geo, angle).attributes.position.array as Float32Array); return new LineSegments2(e, new LineMaterial({ color: new THREE.Color(INK).getHex(), linewidth: line, resolution: new THREE.Vector2(size.width, size.height) })); }, [geo, size.width, size.height, line, angle]);
};
export const mixHex = (a: string, b: string, k: number) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), kk = clamp(k); const ch = (s: number) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, kk)); return "#" + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1); };

/* ---------------- textures (drawn once, cached; rep/off make a repeating clone) ---------------- */
export type Draw = (g: CanvasRenderingContext2D, W: number, H: number) => void;
const TEX = new Map<string, THREE.Texture>();
export function canvasTex(key: string, W: number, H: number, draw: Draw, rep?: [number, number], off?: [number, number]) {
  const k = key + (rep ? `|${rep[0].toFixed(4)},${rep[1].toFixed(4)}` : "") + (off ? `|${off[0]},${off[1]}` : ""); const hit = TEX.get(k); if (hit) return hit;
  let base = TEX.get(key);
  if (!base) { const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!, W, H); base = new THREE.CanvasTexture(c); base.colorSpace = THREE.SRGBColorSpace; base.anisotropy = 8; TEX.set(key, base); }
  if (!rep && !off) return base;
  const t = base.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); if (off) t.offset.set(off[0], off[1]); t.needsUpdate = true; TEX.set(k, t); return t;
}
export const TexPlane: React.FC<{ p: V3; s: [number, number]; rot?: V3; tex: THREE.Texture; opacity?: number; additive?: boolean; lit?: boolean; double?: boolean }> = ({ p, s, rot = [0, 0, 0], tex, opacity = 1, additive, lit, double }) => (
  <mesh position={p} rotation={rot}><planeGeometry args={s} />
    {lit ? <meshToonMaterial map={tex} gradientMap={ramp} transparent alphaTest={0.02} side={double ? THREE.DoubleSide : THREE.FrontSide} />
      : <meshBasicMaterial map={tex} transparent opacity={opacity} alphaTest={additive ? 0 : 0.01} blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} depthWrite={!additive && opacity >= 1} side={double ? THREE.DoubleSide : THREE.FrontSide} />}
  </mesh>);
// box with a texture on the 4 sides (top/bottom = flat colour)
export const TexBox: React.FC<{ p: V3; s: V3; tex: THREE.Texture; rot?: V3; line?: number; top?: string }> = ({ p, s, tex, rot = [0, 0, 0], line = 4, top = "#2a58b8" }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []); const seg = useInk(geo, line);
  const mats = useMemo(() => { const m = new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp }); const tm = new THREE.MeshToonMaterial({ color: top, gradientMap: ramp }); return [m, m, tm, tm, m, m]; }, [tex, top]);
  return <group position={p} rotation={rot} scale={s}><mesh geometry={geo} material={mats} /><primitive object={seg} /></group>;
};
// extruded polygon (shape coords = world units, extruded 0..depth along +z); caps textured with UV = shape coords, sides = side colour
export const TexExtrude: React.FC<{ pts: [number, number][]; holes?: [number, number][][]; depth: number; tex?: THREE.Texture; color?: string; side?: string; p?: V3; rot?: V3; s?: number; line?: number }> = ({ pts, holes = [], depth, tex, color = "#ffffff", side, p = [0, 0, 0], rot = [0, 0, 0], s = 1, line = 4 }) => {
  const geo = useMemo(() => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); for (const h of holes) sh.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))); return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 12 }); }, [JSON.stringify(pts), JSON.stringify(holes), depth]);
  const seg = useInk(geo, line);
  const mats = useMemo(() => [new THREE.MeshToonMaterial({ color: tex ? "#ffffff" : color, map: tex ?? null, gradientMap: ramp }), new THREE.MeshToonMaterial({ color: side ?? color, map: side ? null : tex ?? null, gradientMap: ramp })], [tex, color, side]);
  return <group position={p} rotation={rot} scale={s}><mesh geometry={geo} material={mats} /><primitive object={seg} /></group>;
};
// n-sided prism / pyramid (rt = 0) with ink edges
export const Prism: React.FC<{ p: V3; rt: number; rb?: number; h: number; n?: number; color: string; rot?: V3; line?: number }> = ({ p, rt, rb, h, n = 8, color, rot = [0, 0, 0], line = 3 }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(rt, rb ?? rt, h, n), [rt, rb, h, n]); const seg = useInk(geo, line, 20);
  return <group position={p} rotation={rot}><mesh geometry={geo}><meshToonMaterial color={color} gradientMap={ramp} /></mesh><primitive object={seg} /></group>;
};
export const Pyr: React.FC<{ p: V3; r: number; h: number; color: string; rotY?: number; line?: number }> = ({ p, r, h, color, rotY = 0, line = 3 }) => <Prism p={[p[0], p[1] + h / 2, p[2]]} rt={0} rb={r} h={h} n={4} color={color} rot={[0, Math.PI / 4 + rotY, 0]} line={line} />;
// lathe (vase, bulb) with an ink hull
export const Lathe: React.FC<{ p: V3; prof: [number, number][]; color: string; s?: number; rot?: V3; ink?: number; opacity?: number }> = ({ p, prof, color, s = 1, rot = [0, 0, 0], ink = 0.04, opacity = 1 }) => {
  const [g1, g2] = useMemo(() => [new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 28), new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r + ink, y)), 28)], [JSON.stringify(prof), ink]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g1}><meshToonMaterial color={color} gradientMap={ramp} side={THREE.DoubleSide} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} /></mesh>{ink > 0 ? <mesh geometry={g2}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh> : null}</group>;
};

/* ---- glazed brick + relief textures ---- */
const GLAZE = ["#1d4fb4", "#2459c4", "#1a46a2", "#2b65cc", "#2152b8"];
const bricks = (g: CanvasRenderingContext2D, x0: number, y0: number, W: number, H: number, rows: number, per: number, cols = GLAZE) => {
  const bw = W / per, bh = H / rows;
  for (let r = 0; r < rows; r++) for (let k = -1; k <= per; k++) { const kk = ((k % per) + per) % per, x = x0 + k * bw + (r % 2) * bw / 2, y = y0 + r * bh; g.fillStyle = cols[(r * 7 + kk * 3) % cols.length]; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); g.fillStyle = "rgba(255,255,255,.17)"; g.fillRect(x + 6, y + 5, bw * 0.42, Math.max(2, bh * 0.12)); g.fillStyle = "rgba(0,0,30,.2)"; g.fillRect(x + 2, y + bh - Math.max(3, bh * 0.2), bw - 4, Math.max(2, bh * 0.15)); }
};
export const drawGlaze: Draw = (g, W, H) => { g.fillStyle = "#0b1a4a"; g.fillRect(0, 0, W, H); bricks(g, 0, 0, W, H, 8, 4); };
// walking lion / bull in gold (facing +x), drawn in a 512 x 128 box scaled by s at (x, y)
export const drawBeast = (g: CanvasRenderingContext2D, kind: "lion" | "bull", x: number, y: number, s: number, gold = "#f5c443", dark = "#e08a1e") => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.fillStyle = gold;
  for (const [lx, dx] of [[170, -9], [205, 10], [318, -7], [350, 9]]) { g.beginPath(); g.moveTo(lx - 11, 66); g.lineTo(lx - 11 + dx, 112); g.lineTo(lx + 9 + dx, 112); g.lineTo(lx + 11, 66); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(150, 58); g.quadraticCurveTo(102, 36, 110, 84); g.stroke(); g.fillStyle = dark; g.beginPath(); g.arc(110, 88, 9, 0, 7); g.fill(); g.stroke();
  g.fillStyle = gold; g.beginPath(); g.ellipse(255, 62, 112, kind === "bull" ? 32 : 26, 0, 0, 7); g.fill(); g.stroke();
  if (kind === "lion") {
    g.fillStyle = dark; g.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 30 : 40; g.lineTo(354 + Math.cos(a) * r, 48 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = gold; g.beginPath(); g.ellipse(374, 50, 24, 22, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#b8321e"; g.beginPath(); g.moveTo(384, 60); g.lineTo(408, 54); g.lineTo(404, 70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(392, 58); g.lineTo(396, 64); g.lineTo(399, 57); g.fill();
    g.fillStyle = gold; g.beginPath(); g.arc(358, 26, 8, 0, 7); g.fill(); g.stroke();
  } else {
    g.fillStyle = gold; g.beginPath(); g.ellipse(340, 40, 30, 22, -0.3, 0, 7); g.fill(); g.stroke(); // hump
    g.beginPath(); g.ellipse(386, 58, 26, 20, 0.5, 0, 7); g.fill(); g.stroke(); // head
    g.fillStyle = "#fff4d0"; g.lineWidth = 4; g.beginPath(); g.moveTo(378, 40); g.quadraticCurveTo(384, 6, 410, 10); g.quadraticCurveTo(392, 18, 392, 42); g.closePath(); g.fill(); g.stroke(); // horn
    g.fillStyle = dark; g.beginPath(); g.ellipse(368, 44, 10, 6, -0.5, 0, 7); g.fill(); g.stroke(); // ear
  }
  g.fillStyle = INK; g.beginPath(); g.arc(kind === "lion" ? 378 : 392, kind === "lion" ? 42 : 52, 4, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(232, 48, 60, 6, 0, 0, 7); g.fill();
  g.restore();
};
const drawBand = (kind: "lion" | "bull"): Draw => (g, W, H) => { g.fillStyle = "#0b1a4a"; g.fillRect(0, 0, W, H); bricks(g, 0, 0, W, H, 4, 8); drawBeast(g, kind, 6, 4, 0.98); g.fillStyle = "#f2ecd6"; g.fillRect(0, 0, W, 6); g.fillRect(0, H - 6, W, 6); };
const rosette = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.strokeStyle = INK; g.lineWidth = Math.max(2, r * 0.12); g.fillStyle = "#f8f4e6"; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.42, r * 0.22, a, 0, 7); g.fill(); g.stroke(); } g.fillStyle = "#f2b630"; g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.fill(); g.stroke(); };
const drawRosettes: Draw = (g, W, H) => { g.fillStyle = "#0b1a4a"; g.fillRect(0, 0, W, H); bricks(g, 0, 0, W, H, 2, 2); g.fillStyle = "#f2ecd6"; g.fillRect(0, 0, W, 5); g.fillRect(0, H - 5, W, 5); rosette(g, W / 2, H / 2, H * 0.38); };
// palace interior wall, 1 tile = 4 x 9 world units: red dado, rosette band, warm plaster, lion frieze, gold meander
export const drawPalaceWall = (plaster: string, dado: string): Draw => (g, W, H) => {
  const u = H / 9; g.fillStyle = plaster; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,.06)" : "rgba(120,70,30,.06)"; g.beginPath(); g.ellipse((i * 97) % W, (i * 61) % H, 18 + (i % 5) * 7, 9 + (i % 3) * 5, 0, 0, 7); g.fill(); }
  g.fillStyle = dado; g.fillRect(0, H - 1.3 * u, W, 1.3 * u); g.fillStyle = "rgba(0,0,0,.2)"; for (let x = 0; x < W; x += W / 4) g.fillRect(x, H - 1.3 * u, 4, 1.3 * u);
  g.fillStyle = "#e7b53c"; g.fillRect(0, H - 1.3 * u - 7, W, 7);
  const by = H - 2.05 * u, bh = 0.6 * u; g.fillStyle = "#0b1a4a"; g.fillRect(0, by, W, bh); bricks(g, 0, by, W, bh, 2, 8); for (let k = 0; k < 4; k++) rosette(g, (k + 0.5) * W / 4, by + bh / 2, bh * 0.36);
  g.fillStyle = "#f2ecd6"; g.fillRect(0, by - 4, W, 4); g.fillRect(0, by + bh, W, 4);
  const fy = 1.25 * u, fh = 0.95 * u; g.fillStyle = "#0b1a4a"; g.fillRect(0, fy, W, fh); bricks(g, 0, fy, W, fh, 3, 8); drawBeast(g, "lion", 4, fy + 4, (fh - 8) / 128); g.fillStyle = "#f2ecd6"; g.fillRect(0, fy - 5, W, 5); g.fillRect(0, fy + fh, W, 5);
  const my = 0.45 * u; g.strokeStyle = "#c8902a"; g.lineWidth = 6; g.beginPath(); const st = W / 8; for (let k = 0; k < 8; k++) { const x = k * st; g.moveTo(x, my + 20); g.lineTo(x, my); g.lineTo(x + st * 0.7, my); g.lineTo(x + st * 0.7, my + 14); g.lineTo(x + st * 0.3, my + 14); g.lineTo(x + st * 0.3, my + 7); } g.stroke();
  g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, H - 2, W, 2);
};
export const palaceWallTex = (plaster = "#efd9ae", dado = "#8e2a22", rep: [number, number] = [0.25, 1 / 9]) => canvasTex(`pwall-${plaster}-${dado}`, 256, 576, drawPalaceWall(plaster, dado), rep);
// a plaster/stone wall with a real opening: wall = rectangle x:[-w/2,w/2] y:[0,h] (shape coords), holes = arches {x, w, h} (h = spring height; top = semicircle)
export const PalaceWall: React.FC<{ p: V3; w: number; h?: number; rotY?: number; arches?: { x: number; w: number; h: number; y0?: number }[]; plaster?: string; dado?: string; depth?: number }> = ({ p, w, h = 9, rotY = 0, arches = [], plaster, dado, depth = 0.5 }) => {
  const tex = palaceWallTex(plaster, dado);
  // arches that start on the floor cut the outline (U-notch), raised ones (windows, y0 > 0) are holes
  const out: [number, number][] = [[-w / 2, 0]]; const holes: [number, number][][] = [];
  const arcPts = (a: { x: number; w: number; h: number }, rev: boolean) => { const r = a.w / 2, pts: [number, number][] = []; for (let i = 0; i <= 14; i++) { const ang = rev ? Math.PI - (i / 14) * Math.PI : (i / 14) * Math.PI; pts.push([a.x + Math.cos(ang) * r, a.h + Math.sin(ang) * r]); } return pts; };
  for (const a of [...arches].filter((q) => !q.y0).sort((x, y) => x.x - y.x)) { out.push([a.x - a.w / 2, 0], [a.x - a.w / 2, a.h], ...arcPts(a, true).slice(1, -1), [a.x + a.w / 2, a.h], [a.x + a.w / 2, 0]); }
  out.push([w / 2, 0], [w / 2, h], [-w / 2, h]);
  for (const a of arches.filter((q) => q.y0)) holes.push([[a.x + a.w / 2, a.y0!], [a.x + a.w / 2, a.h], ...arcPts(a, false).slice(1, -1), [a.x - a.w / 2, a.h], [a.x - a.w / 2, a.y0!]]);
  return <group position={p} rotation={[0, rotY, 0]}><TexExtrude pts={out} holes={holes} depth={depth} tex={tex} side={plaster ?? "#efd9ae"} p={[0, 0, -depth]} line={4} /></group>;
};

/* ---------------- Babylon ---------------- */
// Ishtar Gate: front face at z = 0 (towers protrude to z = 0.5), passage x in [-1.75, 1.75], 6.35 high. ~25 wide incl. wings.
export const IshtarGate: React.FC<{ p?: V3; rotY?: number; s?: number }> = ({ p = [0, 0, 0], rotY = 0, s = 1 }) => {
  const U = 1.6, CW = 3.6, CH = 10.4, AW = 1.75, AS = 4.6, D = 3.2, TW = 3.4, TH = 12.4, WL = 12, WH = 8.4;
  const glazeU = canvasTex("glaze", 256, 256, drawGlaze, [1 / U, 1 / U]);
  const glaze = (w: number, h: number) => canvasTex("glaze", 256, 256, drawGlaze, [w / U, h / U]);
  const band = (kind: "lion" | "bull", w: number) => canvasTex("band-" + kind, 512, 128, drawBand(kind), [Math.max(1, Math.round(w / 2.4)), 1]);
  const ros = (w: number) => canvasTex("band-ros", 128, 64, drawRosettes, [Math.max(1, Math.round(w / 0.75)), 1]);
  const centre: [number, number][] = [[-CW, 0], [-AW, 0], [-AW, AS], ...Array.from({ length: 15 }, (_, i) => { const a = Math.PI - ((i + 1) / 16) * Math.PI; return [Math.cos(a) * AW, AS + Math.sin(a) * AW] as [number, number]; }), [AW, AS], [AW, 0], [CW, 0], [CW, CH], [-CW, CH]];
  const merlons = (x0: number, x1: number, y: number, z: number, key: string) => { const n = Math.floor((x1 - x0) / 0.85); return Array.from({ length: n }, (_, i) => { const x = x0 + (i + 0.5) * (x1 - x0) / n; return <group key={key + i}><Box p={[x, y + 0.25, z]} s={[0.6, 0.5, 0.5]} color="#e9e2c9" line={2} /><Box p={[x, y + 0.62, z]} s={[0.32, 0.3, 0.5]} color="#e9e2c9" line={2} /></group>; }); };
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <TexExtrude pts={centre} depth={D} tex={glazeU} side="#2152b8" p={[0, 0, -D]} line={4} />
    <TexPlane p={[0, 7.6, 0.02]} s={[CW * 2 - 0.1, 1.05]} tex={band("bull", CW * 2)} />
    <TexPlane p={[0, 9.25, 0.02]} s={[CW * 2 - 0.1, 1.05]} tex={band("lion", CW * 2)} />
    <TexPlane p={[0, 10.15, 0.02]} s={[CW * 2 - 0.1, 0.36]} tex={ros(CW * 2)} />
    {[-1, 1].map((sd) => <React.Fragment key={sd}>
      <TexPlane p={[sd * (AW + CW) / 2, 2.0, 0.02]} s={[CW - AW - 0.1, 0.9]} tex={band("lion", 2.4)} />
      <TexPlane p={[sd * (AW + CW) / 2, 3.6, 0.02]} s={[CW - AW - 0.1, 0.9]} tex={band("bull", 2.4)} />
      <TexBox p={[sd * (CW + TW / 2), TH / 2, -D / 2]} s={[TW, TH, D + 1]} tex={glaze(TW, TH)} />
      {[1.5, 4.1, 6.7, 9.3].map((y, i) => <TexPlane key={y} p={[sd * (CW + TW / 2), y, 0.52]} s={[TW - 0.1, 1.05]} tex={band(i % 2 ? "bull" : "lion", 2.4)} />)}
      <TexPlane p={[sd * (CW + TW / 2), 11.7, 0.52]} s={[TW - 0.1, 0.36]} tex={ros(TW)} />
      {merlons(sd > 0 ? CW + 0.1 : -CW - TW + 0.1, sd > 0 ? CW + TW - 0.1 : -CW - 0.1, TH, 0.2, "t" + sd)}
      <TexBox p={[sd * (CW + TW + WL / 2), WH / 2, -D / 2 - 0.3]} s={[WL, WH, D]} tex={glaze(WL, WH)} />
      {[2.2, 5.0].map((y, i) => <TexPlane key={y} p={[sd * (CW + TW + WL / 2), y, -0.28]} s={[WL - 0.1, 1.0]} tex={band(i ? "bull" : "lion", WL)} />)}
      {merlons(sd > 0 ? CW + TW : -CW - TW - WL, sd > 0 ? CW + TW + WL : -CW - TW, WH, -0.5, "w" + sd)}
    </React.Fragment>)}
    {merlons(-CW + 0.1, CW - 0.1, CH, -0.3, "c")}
    {/* gold-capped door posts inside the passage */}
    {[-1, 1].map((sd) => <Box key={"d" + sd} p={[sd * (AW - 0.12), 2.3, -D + 0.3]} s={[0.24, 4.6, 0.3]} color="#c9973a" line={3} />)}
  </group>);
};
export const Ziggurat: React.FC<{ p: V3; s?: number; rotY?: number }> = ({ p, s = 1, rotY = 0 }) => {
  const tiers: [number, number, string][] = [[22, 5, "#c99a5b"], [16, 4.5, "#d6aa6a"], [10.5, 4, "#c99a5b"], [6, 3.4, "#dcb476"]];
  let y = 0;
  return (<group position={p} scale={s} rotation={[0, rotY, 0]}>
    {tiers.map(([w, h, c], i) => { const y0 = y; y += h; return <React.Fragment key={i}><Box p={[0, y0 + h / 2, 0]} s={[w, h, w]} color={c} line={4} /><Box p={[0, y0 + h - 0.15, 0]} s={[w + 0.3, 0.3, w + 0.3]} color="#a87a42" line={2} /></React.Fragment>; })}
    <Box p={[0, y + 1.4, 0]} s={[4, 2.8, 4]} color="#2459c4" line={4} /><Box p={[0, y + 2.95, 0]} s={[4.5, 0.3, 4.5]} color="#f0b83a" line={3} />
    <Box p={[0, 2.5, 14]} s={[2.6, 0.5, 7.8]} rot={[0.69, 0, 0]} color="#e6c486" line={3} />
    {[-1, 1].map((sd) => <Box key={sd} p={[sd * 6.5, 2.5, 13.2]} s={[1.6, 0.4, 6.6]} rot={[0.85, 0, 0]} color="#e6c486" line={3} />)}
  </group>);
};
const FROND: [number, number][] = [[0, 0], [0.22, 0.35], [0.14, 0.5], [0.42, 0.95], [0.28, 1.1], [0.5, 1.6], [0.32, 1.75], [0.42, 2.25], [0.2, 2.35], [0, 2.9], [-0.2, 2.35], [-0.42, 2.25], [-0.32, 1.75], [-0.5, 1.6], [-0.28, 1.1], [-0.42, 0.95], [-0.14, 0.5], [-0.22, 0.35]];
export const Palm: React.FC<{ p: V3; h?: number; lean?: number; rotY?: number; t?: number; s?: number; dates?: boolean }> = ({ p, h = 6, lean = 0.12, rotY = 0, t = 0, s = 1, dates = true }) => {
  const n = 7, sway = Math.sin(t * 0.9 + p[0] * 0.7) * 0.05;
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    {Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return <Cyl key={i} p={[Math.sin(u * 1.2) * lean * h, u * h, 0]} rt={0.2 - i * 0.011} rb={0.25 - i * 0.011} h={h / n + 0.03} color={i % 2 ? "#8a6034" : "#a2733e"} line={2} rot={[0, 0, -lean * Math.cos(u * 1.2) * 1.1]} />; })}
    <group position={[Math.sin(1.2) * lean * h, h, 0]} rotation={[sway * 0.5, 0, sway]}>
      {Array.from({ length: 9 }, (_, i) => <group key={i} rotation={[0, (i / 9) * Math.PI * 2 + 0.3, 0]}><Extrude pts={FROND} depth={0.04} color={i % 2 ? "#2f9a4a" : "#3cb257"} rot={[Math.PI / 2 + (i % 3 === 0 ? -0.15 : i % 3 === 1 ? 0.45 : 0.85), Math.PI / 4, 0]} line={2} /></group>)}
      <Ball p={[0, -0.1, 0]} r={0.32} color="#7a4a22" ink={0.04} />
      {dates ? [0, 1, 2, 3].map((i) => <Ball key={i} p={[Math.cos(i * 1.6) * 0.3, -0.45 - (i % 2) * 0.1, Math.sin(i * 1.6) * 0.3]} r={0.14} color="#d9822b" ink={0.03} />) : null}
    </group>
  </group>);
};
export const MudHouse: React.FC<{ p: V3; s: V3; color?: string; rotY?: number }> = ({ p, s, color = "#d9b27a", rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, s[1] / 2, 0]} s={s} color={color} line={3} /><Box p={[0, s[1] + 0.1, 0]} s={[s[0] + 0.24, 0.2, s[2] + 0.24]} color="#b98d58" line={2} />
    <Box p={[s[0] * 0.18, 0.75, s[2] / 2 + 0.01]} s={[0.8, 1.5, 0.04]} color="#3b2414" line={2} /><Box p={[-s[0] * 0.24, s[1] * 0.62, s[2] / 2 + 0.01]} s={[0.5, 0.4, 0.04]} color="#2b1a10" line={2} />
    {[-0.32, 0, 0.32].map((k) => <Cyl key={k} p={[k * s[0], s[1] - 0.35, s[2] / 2 + 0.12]} rt={0.07} h={0.36} color="#7a5230" line={1} rot={[Math.PI / 2, 0, 0]} />)}
  </group>
);
export const Stele: React.FC<{ p: V3; rotY?: number; lines: string[]; s?: number }> = ({ p, rotY = 0, lines, s = 1 }) => {
  const pts: [number, number][] = [[-0.8, 0], [0.8, 0], [0.8, 1.8], ...Array.from({ length: 11 }, (_, i) => { const a = ((i + 1) / 12) * Math.PI; return [Math.cos(a) * 0.8, 1.8 + Math.sin(a) * 0.8] as [number, number]; }), [-0.8, 1.8]];
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Box p={[0, 0.22, 0]} s={[2.0, 0.44, 1.0]} color="#8f8778" line={3} />
    <TexExtrude pts={pts} depth={0.42} color="#c9bfa8" side="#b1a58c" p={[0, 0.44, -0.21]} line={4} />
    <CanvasPlane p={[0, 1.9, 0.22]} s={[1.46, 2.0]} px={[292, 400]} draw={(c, W, H) => {
      c.clearRect(0, 0, W, H); c.textAlign = "center"; c.textBaseline = "middle";
      lines.forEach((ln, i) => { const y = H * (0.2 + i * 0.22), fs = i === 0 ? 50 : 62; c.font = `900 ${fs}px Inter, Arial`; c.fillStyle = "rgba(255,248,230,.85)"; c.fillText(ln, W / 2 + 2, y + 3); c.fillStyle = "#3d3428"; c.fillText(ln, W / 2, y); });
      c.fillStyle = "#4a4034"; for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const x = 30 + k * 27 + (r % 2) * 9, y = H * 0.66 + r * 28; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 4); c.lineTo(x, y + 9); c.closePath(); c.fill(); }
    }} />
  </group>);
};
const fluteTex = (color: string) => canvasTex("flute-" + color, 256, 64, (g, W, H) => { g.fillStyle = color; g.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, "rgba(0,0,0,.22)"); gr.addColorStop(0.5, "rgba(255,255,255,.18)"); gr.addColorStop(1, "rgba(0,0,0,.08)"); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, H); } });
export const Column: React.FC<{ p: V3; h?: number; r?: number; color?: string; cap?: string }> = ({ p, h = 6, r = 0.42, color = "#efe6d2", cap = "#d9b25a" }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(r * 0.88, r, h - 0.9, 24, 1, true), [r, h]); const hull = useMemo(() => new THREE.CylinderGeometry(r * 0.88 + 0.04, r + 0.04, h - 0.9, 24, 1, true), [r, h]);
  return (<group position={p}>
    <Box p={[0, 0.15, 0]} s={[r * 2.8, 0.3, r * 2.8]} color={cap} line={3} /><Cyl p={[0, 0.42, 0]} rt={r * 1.15} rb={r * 1.32} h={0.24} color={color} line={3} />
    <mesh geometry={geo} position={[0, h / 2, 0]}><meshToonMaterial map={fluteTex(color)} gradientMap={ramp} /></mesh><mesh geometry={hull} position={[0, h / 2, 0]}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <Cyl p={[0, h - 0.38, 0]} rt={r * 1.4} rb={r * 0.95} h={0.32} color={cap} line={3} /><Box p={[0, h - 0.11, 0]} s={[r * 3.3, 0.22, r * 3.3]} color={cap} line={3} />
  </group>);
};

/* ---------------- palace furniture ---------------- */
// canopy bed along x, headboard at -x. A sitter = puppet at local (BED.sitX, BED.sitY, 0): the blanket box hides everything below mid-chest.
export const BED = { L: 4.4, W: 2.6, top: 1.0, blanketTop: 1.26, sitX: -1.05, sitY: 0.3, postH: 4.4 };
export const Bed: React.FC<{ p: V3; rotY?: number; blanket?: string; drape?: string; wood?: string; gold?: string; canopy?: boolean }> = ({ p, rotY = 0, blanket = "#5b2a8c", drape = "#b3122e", wood = "#6b3a1c", gold = "#f0b83a", canopy = true }) => {
  const { L, W } = BED, bx0 = BED.sitX - 0.55, ph = BED.postH;
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.55, 0]} s={[L, 0.4, W]} color={wood} line={4} /><Box p={[0, 0.78, 0]} s={[L + 0.04, 0.1, W + 0.04]} color={gold} line={3} />
    {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], i) => <React.Fragment key={i}><Cyl p={[a * (L / 2 - 0.22), 0.25, b * (W / 2 - 0.22)]} rt={0.15} rb={0.1} h={0.5} color={wood} line={3} /><Ball p={[a * (L / 2 - 0.22), 0.07, b * (W / 2 - 0.22)]} r={0.14} color={gold} s={[1.25, 0.6, 1.25]} ink={0.03} /></React.Fragment>)}
    <Box p={[0, 0.9, 0]} s={[L - 0.1, 0.22, W - 0.1]} color="#f6f1e4" line={3} />
    <Ball p={[-L / 2 + 0.36, 1.42, 0.0]} r={0.6} s={[0.42, 0.9, 1.65]} color="#fbf8ef" ink={0.05} /><Ball p={[-L / 2 + 0.55, 1.2, 0.72]} r={0.38} s={[0.6, 0.75, 1.0]} color="#e7c35a" ink={0.04} /><Ball p={[-L / 2 + 0.55, 1.2, -0.72]} r={0.38} s={[0.6, 0.75, 1.0]} color="#e7c35a" ink={0.04} />
    <Box p={[(bx0 + L / 2) / 2, 1.1, 0]} s={[L / 2 - bx0, 0.32, W + 0.04]} color={blanket} line={4} />
    <Box p={[(bx0 + L / 2) / 2, 1.1, W / 2 + 0.03]} s={[L / 2 - bx0, 0.32, 0.04]} color={gold} line={2} /><Box p={[L / 2 + 0.03, 0.85, 0]} s={[0.1, 0.6, W + 0.08]} color={blanket} line={3} />
    <Box p={[-L / 2 - 0.08, 1.55, 0]} s={[0.26, 2.1, W + 0.12]} color={wood} line={4} /><Box p={[-L / 2 - 0.08, 2.66, 0]} s={[0.34, 0.16, W + 0.3]} color={gold} line={3} />
    <Cyl p={[-L / 2 + 0.06, 2.0, 0]} rt={0.36} h={0.06} color={gold} line={2} rot={[0, 0, Math.PI / 2]} />
    <Box p={[L / 2 + 0.1, 1.0, 0]} s={[0.2, 0.9, W + 0.12]} color={wood} line={3} /><Box p={[L / 2 + 0.1, 1.48, 0]} s={[0.28, 0.12, W + 0.2]} color={gold} line={2} />
    {canopy ? <>
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], i) => <Cyl key={"p" + i} p={[a * (L / 2 + 0.1), ph / 2, b * (W / 2 + 0.08)]} rt={0.07} h={ph} color={gold} line={2} />)}
      <Box p={[0, ph, -(W / 2 + 0.08)]} s={[L + 0.4, 0.14, 0.14]} color={gold} line={2} /><Box p={[0, ph, W / 2 + 0.08]} s={[L + 0.4, 0.14, 0.14]} color={gold} line={2} />
      <Box p={[-(L / 2 + 0.1), ph, 0]} s={[0.14, 0.14, W + 0.3]} color={gold} line={2} /><Box p={[L / 2 + 0.1, ph, 0]} s={[0.14, 0.14, W + 0.3]} color={gold} line={2} />
      <Box p={[0, ph + 0.1, 0]} s={[L + 0.3, 0.06, W + 0.2]} color={drape} line={2} />
      {/* valance + drapes tied to the posts */}
      <CanvasPlane p={[0, ph - 0.3, W / 2 + 0.12]} s={[L + 0.3, 0.6]} px={[440, 60]} once draw={(c, Wd, Hd) => { c.clearRect(0, 0, Wd, Hd); c.fillStyle = drape; c.beginPath(); c.moveTo(0, 0); c.lineTo(Wd, 0); for (let i = 8; i >= 0; i--) { const x = (i / 8) * Wd; c.lineTo(x, Hd * 0.55); if (i > 0) c.quadraticCurveTo(x - Wd / 16, Hd, x - Wd / 8, Hd * 0.55); } c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = gold; c.fillRect(0, 4, Wd, 6); }} />
      {[-1, 1].map((a) => <CanvasPlane key={"dr" + a} p={[a * (L / 2 - 0.05), ph / 2 + 0.2, W / 2 + 0.15]} s={[0.55, ph - 0.4]} px={[66, 480]} once draw={(c, Wd, Hd) => { c.clearRect(0, 0, Wd, Hd); c.fillStyle = drape; c.beginPath(); c.moveTo(4, 0); c.lineTo(Wd - 4, 0); c.quadraticCurveTo(Wd * 0.45, Hd * 0.5, Wd - 8, Hd - 4); c.lineTo(10, Hd - 4); c.quadraticCurveTo(Wd * 0.2, Hd * 0.45, 4, 0); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.strokeStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.moveTo(Wd * 0.45, 10); c.quadraticCurveTo(Wd * 0.35, Hd * 0.5, Wd * 0.5, Hd - 10); c.stroke(); c.fillStyle = gold; c.fillRect(6, Hd * 0.56, Wd - 12, 8); }} />)}
      <CanvasPlane p={[0, ph / 2, -(W / 2 + 0.16)]} s={[L + 0.2, ph]} px={[440, 440]} once draw={(c, Wd, Hd) => { c.fillStyle = drape; c.fillRect(0, 0, Wd, Hd); for (let i = 0; i < 9; i++) { const gr = c.createLinearGradient(i * Wd / 9, 0, (i + 1) * Wd / 9, 0); gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(0.5, "rgba(255,255,255,.12)"); gr.addColorStop(1, "rgba(0,0,0,.25)"); c.fillStyle = gr; c.fillRect(i * Wd / 9, 0, Wd / 9, Hd); } c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, Wd - 4, Hd - 4); }} />
    </> : null}
  </group>);
};
// flame sprite (+ glow); k = size 0..1 (0 = out)
export const Flame: React.FC<{ p: V3; t: number; s?: number; k?: number; glow?: number }> = ({ p, t, s = 1, k = 1, glow = 1 }) => {
  if (k <= 0.02) return null; const fl = 1 + 0.12 * Math.sin(t * 23 + p[0]) + 0.07 * Math.sin(t * 37 + p[2]);
  return <><CanvasPlane p={[p[0], p[1] + 0.17 * s * k * fl, p[2]]} s={[0.24 * s * k, 0.44 * s * k * fl]} px={[64, 128]} face additive once draw={(c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * 0.74, 2, W / 2, H * 0.62, H * 0.52); g.addColorStop(0, "rgba(255,255,235,1)"); g.addColorStop(0.32, "rgba(255,210,70,1)"); g.addColorStop(0.78, "rgba(255,100,20,.7)"); g.addColorStop(1, "rgba(255,60,0,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(W / 2, 2); c.bezierCurveTo(W * 0.98, H * 0.52, W * 0.92, H * 0.99, W / 2, H * 0.99); c.bezierCurveTo(W * 0.08, H * 0.99, W * 0.02, H * 0.52, W / 2, 2); c.fill(); }} />
    {glow > 0 ? <Glow p={[p[0], p[1] + 0.15 * s, p[2]]} r={1.3 * s * k * glow * (0.95 + 0.05 * fl)} color="rgba(255,170,60,1)" o={0.5 * k} /> : null}</>;
};
// clay oil lamp, optionally on a bronze stand of height `stand`; on = flame size; the spout tip is at [0.33*s, stand + 0.2, 0]
export const OilLamp: React.FC<{ p: V3; t: number; on?: number; stand?: number; s?: number; glow?: number }> = ({ p, t, on = 1, stand = 2.2, s = 1, glow = 1 }) => (
  <group position={p} scale={s}>
    {stand > 0 ? <>{[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return <Cyl key={i} p={[Math.cos(a) * 0.2, 0.2, Math.sin(a) * 0.2]} rt={0.03} h={0.46} color="#a8792a" line={1} rot={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]} />; })}
      <Cyl p={[0, stand / 2, 0]} rt={0.045} h={stand} color="#b8862e" line={2} /><Cyl p={[0, stand, 0]} rt={0.34} rb={0.12} h={0.12} color="#c9973a" line={2} /></> : null}
    <Ball p={[0, stand + 0.15, 0]} r={0.2} s={[1.25, 0.55, 0.95]} color="#b2602c" ink={0.03} /><Cyl p={[0.24, stand + 0.17, 0]} rt={0.05} rb={0.075} h={0.16} color="#b2602c" line={1} rot={[0, 0, -1.15]} />
    <Cyl p={[-0.24, stand + 0.2, 0]} rt={0.03} h={0.16} color="#b2602c" line={1} rot={[0, 0, 0.6]} />
    <Flame p={[0.33, stand + 0.2, 0]} t={t} k={on} glow={glow} />
  </group>
);
export const Brazier: React.FC<{ p: V3; t: number; s?: number; k?: number }> = ({ p, t, s = 1, k = 1 }) => (
  <group position={p} scale={s}>
    {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 + 0.5; return <Cyl key={i} p={[Math.cos(a) * 0.38, 0.6, Math.sin(a) * 0.38]} rt={0.05} h={1.3} color="#8a6a2a" line={2} rot={[Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28]} />; })}
    <Cyl p={[0, 1.3, 0]} rt={0.75} rb={0.35} h={0.45} color="#b8862e" line={3} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} p={[Math.cos(i * 1.1) * 0.38, 1.52, Math.sin(i * 1.1) * 0.38]} r={0.16} color={i % 2 ? "#ff5a1e" : "#c2261a"} ink={0.02} />)}
    {k > 0 ? [[-0.2, 0], [0.2, 0.1], [0, -0.15]].map(([x, z], i) => <Flame key={i} p={[x, 1.48, z]} t={t + i * 1.7} s={1.4 + i * 0.2} k={k} glow={i === 0 ? 2.2 : 0} />) : null}
  </group>
);
// wax writing tablet (wooden frame, dark wax) with tally marks: n complete, k = progress of mark n+1 (groups of five)
export const WaxTablet: React.FC<{ p: V3; n: number; k?: number; rot?: V3; s?: number; cord?: number }> = ({ p, n, k = 0, rot = [0, 0, 0], s = 1, cord = 0 }) => (
  <group position={p} rotation={rot} scale={s}>
    {cord > 0 ? <><Cyl p={[-0.22, 0.31 + cord / 2, 0]} rt={0.012} h={cord + 0.05} color="#5a3a1e" line={1} rot={[0, 0, -0.25]} /><Cyl p={[0.22, 0.31 + cord / 2, 0]} rt={0.012} h={cord + 0.05} color="#5a3a1e" line={1} rot={[0, 0, 0.25]} /></> : null}
    <Box p={[0, 0, 0]} s={[0.92, 0.64, 0.06]} color="#8a5a2a" line={3} />
    <CanvasPlane p={[0, 0, 0.034]} s={[0.78, 0.5]} px={[312, 200]} draw={(c, W, H) => {
      c.fillStyle = "#3b2a1c"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.06)"; c.fillRect(8, 8, W * 0.5, 10);
      c.strokeStyle = "#f1dfb0"; c.lineCap = "round"; c.lineWidth = 9; const top = H * 0.2, bot = H * 0.8, gw = 118, x0 = 36;
      const mark = (i: number, kk: number) => { const gi = Math.floor(i / 5), j = i % 5, gx = x0 + gi * gw; c.beginPath(); if (j < 4) { const x = gx + j * 20; c.moveTo(x, top); c.lineTo(x, top + (bot - top) * kk); } else { c.moveTo(gx - 14, bot - 8); c.lineTo(gx - 14 + (88) * kk, bot - 8 - (bot - top - 16) * kk); } c.stroke(); };
      for (let i = 0; i < n; i++) mark(i, 1); if (k > 0) mark(n, clamp(k));
    }} />
  </group>
);
// cedar double doors with bronze studs; hinge posts at x = +-w/2, leaves swing AWAY from the camera (-z) by open 0..1
export const CedarDoors: React.FC<{ p: V3; w?: number; h?: number; open?: number; rotY?: number }> = ({ p, w = 3.2, h = 5.2, open = 0, rotY = 0 }) => {
  const face = (c: CanvasRenderingContext2D, W: number, H: number) => { c.fillStyle = "#7a3f1c"; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#86461f" : "#703a1a"; c.fillRect(i * W / 4, 0, W / 4, H); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 3; c.beginPath(); c.moveTo(i * W / 4, 0); c.lineTo(i * W / 4, H); c.stroke(); } for (const y of [0.12, 0.5, 0.88]) { c.fillStyle = "#c9973a"; c.fillRect(0, H * y - 10, W, 20); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(0, H * y - 10, W, 20); for (let k = 0; k < 5; k++) { c.fillStyle = "#f0c860"; c.beginPath(); c.arc((k + 0.5) * W / 5, H * y, 7, 0, 7); c.fill(); c.stroke(); } } c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); };
  return (<group position={p} rotation={[0, rotY, 0]}>
    {[-1, 1].map((sd) => <group key={sd} position={[sd * w / 2, 0, 0]} rotation={[0, -sd * open * 1.45, 0]}>
      <Box p={[-sd * w / 4, h / 2, 0]} s={[w / 2 - 0.03, h, 0.18]} color="#6e3818" line={3} />
      <CanvasPlane p={[-sd * w / 4, h / 2, 0.095]} s={[w / 2 - 0.05, h - 0.02]} px={[160, 512]} once draw={face} />
      <Cyl p={[-sd * (w / 2 - 0.35), h * 0.47, 0.16]} rt={0.16} h={0.05} color="#d8a83a" line={2} rot={[Math.PI / 2, 0, 0]} />
    </group>)}
    {[-1, 1].map((sd) => <Box key={"j" + sd} p={[sd * (w / 2 + 0.22), h / 2 + 0.2, 0]} s={[0.44, h + 0.4, 0.6]} color="#c9973a" line={4} />)}
    <Box p={[0, h + 0.5, 0]} s={[w + 1.0, 0.5, 0.7]} color="#c9973a" line={4} />
    <TexPlane p={[0, h + 0.5, 0.36]} s={[w + 0.9, 0.4]} tex={canvasTex("band-ros", 128, 64, drawRosettes, [Math.round((w + 0.9) / 0.6), 1])} />
  </group>);
};
export const Spear: React.FC<{ p: V3; len?: number; rot?: V3 }> = ({ p, len = 4.2, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot}>
    <Cyl p={[0, len / 2, 0]} rt={0.035} h={len} color="#8a5a2e" line={2} /><Cyl p={[0, len + 0.24, 0]} rt={0} rb={0.1} h={0.48} color="#e0bc56" line={2} /><Cyl p={[0, len, 0]} rt={0.055} h={0.1} color="#c9973a" line={1} /><Cyl p={[0, -0.08, 0]} rt={0.05} rb={0.01} h={0.18} color="#c9973a" line={1} />
  </group>
);
const sunTex = () => canvasTex("vergina", 128, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = "#ffd34a"; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, r = i % 2 ? W * 0.18 : W * 0.46; g.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, W * 0.1, 0, 7); g.fillStyle = "#fff3b0"; g.fill(); g.stroke(); });
export const Shield: React.FC<{ p: V3; r?: number; rot?: V3; color?: string }> = ({ p, r = 0.55, rot = [0, 0, 0], color = "#b3122e" }) => (
  <group position={p} rotation={rot}>
    <Cyl p={[0, 0, 0]} rt={r} h={0.1} color="#d8a83a" line={3} rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, 0.03]} rt={r * 0.84} h={0.08} color={color} line={2} rot={[Math.PI / 2, 0, 0]} />
    <TexPlane p={[0, 0, 0.08]} s={[r * 1.3, r * 1.3]} tex={sunTex()} />
  </group>
);
// short sword: origin = grip, blade along +y
export const Sword: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Cyl p={[0, 0, 0]} rt={0.05} h={0.3} color="#5a3518" line={2} /><Box p={[0, 0.17, 0]} s={[0.34, 0.06, 0.08]} color="#d8a83a" line={2} />
    <Extrude pts={[[-0.07, 0.2], [0.07, 0.2], [0.1, 0.7], [0.06, 1.05], [0, 1.2], [-0.06, 1.05], [-0.1, 0.7]]} depth={0.03} color="#dfe6ee" line={2} />
    <Ball p={[0, -0.17, 0]} r={0.06} color="#d8a83a" ink={0.02} />
  </group>
);
// ancient throne (no text): seat top y = 1.25, back to 3.7, lion legs, footstool
export const AncientThrone: React.FC<{ p: V3; rotY?: number; wood?: string; gold?: string; cushion?: string }> = ({ p, rotY = 0, wood = "#5a2f16", gold = "#f0b83a", cushion = "#6a2a96" }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.2, 1.3]} s={[2.0, 0.4, 0.9]} color={gold} line={3} />
    {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], i) => <React.Fragment key={i}><Cyl p={[a * 0.85, 0.5, b * 0.7]} rt={0.13} rb={0.09} h={0.9} color={wood} line={3} /><Ball p={[a * 0.85, 0.1, b * 0.7 + 0.08]} r={0.16} color={gold} s={[1, 0.7, 1.3]} ink={0.03} /></React.Fragment>)}
    <Box p={[0, 1.0, 0]} s={[2.1, 0.3, 1.8]} color={wood} line={4} /><Box p={[0, 1.18, 0]} s={[1.9, 0.14, 1.6]} color={cushion} line={3} />
    <Box p={[0, 2.45, -0.82]} s={[2.1, 2.5, 0.24]} color={wood} line={4} /><Box p={[0, 2.45, -0.69]} s={[1.6, 2.0, 0.04]} color={cushion} line={2} />
    <Box p={[0, 3.78, -0.82]} s={[2.5, 0.26, 0.4]} color={gold} line={3} />{[-1.2, 1.2].map((x) => <Ball key={x} p={[x, 3.98, -0.82]} r={0.2} color={gold} ink={0.03} />)}
    <TexPlane p={[0, 2.75, -0.66]} s={[0.9, 0.9]} tex={sunTex()} />
    {[-1, 1].map((a) => <React.Fragment key={"a" + a}><Box p={[a * 1.05, 1.62, 0.05]} s={[0.22, 0.16, 1.7]} color={gold} line={3} /><Box p={[a * 1.05, 1.35, 0.82]} s={[0.2, 0.5, 0.18]} color={wood} line={2} /><Ball p={[a * 1.05, 1.75, 0.9]} r={0.17} color={gold} ink={0.03} /></React.Fragment>)}
  </group>
);
// royal diadem: white band ring + two ribbon tails (lying flat by default)
export const Diadem: React.FC<{ p: V3; rot?: V3; s?: number; color?: string }> = ({ p, rot = [0, 0, 0], s = 1, color = "#fbf8ef" }) => (
  <group position={p} rotation={rot} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]}><torusGeometry args={[0.36, 0.07, 10, 32]} /><meshToonMaterial color={color} gradientMap={ramp} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]}><torusGeometry args={[0.36, 0.1, 10, 32]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    {[-1, 1].map((sd) => <Box key={sd} p={[sd * 0.12, 0.01, 0.62]} s={[0.1, 0.02, 0.6]} rot={[0, sd * 0.35, 0]} color={color} line={2} />)}
  </group>
);
export const Amphora: React.FC<{ p: V3; s?: number; color?: string; rot?: V3 }> = ({ p, s = 1, color = "#c8642e", rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Lathe p={[0, 0, 0]} prof={[[0.001, 0.0], [0.16, 0.02], [0.2, 0.12], [0.36, 0.45], [0.44, 0.8], [0.4, 1.1], [0.24, 1.32], [0.13, 1.45], [0.12, 1.66], [0.17, 1.72], [0.12, 1.74]]} color={color} />
    <Cyl p={[0, 1.0, 0]} rt={0.43} h={0.1} color="#2a1a14" line={1} />
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.22, 1.45, 0]} rotation={[0, 0, sd * 0.2]}><torusGeometry args={[0.14, 0.035, 6, 14, Math.PI]} /><meshToonMaterial color={color} gradientMap={ramp} /></mesh>)}
  </group>
);
// hourglass: k = fraction of sand fallen (0..1). Height ~2.2 * s
export const Hourglass: React.FC<{ p: V3; k: number; s?: number; t?: number }> = ({ p, k, s = 1, t = 0 }) => {
  const kk = clamp(k), top = 1 - kk, bulb: [number, number][] = [[0.05, 1.0], [0.18, 0.95], [0.42, 0.75], [0.5, 0.5], [0.46, 0.3], [0.3, 0.17], [0.001, 0.14]];
  return (<group position={p} scale={s}>
    <Cyl p={[0, 0.07, 0]} rt={0.7} h={0.14} color="#7a4a22" line={3} /><Cyl p={[0, 1.93, 0]} rt={0.7} h={0.14} color="#7a4a22" line={3} />
    {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 + 0.4; return <Cyl key={i} p={[Math.cos(a) * 0.6, 1.0, Math.sin(a) * 0.6]} rt={0.05} h={1.8} color="#9b6a34" line={2} />; })}
    {top > 0.02 ? <group position={[0, 1.0, 0]}><mesh position={[0, 0.06 + 0.4 * Math.sqrt(top) * 0.5, 0]}><coneGeometry args={[0.42 * Math.sqrt(top), 0.4 * Math.sqrt(top), 20]} /><meshToonMaterial color="#f2c46a" gradientMap={ramp} /></mesh></group> : null}
    {kk > 0.01 ? <mesh position={[0, 0.14 + 0.2 * Math.sqrt(kk), 0]}><coneGeometry args={[0.44 * Math.sqrt(kk), 0.4 * Math.sqrt(kk), 20]} /><meshToonMaterial color="#f2c46a" gradientMap={ramp} /></mesh> : null}
    {kk > 0 && kk < 1 ? <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.018, 0.018, 0.8, 6]} /><meshBasicMaterial color="#f2c46a" /></mesh> : null}
    <Lathe p={[0, 0, 0]} prof={bulb.slice().reverse().map(([r, y]) => [r, y] as [number, number])} color="#cfefff" opacity={0.3} ink={0} />
    <Lathe p={[0, 2.0, 0]} rot={[Math.PI, 0, 0]} prof={bulb.slice().reverse()} color="#cfefff" opacity={0.3} ink={0} />
    <Glow p={[0.25, 1.4, 0.4]} r={0.25} color="rgba(255,255,255,1)" o={0.35 + 0.1 * Math.sin(t)} />
  </group>);
};
export const Torch: React.FC<{ p: V3; t: number; s?: number; k?: number }> = ({ p, t, s = 1, k = 1 }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0, -0.05]} s={[0.22, 0.4, 0.1]} color="#5a4a3a" line={2} /><Cyl p={[0, 0.28, 0.14]} rt={0.07} rb={0.05} h={0.8} color="#6b4423" line={2} rot={[0.35, 0, 0]} />
    <Cyl p={[0, 0.66, 0.27]} rt={0.11} rb={0.08} h={0.18} color="#3a2a1a" line={2} rot={[0.35, 0, 0]} />
    <Flame p={[0, 0.7, 0.3]} t={t} s={1.6} k={k} glow={1.6} />
  </group>
);
export const Pool: React.FC<{ p: V3; s: [number, number]; t: number; a?: string; b?: string }> = ({ p, s, t, a = "#3a6fd0", b = "#f08a5a" }) => (
  <group position={p}>
    <CanvasPlane p={[0, 0.06, 0]} s={s} rot={[-Math.PI / 2, 0, 0]} px={[256, Math.round(256 * s[1] / s[0])]} draw={(c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = ((i * 0.13 + t * 0.03) % 1) * H, x = (i * 71) % W; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + (i % 3) * 20, y); c.stroke(); } }} />
    {[[0, s[1] / 2 + 0.2, s[0] + 0.8, 0.4], [0, -s[1] / 2 - 0.2, s[0] + 0.8, 0.4], [s[0] / 2 + 0.2, 0, 0.4, s[1]], [-s[0] / 2 - 0.2, 0, 0.4, s[1]]].map(([x, z, w, d], i) => <Box key={i} p={[x, 0.15, z]} s={[w, 0.3, d]} color="#e8dcc0" line={3} />)}
  </group>
);

/* ---------------- FX ---------------- */
export const Glint: React.FC<{ p: V3; k: number; r?: number; color?: string }> = ({ p, k, r = 0.5, color = "255,248,210" }) => {
  if (k <= 0.01) return null; const sz = r * 2 * k;
  return <CanvasPlane p={p} s={[sz, sz]} px={[128, 128]} face additive once draw={(c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, 1, W / 2, H / 2, W / 2); g.addColorStop(0, `rgba(${color},1)`); g.addColorStop(0.25, `rgba(${color},.45)`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = `rgba(${color},1)`; for (const [a, l, wd] of [[0, 0.5, 0.05], [Math.PI / 2, 0.5, 0.05], [Math.PI / 4, 0.3, 0.035], [-Math.PI / 4, 0.3, 0.035]] as [number, number, number][]) { c.save(); c.translate(W / 2, H / 2); c.rotate(a); c.beginPath(); c.moveTo(-W * l, 0); c.lineTo(0, -W * wd); c.lineTo(W * l, 0); c.lineTo(0, W * wd); c.closePath(); c.fill(); c.restore(); } }} />;
};
// red fever bubble: pulse, cracks (crack 0..1), then shards fly out (burst = seconds since the break, < 0 = intact)
const SH = Array.from({ length: 30 }, (_, i) => { const y = 1 - (i + 0.5) / 30 * 1.6, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399; return { d: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, sp: 3.5 + (i % 5) * 0.8, rot: i * 1.7 }; });
export const FeverDome: React.FC<{ p: V3; r: number; t: number; crack: number; burst: number }> = ({ p, r, t, crack, burst }) => {
  const pulse = 1 + 0.03 * Math.sin(t * 7);
  if (burst < 0) return (<group position={p}>
    <mesh scale={r * pulse}><sphereGeometry args={[1, 32, 20]} /><meshBasicMaterial color="#ff3a20" transparent opacity={0.16 + 0.05 * Math.sin(t * 7)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    {crack > 0 ? <CanvasPlane p={[0, 0, 0]} s={[r * 2.1, r * 2.1]} px={[256, 256]} face additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = "rgba(255,240,200,1)"; c.lineWidth = 4; c.lineCap = "round"; for (let i = 0; i < 7; i++) { const a0 = i * 0.9 + 0.3; c.beginPath(); let x = W / 2 + Math.cos(a0) * W * 0.12, y = H / 2 + Math.sin(a0) * H * 0.12; c.moveTo(x, y); const n = Math.ceil(5 * clamp(crack * 1.2 - i * 0.05)); for (let k = 0; k < n; k++) { const a = a0 + Math.sin(k * 3.1 + i) * 0.5; x += Math.cos(a) * W * 0.07; y += Math.sin(a) * H * 0.07; c.lineTo(x, y); } c.stroke(); } }} /> : null}
  </group>);
  if (burst > 1.4) return null;
  return (<group position={p}>{SH.map((s, i) => { const d = burst * s.sp * (1 - burst * 0.25), pp: V3 = [s.d[0] * (r + d), s.d[1] * (r + d) - 4.5 * burst * burst, s.d[2] * (r + d)], sc = r * 0.32 * (1 - burst / 1.4); return <mesh key={i} position={pp} rotation={[s.rot + burst * 6, s.rot * 2 + burst * 4, 0]} scale={sc}><tetrahedronGeometry args={[1, 0]} /><meshBasicMaterial color={i % 3 ? "#ff5a3a" : "#ffb070"} transparent opacity={0.85 * (1 - burst / 1.4)} /></mesh>; })}
    <Glow p={[0, 0, 0]} r={r * 3 * (1 + burst)} color="rgba(255,220,160,1)" o={0.7 * Math.max(0, 1 - burst * 2)} /></group>);
};
// white slash arc that sweeps (k 0..1) then fades; ang = start angle, sweep = arc length (rad)
export const SlashFX: React.FC<{ p: V3; k: number; r?: number; ang?: number; sweep?: number }> = ({ p, k, r = 1.2, ang = -0.6, sweep = 2.4 }) => {
  if (k <= 0 || k >= 1.6) return null; const o = k < 1 ? 1 : 1 - (k - 1) / 0.6;
  return <CanvasPlane p={p} s={[r * 2.4, r * 2.4]} px={[256, 256]} face additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); const a1 = ang - sweep * Math.min(1, k), a0 = ang; c.lineCap = "round"; for (const [lw, al] of [[26, 0.35], [12, 0.9]] as [number, number][]) { c.strokeStyle = `rgba(255,255,240,${al * o})`; c.lineWidth = lw; c.beginPath(); c.arc(W / 2, H / 2, W * 0.4, Math.min(a0, a1), Math.max(a0, a1)); c.stroke(); } }} />;
};

/* ---------------- kingdoms ---------------- */
export const Trireme: React.FC<{ p: V3; rotY?: number; s?: number; t?: number; sail?: string }> = ({ p, rotY = 0, s = 1, t = 0, sail = "#f4efe2" }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <group rotation={[0, 0, 0]}><Extrude pts={[[-1.6, 0.55], [-1.75, 0.95], [-1.45, 0.6], [1.3, 0.6], [1.75, 0.3], [2.05, 0.08], [1.6, 0.0], [1.2, -0.1], [-1.3, -0.1]]} depth={0.7} color="#7a3f1c" line={3} /></group>
    <Box p={[0, 0.62, 0]} s={[2.8, 0.08, 0.6]} color="#a8692e" line={2} /><Ball p={[1.55, 0.32, 0.36]} r={0.07} color="#fff" ink={0.03} /><Ball p={[1.55, 0.32, -0.36]} r={0.07} color="#fff" ink={0.03} />
    <Cyl p={[0.1, 1.5, 0]} rt={0.04} h={1.8} color="#5a3518" line={2} /><Box p={[0.1, 2.2, 0]} s={[0.06, 0.06, 1.5]} color="#5a3518" line={2} />
    <CanvasPlane p={[0.13, 1.6, 0]} s={[1.3, 1.1]} rot={[0, Math.PI / 2, 0]} px={[130, 110]} once draw={(c, W, H) => { c.fillStyle = sail; c.fillRect(0, 0, W, H); c.fillStyle = "#b3122e"; for (let i = 0; i < 3; i++) c.fillRect(0, (i * 2 + 0.5) * H / 6, W, H / 10); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, W - 4, H - 4); }} />
    {[-1, 1].map((sd) => Array.from({ length: 7 }, (_, i) => <Box key={sd + "o" + i} p={[-1.0 + i * 0.36, 0.2, sd * 0.62]} s={[0.05, 0.05, 0.75]} rot={[sd * 0.5 + Math.sin(t * 6 + i * 0.3) * 0.15, Math.sin(t * 6 + i * 0.3) * 0.4, 0]} color="#c9a26a" line={1} />))}
  </group>
);
export const Pharos: React.FC<{ p: V3; k?: number; s?: number; t?: number }> = ({ p, k = 1, s = 1, t = 0 }) => {
  if (k <= 0.01) return null; const kk = Math.min(1.08, k);
  return (<group position={p} scale={[s * Math.min(1, k * 1.5), s * kk, s * Math.min(1, k * 1.5)]}>
    <Box p={[0, 0.3, 0]} s={[3.4, 0.6, 3.4]} color="#d8cdb4" line={3} /><Box p={[0, 2.4, 0]} s={[2.2, 3.6, 2.2]} color="#efe6d2" line={4} />
    {[1.6, 2.8, 3.6].map((y) => <Box key={y} p={[0, y, 1.11]} s={[0.3, 0.42, 0.04]} color="#2b1a10" line={2} />)}
    <Prism p={[0, 5.1, 0]} rt={0.8} rb={0.95} h={1.8} n={8} color="#efe6d2" line={3} /><Cyl p={[0, 6.45, 0]} rt={0.55} rb={0.62} h={0.9} color="#efe6d2" line={3} />
    <Cyl p={[0, 7.0, 0]} rt={0.75} h={0.14} color="#c9973a" line={2} /><Flame p={[0, 7.05, 0]} t={t} s={3} k={1} glow={2} />
    <group rotation={[0, t * 1.6, 0]}><mesh position={[2.6, 7.3, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.8, 5, 20, 1, true]} /><meshBasicMaterial color="#fff2b0" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh></group>
  </group>);
};
export const Elephant: React.FC<{ p: V3; rotY?: number; s?: number; t?: number; k?: number }> = ({ p, rotY = 0, s = 1, t = 0, k = 1 }) => {
  if (k <= 0.01) return null; const g = "#8f93a6", sw = Math.sin(t * 3) * 0.12;
  return (<group position={p} rotation={[0, rotY, 0]} scale={s * Math.min(1.06, k)}>
    {[[-0.7, -0.4], [-0.7, 0.4], [0.7, -0.4], [0.7, 0.4]].map(([x, z], i) => <Cyl key={i} p={[x, 0.6, z]} rt={0.26} rb={0.3} h={1.2} color={g} line={3} />)}
    <Ball p={[0, 1.55, 0]} r={1} s={[1.45, 0.85, 0.85]} color={g} ink={0.07} /><Ball p={[1.45, 1.85, 0]} r={0.6} color={g} ink={0.06} />
    {[-1, 1].map((sd) => <Ball key={sd} p={[1.2, 1.9, sd * 0.62]} r={0.5} s={[0.25, 1, 0.8]} color="#a3a7b8" ink={0.05} />)}
    <group position={[1.95, 1.7, 0]} rotation={[0, 0, -0.5 + sw]}><Cyl p={[0.25, -0.35, 0]} rt={0.14} rb={0.2} h={0.9} color={g} line={3} rot={[0, 0, 0.35]} /><Cyl p={[0.35, -1.0, 0]} rt={0.1} rb={0.14} h={0.6} color={g} line={3} rot={[0, 0, -0.15]} /></group>
    {[-1, 1].map((sd) => <Cyl key={"t" + sd} p={[1.95, 1.45, sd * 0.22]} rt={0.0} rb={0.07} h={0.6} color="#fffaf0" line={2} rot={[0, 0, -1.9]} />)}
    <Ball p={[1.75, 2.0, 0.3]} r={0.07} color={INK} ink={0} />
    <Box p={[-0.1, 2.55, 0]} s={[1.3, 0.7, 1.1]} color="#b3122e" line={3} /><Box p={[-0.1, 2.95, 0]} s={[1.4, 0.12, 1.2]} color="#f0b83a" line={2} />
    <Cyl p={[-0.6, 3.4, 0]} rt={0.03} h={0.9} color="#5a3518" line={1} /><Box p={[-0.38, 3.7, 0]} s={[0.42, 0.28, 0.03]} color="#f0b83a" line={1} />
    <Cyl p={[-1.45, 1.4, 0]} rt={0.04} h={0.6} color={g} line={2} rot={[0, 0, -0.5]} />
  </group>);
};
export const Temple: React.FC<{ p: V3; rotY?: number; s?: number; cols?: number; color?: string; roof?: string; k?: number }> = ({ p, rotY = 0, s = 1, cols = 6, color = "#f4ecd8", roof = "#c8642e", k = 1 }) => {
  if (k <= 0.01) return null; const W = cols * 0.9, D = 4.2;
  return (<group position={p} rotation={[0, rotY, 0]} scale={[s, s * Math.min(1.06, k), s]}>
    <Box p={[0, 0.15, 0]} s={[W + 1.0, 0.3, D + 1.0]} color="#d8cdb4" line={3} /><Box p={[0, 0.42, 0]} s={[W + 0.5, 0.24, D + 0.5]} color="#e4dac2" line={3} />
    <Box p={[0, 1.9, -0.3]} s={[W - 1.0, 2.8, D - 1.6]} color="#e8dcc2" line={3} />
    {Array.from({ length: cols }, (_, i) => <Cyl key={i} p={[-W / 2 + 0.45 + i * 0.9, 1.92, D / 2 - 0.1]} rt={0.17} rb={0.2} h={2.9} color={color} line={2} />)}
    {Array.from({ length: cols }, (_, i) => <Cyl key={"b" + i} p={[-W / 2 + 0.45 + i * 0.9, 1.92, -D / 2 + 0.1]} rt={0.17} rb={0.2} h={2.9} color={color} line={2} />)}
    <Box p={[0, 3.5, 0]} s={[W + 0.3, 0.36, D + 0.3]} color={color} line={3} /><Box p={[0, 3.3, D / 2 + 0.12]} s={[W + 0.3, 0.12, 0.06]} color="#2f6fd0" line={1} />
    <Extrude pts={[[-W / 2 - 0.2, 0], [W / 2 + 0.2, 0], [0, 1.0]]} depth={D + 0.3} color={roof} p={[0, 3.68, 0]} line={3} />
    <Extrude pts={[[-W / 2 + 0.25, 0.08], [W / 2 - 0.25, 0.08], [0, 0.78]]} depth={0.04} color="#f4ecd8" p={[0, 3.68, D / 2 + 0.17]} line={2} />
  </group>);
};

/* ---------------- the empire map ---------------- */
export const MAP = { W: 16, H: 10, lon0: 8, lon1: 84, lat0: 8, lat1: 50, depth: 0.36 };
export const geo = (lon: number, lat: number): [number, number] => [(lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * MAP.W - MAP.W / 2, (lat - MAP.lat0) / (MAP.lat1 - MAP.lat0) * MAP.H - MAP.H / 2];
// world point on the map top (map centred on the origin, north = -z)
export const geoW = (lon: number, lat: number, y = MAP.depth): V3 => { const [x, yy] = geo(lon, lat); return [x, y, -yy]; };
export const CITY: Record<string, [number, number]> = { babylon: [44.42, 32.54], pella: [22.52, 40.76], alexandria: [29.92, 31.2], persepolis: [52.89, 29.93], susa: [48.25, 32.19], athens: [23.73, 37.98], memphis: [31.25, 29.85], bactra: [66.9, 36.76], pergamon: [27.18, 39.13], aiKhanoum: [69.4, 37.17], tyre: [35.2, 33.27], antioch: [36.2, 36.2], seleucia: [44.52, 33.1] };
const A: [number, number][] = [[26, 50], [26, 40.5], [27.5, 37], [30, 33.5], [33.5, 30], [36, 24], [38, 8]];
const B: [number, number][] = [[8, 36.5], [20, 35.8]];
const C: [number, number][] = [[40, 50], [40, 38], [37.5, 35], [38.5, 31], [39, 8]];
export const PIECES: Record<"greece" | "egypt" | "asia" | "east", [number, number][]> = {
  greece: [[8, 50], A[0], A[1], A[2], A[3], B[1], B[0]],
  egypt: [B[0], B[1], A[3], A[4], A[5], A[6], [8, 8]],
  asia: [A[0], C[0], C[1], C[2], C[3], C[4], A[6], A[5], A[4], A[3], A[2], A[1]],
  east: [C[0], [84, 50], [84, 8], C[4], C[3], C[2], C[1]],
};
export const WHOLE: [number, number][] = [[8, 8], [84, 8], [84, 50], [8, 50]];
export const pieceCentre = (poly: [number, number][]): [number, number] => { let a = 0, cx = 0, cy = 0; for (let i = 0; i < poly.length; i++) { const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length], f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f; } return [cx / (3 * a), cy / (3 * a)]; };
export const EMPIRE: [number, number][] = [[19.5, 42], [23, 43.8], [28, 42.6], [29.2, 41.3], [35, 42.2], [41.5, 41.6], [44.5, 40.3], [49, 39.8], [53.5, 37.6], [56.5, 38.2], [60.5, 40], [64.5, 41.8], [69, 41.2], [71.5, 39.2], [73.5, 36], [75.5, 33], [76, 30], [72.5, 26.5], [68.5, 23.8], [61.5, 25], [57.2, 25.8], [51.5, 28.8], [48.2, 29.8], [46.5, 30.8], [43, 32.8], [38, 30], [34.8, 29.4], [33.6, 27.5], [33, 24], [32.6, 22], [29.5, 23.8], [25.3, 29.2], [21.3, 30.6], [19.8, 32.4], [21.8, 36.2], [20.3, 38.6], [19.4, 40.2]];
const RIVERS: [number, number][][] = [
  [[31.0, 31.5], [31.2, 30.1], [31.0, 28.5], [30.8, 27.6], [31.6, 26.5], [32.6, 25.6], [32.9, 24.1], [32.6, 22.4], [31.0, 21.6], [30.6, 20.0], [32.5, 18.5], [33.5, 16.5], [32.6, 15.6]],
  [[38.6, 39.7], [38.4, 38.0], [38.2, 36.9], [39.0, 36.0], [40.1, 35.3], [41.0, 34.4], [42.5, 34.1], [43.4, 33.1], [44.3, 32.6], [45.6, 31.6], [46.6, 31.0], [47.6, 30.7], [48.3, 30.1]],
  [[39.8, 38.4], [41.2, 37.6], [42.4, 37.1], [43.1, 36.3], [43.3, 35.2], [44.0, 34.2], [44.5, 33.4], [45.4, 32.6], [46.5, 31.9], [47.4, 31.0], [47.8, 30.6]],
  [[77.5, 35.3], [75.5, 35.6], [73.5, 34.5], [72.3, 33.0], [71.5, 31.5], [71.0, 29.8], [69.8, 28.2], [68.6, 26.6], [68.2, 25.2], [67.6, 24.2]],
  [[71.5, 37.0], [68.5, 37.3], [66.5, 37.4], [65.0, 38.2], [63.5, 39.2], [62.0, 40.5], [60.5, 41.6], [59.5, 43.2]],
];
const MOUNT: [number, number, number, number][] = [[46, 35, 53, 28.5], [31, 37.2, 39, 38.3], [40, 43, 48, 41.5], [67, 34.6, 73, 36.2], [50.5, 36.4, 56, 36.8], [21, 40.2, 22.2, 38.6], [58, 33, 62, 31]];
const ARABIA: [number, number][] = [[36, 29.5], [39.5, 31.5], [46.5, 29.5], [50.5, 25], [55.5, 22.5], [52, 17.5], [45, 13.5], [42.5, 16.5], [38.5, 21.5], [35.5, 27]];
export const drawEmpireMap: Draw = (g, W, H) => {
  const X = (lon: number) => (lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * W, Y = (lat: number) => (1 - (lat - MAP.lat0) / (MAP.lat1 - MAP.lat0)) * H;
  const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, "#2aa0c4"); sg.addColorStop(1, "#1878a8"); g.fillStyle = sg; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 4; for (let i = 0; i < 220; i++) { const x = (i * 137.5) % W, y = (i * 89.3 + (i % 7) * 31) % H; g.beginPath(); g.arc(x, y, 12, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  const landPath = () => { g.beginPath(); for (const ring of RINGS) { ring.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); } };
  landPath(); g.fillStyle = "#edd193"; g.fill("evenodd");
  g.save(); landPath(); g.clip("evenodd");
  g.fillStyle = "rgba(214,170,96,.55)"; g.beginPath(); ARABIA.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); g.fill();
  g.fillStyle = "rgba(160,110,50,.35)"; for (let i = 0; i < 900; i++) { const lo = 8 + ((i * 0.6180339) % 1) * 76, la = 8 + ((i * 0.7548776) % 1) * 22; if (la > 29 && lo < 34) continue; g.beginPath(); g.arc(X(lo), Y(la), 3, 0, 7); g.fill(); }
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "rgba(80,170,70,.55)"; g.lineWidth = 34; for (const r of RIVERS) { g.beginPath(); r.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.stroke(); }
  g.fillStyle = "rgba(110,190,90,.45)"; for (const [lo, la, rx, ry] of [[21.5, 41, 3.5, 2.5], [33, 39, 5, 1.6], [36, 35, 1.2, 2.5], [10, 45, 3, 3]] as [number, number, number, number][]) { g.beginPath(); g.ellipse(X(lo), Y(la), rx * W / 76, ry * H / 42, 0, 0, 7); g.fill(); }
  for (const [a0, b0, a1, b1] of MOUNT) { const n = 7; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = X(lerp(a0, a1, u)), y = Y(lerp(b0, b1, u)) + (i % 2) * 10; g.fillStyle = "#a8743c"; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 17, y + 12); g.lineTo(x, y - 16); g.lineTo(x + 17, y + 12); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#f6f0e0"; g.beginPath(); g.moveTo(x - 6, y - 7); g.lineTo(x, y - 16); g.lineTo(x + 6, y - 7); g.closePath(); g.fill(); } }
  g.restore();
  landPath(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  for (const r of RIVERS) { const path = () => { g.beginPath(); r.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); }; path(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); path(); g.strokeStyle = "#3aa6dc"; g.lineWidth = 5.5; g.stroke(); }
  for (const [name, [lo, la]] of Object.entries(CITY)) { if (name === "babylon" || name === "seleucia" || name === "antioch") continue; g.fillStyle = "#b3122e"; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(X(lo), Y(la), 9, 0, 7); g.fill(); g.stroke(); }
  { const [lo, la] = CITY.babylon, x = X(lo), y = Y(la); g.fillStyle = "#ffd23a"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 11 : 26; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = "rgba(0,0,0,.07)"; g.lineWidth = 1.5; for (let x = 0; x < W; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const bw = 34; g.fillStyle = "#7a3b1e"; g.fillRect(0, 0, W, bw); g.fillRect(0, H - bw, W, bw); g.fillRect(0, 0, bw, H); g.fillRect(W - bw, 0, bw, H);
  g.strokeStyle = "#f0c878"; g.lineWidth = 4; const key = (x: number, y: number, dx: number, dy: number) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * 18, y + dy * 18); g.lineTo(x + dx * 18 - dy * 14, y + dy * 18 + dx * 14); g.lineTo(x + dx * 8 - dy * 14, y + dy * 8 + dx * 14); g.lineTo(x + dx * 8 - dy * 7, y + dy * 8 + dx * 7); g.stroke(); };
  for (let x = 8; x < W - 20; x += 26) { key(x, 10, 1, 0); key(x, H - 24, 1, 0); } for (let y = 40; y < H - 40; y += 26) { key(10, y, 0, 1); key(W - 24, y, 0, 1); }
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(bw, bw, W - 2 * bw, H - 2 * bw); g.strokeRect(3, 3, W - 6, H - 6);
};
export const mapTex = () => canvasTex("empire-map", 2048, 1280, drawEmpireMap, [1 / MAP.W, 1 / MAP.H], [0.5, 0.5]);
// gold empire tint (clipped to land) for an additive overlay plane
export const drawEmpireGlow: Draw = (g, W, H) => {
  const X = (lon: number) => (lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * W, Y = (lat: number) => (1 - (lat - MAP.lat0) / (MAP.lat1 - MAP.lat0)) * H;
  g.clearRect(0, 0, W, H); g.save(); g.beginPath(); for (const ring of RINGS) { ring.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); } g.clip("evenodd");
  const emp = () => { g.beginPath(); EMPIRE.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); };
  emp(); g.fillStyle = "rgba(255,190,40,.62)"; g.fill(); emp(); g.strokeStyle = "rgba(255,250,200,1)"; g.lineWidth = 10; g.stroke(); g.restore();
};
// one map slab (poly in lon/lat): extruded MAP.depth, top = the map texture, pivot at the piece centre (rotate/fly about it)
export const MapSlab: React.FC<{ poly: [number, number][]; p?: V3; rot?: V3; s?: number; side?: string; line?: number; tex?: THREE.Texture }> = ({ poly, p = [0, 0, 0], rot = [0, 0, 0], s = 1, side = "#8a5a36", line = 4, tex }) => {
  const [cx, cy] = useMemo(() => geo(...pieceCentre(poly)), [JSON.stringify(poly)]);
  const g = useMemo(() => { const sh = new THREE.Shape(poly.map(([lo, la]) => { const [x, y] = geo(lo, la); return new THREE.Vector2(x, y); })); const gg = new THREE.ExtrudeGeometry(sh, { depth: MAP.depth, bevelEnabled: false }); gg.translate(-cx, -cy, 0); return gg; }, [JSON.stringify(poly)]);
  const seg = useInk(g, line); const t = tex ?? mapTex();
  const mats = useMemo(() => [new THREE.MeshToonMaterial({ map: t, gradientMap: ramp }), new THREE.MeshToonMaterial({ color: side, gradientMap: ramp })], [t, side]);
  return <group position={[p[0], p[1], p[2]]} scale={s}><group position={[cx, 0, -cy]} rotation={rot}><group rotation={[-Math.PI / 2, 0, 0]}><mesh geometry={g} material={mats} /><primitive object={seg} /></group></group></group>;
};
// tube arrow along world points, grown to k (0..1), cone head at the tip
export const PathArrow: React.FC<{ pts: V3[]; k: number; r?: number; color?: string }> = ({ pts, k, r = 0.09, color = "#ffd23a" }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2]))), [JSON.stringify(pts)]);
  const kk = clamp(k, 0.001, 1);
  const [g1, g2, tip, q] = useMemo(() => { const n = Math.max(3, Math.round(80 * kk)); const sub = new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => curve.getPointAt((i / n) * kk * 0.97))); const tp = curve.getPointAt(kk), tn = curve.getTangentAt(kk).normalize(); return [new THREE.TubeGeometry(sub, n * 2, r, 8, false), new THREE.TubeGeometry(sub, n * 2, r + 0.035, 8, false), tp, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tn)]; }, [curve, kk, r]);
  if (k <= 0.01) return null;
  return (<group>
    <mesh geometry={g1}><meshToonMaterial color={color} gradientMap={ramp} /></mesh><mesh geometry={g2}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <group position={tip} quaternion={q}><mesh><coneGeometry args={[r * 2.8, r * 6, 16]} /><meshToonMaterial color={color} gradientMap={ramp} /></mesh><mesh><coneGeometry args={[r * 2.8 + 0.05, r * 6 + 0.1, 16]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh></group>
  </group>);
};
export const arrowPoint = (pts: V3[], k: number): V3 => { const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2]))); const v = c.getPointAt(clamp(k)); return [v.x, v.y, v.z]; };
