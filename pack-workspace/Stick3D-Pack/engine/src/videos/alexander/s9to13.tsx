// S9 32.50-39.81 map court: "an empire that obeys only him" | S10 39.81-46.18 (our timeline) carve + fight for forty years
// S11 46.18-51.07 (our timeline) kingdoms pop up | S12 51.07-53.53 throne hall: "never get the chance" | S13 53.53-60.16 sunset terrace: Atlas + hourglass
import React from "react";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../../style/toon";
import { Person, V3, clamp, lerp } from "../../style/kit";
import { Glow, Dust } from "../../style/props";
import { Cam, Key, hand } from "../../style/extra";
import { Boom, RingFX, Plume } from "../../style/history";
import { Look, Pose } from "../../style/puppet";
import { MapSlab, PathArrow, arrowPoint, Trireme, Pharos, Elephant, Temple, Pyr, Hourglass, SlashFX, Sword, Spear, Glint, TexPlane, canvasTex, drawEmpireGlow, geoW, pieceCentre, MAP, PIECES, WHOLE, mixHex, Palm, Brazier, Amphora } from "../../style/ancient";
import { alex, soldiers, perdiccas, ptolemy, seleucus, antipater } from "./cast";
import { Ctx, camPos, ikTo, toWorld, yawTo, pop, jump, easeOutBack, WALK } from "./common";
import { ModeLights, MapCourt, SkyDome, ThroneHall, BabylonFar, SEAT } from "./sets";
import { SignetRing } from "./s5678";

/* ---------- helpers ---------- */
const PH = 2.5;
type IK = [number, number];
type Mood = Pose["mood"];
// world position of a puppet's IK hand
const handW = (p: V3, ik: IK, cam: V3, flip = false, sq = 0, dz = 0.08): V3 => toWorld(p, hand(PH, ik, sq, flip, dz), cam);
// IK target pointing toward a world point, at most len (puppet-height units) from the shoulder
const reach = (p: V3, target: V3, cam: V3, side: 1 | -1, len = 0.34, flip = false): IK => {
  const [tx0, ty] = ikTo(p, PH, target, cam), tx = flip ? -tx0 : tx0, sx = side * 0.147, sy = 0.454, dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, L = Math.min(len, d);
  return [sx + (dx / d) * L, sy + (dy / d) * L];
};
const mixIK = (a: IK, b: IK, k: number): IK => [lerp(a[0], b[0], clamp(k)), lerp(a[1], b[1], clamp(k))];
const sm = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const eo = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const HIP_R: IK = [0.21, 0.34], HIP_L: IK = [-0.21, 0.34], UP_R: IK = [0.22, 0.87], UP_L: IK = [-0.22, 0.87];
const glowTex = () => canvasTex("empire-glow", 2048, 1280, drawEmpireGlow);
const SKY_DAY = ["#3a86e8", "#fff2cc"], SKY_NIGHT = ["#141a48", "#4a4a8a"];

