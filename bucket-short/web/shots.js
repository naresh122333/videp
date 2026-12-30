// Swing convention: th is the arm angle, 0 = straight down, PI = straight up. th DEcreases with time, so at the top the bucket moves to the right.
const GUY = { cols: ['#ff9f2e', '#ff9f2e'], hat: 'hair', hatCol: '#6b3d22', belt: false };
const PAL2 = { cols: ['#8a5cd6', '#8a5cd6'], hat: 'hair', hatCol: '#23202b', belt: false };
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const pop = (lt, at, d = .25) => lt < at ? 0 : backOut(clamp((lt - at) / d));
const ARM = 1.6, HAND_R = .27 * ARM, BK = .28, END = 34.79, OM = 7, TOP_AT = .85;

// man swinging a bucket: shoulder at (sx, sy), stick scale s
function swinger(ctx, sx, sy, s, th, o = {}) {
  drawStick(ctx, C(GUY, Object.assign({
    x: sx - .1 * s, y: sy + .535 * s, s, armLen: ARM,
    legs: { L: [.2, -.05], R: [.2, -.05] }, arms: { L: [.75, -1.9], R: [th, 0] },
    prop: (c, k, h, b) => { if (k !== 'R') return; c.save(); c.translate(h[0], h[1]); c.rotate(-b); drawBucket(c, BK, { water: o.water, slosh: o.slosh }); c.restore(); },
  }, o.stick || {})));
}
const waterR = s => (HAND_R + BK * BUCKET_WATER) * s;
const at = (sx, sy, r, th) => [sx + Math.sin(th) * r, sy + Math.cos(th) * r];
function trail(ctx, sx, sy, s, th, a = 1, span = 1.5) {
  const r0 = (HAND_R + BK * .6) * s, r1 = (HAND_R + BK * 1.3) * s, n = 16;
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI / 2 - (th + span * i / n), a1 = Math.PI / 2 - (th + span * (i + 1.05) / n);
    ctx.beginPath(); ctx.arc(sx, sy, r1, a0, a1, true); ctx.arc(sx, sy, r0, a1, a0); ctx.closePath(); ctx.fillStyle = `rgba(255,255,255,${.4 * a * (1 - i / n) ** 1.5})`; ctx.fill();
  }
}
const S0 = { sx: 540, sy: 1170, s: 610 };
const SHOTS = [];

