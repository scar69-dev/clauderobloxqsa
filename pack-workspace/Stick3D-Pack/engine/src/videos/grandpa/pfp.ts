// "Grandpa's What Ifs" TikTok profile picture — the stick-man puppet (style/puppet.ts) as an old man, drawn on one 2D canvas.
// TikTok crops avatars to a circle: everything that matters stays inside the circle of radius 540 (centre 540,540) on the 1080 canvas.
// drawGrandpaPfp(ctx, size) is pure canvas code, so the Remotion still (GrandpaPfp.tsx) and any other tool can call it.
import { drawPuppet, INK, Look, Pose } from "../../style/puppet";

/** The grandpa look — reusable in any video: <Billboard look={grandpa} …/> or drawPuppet(c, W, H, grandpa, pose). */
export const grandpa: Look = {
  skin: "#f7d5b2", body: "#9b3b4b", outfit: "cardigan", shirt: "#f8f1de", bow: "#f0b429",
  hair: "elder", hairColor: "#f6f6fb", brows: "#f6f6fb", stache: "#f2f2f8", walrus: true, glasses: true, lens: "rgba(255,255,255,.16)", ears: true, age: 1,
  pants: "#4a4f66", shoe: "#3a2a1c",
};

export type PfpOpts = { question?: boolean; mood?: Pose["mood"]; rays?: boolean; arms?: Pose["arms"]; armK?: number };

// 4-point sparkle (centre x,y; radius r)
const sparkle = (c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, rot = 0) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = (Math.PI / 4) * i, rr = i % 2 === 0 ? r : r * 0.26; c.lineTo(Math.cos(a - Math.PI / 2) * rr, Math.sin(a - Math.PI / 2) * rr); }
  c.closePath(); c.fill(); c.restore();
};

// Hand-built chunky "?" (hook + stem + dot) so it needs no font. (x,y) = centre, h = height, rot in radians.
const questionMark = (c: CanvasRenderingContext2D, x: number, y: number, h: number, rot: number) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = "round"; c.lineJoin = "round";
  const hook = () => { c.beginPath(); c.arc(0, -0.2 * h, 0.255 * h, Math.PI * 0.98, Math.PI * 2.42); c.quadraticCurveTo(0.1 * h, 0.1 * h, 0, 0.115 * h); c.lineTo(0, 0.17 * h); };
  const dot = (r: number) => { c.beginPath(); c.arc(0, 0.385 * h, r, 0, 7); };
  const w = 0.2 * h, ol = 0.05 * h;
  c.shadowColor = "rgba(255,190,40,.75)"; c.shadowBlur = 0.16 * h; // glow
  c.strokeStyle = INK; c.lineWidth = w + ol * 2; hook(); c.stroke(); c.fillStyle = INK; dot(0.1 * h + ol); c.fill();
  c.shadowBlur = 0;
  const g = c.createLinearGradient(0, -0.46 * h, 0, 0.48 * h); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.45, "#ffc93a"); g.addColorStop(1, "#ff8f1f");
  c.strokeStyle = g; c.lineWidth = w; hook(); c.stroke(); c.fillStyle = g; dot(0.1 * h); c.fill();
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = w * 0.2; c.beginPath(); c.arc(0, -0.2 * h, 0.255 * h, Math.PI * 1.02, Math.PI * 1.5); c.stroke(); // shine
  c.restore();
};

export function drawGrandpaPfp(ctx: CanvasRenderingContext2D, size = 1080, opts: PfpOpts = {}) {
  const { question = true, mood = "joy", rays = true, arms = "shrug", armK = 1 } = opts;
  ctx.save(); ctx.scale(size / 1080, size / 1080);
  const CX = 540, CY = 540;
  // ---- background: deep indigo night, warm halo behind the head, retro sunburst ----
  const bg = ctx.createRadialGradient(CX, 560, 40, CX, CY, 780);
  bg.addColorStop(0, "#5446d6"); bg.addColorStop(0.5, "#30279a"); bg.addColorStop(1, "#0f0b40");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1080);
  if (rays) {
    ctx.save(); ctx.translate(CX, 600); const n = 18; ctx.fillStyle = "rgba(255,255,255,.055)";
    for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1000, a, a + Math.PI / n); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  const halo = ctx.createRadialGradient(CX, 590, 120, CX, 590, 520); halo.addColorStop(0, "rgba(255,206,92,.55)"); halo.addColorStop(0.6, "rgba(255,170,60,.16)"); halo.addColorStop(1, "rgba(255,170,60,0)");
  ctx.fillStyle = halo; ctx.fillRect(0, 0, 1080, 1080);
  // sparkles (all inside the circle crop)
  const sp: [number, number, number, string, number][] = [[150, 360, 34, "#ffe27a", 0], [196, 245, 18, "#fff", 0.2], [930, 400, 30, "#fff", 0.1], [880, 250, 16, "#ffe27a", 0], [160, 720, 22, "#fff", 0.15], [925, 700, 26, "#ffe27a", 0], [300, 150, 16, "#fff", 0]];
  for (const [x, y, r, f, rot] of sp) sparkle(ctx, x, y, r, f, rot);

  // ---- the puppet: tall canvas so the torso runs off the bottom of the circle (no legs showing) ----
  const HR = 255, Wp = Math.round(HR / 0.275), Hp = Math.round(Wp * 2.1);
  const cv = document.createElement("canvas"); cv.width = Wp; cv.height = Hp;
  const pc = cv.getContext("2d")!;
  drawPuppet(pc, Wp, Hp, grandpa, { t: 0, mood, arms, armK });
  const headY = 0.47 * Hp - 0.1375 * Wp; // head centre inside the puppet canvas
  const hxT = CX, hyT = question ? 612 : 566; // where the head centre lands on the avatar (higher when there is no "?" above it)
  ctx.save(); ctx.shadowColor = "rgba(5,3,40,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
  ctx.drawImage(cv, hxT - Wp / 2, hyT - headY);
  ctx.restore();

  // ---- "what if?" mark ----
  if (question) questionMark(ctx, CX + 6, 196, 250, 0.1);
  ctx.restore();
}