/* ---------- map pieces after the split (shared by S10, S11) ---------- */
type PK = "greece" | "egypt" | "asia" | "east";
const PK4: PK[] = ["greece", "egypt", "asia", "east"];
const OFF: Record<PK, V3> = { greece: [-1.0, -0.06, -0.9], egypt: [-0.9, -0.08, 1.0], asia: [0.15, -0.04, -0.75], east: [0.9, -0.05, 0.25] };
const TILT: Record<PK, V3> = { greece: [0.012, 0.07, -0.01], egypt: [-0.012, -0.09, 0.012], asia: [0.01, 0.04, 0.01], east: [-0.01, -0.06, -0.012] };
const PIV = Object.fromEntries(PK4.map((k) => { const [lo, la] = pieceCentre(PIECES[k]); return [k, geoW(lo, la, 0)]; })) as Record<PK, V3>;
// a point of the whole map (world, y ignored) -> where it is once the pieces moved (k = split amount)
const onPiece = (pk: PK, w: V3, k = 1): V3 => {
  const pv = PIV[pk], yw = TILT[pk][1] * k, dx = w[0] - pv[0], dz = w[2] - pv[2], c = Math.cos(yw), s = Math.sin(yw);
  return [pv[0] + dx * c + dz * s + OFF[pk][0] * k, MAP.depth + OFF[pk][1] * k, pv[2] - dx * s + dz * c + OFF[pk][2] * k];
};
const Pieces: React.FC<{ k: number }> = ({ k }) => (<>{PK4.map((pk) => <MapSlab key={pk} poly={PIECES[pk]} p={[OFF[pk][0] * k, OFF[pk][1] * k, OFF[pk][2] * k]} rot={[TILT[pk][0] * k, TILT[pk][1] * k, TILT[pk][2] * k]} />)}</>);
// the future borders (lon/lat), same lines as the pieces
const A_: [number, number][] = [[26, 50], [26, 40.5], [27.5, 37], [30, 33.5], [33.5, 30], [36, 24], [38, 8]];
const B_: [number, number][] = [[8, 36.5], [20, 35.8], [30, 33.5]];
const C_: [number, number][] = [[40, 50], [40, 38], [37.5, 35], [38.5, 31], [39, 8]];
// glowing crack lines along the borders, revealed to k (drawn on a plane lying on the map top)
const Cracks: React.FC<{ k: number; p?: V3; color?: string; o?: number }> = ({ k, p = [0, MAP.depth + 0.012, 0], color = "255,236,170", o = 1 }) => {
  if (k <= 0.01 || o <= 0.01) return null;
  return <CanvasPlane p={p} s={[MAP.W, MAP.H]} rot={[-Math.PI / 2, 0, 0]} px={[1024, 640]} additive draw={(c, W, Hh) => {
    c.clearRect(0, 0, W, Hh); const X = (lo: number) => ((lo - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * W, Y = (la: number) => (1 - (la - MAP.lat0) / (MAP.lat1 - MAP.lat0)) * Hh;
    c.lineCap = "round"; c.lineJoin = "round";
    for (const L of [A_, B_, C_]) {
      const seg = L.slice(1).map((q, i) => Math.hypot(X(q[0]) - X(L[i][0]), Y(q[1]) - Y(L[i][1]))), tot = seg.reduce((a, b) => a + b, 0);
      for (const [lw, al] of [[30, 0.3], [11, 1]] as [number, number][]) {
        c.strokeStyle = `rgba(${color},${al * o})`; c.lineWidth = lw; c.beginPath(); c.moveTo(X(L[0][0]), Y(L[0][1])); let rem = tot * clamp(k);
        for (let i = 1; i < L.length && rem > 0; i++) { const d = seg[i - 1], u = Math.min(1, rem / d); c.lineTo(lerp(X(L[i - 1][0]), X(L[i][0]), u), lerp(Y(L[i - 1][1]), Y(L[i][1]), u)); rem -= d; }
        c.stroke();
      }
    }
  }} />;
};
const OLDL = (l: Look): Look => ({ ...l, hairColor: "#e9e9f0", beard: "#ececf2", brows: "#f2f2f6", age: 0.9 });
const swordAt = (p: V3, ik: IK, a: number, face: number, cam: V3, sq = 0, s = 0.85) => <Sword p={handW(p, ik, cam, face < 0, sq, 0.1)} rot={[0, yawTo(cam, p), -face * a]} s={s} />;

/* =================== S9: Alexander is thirty-two ... an empire that obeys only him =================== */
const ALX9: V3 = [-0.45, MAP.depth, -1.75], STEP9: V3 = [-0.45, 0.24, -5.6];
const ROW9: [number, number][] = [[-4.6, -6.9], [-3.2, -6.95], [-1.9, -7.5], [1.0, -7.5], [2.3, -6.95], [3.7, -6.9]];
const BOW9 = ROW9.map(([x]) => Math.abs(x - ALX9[0])).map((d, _i, all) => all.filter((e) => e < d).length); // bow order: nearest first
const ARAB: V3[] = ([[44.42, 32.54], [47.6, 30.3], [50.0, 27.6], [53.0, 25.8], [56.4, 26.4], [58.4, 24.4], [60.0, 21.8], [58.0, 18.6], [54.0, 16.2], [49.5, 13.6], [45.5, 12.4], [43.4, 12.9]] as [number, number][]).map(([lo, la]) => geoW(lo, la, MAP.depth + 0.12));
const ARR0 = 34.7, ARR1 = 36.95;
const K9: Key[] = [
  { t: 32.35, pos: [0.5, 1.55, 2.6], look: [-0.45, 1.75, -5.6], fov: 44 },
  { t: 33.0, pos: [0.45, 1.7, 1.9], look: [-0.45, 2.05, -3.6], fov: 46 },
  { t: 33.45, pos: [0.55, 1.6, 2.0], look: [-0.45, 1.6, -1.75], fov: 48 },
  { t: 34.45, pos: [0.95, 2.1, 2.6], look: [-0.25, 1.5, -1.5], fov: 50 },
  { t: 35.5, pos: [2.6, 4.8, 6.0], look: [0.7, 0.7, 0.8], fov: 52 },
  { t: 36.95, pos: [2.2, 6.4, 7.6], look: [0.5, 0.5, 0.5], fov: 52 },
  { t: 38.15, pos: [0.2, 5.2, 3.6], look: [-0.45, 1.2, -2.6], fov: 50 },
  { t: 39.95, pos: [0.0, 4.6, 2.9], look: [-0.45, 1.5, -2.4], fov: 48 },
];
export const S9 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K9);
  const J = jump(t, 32.86, 33.41, 1.5);
  const ap: V3 = t < 32.86 ? STEP9 : t >= 33.41 ? ALX9 : (() => { const b = lerp3(STEP9, ALX9, J.u); return [b[0], b[1] + J.y, b[2]] as V3; })();
  const ak = eo((t - ARR0) / (ARR1 - ARR0) * 0.999), tip = arrowPoint(ARAB, Math.max(0.02, ak));
  const glow = sm((t - 37.26) / 0.6);
  let armR: IK, armL: IK, mood: Mood = "grin", lookX = 0, lookY = 0;
  if (J.air) { armR = [0.27, 0.8]; armL = [-0.27, 0.8]; mood = "joy"; }
  else if (t < 32.86) { armR = [0.2, 0.3]; armL = [-0.2, 0.3]; }
  else if (t < 33.62) { armR = [0.34, 0.52]; armL = [-0.34, 0.52]; }
  else if (t < 38.55) { const pt = sm((t - 34.6) / 0.22); armR = mixIK(HIP_R, reach(ALX9, tip, cam, 1, 0.36), pt); armL = HIP_L; lookX = 0.7 * pt; lookY = 0.5 * pt; mood = t > 37.3 ? "joy" : "grin"; }
  else { const up = sm((t - 38.55) / 0.2); armR = mixIK(reach(ALX9, tip, cam, 1, 0.36), UP_R, up); armL = mixIK(HIP_L, UP_L, up); mood = "joy"; }
  return (<>
    <Cam t={t} keys={K9} impacts={[[33.41, 0.008]]} />
    <ModeLights mode="day" />
    <MapCourt t={t} top={SKY_DAY[0]} bottom={SKY_DAY[1]} />
    <MapSlab poly={WHOLE} />
    {glow > 0 ? <TexPlane p={[0, MAP.depth + 0.008, 0]} s={[MAP.W, MAP.H]} rot={[-Math.PI / 2, 0, 0]} tex={glowTex()} additive opacity={glow * (0.85 + 0.15 * Math.sin(t * 6))} /> : null}
    {t > 37.26 && t < 38.3 ? <RingFX p={geoW(44.42, 32.54, MAP.depth + 0.03)} r={(t - 37.26) * 7} o={1 - (t - 37.26) / 1.04} flat color="255,220,120" /> : null}
    <PathArrow pts={ARAB} k={ak} r={0.08} color="#ffd23a" />
    <Glint p={geoW(44.42, 32.54, MAP.depth + 0.45)} k={t > 34.7 ? Math.sin(clamp((t - 34.7) / 0.5) * Math.PI) * 0.9 : 0} r={0.6} />
    {[0.07, 0.16].map((lag, i) => { const kk = ak - lag; if (kk < 0.03) return null; const p0 = arrowPoint(ARAB, kk), p1 = arrowPoint(ARAB, Math.min(1, kk + 0.01)), dx = p1[0] - p0[0], dz = p1[2] - p0[2], n = Math.hypot(dx, dz) || 1;
      return <Trireme key={i} p={[p0[0] + (dz / n) * 0.3, MAP.depth + 0.03, p0[2] - (dx / n) * 0.3]} rotY={Math.atan2(-dz, dx)} s={0.17} t={t + i} />; })}
    {/* the soldiers round the map: cheer the leap, then bow in a wave on "obeys" */}
    {ROW9.map(([x, z], i) => {
      const b = sm((t - 38.1 - BOW9[i] * 0.07) / 0.25), sp: V3 = [x, -0.38 * b, z], cheer = t > 33.45 && t < 34.5 ? Math.sin(((t - 33.45) / 1.05) * Math.PI) : 0, sq = -0.14 * b; // kneel: sink below the floor line + squash
      return (<React.Fragment key={i}>
        <Person p={sp} sy={0} look={soldiers[i]} f={f + i * 13} pose={{ mood: b > 0.3 ? "smile" : cheer > 0.2 ? "laugh" : "smile", armR: [0.2, 0.5], armL: cheer > 0.05 ? mixIK([-0.18, 0.4], [-0.2, 0.86], cheer) : undefined, arms: b > 0.2 ? "chest" : undefined, hunch: b, squash: sq + (cheer > 0 ? Math.abs(Math.sin(t * 14)) * 0.04 * cheer : 0), lids: 0.5 * b, lookY: 0.7 * b, lookX: (ALX9[0] - x) > 0 ? 0.6 : -0.6, tilt: Math.sign(ALX9[0] - x) * 0.08 * b }} />
        {(() => { const hp = handW(sp, [0.2, 0.5], cam, false, sq); return <Spear p={[hp[0], 0, hp[2]]} len={3.6} />; })()}
      </React.Fragment>);
    })}
    {/* Alexander */}
    <Person p={ap} look={alex} f={f} res={1.3} pose={{ mood, armR, armL, lookX, lookY, squash: J.sq, air: J.air ? 1 : 0, lids: mood === "grin" ? 0.15 : 0, front: t > 33.62 && t < 38.6 }} />
    {t > 33.41 && t < 34.0 ? <RingFX p={[ALX9[0], MAP.depth + 0.02, ALX9[2]]} r={0.3 + (t - 33.41) * 4.5} o={1 - (t - 33.41) / 0.59} flat color="255,245,215" /> : null}
    {t > 33.41 ? <Plume p={[ALX9[0], MAP.depth, ALX9[2] + 0.1]} t={t} t0={33.41} n={7} step={0.015} color="#efe3c6" color2="#d9c9a4" r0={0.1} grow={0.45} rise={0.35} spread={0.55} life={0.7} fade={1} /> : null}
    <Glint p={[ap[0] + 0.05, ap[1] + 2.15, ap[2] + 0.2]} k={t > 38.62 ? Math.sin(clamp((t - 38.62) / 0.55) * Math.PI) * 1.0 : 0} r={0.65} />
    <Dust t={t} n={10} area={[6, 4, 4]} color="rgba(255,240,200,.85)" />
  </>);
};