// A: swing, then time freezes with the bucket upside down
SHOTS.push({ start: 0, end: 3.45, tr: 'whip', draw(ctx, lt, t) {
  const fr = lt > TOP_AT, th = fr ? Math.PI : Math.PI - OM * (lt - TOP_AT);
  const push = kf(lt, [[TOP_AT, 0], [TOP_AT + .5, 1], [3.4, 1.25]]);
  const cam = { x: 540, y: 960 - push * 60, z: 1 + push * .1, r: 0 };
  if (fr && lt < TOP_AT + .3) { const q = shake(lt * 4, 14 * (1 - (lt - TOP_AT) / .3)); cam.x += q[0]; cam.y += q[1]; }
  const tt = Math.min(lt, TOP_AT);
  drawPark(ctx, tt, cam);
  if (fr) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .42 * clamp((lt - TOP_AT) / .15); ctx.fillStyle = '#20357a'; ctx.fillRect(0, 0, W, H); ctx.restore(); applyCam(ctx, cam); }
  if (!fr) trail(ctx, S0.sx, S0.sy, S0.s, th);
  swinger(ctx, S0.sx, S0.sy, S0.s, th, { slosh: fr ? .03 : .02, stick: { face: fr ? { eyes: 'wide', look: [.4, -1], mouth: lt > 1.8 ? 'o' : 'grin', browUp: 1 } : { eyes: 'happy', mouth: 'grin' } } });
  if (fr) for (const [i, [x, y]] of [[250, 640], [820, 620], [880, 880], [200, 900]].entries()) sweat(ctx, x, y, 16 + i * 3);
  tag(ctx, 'UPSIDE DOWN', 540, 400, 58, '#ff4d3d', pop(lt, TOP_AT + .05));
  for (const [i, x] of [[0, 190], [1, 900]]) { const k = pop(lt, 1.95 + i * .2); if (k) { ctx.save(); ctx.translate(x, 760); ctx.rotate((i ? 1 : -1) * .2 + Math.sin(lt * 5) * .06); ctx.scale(k, k); text(ctx, '?', 0, 0, 200, '#ffe14d', INK, 26); ctx.restore(); } }
  if (fr) { const f = 1 - clamp((lt - TOP_AT) / .16); if (f > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${f * .75})`; ctx.fillRect(0, 0, W, H); } }
} });

// B: the "centrifugal force" belief, crossed out
SHOTS.push({ start: 3.45, end: 9.4, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 4), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .012, r: 0 };
  drawPark(ctx, t, cam);
  const bx = 600, by = 1130, k = 330, rot = Math.PI + Math.sin(t * 1.4) * .04;
  line(ctx, bx + 60, 2100, bx, by, 46);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(rot); drawBucket(ctx, k, { slosh: Math.sin(t * 3) * .02 }); ctx.restore();
  circle(ctx, bx, by, 46); ctx.fillStyle = INK; ctx.fill();
  const dead = t - 7.85, gone = dead > .55 ? easeIn(clamp((dead - .55) / .35)) : 0;
  const g = pop(t, 4.5, .35), wob = Math.sin(t * 16) * 5;
  ctx.save(); ctx.globalAlpha = 1 - gone; ctx.translate(0, gone * 260);
  if (g) arrow(ctx, bx, 655, bx, 655 - 245 * g + wob, 62, dead > .5 ? '#9aa0ab' : '#ff4d3d');
  tag(ctx, 'CENTRIFUGAL FORCE', 540, 330, 52, dead > .5 ? '#7d8390' : '#ff4d3d', pop(t, 4.75));
  if (dead > 0) bigX(ctx, 560, 440, 145, clamp(dead / .5));
  ctx.restore();
  tag(ctx, 'NO SUCH FORCE', 540, 420, 62, '#2fa84f', pop(t, 8.75));
  // an observer standing on the ground
  const ob = pop(t, 6.4, .35);
  if (ob) drawStick(ctx, C(PAL2, { x: 185, y: 1230 + (1 - ob) * 700, s: 390, legs: { L: [.1, -.04], R: [.1, -.04] }, arms: { L: [.3, -.1], R: t > 7.8 ? [1.9, .5 + Math.sin(t * 14) * .35] : [2.2, .3] }, face: { eyes: 'normal', look: [1, -.5], mouth: t > 7.8 ? 'flat' : 'smile', browAng: t > 7.8 ? .25 : 0 } }));
} });

// C: gravity pulls the water down, and it is falling
SHOTS.push({ start: 9.4, end: 13.62, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3), hit = clamp(1 - (t - 13.05) / .3) * (t > 13.05 ? 1 : 0), q = shake(t * 4, 14 * hit);
  const cam = { x: 540 + hh[0] + q[0], y: 960 + hh[1] + q[1], z: 1 + lt * .015, r: 0 };
  drawPark(ctx, 3 + lt * .3, cam);
  const s = 860, sx = 510, sy = 1300, th = Math.PI + .1 - lt * .045;
  trail(ctx, sx, sy, s, th, .7, .6);
  swinger(ctx, sx, sy, s, th, { slosh: Math.sin(t * 2) * .025, stick: { face: { eyes: t > 12 ? 'wide' : 'normal', look: [.3, -1], mouth: t > 12.7 ? 'o' : 'smile', browUp: t > 12 ? 1 : 0, blink: t > 11.6 && t < 11.72 ? 1 : 0 } } });
  const w = at(sx, sy, waterR(s), th), g = pop(t, 10.15, .4), pulse = t > 12.7 ? 1 + .12 * Math.sin((t - 12.7) * 12) : 1;
  if (g) { arrow(ctx, w[0] + 225, w[1] - 70, w[0] + 225, w[1] - 70 + 330 * g * pulse, 54, '#2fc25b'); tag(ctx, 'GRAVITY', w[0] + 225, w[1] - 145, 48, '#2fa84f', pop(t, 10.3)); }
  tag(ctx, 'THE WATER IS FALLING', 540, 385, 56, '#2f7fe0', pop(t, 13.0));
} });

// D + E: the diagram. Free path and circle share one speed: v^2 = Q * g * R, with Q > 1 (faster than the minimum).
const DG = { cx: 470, cy: 900, R: 370, Q: 1.6 };
const circ = f => [DG.cx + DG.R * Math.sin(f), DG.cy - DG.R * Math.cos(f)];
const free = f => [DG.cx + DG.R * f, DG.cy - DG.R + DG.R * f * f / (2 * DG.Q)];
const sample = (fn, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => fn(lerp(a, b, i / n)));
SHOTS.push({ start: 13.62, end: 19.3, tr: 'cut', draw(ctx, lt, t) {
  drawBlueprint(ctx, t);
  const [x0, y0] = circ(0);
  const st = inv(14.4, 15.5, t);
  dotted(ctx, [[x0, y0], [1000, y0]], st, 'rgba(255,255,255,.85)');
  arrow(ctx, x0 + 75, y0, x0 + 330, y0, 40, '#ffb02e', pop(t, 14.75, .35), 1 - inv(17.9, 18.2, t));
  tag(ctx, 'SIDEWAYS', x0 + 220, y0 - 105, 46, '#e08a00', pop(t, 14.85));
  // the drop that does not happen
  const da = 1 - inv(18.1, 18.4, t), d = easeIn(inv(16.85, 17.6, t));
  if (t > 16.85 && da > 0) { ctx.save(); ctx.globalAlpha = da; dotted(ctx, [[x0, y0], [x0, y0 + 480]], d, '#ff8f86'); waterBlob(ctx, x0, y0 + 480 * d, 56, t, { alpha: .55 * da, scared: true }); if (t > 17.62) bigX(ctx, x0, y0 + 480, 80, clamp((t - 17.62) / .28), 24); ctx.restore(); }
  // gravity bends the path
  const f = 1.15 * inv(18.2, 19.25, t);
  dotted(ctx, sample(free, 0, 1.15), f / 1.15, '#ffe14d', 9);
  tag(ctx, 'THE PATH CURVES', 540, 1050, 52, '#c99500', pop(t, 18.65));
  const p = free(f); waterBlob(ctx, p[0], p[1], 62 * backOut(clamp(lt / .3 + .3)), t, { look: [1, f > 0 ? .6 : 0] });
} });
SHOTS.push({ start: 19.3, end: 23.72, tr: 'whip', draw(ctx, lt, t) {
  drawBlueprint(ctx, t);
  const f = t < 21.6 ? 1.15 * ease(inv(19.75, 21.3, t)) : 1.15 + (TAU - 1.15) * ease(inv(21.7, 23.6, t));
  const fade = 1 - inv(21.7, 22.1, t);
  ctx.beginPath(); ctx.arc(DG.cx, DG.cy, DG.R, -Math.PI / 2, -Math.PI / 2 + TAU * ease(inv(19.3, 20.0, t))); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.setLineDash([24, 18]); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.globalAlpha = fade; dotted(ctx, sample(free, 0, 1.15), 1, '#ffe14d', 9);
  const ff = Math.min(f, 1.15), g = free(ff);
  if (fade > 0) waterBlob(ctx, g[0], g[1], 40, t, { alpha: .7 * fade * (1 - inv(20.65, 20.85, t)) });
  ctx.restore();
  tag(ctx, 'water on its own', 700, 420, 42, '#c99500', pop(t, 19.55) * (fade > .1 ? 1 : 0));
  tag(ctx, "bucket's path", 470, 1110, 42, '#4a68c0', pop(t, 19.85));
  // bucket: hand towards the centre, base outwards
  const k = 150, h = [DG.cx + (DG.R - k) * Math.sin(f), DG.cy - (DG.R - k) * Math.cos(f)];
  line(ctx, DG.cx, DG.cy, h[0], h[1], 16, '#cfd8f5'); circle(ctx, DG.cx, DG.cy, 20); fillStroke(ctx, '#fff', 6);
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(Math.PI + f); drawBucket(ctx, k, { slosh: Math.sin(t * 4) * .02 }); ctx.restore();
  // the base pushes the water inwards
  const a = pop(t, 20.85), u = [Math.sin(f), -Math.cos(f)], r1 = DG.R + 210, r0 = DG.R + 75;
  if (a) arrow(ctx, DG.cx + u[0] * r1, DG.cy + u[1] * r1, DG.cx + u[0] * r0, DG.cy + u[1] * r0, 30, '#ff7a3d', a, fade);
  tag(ctx, 'bucket pushes inward', 760, 960, 40, '#d9571c', a * (fade > .1 ? 1 : 0));
  tag(ctx, 'WATER STAYS IN', 540, 330, 56, '#2fa84f', pop(t, 22.4));
} });

// F: too slow
const spd = t => kf(t, [[23.72, 5.2], [25.25, 1.1], [25.6, 0]], x => x);
SHOTS.push({ start: 23.72, end: 26.32, tr: 'whip', draw(ctx, lt, t) {
  const HIT = 25.72, hit = t > HIT ? clamp(1 - (t - HIT) / .4) : 0, q = shake(t * 4, 26 * hit);
  const cam = { x: 540 + q[0], y: 940 + q[1], z: 1.04, r: 0 };
  drawPark(ctx, 5 + lt, cam);
  const { sx, sy, s } = S0;
  const th = kf(t, [[23.72, 6.1], [25.3, Math.PI + .24]], x => 1 - (1 - x) ** 1.7);
  if (t < 25) trail(ctx, sx, sy, s, th, .8 * (1 - inv(24.3, 25, t)), .9);
  const pour = inv(25.12, 25.55, t), wet = t > HIT;
  swinger(ctx, sx, sy, s, th, { water: 1 - pour, stick: { wet, squash: 1 - .07 * hit, headTilt: wet ? .06 : 0, face: wet ? { eyes: t > 26 ? 'half' : 'squint', mouth: 'frown' } : { eyes: t > 24.9 ? 'wide' : 'normal', look: [0, -1], mouth: t > 24.9 ? 'o' : 'smile' } } });
  const rim = at(sx, sy, (HAND_R + BK * .5) * s, th), hx = sx - .1 * s, hy = sy - .42 * s;
  if (t > 25.12 && t < 26.0) {
    const a = easeIn(inv(25.12, HIT, t)), b = easeIn(inv(25.55, 26.0, t));
    const yA = lerp(rim[1], hy, Math.min(1, a * 1.1)), yB = lerp(rim[1], hy, b);
    ctx.beginPath(); ctx.moveTo(rim[0] - 62, yB); ctx.quadraticCurveTo(hx - 75, (yA + yB) / 2, hx - 80, yA); ctx.quadraticCurveTo(hx, yA + 55, hx + 80, yA); ctx.quadraticCurveTo(hx + 72, (yA + yB) / 2, rim[0] + 62, yB); ctx.closePath(); fillStroke(ctx, '#2f9bea', 8);
  }
  if (t > HIT) { const u = t - HIT, R = rng(9); for (let i = 0; i < 34; i++) { const an = -Math.PI * (.02 + R() * .96), v = 420 + R() * 760; const x = hx + Math.cos(an) * v * u, y = hy + Math.sin(an) * v * u + 1500 * u * u; if (y < 1560) sweat(ctx, x, y, 14 + R() * 22); } }
  ellipse(ctx, hx, 1500, 190 * easeOut(inv(HIT, HIT + .5, t)), 28 * easeOut(inv(HIT, HIT + .5, t))); if (t > HIT) { ctx.globalCompositeOperation = 'destination-over'; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(70,160,235,.45)'; ctx.fill(); }
  // speed gauge
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const v = spd(t), bad = v < 3.1, x = 190, w = 700, y = 330;
  rrect(ctx, 150, 235, 780, 175, 34); fillStroke(ctx, '#fff', 8);
  text(ctx, 'SPEED', 190, 285, 40, INK, INK, 0, 'Poppins', 700, 'left'); text(ctx, v.toFixed(1) + ' m/s', 890, 285, 46, bad ? '#e0281c' : '#2fa84f', INK, 0, 'Poppins', 700, 'right');
  rrect(ctx, x, y, w, 46, 20); fillStroke(ctx, '#e3e6ee', 5); if (v > .15) { rrect(ctx, x, y, w * v / 6, 46, 20); fillStroke(ctx, bad ? '#ff4d3d' : '#3cc463', 5); }
  line(ctx, x + w * 3.13 / 6, y - 14, x + w * 3.13 / 6, y + 60, 9);
  tag(ctx, 'TOO SLOW', 540, 480, 54, '#ff4d3d', pop(t, 24.75));
  if (hit > .6) { ctx.fillStyle = `rgba(255,255,255,${(hit - .6) * 1.6})`; ctx.fillRect(0, 0, W, H); }
} });

// G: the number
SHOTS.push({ start: 26.32, end: 30.62, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.02, r: 0 };
  drawBlueprint(ctx, t);
  const sx = 540, sy = 700, s = 430, r = waterR(s), th = kf(t, [[26.32, 5.2], [28.2, Math.PI], [30.62, Math.PI - .12]]);
  ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.setLineDash([20, 16]); ctx.stroke(); ctx.setLineDash([]);
  swinger(ctx, sx, sy, s, th, { stick: { wet: true, face: { eyes: t > 29.4 ? 'happy' : 'normal', look: [.3, -.8], mouth: t > 29.4 ? 'grin' : 'flat' } } });
  const rk = easeOut(inv(26.75, 27.2, t));
  if (rk > 0) { line(ctx, sx, sy, sx + r * rk, sy, 20, INK); line(ctx, sx, sy, sx + r * rk, sy, 11, '#ffe14d'); circle(ctx, sx, sy, 13); fillStroke(ctx, '#ffe14d', 5); }
  tag(ctx, 'r = 1 m', sx + r + 25, sy + 75, 46, '#c99500', pop(t, 27.0));
  const w = at(sx, sy, r, th);
  arrow(ctx, w[0] + 80, w[1], w[0] + 330, w[1], 36, '#ffb02e', pop(t, 28.0, .35)); tag(ctx, '3.1 m/s', w[0] + 215, w[1] - 90, 46, '#e08a00', pop(t, 28.65));
  const k = pop(t, 27.9);
  if (k) { ctx.save(); ctx.translate(540, 1115); ctx.scale(k, k); rrect(ctx, -400, -85, 800, 170, 36); fillStroke(ctx, '#fff', 8);
    text(ctx, 'v =', -280, 5, 78, INK); text(ctx, 'g r', -72, 5, 78, INK);
    ctx.beginPath(); ctx.moveTo(-178, 12); ctx.lineTo(-160, 2); ctx.lineTo(-142, 48); ctx.lineTo(-122, -50); ctx.lineTo(-12, -50); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    const k2 = pop(t, 28.6); if (k2) { ctx.save(); ctx.translate(195, 5); ctx.scale(k2, k2); text(ctx, '≈ 3.1 m/s', 0, 0, 70, '#2fa84f'); ctx.restore(); } ctx.restore(); }
} });

// H: spinning again; the last frame runs into the first
SHOTS.push({ start: 30.62, end: END + .2, tr: 'cut', draw(ctx, lt, t) {
  const u = t - END, z = kf(t, [[30.62, 1.05], [33.6, 1.05], [34.7, 1]]);
  const cam = { x: 540, y: 960, z, r: 0 }, { sx, sy, s } = S0;
  const th = Math.PI - OM * (u - TOP_AT);
  drawPark(ctx, u, cam); trail(ctx, sx, sy, s, th);
  swinger(ctx, sx, sy, s, th, { slosh: .02, stick: { face: { eyes: 'happy', mouth: 'grin' } } });
  const w = at(sx, sy, waterR(s), th), out = 1 - inv(34.3, 34.55, t);
  arrow(ctx, w[0], w[1] - 20, w[0], w[1] + 175, 34, '#2fc25b', pop(t, 31.25) , out);
  tag(ctx, 'AT THE TOP: FALLING', 540, 350, 54, '#2f7fe0', pop(t, 31.4) * (t < 32.7 ? 1 : 0));
  tag(ctx, 'NEVER FALLING OUT', 540, 350, 54, '#2fa84f', pop(t, 32.75) * out);
} });
