// 2D stick-figure puppet v3: thick bean body, thin sticks, shading, physics-driven transforms, nervous acting.
export type Look = {
  skin: string; body: string; outfit?: "suit" | "leather" | "blazer" | "hoodie" | "shirt" | "uniform" | "cardigan" | "armor" | "robe"; tie?: string; shirt?: string;
  hair?: "none" | "short" | "bob" | "swept" | "grey" | "elder" | "curls" | "long"; hairColor?: string; glasses?: boolean; badge?: string; hat?: string; shoe?: string;
  // v5 (history pack): cap = peaked officer cap colour, patch = black eyepatch on the screen-right eye, stache = small moustache colour,
  // pants = thick trousers colour (omit for the classic thin stick legs), collar = uniform collar-tab / shoulder-board colour
  cap?: string; patch?: boolean; stache?: string; pants?: string; collar?: string;
  // v6 (grandpa avatar): hair "elder" = bald crown + fluffy side tufts + a few strands | brows = bushy eyebrow colour | walrus = big drooping moustache (uses stache colour)
  // age 0..1 = forehead lines, smile lines, rosy cheeks | ears = small ears | bow = bow-tie colour | outfit "cardigan" = knit V-neck over a collared shirt (shirt colour), buttons, pockets
  brows?: string; walrus?: boolean; age?: number; ears?: boolean; bow?: string; lens?: string /* glasses lens tint (default light blue .28) */;
  // v7 (ancient world): beard colour | diadem = royal ribbon band + tails | tiara = thin gold band + jewel | helmet = bronze helmet colour (+ crest = horsehair crest colour)
  // cape = cloak behind the body | skirt + skirtLen 0..1 = tunic / gown over the legs (0.35 = knee tunic, 1 = to the ankles) | belly 0..1 = pregnant bump
  // outfit "armor" = linen cuirass (shoulder flaps, belt, pteruges strips; collar = strip colour) | "robe" = draped himation with a diagonal fold (shirt = fold colour)
  // hair "curls" = a mop of curls with a raised front lock | "long" = centre-parted hair falling to the shoulders
  beard?: string; diadem?: string; tiara?: string; helmet?: string; crest?: string; cape?: string; skirt?: string; skirtLen?: number; belly?: number;
};
export type Arms = "down" | "up" | "hold" | "point" | "head" | "chest" | "box" | "shrug";
export type Pose = {
  t: number; walk?: number /* phase radians */; speed?: number /* 0..1 stride amplitude */; mood?: "grin" | "smile" | "shock" | "deadpan" | "worry" | "angry" | "laugh" | "gulp" | "joy" /* v6: happy ^ ^ eyes + soft smile */;
  arms?: Arms; armK?: number; armR?: [number, number]; armL?: [number, number]; armRK?: number; armLK?: number; /* IK hand targets in puppet-height units: x from body centre (screen right +), y from feet up */ nerv?: number; sweat?: number; squash?: number; tilt?: number; lookX?: number; flip?: boolean; hunch?: number; air?: number;
  // v5: burn 0..1 = charred trousers + soot + frizzed hair + smoke wisps | ring 0..1 = ringing-ears arcs | dazed 0..1 = spiral eyes
  // kick 0..1 = one foot swings sideways and lifts (kickDir -1 = screen-left foot, +1 = screen-right foot)
  burn?: number; ring?: number; dazed?: number; kick?: number; kickDir?: number;
  // v7: lids 0..1 = eyelids closing (1 = shut) | lookY = pupils up (-) / down (+) | flush 0..1 = fever-red face | front = arms drawn IN FRONT of the torso (hands on belly / chest)
  lids?: number; lookY?: number; flush?: number; front?: boolean;
};
export const INK = "#0b0d1a";
const sh = (c: CanvasRenderingContext2D, color: string, f: () => void) => { c.save(); f(); c.restore(); };
export function drawPuppet(c: CanvasRenderingContext2D, W: number, H: number, look: Look, p: Pose) {
  c.clearRect(0, 0, W, H); c.save();
  const S = W / 400, cx = W / 2, feetY = H * 0.983, nerv = p.nerv ?? 0;
  const sq = p.squash ?? 0, tilt = p.tilt ?? 0;
  if (p.flip) { c.translate(W, 0); c.scale(-1, 1); }
  // shiver: whole-body jitter
  const jx = nerv > 0.5 ? Math.sin(p.t * 2.9) * 1.6 * S * (nerv - 0.5) * 2 : 0, jy = 0;
  c.translate(cx + jx, feetY + jy); c.rotate(tilt); c.scale(1 - sq * 0.55, 1 + sq); c.translate(-cx, -feetY);
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
  const w = p.walk, amp = p.speed ?? 0, moving = w !== undefined && amp > 0;
  const breath = Math.sin(p.t * 0.12) * 0.012, hunch = p.hunch ?? 0;
  const bodyTopBase = H * 0.47, bodyH = H * 0.27 * (1 + breath), bodyW = W * 0.48;
  const bob = moving ? Math.abs(Math.sin(w!)) * 9 * S * amp : 0;
  const bodyTop = bodyTopBase - bob + hunch * 8 * S;
  const shoe = look.shoe ?? INK;
  if (look.cape) { // cloak hanging from the shoulders behind the body (sways with the walk)
    const sway = (moving ? Math.sin(w!) * 10 * S * amp : 0) + Math.sin(p.t * 0.1) * 3 * S, cb = Math.min(feetY - 70 * S, bodyTop + bodyH + 150 * S);
    c.fillStyle = look.cape; c.lineWidth = 8 * S; c.beginPath(); c.moveTo(cx - bodyW * 0.5, bodyTop + 18 * S); c.quadraticCurveTo(cx - bodyW * 0.72, bodyTop + bodyH, cx - bodyW * 0.68 + sway, cb);
    c.quadraticCurveTo(cx + sway, cb + 16 * S, cx + bodyW * 0.68 + sway, cb); c.quadraticCurveTo(cx + bodyW * 0.72, bodyTop + bodyH, cx + bodyW * 0.5, bodyTop + 18 * S); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.22)"; c.lineWidth = 4 * S; for (const k of [-0.42, -0.14, 0.14, 0.42]) { c.beginPath(); c.moveTo(cx + k * bodyW, bodyTop + bodyH * 0.6); c.lineTo(cx + k * bodyW * 1.25 + sway, cb - 8 * S); c.stroke(); } c.strokeStyle = INK;
  }
  // legs
  const burn = p.burn ?? 0, kk = p.kick ?? 0, kd = p.kickDir ?? -1;
  for (const s of [-1, 1]) {
    const ph = moving ? Math.sin(w! + (s > 0 ? Math.PI : 0)) : 0, lift = moving ? Math.max(0, Math.cos(w! + (s > 0 ? Math.PI : 0))) : 0;
    let sw = moving ? ph * 44 * S * amp : s * 12 * S + (p.air ? s * 14 * S : 0);
    const x0 = cx + s * 24 * S, y0 = bodyTop + bodyH - 8 * S; let fy = feetY - 12 * S - (moving ? lift * 14 * S * amp : 0) - (p.air ?? 0) * 18 * S;
    if (kk && s === kd) { sw += kd * kk * 56 * S; fy -= kk * 10 * S; } // kick: foot swings sideways and lifts
    const leg = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + sw * 0.2, (y0 + fy) / 2, x0 + sw, fy); };
    if (look.pants) { // thick trousers (+ charred patches, torn knees when burnt)
      const pw = 17 * S; c.strokeStyle = INK; c.lineWidth = pw + 7 * S; leg(); c.stroke(); c.strokeStyle = look.pants; c.lineWidth = pw; leg(); c.stroke();
      if (burn > 0) {
        c.save(); c.globalAlpha = Math.min(1, burn * 1.3); c.strokeStyle = "#1c1410"; c.lineWidth = pw * 0.92; c.setLineDash([17 * S, 12 * S]); c.lineDashOffset = s * 9 * S; leg(); c.stroke(); c.setLineDash([]);
        for (const u of [0.42, 0.7]) { const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * (x0 + sw * 0.2) + u * u * (x0 + sw), by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * ((y0 + fy) / 2) + u * u * fy; c.fillStyle = look.skin; c.strokeStyle = "#1c1410"; c.lineWidth = 3 * S; c.beginPath(); c.ellipse(bx, by, 6.5 * S, 8.5 * S, 0.4 * s, 0, 7); c.fill(); c.stroke(); }
        c.restore();
      }
      c.strokeStyle = INK;
    } else { c.lineWidth = 10 * S; leg(); c.stroke(); }
    c.fillStyle = shoe; c.lineWidth = 5 * S; c.beginPath(); c.ellipse(x0 + sw + 10 * S, fy + 6 * S, look.pants ? 24 * S : 21 * S, look.pants ? 12 * S : 10 * S, 0, 0, 7); c.fill(); c.stroke();
  }
  if (burn > 0.2) { // smoke wisps rising off the legs
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const u = (p.t * 0.045 + k / 3 + (s > 0 ? 0.17 : 0)) % 1, bx = cx + s * 24 * S + Math.sin(p.t * 0.2 + k * 2 + s) * 7 * S, by = feetY - 30 * S - u * 120 * S; c.globalAlpha = (1 - u) * 0.6 * burn; c.fillStyle = "#4a4a52"; c.beginPath(); c.arc(bx, by, (7 + u * 14) * S, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  if (look.skirt) { // tunic / gown: flared from the hips, hem swings with the walk
    const len = look.skirtLen ?? 0.4, top = bodyTop + bodyH * 0.72, hem = top + (feetY - 20 * S - top) * len, sway = moving ? Math.sin(w!) * 9 * S * amp : 0, hw = bodyW * (0.42 + 0.22 * len);
    c.fillStyle = look.skirt; c.lineWidth = 8 * S; c.beginPath(); c.moveTo(cx - bodyW * 0.44, top); c.lineTo(cx - hw + sway, hem); c.quadraticCurveTo(cx + sway, hem + 12 * S, cx + hw + sway, hem); c.lineTo(cx + bodyW * 0.44, top); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = 4 * S; for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(cx + k * bodyW * 0.36, top + 10 * S); c.lineTo(cx + k * hw * 0.92 + sway, hem - 4 * S); c.stroke(); } c.strokeStyle = INK;
  }
  // arms
  const mode = p.arms ?? "down", ak = p.armK ?? 1; const hands: [number, number, number, number, number, number][] = [];
  const hr = W * 0.275;
  const hyBase = bodyTop - hr * 0.5, hxBase = cx + hunch * 14 * S;
  const hyHead = hyBase + Math.sin(p.t * 0.12) * 1.5 * S + (moving ? Math.sin((w ?? 0) * 2) * 3 * S * amp : 0);
  { // hair and ribbons that hang BEHIND the shoulders (drawn before arms + torso so the body covers them)
    const hx = hxBase, hy = hyHead;
    if (look.hair === "long") { c.fillStyle = look.hairColor ?? "#2a1a12"; c.strokeStyle = INK; c.lineWidth = 9 * S; c.beginPath(); c.moveTo(hx - hr * 1.02, hy - hr * 0.1); c.arc(hx, hy - hr * 0.08, hr * 1.04, Math.PI, Math.PI * 2); c.quadraticCurveTo(hx + hr * 1.16, hy + hr * 0.9, hx + hr * 1.02, hy + hr * 1.62); c.quadraticCurveTo(hx, hy + hr * 1.78, hx - hr * 1.02, hy + hr * 1.62); c.quadraticCurveTo(hx - hr * 1.16, hy + hr * 0.9, hx - hr * 1.02, hy - hr * 0.1); c.closePath(); c.fill(); c.stroke(); }
    if (look.diadem) { c.fillStyle = look.diadem; c.strokeStyle = INK; c.lineWidth = 4 * S; for (const s of [-1, 1]) { const sw = Math.sin(p.t * 0.13 + s * 1.3) * 5 * S + (moving ? Math.sin(w!) * 6 * S * amp : 0), x0 = hx + s * hr * 0.78, y0 = hy + hr * 0.35; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * hr * 0.36 + sw, y0 + hr * 0.55, x0 + s * hr * 0.32 + sw, y0 + hr * 1.05); c.lineTo(x0 + s * hr * 0.17 + sw, y0 + hr * 1.0); c.quadraticCurveTo(x0 + s * hr * 0.2 + sw * 0.5, y0 + hr * 0.5, x0 - s * hr * 0.1, y0 + hr * 0.04); c.closePath(); c.fill(); c.stroke(); } }
  }
  for (const s of [-1, 1]) {
    const swing = moving ? Math.sin(w! + (s > 0 ? 0 : Math.PI)) * 30 * S * amp : 0;
    const sx = cx + s * bodyW * 0.46, sy = bodyTop + bodyH * 0.22;
    let ex = sx + s * 38 * S, ey = bodyTop + bodyH * 0.85 + swing * 0.3, bend = 12 * S;
    const tremble = nerv ? Math.sin(p.t * 3.1 + s) * 5 * S * nerv : 0;
    const target = (tx: number, ty: number) => { ex = ex + (tx - ex) * ak; ey = ey + (ty - ey) * ak; };
    if (mode === "up") target(sx + s * 20 * S, sy - 118 * S);
    if (mode === "head") { target(hxBase + s * hr * 0.98, hyBase + hr * 0.05); bend = 40 * S; }
    if (mode === "chest") target(cx + s * 14 * S, bodyTop + bodyH * 0.38);
    if (mode === "hold") target(cx + s * 30 * S, bodyTop + bodyH * 0.5);
    if (mode === "box") target(cx + s * 52 * S, bodyTop + bodyH * 0.6);
    if (mode === "shrug") target(sx + s * 52 * S, sy + 24 * S);
    if (mode === "point" && s > 0) target(sx + 120 * S, sy - 14 * S);
    const ik = s > 0 ? p.armR : p.armL, ikK = s > 0 ? (p.armRK ?? 1) : (p.armLK ?? 1);
    if (ik) { const tx = cx + ik[0] * H, ty = (0.983 - ik[1]) * H; ex = ex + (tx - ex) * ikK; ey = ey + (ty - ey) * ikK; bend = 14 * S; }
    ex += tremble; ey += tremble * 0.6;
    c.lineWidth = 9 * S; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2 + s * bend, (sy + ey) / 2 + 12 * S, ex, ey); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 13 * S, 0, 7); c.fill(); hands.push([sx, sy, (sx + ex) / 2 + s * bend, (sy + ey) / 2 + 12 * S, ex, ey]);
  }
  // torso
  const torso = () => { c.beginPath(); c.moveTo(cx - bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx - bodyW / 2 - 10 * S, bodyTop + bodyH * 0.9, cx, bodyTop + bodyH); c.quadraticCurveTo(cx + bodyW / 2 + 10 * S, bodyTop + bodyH * 0.9, cx + bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx, bodyTop - 16 * S, cx - bodyW / 2, bodyTop + 26 * S); };
  c.lineWidth = 10 * S; c.fillStyle = look.body; torso(); c.fill();
  c.save(); torso(); c.clip();
  const o = look.outfit ?? "shirt"; c.lineWidth = 6 * S;
  if (o === "suit" || o === "blazer") {
    c.fillStyle = look.shirt ?? "#f4f4f4"; c.beginPath(); c.moveTo(cx - 28 * S, bodyTop - 4 * S); c.lineTo(cx + 28 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.64); c.closePath(); c.fill(); c.stroke();
    if (look.tie && o === "suit") { const sway = Math.sin(p.t * 0.2) * 3 * S + (moving ? Math.sin(w!) * 5 * S : 0); c.fillStyle = look.tie; c.beginPath(); c.moveTo(cx, bodyTop + 8 * S); c.lineTo(cx + 14 * S, bodyTop + 34 * S); c.lineTo(cx + sway, bodyTop + bodyH * 0.74); c.lineTo(cx - 14 * S, bodyTop + 34 * S); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx - 40 * S, bodyTop - 6 * S); c.lineTo(cx, bodyTop + bodyH * 0.68); c.lineTo(cx + 40 * S, bodyTop - 6 * S); c.stroke();
    c.fillStyle = INK; for (const k of [0.8, 0.92]) { c.beginPath(); c.arc(cx, bodyTop + bodyH * k, 4.5 * S, 0, 7); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(cx - bodyW * 0.35, bodyTop + bodyH * 0.35, 18 * S, 6 * S); // pocket square
  } else if (o === "leather") {
    c.fillStyle = "#eceef5"; c.beginPath(); c.moveTo(cx - 30 * S, bodyTop - 4 * S); c.lineTo(cx + 30 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.58); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#3a3d4a";
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 44 * S, bodyTop - 8 * S); c.lineTo(cx + s * 7 * S, bodyTop + 22 * S); c.lineTo(cx + s * 11 * S, bodyTop + bodyH + 6); c.lineTo(cx + s * bodyW, bodyTop + bodyH); c.closePath(); c.fill(); c.stroke(); }
    c.strokeStyle = "#9aa0b8"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx - 12 * S, bodyTop + bodyH * 0.95); c.moveTo(cx + 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx + 12 * S, bodyTop + bodyH * 0.95); c.stroke();
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(cx - bodyW * 0.3, bodyTop + bodyH * 0.3, 10 * S, 28 * S, 0.3, 0, 7); c.fill(); // leather shine
  } else if (o === "hoodie") {
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(cx, bodyTop + 6 * S, 46 * S, 18 * S, 0, 0, 7); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 12 * S, bodyTop + 16 * S); c.lineTo(cx - 12 * S, bodyTop + 70 * S); c.moveTo(cx + 12 * S, bodyTop + 16 * S); c.lineTo(cx + 12 * S, bodyTop + 70 * S); c.stroke();
  } else if (o === "uniform") { // field tunic: stand-up collar with tabs, buttons, chest pockets, belt + buckle (no insignia)
    c.fillStyle = look.shirt ?? "#d9d4c0"; c.beginPath(); c.moveTo(cx - 24 * S, bodyTop - 4 * S); c.lineTo(cx + 24 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.34); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(0,0,0,.20)"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 4 * S, bodyTop + bodyH * 0.3); c.lineTo(cx + s * 40 * S, bodyTop - 8 * S); c.lineTo(cx + s * 30 * S, bodyTop + 24 * S); c.closePath(); c.fill(); }
    c.fillStyle = "#e4c35a"; for (const k of [0.42, 0.58, 0.74]) { c.beginPath(); c.arc(cx, bodyTop + bodyH * k, 4.2 * S, 0, 7); c.fill(); }
    c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 4 * S; for (const s of [-1, 1]) c.strokeRect(cx + s * 38 * S - 14 * S, bodyTop + bodyH * 0.36, 28 * S, 24 * S);
    c.fillStyle = "#2a1c12"; c.fillRect(cx - bodyW, bodyTop + bodyH * 0.8, bodyW * 2, 12 * S); c.fillStyle = "#d9b64a"; c.strokeStyle = INK; c.lineWidth = 3 * S; c.fillRect(cx - 10 * S, bodyTop + bodyH * 0.8 - 1 * S, 20 * S, 14 * S); c.strokeRect(cx - 10 * S, bodyTop + bodyH * 0.8 - 1 * S, 20 * S, 14 * S);
    c.fillStyle = look.collar ?? "#9c2b2b"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 30 * S, bodyTop + 2 * S); c.lineTo(cx + s * 42 * S, bodyTop + 8 * S); c.lineTo(cx + s * 30 * S, bodyTop + 16 * S); c.lineTo(cx + s * 22 * S, bodyTop + 8 * S); c.closePath(); c.fill(); c.stroke(); }
  } else if (o === "cardigan") { // knit cardigan: collared shirt in the V, front band with buttons, two pockets, rib lines, optional bow tie (sizes in S units so it also works on a tall bust canvas)
    const vTip = bodyTop + Math.min(bodyH * 0.78, 118 * S), shirtC = look.shirt ?? "#f3ead2";
    c.fillStyle = shirtC; c.beginPath(); c.moveTo(cx - 44 * S, bodyTop - 6 * S); c.lineTo(cx + 44 * S, bodyTop - 6 * S); c.lineTo(cx, vTip); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = shirtC; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 6 * S, bodyTop + 52 * S); c.lineTo(cx + s * 40 * S, bodyTop + 34 * S); c.lineTo(cx + s * 30 * S, bodyTop + 74 * S); c.closePath(); c.fill(); c.stroke(); } // shirt collar points
    c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 3 * S; for (let k = -7; k <= 7; k++) { if (Math.abs(k) < 2) continue; c.beginPath(); c.moveTo(cx + k * 15 * S, bodyTop + 84 * S); c.lineTo(cx + k * 15 * S, bodyTop + bodyH); c.stroke(); } // knit ribs
    c.strokeStyle = INK; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(cx - 44 * S, bodyTop - 6 * S); c.lineTo(cx, vTip); c.lineTo(cx + 44 * S, bodyTop - 6 * S); c.stroke(); // cardigan V edge
    c.beginPath(); c.moveTo(cx, vTip); c.lineTo(cx, bodyTop + bodyH + 20 * S); c.stroke(); // front opening
    c.fillStyle = INK; for (let y = vTip + 12 * S; y < bodyTop + bodyH - 8 * S; y += 34 * S) { c.beginPath(); c.arc(cx + 11 * S, y, 5.5 * S, 0, 7); c.fill(); }
    if (bodyH < 140 * S) { c.fillStyle = "rgba(0,0,0,.14)"; c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 4 * S; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(cx + s * 58 * S - 22 * S, bodyTop + bodyH * 0.58, 44 * S, 38 * S, 7 * S); c.fill(); c.stroke(); } }
    if (look.bow) { c.fillStyle = look.bow; c.strokeStyle = INK; c.lineWidth = 4 * S; const by = bodyTop + 66 * S; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, by); c.lineTo(cx + s * 36 * S, by - 18 * S); c.lineTo(cx + s * 36 * S, by + 18 * S); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.roundRect(cx - 9 * S, by - 11 * S, 18 * S, 22 * S, 5 * S); c.fill(); c.stroke(); }
  } else if (o === "armor") { // linen / bronze cuirass: shoulder flaps, chest line, belt
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(cx - bodyW * 0.18, bodyTop + bodyH * 0.36, bodyW * 0.16, bodyH * 0.2, 0.2, 0, 7); c.fill();
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop + 30 * S); c.lineTo(cx, bodyTop + bodyH * 0.78); c.stroke(); c.beginPath(); c.moveTo(cx - bodyW * 0.36, bodyTop + bodyH * 0.5); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.6, cx + bodyW * 0.36, bodyTop + bodyH * 0.5); c.stroke();
    c.fillStyle = look.shirt ?? "#e9dcb8"; c.strokeStyle = INK; c.lineWidth = 5 * S; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(cx + s * bodyW * 0.3 - 34 * S, bodyTop - 4 * S, 68 * S, 44 * S, 10 * S); c.fill(); c.stroke(); }
    c.fillStyle = look.collar ?? "#8a5a2a"; c.fillRect(cx - bodyW, bodyTop + bodyH * 0.76, bodyW * 2, 13 * S); c.strokeRect(cx - bodyW, bodyTop + bodyH * 0.76, bodyW * 2, 13 * S);
  } else if (o === "robe") { // draped himation: diagonal fold from the left shoulder to the right hip
    c.fillStyle = look.shirt ?? "rgba(255,255,255,.35)"; c.strokeStyle = INK; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(cx - bodyW * 0.55, bodyTop + 6 * S); c.lineTo(cx - bodyW * 0.2, bodyTop - 10 * S); c.lineTo(cx + bodyW * 0.6, bodyTop + bodyH * 0.72); c.lineTo(cx + bodyW * 0.6, bodyTop + bodyH * 1.1); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = 4 * S; for (const k of [0.25, 0.5]) { c.beginPath(); c.moveTo(cx - bodyW * (0.45 - k * 0.6), bodyTop + 10 * S); c.lineTo(cx + bodyW * (0.5 - k * 0.2), bodyTop + bodyH * (0.72 + k * 0.2)); c.stroke(); } c.strokeStyle = INK;
  } else { c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(cx - 34 * S, bodyTop + 44 * S, 14 * S, 42 * S, 0.2, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 20 * S, bodyTop + bodyH * 0.8); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.68, cx + 24 * S, bodyTop + bodyH * 0.8); c.stroke(); }
  // form shading (right side darker, bottom darker)
  const g = c.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,20,.34)"); c.fillStyle = g; c.fillRect(cx - bodyW, bodyTop - 20, bodyW * 2, bodyH + 40);
  c.restore();
  c.lineWidth = 10 * S; torso(); c.stroke();
  if (o === "armor") { c.fillStyle = look.collar ?? "#8a5a2a"; c.strokeStyle = INK; c.lineWidth = 4 * S; const n = 7, wd = bodyW * 0.72 / n, sw = moving ? Math.sin(w!) * 4 * S * amp : 0; for (let i = 0; i < n; i++) { const x = cx - bodyW * 0.36 + i * wd, ln = 34 * S - Math.abs(i - (n - 1) / 2) * 3 * S; c.beginPath(); c.roundRect(x + 1 * S + sw, bodyTop + bodyH * 0.86, wd - 2 * S, ln, 3 * S); c.fill(); c.stroke(); } }
  if ((look.belly ?? 0) > 0) { const b = look.belly!; c.fillStyle = look.body; c.strokeStyle = INK; c.lineWidth = 7 * S; c.beginPath(); c.ellipse(cx, bodyTop + bodyH * 0.7, bodyW * (0.32 + 0.08 * b), bodyH * (0.24 + 0.08 * b), 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(cx - bodyW * 0.1, bodyTop + bodyH * 0.62, bodyW * 0.12, bodyH * 0.08, -0.4, 0, 7); c.fill(); }
  if (p.front) for (const [sx, sy, qx, qy, ex, ey] of hands) { c.strokeStyle = INK; c.lineWidth = 9 * S; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(qx, qy, ex, ey); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 13 * S, 0, 7); c.fill(); }
  if (o === "uniform") { c.fillStyle = look.collar ?? "#9c2b2b"; c.strokeStyle = INK; c.lineWidth = 3.5 * S; for (const s of [-1, 1]) { const bx = cx + s * bodyW * 0.4 - 15 * S, by = bodyTop + 14 * S; c.fillRect(bx, by, 30 * S, 10 * S); c.strokeRect(bx, by, 30 * S, 10 * S); } } // shoulder boards
  if (look.badge) { const sw = Math.sin(p.t * 0.15) * 2 * S + (moving ? Math.sin(w!) * 4 * S : 0); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 4 * S; c.fillRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.strokeRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.fillStyle = look.badge; c.fillRect(cx + 26 * S + sw, bodyTop + bodyH * 0.42 + 4 * S, 28 * S, 11 * S); c.fillStyle = "#99a"; c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 22 * S, 24 * S, 4 * S); c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 31 * S, 16 * S, 4 * S); }
  // head
  const hy = hyHead, hx = hxBase;
  const hc = look.hairColor ?? "#2a1a12", hair = look.hair ?? "none";
  c.lineWidth = 11 * S;
  if (hair === "bob") { c.fillStyle = hc; c.beginPath(); c.ellipse(hx, hy + hr * 0.18, hr * 1.05, hr * 1.12, 0, 0, 7); c.fill(); c.stroke(); }
  if (look.ears) { c.lineWidth = 7 * S; c.fillStyle = look.skin; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * hr * 1.0, hy + hr * 0.2, 20 * S, 31 * S, 0, 0, 7); c.fill(); c.stroke(); c.lineWidth = 3.5 * S; c.beginPath(); c.arc(hx + s * hr * 1.03, hy + hr * 0.2, 9 * S, s > 0 ? -1.2 : Math.PI - 1.2, s > 0 ? 1.2 : Math.PI + 1.2); c.stroke(); c.lineWidth = 7 * S; } }
  if (hair === "elder") { c.lineWidth = 6 * S; c.fillStyle = hc; for (const s of [-1, 1]) for (const [oy, ox, rr] of [[-0.5, 0.9, 0.2], [-0.27, 0.99, 0.23], [-0.03, 1.0, 0.2]]) { c.beginPath(); c.arc(hx + s * hr * ox, hy + hr * oy, hr * rr, 0, 7); c.fill(); c.stroke(); } }
  c.fillStyle = look.skin; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.clip();
  const hg = c.createRadialGradient(hx - hr * 0.35, hy - hr * 0.35, hr * 0.1, hx, hy, hr * 1.1); hg.addColorStop(0, "rgba(255,255,255,.28)"); hg.addColorStop(0.6, "rgba(0,0,0,0)"); hg.addColorStop(1, "rgba(60,20,0,.25)"); c.fillStyle = hg; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
  if (nerv > 0.2 || p.mood === "shock" || p.mood === "worry") { c.fillStyle = `rgba(255,90,90,${0.18 + nerv * 0.2})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * hr * 0.55, hy + hr * 0.3, hr * 0.2, hr * 0.12, 0, 0, 7); c.fill(); } }
  if ((p.burn ?? 0) > 0) { c.fillStyle = `rgba(28,18,10,${0.5 * Math.min(1, p.burn!)})`; for (const [ox, oy, rx, ry] of [[-0.42, -0.22, 0.36, 0.3], [0.48, 0.12, 0.32, 0.26], [0.0, 0.52, 0.44, 0.2], [-0.1, -0.62, 0.5, 0.18]]) { c.beginPath(); c.ellipse(hx + ox * hr, hy + oy * hr, rx * hr, ry * hr, 0.3, 0, 7); c.fill(); } } // soot
  if ((p.flush ?? 0) > 0) { const fl = Math.min(1, p.flush!), fg = c.createRadialGradient(hx, hy - hr * 0.2, hr * 0.1, hx, hy, hr * 1.05); fg.addColorStop(0, `rgba(255,70,40,${0.42 * fl})`); fg.addColorStop(1, `rgba(220,30,30,${0.2 * fl})`); c.fillStyle = fg; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2); c.fillStyle = `rgba(255,40,40,${0.35 * fl})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * hr * 0.6, hy + hr * 0.32, hr * 0.22, hr * 0.13, 0, 0, 7); c.fill(); } }
  if ((look.age ?? 0) > 0) { // old-age skin detail (inside the head clip, under eyes/moustache): rosy cheeks, forehead lines, smile lines
    const ag = look.age!, ey = hy + hr * 0.03; c.save(); c.lineCap = "round";
    c.fillStyle = `rgba(255,105,95,${0.3 * ag})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * hr * 0.7, hy + hr * 0.2, hr * 0.17, hr * 0.11, 0, 0, 7); c.fill(); }
    c.strokeStyle = `rgba(110,55,25,${0.6 * ag})`; c.lineWidth = 3.8 * S;
    for (const [dy, hw] of [[-0.6, 0.42], [-0.74, 0.3]]) { c.beginPath(); c.moveTo(hx - hw * hr, hy + dy * hr + 4 * S); c.quadraticCurveTo(hx, hy + dy * hr - 8 * S, hx + hw * hr, hy + dy * hr + 4 * S); c.stroke(); }
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx + s * 56 * S, hy + hr * 0.5); c.quadraticCurveTo(hx + s * 74 * S, hy + hr * 0.66, hx + s * 62 * S, hy + hr * 0.86); c.stroke(); }
    c.restore();
  }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 11 * S; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.stroke();
  if (hair === "elder") { // a shine on the bald scalp
    c.save();
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(hx - hr * 0.36, hy - hr * 0.68, hr * 0.2, hr * 0.075, -0.55, 0, 7); c.fill(); c.restore();
  }
  if (hair !== "none" && hair !== "bob" && hair !== "elder" && hair !== "curls" && hair !== "long") {
    c.fillStyle = hair === "grey" ? "#a9aab4" : hc; c.lineWidth = 8 * S; c.beginPath(); c.arc(hx, hy, hr - 4 * S, Math.PI * 1.04, Math.PI * 1.96);
    if (hair === "swept") c.quadraticCurveTo(hx + hr * 0.35, hy - hr * 0.7, hx - hr * 0.95, hy - hr * 0.18); else c.quadraticCurveTo(hx, hy - hr * 0.3, hx - hr * 0.95, hy - hr * 0.3);
    c.fill(); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 4 * S; c.beginPath(); c.arc(hx, hy, hr * 0.78, Math.PI * 1.2, Math.PI * 1.45); c.stroke(); c.strokeStyle = INK;
  }
  if (hair === "curls") { // ring of curls over the crown + a raised front lock (anastole)
    const curls: [number, number, number][] = []; for (let k = 0; k <= 8; k++) { const a = Math.PI * (1.06 + 0.88 * k / 8); curls.push([hx + Math.cos(a) * hr * 0.9, hy + Math.sin(a) * hr * 0.9, hr * (k === 0 || k === 8 ? 0.17 : 0.21)]); }
    curls.push([hx - hr * 0.42, hy - hr * 0.62, hr * 0.2], [hx + hr * 0.4, hy - hr * 0.64, hr * 0.2], [hx - hr * 0.1, hy - hr * 1.02, hr * 0.2], [hx + hr * 0.16, hy - hr * 1.06, hr * 0.19]);
    c.fillStyle = hc; c.strokeStyle = INK; c.lineWidth = 6 * S; for (const [x, y, r] of curls) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(hx, hy - hr * 0.1, hr * 0.86, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(hx, hy - hr * 0.5, hx - hr * 0.82, hy - hr * 0.33); c.fill();
    for (const [x, y, r] of curls) { c.beginPath(); c.arc(x, y, r - 3.5 * S, 0, 7); c.fill(); }
    c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 3.5 * S; for (const [x, y, r] of curls) { c.beginPath(); c.arc(x, y, r * 0.5, 0.4, 3.4); c.stroke(); }
    c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 4 * S; c.beginPath(); c.arc(hx, hy, hr * 0.8, Math.PI * 1.22, Math.PI * 1.42); c.stroke(); c.strokeStyle = INK;
  }
  if (hair === "long") { c.fillStyle = hc; c.strokeStyle = INK; c.lineWidth = 7 * S; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx, hy - hr * 1.0); c.quadraticCurveTo(hx + s * hr * 0.85, hy - hr * 0.98, hx + s * hr * 0.98, hy - hr * 0.05); c.quadraticCurveTo(hx + s * hr * 0.7, hy - hr * 0.62, hx + s * hr * 0.06, hy - hr * 0.7); c.closePath(); c.fill(); c.stroke(); } c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 4 * S; c.beginPath(); c.arc(hx, hy, hr * 0.8, Math.PI * 1.2, Math.PI * 1.4); c.stroke(); c.strokeStyle = INK; }
  if (hair === "bob") { c.fillStyle = hc; c.lineWidth = 7 * S; c.beginPath(); c.arc(hx, hy - hr * 0.1, hr * 0.85, Math.PI * 1.03, Math.PI * 1.97); c.quadraticCurveTo(hx, hy - hr * 0.4, hx - hr * 0.82, hy - hr * 0.1); c.fill(); }
  if ((p.burn ?? 0) > 0.3 && hair !== "none") { c.strokeStyle = hair === "grey" ? "#a9aab4" : hc; c.lineWidth = 7 * S; for (let k = 0; k < 11; k++) { const a = -Math.PI * (0.06 + 0.88 * k / 10), l = (1.18 + 0.2 * Math.sin(k * 3.1 + p.t * 0.3)) * hr; c.beginPath(); c.moveTo(hx + Math.cos(a) * hr * 0.9, hy + Math.sin(a) * hr * 0.9); c.lineTo(hx + Math.cos(a) * l, hy + Math.sin(a) * l); c.stroke(); } c.strokeStyle = INK; } // frizzed hair
  // face
  c.lineWidth = 6 * S; c.strokeStyle = INK; const m = p.mood ?? "smile";
  const blink = (p.t % 100) > 96, eyeY = hy + hr * 0.03, ex0 = hx - hr * 0.38, ex1 = hx + hr * 0.38;
  const dartX = (nerv ? Math.sin(p.t * 0.33) * 6 * S * nerv : 0) + (p.lookX ?? 0) * 7 * S, dartY = (p.lookY ?? 0) * 6 * S, lids = p.lids ?? 0;
  const eye = (ex: number) => {
    if (m === "grin" || m === "laugh" || m === "joy") { c.beginPath(); c.arc(ex, eyeY + 9 * S, 16 * S, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
    if (blink) { c.beginPath(); c.moveTo(ex - 14 * S, eyeY); c.lineTo(ex + 14 * S, eyeY); c.stroke(); return; }
    const r = m === "shock" ? 23 * S : 14.5 * S; c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, eyeY, r, 0, 7); c.fill(); c.stroke();
    if ((p.dazed ?? 0) > 0.3) { c.save(); c.strokeStyle = INK; c.lineWidth = 3 * S; c.beginPath(); for (let a = 0.3; a < 12; a += 0.3) { const rr = a * 1.2 * S, xx = ex + Math.cos(a + p.t * 0.4) * rr, yy = eyeY + Math.sin(a + p.t * 0.4) * rr; a > 0.31 ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); return; } // dazed: spiral eyes
    c.fillStyle = INK; c.beginPath(); c.arc(ex + dartX, eyeY + 1 + dartY, m === "shock" ? 4.5 * S : 5.8 * S, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + dartX - 1.5 * S, eyeY - 1.5 * S + dartY, 1.6 * S, 0, 7); c.fill();
    if (lids > 0) { // eyelid slides down over the eye (skin), ink lid line; lids >= 0.95 = shut
      const ly = eyeY - r + 2 * r * Math.min(1, lids); c.save(); c.beginPath(); c.arc(ex, eyeY, r + 3.2 * S, 0, 7); c.clip(); c.fillStyle = look.skin; c.fillRect(ex - r - 4 * S, eyeY - r - 4 * S, 2 * r + 8 * S, ly - (eyeY - r - 4 * S)); c.restore();
      const hw = lids >= 0.95 ? r : Math.sqrt(Math.max(0, r * r - (ly - eyeY) ** 2)); c.beginPath(); c.moveTo(ex - hw - 2 * S, ly); c.quadraticCurveTo(ex, ly + (lids >= 0.95 ? 5 * S : 2 * S), ex + hw + 2 * S, ly); c.stroke(); }
  };
  eye(ex0); eye(ex1);
  if (look.patch) { c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(ex1 - 14 * S, eyeY - 14 * S); c.lineTo(hx - hr * 0.98, hy - hr * 0.3); c.moveTo(ex1 + 18 * S, eyeY - 8 * S); c.lineTo(hx + hr * 0.99, hy - hr * 0.1); c.stroke(); c.beginPath(); c.ellipse(ex1, eyeY, 22 * S, 20 * S, 0.2, 0, 7); c.fill(); } // eyepatch (screen-right eye)
  c.lineWidth = 6 * S; c.strokeStyle = INK; c.beginPath();
  if (m === "angry") { c.moveTo(ex0 - 20 * S, eyeY - 32 * S); c.lineTo(ex0 + 16 * S, eyeY - 17 * S); c.moveTo(ex1 + 20 * S, eyeY - 32 * S); c.lineTo(ex1 - 16 * S, eyeY - 17 * S); }
  else if (m === "worry" || m === "gulp") { const tw = nerv ? Math.sin(p.t * 0.7) * 3 * S : 0; c.moveTo(ex0 - 16 * S, eyeY - 16 * S + tw); c.lineTo(ex0 + 16 * S, eyeY - 32 * S); c.moveTo(ex1 + 16 * S, eyeY - 16 * S - tw); c.lineTo(ex1 - 16 * S, eyeY - 32 * S); }
  else if (m === "shock") { c.moveTo(ex0 - 16 * S, eyeY - 40 * S); c.lineTo(ex0 + 16 * S, eyeY - 40 * S); c.moveTo(ex1 - 16 * S, eyeY - 40 * S); c.lineTo(ex1 + 16 * S, eyeY - 40 * S); }
  else if (m === "deadpan") { c.moveTo(ex0 - 16 * S, eyeY - 26 * S); c.lineTo(ex0 + 16 * S, eyeY - 22 * S); c.moveTo(ex1 - 16 * S, eyeY - 22 * S); c.lineTo(ex1 + 16 * S, eyeY - 26 * S); }
  c.stroke();
  if (look.brows) { c.fillStyle = look.brows; c.strokeStyle = INK; c.lineWidth = 4 * S; for (const s of [-1, 1]) { const bx = hx + s * hr * 0.38, by = eyeY - 45 * S - (m === "shock" ? 10 * S : 0); c.save(); c.translate(bx, by); c.rotate(s * 0.06); for (const [ox, oy, rr] of [[-18, 2, 9], [-6, -2, 11], [8, -3, 11], [20, 1, 9]]) { c.beginPath(); c.arc(ox * S, oy * S, rr * S, 0, 7); c.fill(); c.stroke(); } c.fillStyle = look.brows; for (const [ox, oy, rr] of [[-18, 2, 9], [-6, -2, 11], [8, -3, 11], [20, 1, 9]]) { c.beginPath(); c.arc(ox * S, oy * S, rr * S - 2 * S, 0, 7); c.fill(); } c.restore(); } c.strokeStyle = INK; }
  if (look.beard) { // full beard around the jaw, leaving the mouth clear
    const myB = hy + hr * 0.46; c.fillStyle = look.beard; c.strokeStyle = INK; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(hx - hr * 0.98, hy + hr * 0.06);
    c.bezierCurveTo(hx - hr * 1.02, hy + hr * 0.8, hx - hr * 0.5, hy + hr * 1.34, hx, hy + hr * 1.36); c.bezierCurveTo(hx + hr * 0.5, hy + hr * 1.34, hx + hr * 1.02, hy + hr * 0.8, hx + hr * 0.98, hy + hr * 0.06);
    c.quadraticCurveTo(hx + hr * 0.7, hy + hr * 0.36, hx + hr * 0.42, myB + 6 * S); c.quadraticCurveTo(hx, myB + 44 * S, hx - hr * 0.42, myB + 6 * S); c.quadraticCurveTo(hx - hr * 0.7, hy + hr * 0.36, hx - hr * 0.98, hy + hr * 0.06); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 3.5 * S; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.18 + 0.64 * k / 6), x = hx + Math.cos(a) * hr * 0.86, y = hy + hr * 0.25 + Math.sin(a) * hr * 0.9; c.beginPath(); c.arc(x, y, 9 * S, a - 1.2, a + 1.2); c.stroke(); } c.strokeStyle = INK; }
  const my = hy + hr * 0.46; c.beginPath();
  if (m === "grin" || m === "laugh") { c.fillStyle = "#fff"; c.roundRect(hx - 34 * S, my - 12 * S, 68 * S, m === "laugh" ? 46 * S : 30 * S, 9 * S); c.fill(); c.stroke(); c.lineWidth = 3 * S; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(hx + i * 13 * S, my - 12 * S); c.lineTo(hx + i * 13 * S, my + 18 * S); c.stroke(); } }
  else if (m === "shock") { c.fillStyle = "#3a1020"; c.ellipse(hx, my + 8 * S, 13 * S, 21 * S, 0, 0, 7); c.fill(); c.stroke(); }
  else if (m === "worry" || m === "gulp") { const wob = nerv ? Math.sin(p.t * 1.9) * 3 * S : 0; c.moveTo(hx - 26 * S, my + 12 * S); c.quadraticCurveTo(hx, my - 6 * S + wob, hx + 26 * S, my + 12 * S); c.stroke(); }
  else if (m === "angry") { c.moveTo(hx - 26 * S, my + 14 * S); c.quadraticCurveTo(hx, my - 8 * S, hx + 26 * S, my + 14 * S); c.stroke(); }
  else if (m === "deadpan") { c.moveTo(hx - 20 * S, my + 4 * S); c.lineTo(hx + 20 * S, my + 4 * S); c.stroke(); }
  else { c.arc(hx, my - 14 * S, 30 * S, 0.35, Math.PI - 0.35); c.stroke(); }
  if (look.stache && look.walrus) { // walrus moustache: one thick shape, drooping tips, a few combed hair lines
    const my0 = hy + hr * 0.36, kx = 0.86; c.fillStyle = look.stache; c.strokeStyle = INK; c.lineWidth = 4.5 * S; c.beginPath(); c.moveTo(hx, my0 - 6 * S);
    const side = (s: number) => { c.bezierCurveTo(hx + s * 22 * kx * S, my0 - 19 * S, hx + s * 56 * kx * S, my0 - 17 * S, hx + s * 74 * kx * S, my0 - 2 * S); c.bezierCurveTo(hx + s * 85 * kx * S, my0 + 7 * S, hx + s * 91 * kx * S, my0 + 24 * S, hx + s * 86 * kx * S, my0 + 42 * S); c.bezierCurveTo(hx + s * 75 * kx * S, my0 + 35 * S, hx + s * 62 * kx * S, my0 + 23 * S, hx + s * 50 * kx * S, my0 + 16 * S); c.bezierCurveTo(hx + s * 34 * kx * S, my0 + 9 * S, hx + s * 14 * kx * S, my0 + 5 * S, hx, my0 + 9 * S); };
    side(1); c.lineTo(hx, my0 + 9 * S); // right half: top edge out to the tip, lower edge back to the centre
    c.bezierCurveTo(hx - 14 * kx * S, my0 + 5 * S, hx - 34 * kx * S, my0 + 9 * S, hx - 50 * kx * S, my0 + 16 * S); c.bezierCurveTo(hx - 62 * kx * S, my0 + 23 * S, hx - 75 * kx * S, my0 + 35 * S, hx - 86 * kx * S, my0 + 42 * S); c.bezierCurveTo(hx - 91 * kx * S, my0 + 24 * S, hx - 85 * kx * S, my0 + 7 * S, hx - 74 * kx * S, my0 - 2 * S); c.bezierCurveTo(hx - 56 * kx * S, my0 - 17 * S, hx - 22 * kx * S, my0 - 19 * S, hx, my0 - 6 * S);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(11,13,26,.26)"; c.lineWidth = 2.6 * S; for (const s of [-1, 1]) for (const [y0, y1] of [[-4, 8], [4, 15], [10, 24]]) { c.beginPath(); c.moveTo(hx + s * 10 * S, my0 + y0 * S); c.quadraticCurveTo(hx + s * 40 * S, my0 + (y0 + y1) / 2 * S + 3 * S, hx + s * (66 + y1 * 0.5) * S, my0 + y1 * S + 8 * S); c.stroke(); }
    c.strokeStyle = INK; }
  if (look.stache && !look.walrus) { c.fillStyle = look.stache; c.strokeStyle = INK; c.lineWidth = 3 * S; c.beginPath(); c.roundRect(hx - 17 * S, hy + hr * 0.25, 34 * S, 11 * S, 5 * S); c.fill(); c.stroke(); }
  if ((p.ring ?? 0) > 0) { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const u = (p.t * 0.07 + k / 3) % 1, a0 = s > 0 ? -0.95 : Math.PI - 0.95; c.globalAlpha = (1 - u) * Math.min(1, p.ring!); const rr = (14 + u * 40) * S; c.strokeStyle = INK; c.lineWidth = 9 * S; c.beginPath(); c.arc(hx + s * hr * 0.95, hy + hr * 0.08, rr, a0, a0 + 1.9); c.stroke(); c.strokeStyle = "#fff6b0"; c.lineWidth = 5 * S; c.beginPath(); c.arc(hx + s * hr * 0.95, hy + hr * 0.08, rr, a0, a0 + 1.9); c.stroke(); } c.globalAlpha = 1; c.strokeStyle = INK; } // ringing ears
  if (look.glasses) { c.lineWidth = 6 * S; c.fillStyle = look.lens ?? "rgba(190,225,255,.28)"; for (const ex of [ex0, ex1]) { c.beginPath(); c.arc(ex, eyeY, 28 * S, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(ex0 + 28 * S, eyeY); c.lineTo(ex1 - 28 * S, eyeY); c.stroke(); }
  // sweat: drops sliding down the face + flung drops
  const sw = p.sweat ?? 0;
  if (sw > 0) {
    c.fillStyle = "#9bdcff"; c.strokeStyle = "#3f8fc4"; c.lineWidth = 3 * S;
    for (let k = 0; k < 3; k++) {
      const u = ((p.t * 0.035 + k / 3) % 1), x = hx + hr * (0.7 + 0.1 * k) * (k % 2 ? -1 : 1), y = hy - hr * 0.6 + u * hr * 1.4, r = (1 - u * 0.5) * 11 * S * sw;
      c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r, y, x, y + r * 0.6); c.quadraticCurveTo(x - r, y, x, y - r * 1.6); c.fill(); c.stroke();
    }
    if (sw > 0.6) for (let k = 0; k < 2; k++) { const u = ((p.t * 0.06 + k * 0.5) % 1), dir = k ? -1 : 1, x = hx + dir * (hr + u * 70 * S), y = hy - hr * 0.5 - Math.sin(u * Math.PI) * 40 * S + u * u * 60 * S; c.globalAlpha = 1 - u; c.beginPath(); c.arc(x, y, 6 * S, 0, 7); c.fill(); c.globalAlpha = 1; }
  }
  if (look.cap) { // peaked officer cap: dome + band + visor + badge (drawn last so it covers the forehead)
    const cy = hy - hr * 0.6; c.strokeStyle = INK; c.lineWidth = 8 * S; c.fillStyle = look.cap;
    c.beginPath(); c.moveTo(hx - hr * 0.97, cy + 6 * S); c.quadraticCurveTo(hx - hr * 1.12, cy - hr * 0.62, hx - hr * 0.5, cy - hr * 0.7); c.quadraticCurveTo(hx, cy - hr * 0.84, hx + hr * 0.5, cy - hr * 0.7); c.quadraticCurveTo(hx + hr * 1.12, cy - hr * 0.62, hx + hr * 0.97, cy + 6 * S); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#17171f"; c.beginPath(); c.roundRect(hx - hr * 0.98, cy - 4 * S, hr * 1.96, 22 * S, 6 * S); c.fill(); c.stroke();
    c.fillStyle = "#101018"; c.beginPath(); c.ellipse(hx, cy + 22 * S, hr * 0.72, 12 * S, 0, 0, Math.PI); c.fill(); c.stroke();
    c.fillStyle = "#e0bf55"; c.lineWidth = 3 * S; c.beginPath(); c.arc(hx, cy + 7 * S, 7 * S, 0, 7); c.fill(); c.stroke();
  }
  if (look.diadem) { c.fillStyle = look.diadem; c.strokeStyle = INK; c.lineWidth = 4.5 * S; c.beginPath(); c.arc(hx, hy + hr * 0.42, hr * 1.06, Math.PI * 1.17, Math.PI * 1.83); c.arc(hx, hy + hr * 0.42, hr * 0.94, Math.PI * 1.83, Math.PI * 1.17, true); c.closePath(); c.fill(); c.stroke(); }
  if (look.tiara) { c.fillStyle = look.tiara; c.strokeStyle = INK; c.lineWidth = 4 * S; c.beginPath(); c.arc(hx, hy + hr * 0.3, hr * 1.0, Math.PI * 1.22, Math.PI * 1.78); c.arc(hx, hy + hr * 0.3, hr * 0.92, Math.PI * 1.78, Math.PI * 1.22, true); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#e0304a"; c.beginPath(); c.arc(hx, hy - hr * 0.66, 9 * S, 0, 7); c.fill(); c.stroke(); }
  if (look.helmet) { // bronze helmet: dome to the brow, cheek guards, brim, optional horsehair crest
    const hm = look.helmet, by = hy - hr * 0.3; c.strokeStyle = INK; c.lineWidth = 8 * S;
    if (look.crest) { const sw = Math.sin(p.t * 0.17) * 3 * S + (moving ? Math.sin(w!) * 6 * S * amp : 0); c.fillStyle = look.crest; c.beginPath(); c.moveTo(hx - hr * 0.24, hy - hr * 0.9); c.quadraticCurveTo(hx - hr * 0.64 + sw * 0.6, hy - hr * 1.2, hx - hr * 0.62 + sw, hy - hr * 1.6); c.quadraticCurveTo(hx + sw, hy - hr * 1.98, hx + hr * 0.62 + sw, hy - hr * 1.6); c.quadraticCurveTo(hx + hr * 0.64 + sw * 0.6, hy - hr * 1.2, hx + hr * 0.24, hy - hr * 0.9); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 4 * S; for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) { c.beginPath(); c.moveTo(hx + k * hr * 0.36, hy - hr * 0.96); c.quadraticCurveTo(hx + k * hr * 0.9 + sw * 0.5, hy - hr * 1.3, hx + k * hr * 1.04 + sw, hy - hr * 1.66); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 8 * S; }
    c.fillStyle = hm; c.beginPath(); c.arc(hx, hy, hr + 5 * S, Math.PI * 1.07, Math.PI * 1.93); c.lineTo(hx + hr * 0.98, by + 4 * S); c.quadraticCurveTo(hx, by - 16 * S, hx - hr * 0.98, by + 4 * S); c.closePath(); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx + s * hr * 0.98, by); c.quadraticCurveTo(hx + s * hr * 1.06, hy + hr * 0.25, hx + s * hr * 0.86, hy + hr * 0.5); c.quadraticCurveTo(hx + s * hr * 0.66, hy + hr * 0.3, hx + s * hr * 0.7, by + 2 * S); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(hx - hr * 0.35, hy - hr * 0.68, hr * 0.22, hr * 0.08, -0.5, 0, 7); c.fill();
    c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(hx - hr * 0.9, by - 8 * S); c.quadraticCurveTo(hx, by - 24 * S, hx + hr * 0.9, by - 8 * S); c.stroke(); c.strokeStyle = INK;
  }
  if (look.hat) { c.fillStyle = look.hat; c.lineWidth = 8 * S; c.beginPath(); c.ellipse(hx, hy - hr * 0.8, hr * 0.95, hr * 0.28, 0, Math.PI, 0); c.fill(); c.stroke(); }
  c.restore();
}