/* =================== S10 (our timeline): the generals carve the empire into pieces and fight for forty years =================== */
// sp = start (S10), end = where the old men stand after the brawl (S10, near the junction), old = their spots in S11
const GEN10: { look: Look; pk: PK; sp: V3; end: V3; old: V3; face: 1 | -1 }[] = [
  { look: antipater, pk: "greece", sp: [-4.4, 0, -2.6], end: [-3.75, 0, -1.35], old: [-3.9, 0, -1.55], face: 1 },
  { look: ptolemy, pk: "egypt", sp: [-3.79, 0, 0.48], end: [-3.7, 0, -0.8], old: [-4.6, 0, 0.6], face: 1 },
  { look: perdiccas, pk: "asia", sp: [-2.74, 0, -2.14], end: [-2.5, 0, -1.2], old: [-2.5, 0, -1.2], face: -1 },
  { look: seleucus, pk: "east", sp: [-0.9, 0, -0.6], end: [-1.3, 0, -1.0], old: [-0.9, 0, -0.6], face: -1 },
];
const CC: V3 = [-3.85, 0, -1.25]; // the brawl, in the gap where the pieces meet
const REST: IK = [0.24, 0.4], RAISED: IK = [0.2, 0.93], STRIKE: IK = [0.38, 0.47], GUARD: IK = [0.3, 0.52], DROOP: IK = [0.24, 0.3];
const splitK = (t: number) => (t < 43.04 ? 0 : easeOutBack((t - 43.04) / 0.55, 1.1));
const K10: Key[] = [
  { t: 39.7, pos: [-2.0, 6.0, 7.2], look: [-2.8, 1.0, -1.3], fov: 50 },
  { t: 41.0, pos: [-2.4, 4.8, 5.9], look: [-2.8, 1.35, -1.3], fov: 48 },
  { t: 42.0, pos: [-2.5, 5.0, 6.1], look: [-2.8, 1.3, -1.3], fov: 48 },
  { t: 43.0, pos: [-2.3, 7.0, 7.6], look: [-2.8, 0.4, -1.2], fov: 50 },
  { t: 43.9, pos: [-3.2, 4.6, 6.2], look: [-3.7, 1.3, -1.2], fov: 48 },
  { t: 44.9, pos: [-2.9, 4.9, 7.8], look: [-2.7, 1.4, -1.3], fov: 50 },
  { t: 46.3, pos: [-2.8, 4.8, 7.4], look: [-2.6, 1.4, -1.3], fov: 50 },
];
// cartoon brawl cloud: puffs churn, swords / fists poke out, starbursts
const Brawl: React.FC<{ c: V3; t: number; t0: number; t1: number }> = ({ c, t, t0, t1 }) => {
  if (t < t0 || t > t1 + 0.35) return null;
  const kin = Math.min(1.06, easeOutBack((t - t0) / 0.25)), out = t > t1 ? clamp((t - t1) / 0.35) : 0, k = kin * (1 - out * 0.85), spread = 1 + out * 2.2;
  return (<group>
    {Array.from({ length: 11 }, (_, i) => { const a = i * 2.399 + t * (i % 2 ? 7 : -6), rr = (0.75 + 0.25 * Math.sin(i * 1.7 + t * 11)) * spread, y = 0.45 + (i % 4) * 0.4 + 0.12 * Math.sin(t * 13 + i);
      return <Ball key={i} p={[c[0] + Math.cos(a) * rr * k, c[1] + y * Math.max(0.4, k), c[2] + Math.sin(a) * rr * 0.7 * k]} r={(0.55 + (i % 3) * 0.14) * k * (1 - out * 0.6)} color={i % 3 ? "#f4ecd8" : "#e2d6bc"} ink={0.05} />; })}
    {out < 0.3 ? [0, 1].map((i) => { const a = t * (i ? 9 : -8) + i * 2; return <group key={"s" + i} position={[c[0] + Math.cos(a) * 1.15 * k, c[1] + 1.15 + Math.sin(t * 10 + i) * 0.4, c[2] + Math.sin(a) * 0.5 + 0.3]} rotation={[0, 0, a - Math.PI / 2]}><Sword p={[0, 0, 0]} s={0.8} /></group>; }) : null}
    {out < 0.3 ? [0, 1, 2].map((i) => { const a = t * 11 + i * 2.1, o = Math.max(0, Math.sin(t * 14 + i * 2)); return <Ball key={"f" + i} p={[c[0] + Math.cos(a) * (0.9 + o * 0.5) * k, c[1] + 0.95 + Math.sin(a) * 0.7, c[2] + 0.75]} r={0.13} color={INK} ink={0} />; }) : null}
    {out < 0.3 ? [0, 1, 2].map((i) => { const tt = t * 3.2 + i / 3, ph = tt - Math.floor(tt), n = Math.floor(tt), a = n * 2.4 + i * 2.1; return <Boom key={"b" + i} p={[c[0] + Math.cos(a) * 1.25, c[1] + 1.05 + Math.sin(a) * 0.85, c[2] + 0.9]} k={ph < 0.45 ? ph / 0.45 : 0} r={0.55} spin={n} />; }) : null}
  </group>);
};
export const S10 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K10), k = splitK(t);
  const cyc = t < 44.0 ? 0 : (t - 44.0) + Math.max(0, t - 44.9) * 0.5, night = ((1 - Math.cos(cyc * Math.PI * 2)) / 2) * clamp((t - 44.0) / 0.3);
  const tint = night > 0.02 ? `rgba(20,30,90,${(0.45 * night).toFixed(3)})` : undefined;
  return (<>
    <Cam t={t} keys={K10} impacts={[[41.74, 0.008], [43.04, 0.01]]} />
    <ambientLight intensity={lerp(1.45, 0.4, night)} color={mixHex("#fff4e0", "#8a9cff", night)} />
    <directionalLight position={[4, 8, 5]} intensity={lerp(1.3, 0.2, night)} color="#fff0d0" /><directionalLight position={[-5, 3, 2]} intensity={0.45} color="#9ab8ff" />
    <MapCourt t={t} top={mixHex(SKY_DAY[0], SKY_NIGHT[0], night)} bottom={mixHex(SKY_DAY[1], SKY_NIGHT[1], night)} stars={night * 0.9} />
    {/* time-lapse: sun and moon wheel across the sky */}
    {t > 43.9 ? <group position={[-3, -2, -120]} rotation={[0, 0, -cyc * Math.PI * 2]}>
      <mesh position={[0, 50, 0]}><sphereGeometry args={[4.5, 20, 14]} /><meshBasicMaterial color="#fff6d0" /></mesh><Glow p={[0, 50, 1]} r={16} color="rgba(255,240,190,1)" o={0.8} />
      <mesh position={[0, -50, 0]}><sphereGeometry args={[3.4, 20, 14]} /><meshBasicMaterial color="#e8ecff" /></mesh><Glow p={[0, -50, 1]} r={10} color="rgba(200,215,255,1)" o={0.6} />
    </group> : null}
    {t < 43.04 ? <MapSlab poly={WHOLE} /> : <Pieces k={k} />}
    {t < 43.04 ? <Cracks k={eo((t - 41.74) / 0.7)} /> : null}
    {t > 43.04 && t < 43.7 ? <Plume p={[CC[0], 0.1, CC[2]]} t={t} t0={43.04} n={8} step={0.03} color="#e8dcc0" color2="#cbbd9c" r0={0.15} grow={0.6} rise={0.5} spread={1.2} life={0.66} fade={1} /> : null}
    {GEN10.map((g, i) => {
      const d = i * 0.04, flip = g.face < 0;
      if (t >= 43.95 && t < 45.05) return null;
      if (t >= 45.05) { // forty years later: old, worn out, back on their own pieces
        const p = onPiece(g.pk, g.end, 1), pant = Math.sin(t * 9 + i) * 0.03;
        return (<React.Fragment key={i}>
          <Person p={p} look={OLDL(g.look)} f={f + i * 7} tint={tint} pose={{ mood: i === 2 ? "gulp" : "worry", flip, lids: 0.5, sweat: 0.8, nerv: 0.45, hunch: 0.9, tilt: -g.face * 0.06, squash: -0.05 + pant, armR: DROOP, lookX: 0.6, dazed: i === 0 ? 0.8 : 0 }} />
          {swordAt(p, DROOP, 2.85, g.face, cam, -0.05 + pant)}
        </React.Fragment>);
      }
      const base = onPiece(g.pk, g.sp, k), J = jump(t, 43.62 + d * 0.5, 43.95, 1.0);
      const p: V3 = J.u > 0 ? [lerp(base[0], CC[0], J.u), lerp(base[1], CC[1] + 0.3, J.u) + J.y, lerp(base[2], CC[2], J.u)] : base;
      const raise = sm((t - 41.2 - d) / 0.38), strike = sm((t - 41.68 - d) / 0.12), guard = sm((t - 42.35 - d) / 0.45);
      let ik = mixIK(mixIK(mixIK(REST, RAISED, raise), STRIKE, strike), GUARD, guard), a = lerp(lerp(lerp(2.55, -0.35, raise), 2.15, strike), 1.0, guard);
      if (J.air) { ik = [0.25, 0.85]; a = 0.2; }
      const smug = t < 41.15;
      return (<React.Fragment key={i}>
        <Person p={p} look={g.look} f={f + i * 7} tint={tint} pose={{ mood: smug ? "grin" : "angry", flip, lids: smug ? 0.35 : 0.1, armR: ik, armL: J.air ? [-0.25, 0.85] : undefined, lookX: smug ? 0.5 : 0.8, squash: J.sq, air: J.air ? 1 : 0, tilt: -g.face * 0.05 * guard }} />
        {swordAt(p, ik, a, g.face, cam, J.sq)}
        <SlashFX p={handW(p, [0.3, 0.72], cam, flip)} k={(t - 41.7 - d) / 0.16} r={0.9} ang={g.face > 0 ? 0.5 : -1.57} sweep={2.07} />
      </React.Fragment>);
    })}
    <Brawl c={CC} t={t} t0={43.93} t1={45.02} />
    {/* a general pops his head out of the brawl now and then - greying as the years go by */}
    {t > 44.02 && t < 44.98 ? (() => {
      const n = Math.floor((t - 44.02) * 3.4), ph = (t - 44.02) * 3.4 - n, g = GEN10[(n * 3 + 1) % 4], a = n * 2.1 + 0.6, age = clamp((t - 44.3) / 0.6), up = Math.sin(ph * Math.PI);
      const look: Look = age > 0 ? { ...g.look, hairColor: mixHex(g.look.hairColor ?? "#2e1c10", "#e9e9f0", age), beard: g.look.beard ? mixHex(g.look.beard, "#ececf2", age) : age > 0.5 ? "#ececf2" : undefined, age: Math.max(g.look.age ?? 0, 0.9 * age) } : g.look;
      return <Person p={[CC[0] + Math.cos(a) * 0.65, 0.8 + up * 0.5, CC[2] + 0.15]} look={look} f={f + n * 5} shadow={false} tint={tint} pose={{ mood: n % 2 ? "angry" : "shock", dazed: n % 3 === 2 ? 0.8 : 0, armR: [0.26, 0.86], armL: [-0.26, 0.8], tilt: Math.sin(n * 1.7) * 0.25, flip: n % 2 === 1 }} />;
    })() : null}
    <Dust t={t} n={10} area={[5, 3, 4]} color="rgba(255,240,200,.8)" />
  </>);
};

/* =================== S11 (our timeline): the Ptolemies, the Seleucids, the Hellenistic world born from the wreckage =================== */
const LM = {
  pharos: onPiece("egypt", geoW(29.92, 31.2, 0)), pyr: onPiece("egypt", geoW(31, 27, 0)),
  elephant: onPiece("east", geoW(48.25, 32.19, 0)), palace: onPiece("east", geoW(44.6, 36.8, 0)), persia: onPiece("east", geoW(53, 30, 0)),
  pergamon: onPiece("asia", geoW(30.5, 39.0, 0)), athens: onPiece("greece", geoW(23.73, 37.98, 0)),
};
const RUBBLE: V3[] = Array.from({ length: 16 }, (_, i) => { const a = i * 2.399, r = 0.4 + (i % 5) * 0.35; return [CC[0] + Math.cos(a) * r * 1.6, 0.08, CC[2] + Math.sin(a) * r]; });
const K11: Key[] = [
  { t: 46.1, pos: [-3.4, 3.4, 7.2], look: [-4.5, 1.2, 0.9], fov: 46 },
  { t: 46.85, pos: [-3.6, 3.5, 7.0], look: [-4.6, 1.25, 0.9], fov: 46 },
  { t: 47.3, pos: [-0.05, 3.4, 4.9], look: [0.45, 0.95, -1.0], fov: 46 }, // Seleucus stays inside the frame through the spline overshoot
  { t: 48.0, pos: [-0.4, 3.5, 5.3], look: [0.05, 0.95, -1.0], fov: 46 },
  { t: 48.6, pos: [-0.8, 6.8, 8.4], look: [-1.8, 0.5, -1.5], fov: 50 },
  { t: 49.7, pos: [0.2, 9.8, 9.4], look: [-1.4, 0.2, -1.3], fov: 50 },
  { t: 51.2, pos: [2.0, 12.4, 8.6], look: [-1.0, 0.0, -1.1], fov: 50 },
];
const Flag: React.FC<{ p: V3; color: string; k: number; t: number }> = ({ p, color, k, t }) => (k <= 0.01 ? null :
  <group position={p} scale={[1, Math.min(1.08, k), 1]}>
    <Cyl p={[0, 0.8, 0]} rt={0.03} h={1.6} color="#6b4423" line={2} /><Ball p={[0, 1.62, 0]} r={0.06} color="#f0b83a" ink={0.02} />
    <CanvasPlane p={[0.36, 1.36, 0]} s={[0.72, 0.46]} px={[144, 92]} draw={(c, W, Hh) => { c.clearRect(0, 0, W, Hh); c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(3, 3); for (let x = 0; x <= W - 3; x += 8) c.lineTo(x, 3 + Math.sin(x * 0.06 + t * 8) * 5); for (let x = W - 3; x >= 0; x -= 8) c.lineTo(x, Hh - 3 + Math.sin(x * 0.06 + t * 8) * 5); c.closePath(); c.fill(); c.stroke(); }} />
  </group>);
export const S11 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K11);
  const pyr = pop(t, 46.62, 0.35);
  return (<>
    <Cam t={t} keys={K11} />
    <ModeLights mode="day" />
    <MapCourt t={t} top={SKY_DAY[0]} bottom={SKY_DAY[1]} />
    <Pieces k={1} />
    {RUBBLE.map((q, i) => <Box key={i} p={q} s={[0.16 + (i % 3) * 0.07, 0.12 + (i % 2) * 0.06, 0.14 + (i % 4) * 0.05]} rot={[i * 0.7, i * 1.3, i * 0.4]} color={i % 3 ? "#edd193" : "#8a5a36"} line={2} />)}
    {/* the kingdoms grow out of their slabs */}
    <Pharos p={LM.pharos} k={pop(t, 46.39, 0.5)} s={0.26} t={t} />
    {pyr > 0.01 ? <Pyr p={LM.pyr} r={0.36 * pyr} h={0.46 * pyr} color="#f2c46a" /> : null}
    <Elephant p={LM.elephant} rotY={Math.PI} s={0.3} t={t} k={pop(t, 47.21, 0.4)} />
    <Temple p={LM.palace} s={0.2} cols={6} roof="#2459c4" k={pop(t, 47.38, 0.4)} />
    <Temple p={LM.persia} s={0.2} cols={4} k={pop(t, 48.27, 0.4)} />
    <Temple p={LM.pergamon} s={0.2} cols={4} roof="#b3122e" k={pop(t, 48.45, 0.4)} />
    <Temple p={LM.athens} s={0.2} cols={6} k={pop(t, 48.62, 0.4)} />
    {([[LM.pharos, 46.39], [LM.pyr, 46.62], [LM.elephant, 47.21], [LM.palace, 47.38], [LM.persia, 48.27], [LM.pergamon, 48.45], [LM.athens, 48.62]] as [V3, number][]).map(([q, t0], i) =>
      t > t0 && t < t0 + 0.5 ? <RingFX key={"r" + i} p={[q[0], q[1] + 0.03, q[2]]} r={0.3 + (t - t0) * 3} o={1 - (t - t0) / 0.5} flat color="255,240,200" /> : null)}
    <Glint p={[LM.pharos[0], LM.pharos[1] + 1.9, LM.pharos[2] + 0.2]} k={t > 46.7 ? Math.sin(clamp((t - 46.7) / 0.6) * Math.PI) * 0.8 : 0} r={0.6} />
    {/* the old generals, each on his own piece; the dynasties crown themselves */}
    {GEN10.map((g, i) => {
      const p = onPiece(g.pk, g.old, 1), crown = (i === 1 && t > 46.55) || (i === 3 && t > 47.42), flip = g.face < 0;
      const look: Look = { ...OLDL(g.look), ...(crown ? (i === 1 ? { tiara: "#ffd34a" } : { diadem: "#fbf8ef" }) : {}) };
      return (<React.Fragment key={i}>
        <Person p={p} look={look} f={f + i * 7} pose={{ mood: crown ? "grin" : "smile", flip, lids: 0.4, hunch: 0.6, armR: DROOP, lookX: 0.5, tilt: -g.face * 0.03 }} />
        {swordAt(p, DROOP, 2.95, g.face, cam)}
        <Flag p={[p[0] + (flip ? -0.55 : 0.55), p[1], p[2] - 0.35]} color={g.look.cape ?? "#888"} k={pop(t, 49.62 + i * 0.08, 0.35)} t={t + i} />
      </React.Fragment>);
    })}
    <Glint p={(() => { const p = onPiece("egypt", GEN10[1].old, 1); return [p[0], p[1] + 2.3, p[2] + 0.2] as V3; })()} k={t > 46.55 ? Math.sin(clamp((t - 46.55) / 0.5) * Math.PI) * 0.8 : 0} r={0.5} />
    <Glint p={(() => { const p = onPiece("east", GEN10[3].old, 1); return [p[0], p[1] + 2.3, p[2] + 0.2] as V3; })()} k={t > 47.42 ? Math.sin(clamp((t - 47.42) / 0.5) * Math.PI) * 0.8 : 0} r={0.5} />
    <Dust t={t} n={12} area={[6, 3, 4]} color="rgba(255,240,200,.85)" />
  </>);
};

/* =================== S12: in this one, they never get the chance =================== */
const PD12: V3 = [SEAT[0], SEAT[1], SEAT[2] + 0.05], PDL12: V3 = [3.9, 0.5, -13.8], AX12: V3 = [5.2, 0, -11.6];
const K12: Key[] = [
  { t: 51.0, pos: [3.9, 1.7, -9.0], look: [4.75, 2.9, -15.1], fov: 42 },
  { t: 51.85, pos: [3.7, 1.6, -8.4], look: [4.8, 2.7, -14.6], fov: 44 },
  { t: 52.35, pos: [3.4, 1.55, -7.0], look: [4.9, 1.85, -13.0], fov: 50 }, // faces above the caption band
  { t: 53.7, pos: [3.3, 1.55, -6.8], look: [4.9, 1.85, -12.9], fov: 50 },
];
export const S12 = ({ t, f }: Ctx) => {
  const cam = camPos(t, K12);
  const J = jump(t, 52.18, 52.56, 0.9), pp: V3 = J.u > 0 ? [lerp(PD12[0], PDL12[0], J.u), lerp(PD12[1], PDL12[1], J.u) + J.y, lerp(PD12[2], PDL12[2], J.u)] : PD12;
  const saw = t > 52.02, landed = t >= 52.56;
  const pArm: IK = !saw ? [0.25, 0.68 + Math.sin(t * 2.2) * 0.01] : J.air ? [0.3, 0.86] : landed ? [0.16, 0.42] : [0.3, 0.75];
  const ax = lerp(7.2, AX12[0], eo((t - 51.82) / 0.5)), ap: V3 = [ax, 0, AX12[2]], walking = t > 51.82 && t < 52.3;
  const aArmR: IK = t < 52.3 ? [0.12, 0.32] : t < 52.42 ? HIP_R : mixIK(HIP_R, [0.2, 0.86], sm((t - 52.42) / 0.2));
  const ringA = handW(PD12, [0.25, 0.68], cam, false, 0, 0.1), ringB = handW(ap, [0.2, 0.86], cam, true, 0, 0.12), fl = clamp((t - 52.15) / 0.52);
  const ringP: V3 = t < 52.15 ? [ringA[0], ringA[1] + 0.12, ringA[2]] : t < 52.67 ? [lerp(ringA[0], ringB[0], fl), lerp(ringA[1] + 0.12, ringB[1] + 0.1, fl) + 4.4 * fl * (1 - fl), lerp(ringA[2], ringB[2], fl)] : [ringB[0], ringB[1] + 0.1, ringB[2]];
  return (<>
    <Cam t={t} keys={K12} impacts={[[52.56, 0.006]]} />
    <ModeLights mode="day" />
    <ThroneHall t={t} mode="day" diadem={false} />
    {/* Perdiccas tries out the throne (standing on the seat), then leaps off */}
    <Person p={pp} look={perdiccas} f={f} res={1.2} shadow={landed} pose={{ mood: !saw ? "grin" : landed ? "gulp" : "shock", armR: pArm, armL: J.air ? [-0.3, 0.86] : undefined, lids: !saw ? 0.3 : 0, lookX: saw ? 1 : 0.6, lookY: saw ? 0 : -0.7, tilt: !saw ? -0.05 : 0, squash: J.sq, air: J.air ? 1 : 0, sweat: landed ? 0.8 : 0, nerv: landed ? 0.6 : 0, hunch: landed ? 0.5 : 0 }} />
    <SignetRing p={ringP} s={1.1} />
    <Glint p={ringP} k={t > 51.3 && t < 51.9 ? Math.sin(clamp((t - 51.3) / 0.6) * Math.PI) * 0.7 : t > 52.67 ? Math.sin(clamp((t - 52.67) / 0.45) * Math.PI) * 1.2 : 0} r={0.6} />
    {/* Alexander strides in from the right and catches the ring */}
    <Person p={ap} look={alex} f={f} res={1.4} pose={{ walk: walking ? (7.2 - ax) * WALK : undefined, speed: walking ? 0.8 : 0, flip: true, mood: t > 52.67 ? "grin" : "smile", lids: t > 52.67 ? 0 : 0.3, armR: aArmR, armL: t < 52.3 ? undefined : HIP_R, lookX: 0.8 }} />
    {t > 52.56 && t < 53.1 ? <RingFX p={[PDL12[0], PDL12[1] + 0.02, PDL12[2]]} r={0.3 + (t - 52.56) * 3.5} o={1 - (t - 52.56) / 0.54} flat color="255,245,215" /> : null}
    <Dust t={t} n={10} area={[4, 4, 4]} color="rgba(255,236,190,.9)" />
  </>);
};

/* =================== S13: Alexander lives - an empire built by one man must survive the day he finally doesn't =================== */
const AX13: V3 = [0, 0, -1.6], GRP13: V3 = [0, 2.24, -1.3], HG13: V3 = [1.9, 0.6, 3.0], MS = 0.18;
const FLY: Record<PK, { from: V3; spin: V3; t0: number; t1: number }> = {
  greece: { from: [-42, 16, -8], spin: [2.2, 3.4, -1.2], t0: 55.28, t1: 55.72 },
  east: { from: [44, 8, 10], spin: [-1.8, -2.9, 1.4], t0: 55.34, t1: 55.78 },
  egypt: { from: [-40, -14, 18], spin: [1.6, -2.2, 2.0], t0: 55.4, t1: 55.82 },
  asia: { from: [-4, 46, -2], spin: [-2.4, 1.8, -1.0], t0: 55.44, t1: 55.86 },
};
const K13: Key[] = [
  { t: 53.45, pos: [0.6, 1.8, 2.8], look: [0, 1.6, -1.6], fov: 46 },
  { t: 54.2, pos: [-0.6, 1.5, 2.5], look: [0, 1.9, -1.6], fov: 48 },
  { t: 55.2, pos: [-1.0, 1.35, 3.0], look: [0, 1.85, -1.9], fov: 50 },
  { t: 56.4, pos: [0.9, 1.4, 3.6], look: [0, 1.85, -1.9], fov: 50 },
  { t: 57.6, pos: [1.8, 1.6, 5.0], look: [0.3, 1.9, -1.9], fov: 48 },
  { t: 58.75, pos: [2.2, 1.7, 7.6], look: [0.65, 1.75, -1.6], fov: 48 }, // whole slab + hourglass in frame for the bookend
  { t: 60.3, pos: [2.15, 1.7, 7.4], look: [0.65, 1.75, -1.6], fov: 48 },
];
const Terrace: React.FC<{ t: number }> = ({ t }) => (<>
  <SkyDome top="#2a2470" mid="#ff7a4a" bottom="#ffcf8a" />
  <mesh position={[-6, 6, -95]}><sphereGeometry args={[6.5, 28, 18]} /><meshBasicMaterial color="#fff0b8" /></mesh>
  <Glow p={[-6, 6, -93]} r={30} color="rgba(255,170,90,1)" o={0.85} /><Glow p={[-6, 6, -92]} r={12} color="rgba(255,240,200,1)" o={0.9} />
  <BabylonFar t={t} y={-7} />
  <Surface p={[0, 0, 3.0]} s={[18, 13.2]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#e8c79a" b="#d2a874" unit={1.6} />
  <Box p={[0, -0.8, -3.6]} s={[18, 1.6, 0.4]} color="#b88a56" line={3} />
  <Box p={[0, 0.18, -3.45]} s={[18, 0.36, 0.4]} color="#d8b47a" line={3} /><Box p={[0, 0.39, -3.45]} s={[18.1, 0.08, 0.44]} color="#2459c4" line={2} />
  {[-1, 1].map((s) => <group key={s}>
    <Box p={[s * 8.6, 0.6, 3]} s={[0.5, 1.2, 13.2]} color="#e0bc86" line={3} /><Box p={[s * 8.6, 1.24, 3]} s={[0.56, 0.12, 13.3]} color="#2459c4" line={2} />
    {Array.from({ length: 12 }, (_, i) => <React.Fragment key={i}><Box p={[s * 8.6, 1.45, -3.0 + i * 1.1]} s={[0.5, 0.3, 0.7]} color="#e0bc86" line={2} /><Box p={[s * 8.6, 1.72, -3.0 + i * 1.1]} s={[0.5, 0.24, 0.4]} color="#e0bc86" line={2} /></React.Fragment>)}
  </group>)}
  {[[-3.6, -2.7, 0], [3.8, -2.5, 1]].map(([x, z, i]) => <group key={"p" + i}><Cyl p={[x, 0.55, z]} rt={0.75} rb={0.5} h={1.1} color="#c0643a" line={3} /><Palm p={[x, 1.0, z]} h={5.2} t={t + i} rotY={i * 1.4} /></group>)}
  <Brazier p={[-2.3, 0, -3.0]} t={t} s={0.8} /><Brazier p={[2.5, 0, -3.0]} t={t + 1} s={0.8} />
  <Amphora p={[-5.6, 0, -2.4]} s={0.9} /><Amphora p={[-5.0, 0, -2.0]} s={0.7} color="#b84a26" />
</>);
export const S13 = ({ t, f }: Ctx) => {
  const J = jump(t, 54.06, 54.4, 0.4), lockSq = t > 55.86 && t < 56.1 ? -0.1 * Math.sin(((t - 55.86) / 0.24) * Math.PI) : 0, sq = J.sq + lockSq;
  const up = sm((t - 53.98) / 0.18), worry = sm((t - 59.0) / 0.25), wob = worry;
  const armR = mixIK([0.12, 0.33], UP_R, up), armL = mixIK([-0.12, 0.33], UP_L, up);
  const mood: Mood = t < 53.98 ? "smile" : t < 55.0 ? "joy" : worry > 0.3 ? "worry" : t > 57.6 ? "smile" : "grin";
  const lookY = worry > 0 ? -1 * worry : t > 55.1 && t < 55.95 ? -0.9 : t > 55.95 && t < 57.6 ? -0.35 : 0;
  const sand = t < 57.6 ? lerp(0.62, 0.78, clamp((t - 53.5) / 4.1)) : lerp(0.78, 1, clamp((t - 57.6) / 1.7));
  const lockFX = t > 55.86 ? 1 - clamp((t - 55.86) / 0.45) : 0;
  const slabY = GRP13[1] + J.y + 2.175 * sq;
  return (<>
    <Cam t={t} keys={K13} impacts={[[55.86, 0.01]]} />
    <ambientLight intensity={1.15} color="#ffc8a8" /><directionalLight position={[-20, 12, -40]} intensity={1.5} color="#ff9a50" /><directionalLight position={[5, 4, 8]} intensity={0.55} color="#8a7aff" />
    <Terrace t={t} />
    <Person p={[AX13[0], AX13[1] + J.y, AX13[2]]} look={alex} f={f} res={1.4} pose={{ mood, armR, armL, squash: sq, air: J.air ? 1 : 0, lookY, sweat: 0.7 * worry, nerv: 0.35 * worry, lids: mood === "smile" ? 0.2 : 0 }} sy={0} />
    {/* the empire's four pieces fly in and lock into one slab, held overhead */}
    <group position={[GRP13[0], slabY, GRP13[2]]} rotation={[0.38 + Math.sin(t * 5.3) * 0.02 * wob, 0, Math.sin(t * 7) * 0.03 * wob]} scale={MS}>
      <group position={[0, 0, -MAP.H / 2]}>
        {PK4.map((pk) => { const F = FLY[pk], e = eo((t - F.t0) / (F.t1 - F.t0)); if (t < F.t0) return null; return <MapSlab key={pk} poly={PIECES[pk]} p={lerp3(F.from, [0, 0, 0], e)} rot={[F.spin[0] * (1 - e), F.spin[1] * (1 - e), F.spin[2] * (1 - e)]} />; })}
        <Cracks k={1} p={[0, MAP.depth + 0.03, 0]} color="255,190,90" o={lockFX} />
        <Cracks k={1} p={[0, MAP.depth + 0.03, 0]} color="255,70,40" o={worry * (0.75 + 0.25 * Math.sin(t * 12))} />
      </group>
    </group>
    {lockFX > 0 ? <><Glow p={[0, slabY + 0.5, GRP13[2] - 0.8]} r={2.6 * (1.4 - lockFX * 0.4)} color="rgba(255,230,160,1)" o={0.8 * lockFX} /><RingFX p={[0, slabY + 0.4, GRP13[2] - 0.6]} r={0.6 + (1 - lockFX) * 3} o={lockFX} color="255,236,180" /></> : null}
    {t > 54.14 && t < 54.9 ? <RingFX p={[AX13[0], 1.4, AX13[2] - 0.2]} r={0.5 + (t - 54.14) * 4} o={1 - (t - 54.14) / 0.76} color="255,220,150" /> : null}
    {/* the hourglass: the last grains run out */}
    <Box p={[HG13[0], 0.3, HG13[2]]} s={[0.95, 0.6, 0.95]} color="#d8b47a" line={3} /><Box p={[HG13[0], 0.62, HG13[2]]} s={[1.05, 0.06, 1.05]} color="#2459c4" line={2} />
    <Hourglass p={[HG13[0], 0.65, HG13[2]]} k={sand} s={0.55} t={t} />
    <Dust t={t} n={12} area={[5, 4, 4]} color="rgba(255,210,160,.9)" />
  </>);
};
