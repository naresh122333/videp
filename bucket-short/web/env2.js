// ---------- park, bucket and physics-diagram props ----------
function drawHair(ctx, hx, hy, hr, col, lw, wet) {
  // spiky when dry, plastered down when wet
  const pts = wet
    ? [[-1.03, .1], [-1.02, -.4], [-.6, -.9], [0, -1.07], [.6, -.9], [1.02, -.4], [1.03, .1], [.72, -.3], [.5, .0], [.3, -.42], [.02, -.12], [-.25, -.45], [-.5, -.02], [-.72, -.35]]
    : [[-1.0, -.1], [-1.12, -.55], [-.85, -.62], [-.8, -1.08], [-.42, -.98], [-.18, -1.36], [.12, -1.05], [.5, -1.25], [.62, -.88], [1.05, -.8], [.95, -.45], [1.03, -.08], [.7, -.5], [.35, -.42], [.0, -.58], [-.35, -.42], [-.72, -.52]];
  path(ctx, pts.map(p => [hx + p[0] * hr, hy + p[1] * hr])); fillStroke(ctx, col, lw);
}
function drawPark(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); drawSky(ctx, '#45aef0', '#d9f3ff', -300, 1150);
  applyCam(ctx, cam, .1); drawSun(ctx, 900, 300, 62, t, .7);
  applyCam(ctx, cam, .15); drawCloud(ctx, 190 + t * 5, 330, 105, 1); drawCloud(ctx, 720 + t * 4, 520, 70, 2, .95); drawCloud(ctx, 60 + t * 4, 760, 60, 4, .9);
  applyCam(ctx, cam, .4);
  const hill = (x, y, rx, ry, c) => { ellipse(ctx, x, y, rx, ry); fillStroke(ctx, c, 5, '#3d8a58'); };
  hill(140, 1330, 620, 330, '#8fd6a0'); hill(960, 1350, 640, 380, '#7cca90');
  applyCam(ctx, cam, .6);
  for (const [x, y, s] of [[70, 1240, 1], [1010, 1230, 1.15], [890, 1215, .7], [215, 1215, .65]]) drawTree(ctx, x, y, s);
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 1200, 0, 2000); g.addColorStop(0, '#7ed15f'); g.addColorStop(1, '#3fa04a');
  ctx.beginPath(); ctx.moveTo(-900, 1240); ctx.quadraticCurveTo(540, 1195, 1980, 1240); ctx.lineTo(1980, 2700); ctx.lineTo(-900, 2700); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#2f7f42'; ctx.stroke();
  const R = rng(21);
  for (let i = 0; i < 46; i++) {
    const x = -100 + R() * 1280, y = 1290 + R() * 640, k = .6 + (y - 1290) / 640;
    const sway = Math.sin(t * 2 + x) * 3;
    ctx.beginPath(); ctx.moveTo(x - 9 * k, y); ctx.lineTo(x - 12 * k + sway, y - 20 * k); ctx.moveTo(x, y); ctx.lineTo(x + sway, y - 28 * k); ctx.moveTo(x + 9 * k, y); ctx.lineTo(x + 13 * k + sway, y - 19 * k);
    ctx.lineWidth = 5 * k; ctx.strokeStyle = 'rgba(35,110,55,.55)'; ctx.lineCap = 'round'; ctx.stroke();
    if (i % 6 === 0) { circle(ctx, x + 30 * k, y - 16 * k, 8 * k); ctx.fillStyle = i % 4 ? '#fff' : '#ffd84a'; ctx.fill(); }
  }
}
function drawTree(ctx, x, y, s) {
  rrect(ctx, x - 13 * s, y - 100 * s, 26 * s, 110 * s, 6); fillStroke(ctx, '#8a5530', 5);
  const b = [[-52, -140, 58], [52, -140, 58], [0, -200, 72], [0, -130, 60]];
  ctx.beginPath(); b.forEach(q => { ctx.moveTo(x + (q[0] + q[2]) * s, y + q[1] * s); ctx.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, TAU); }); ctx.lineWidth = 10; ctx.strokeStyle = '#1f5a34'; ctx.stroke(); ctx.fillStyle = '#45a65a'; ctx.fill();
  ctx.beginPath(); circle(ctx, x - 22 * s, y - 212 * s, 38 * s); ctx.fillStyle = '#6cc673'; ctx.fill();
}
// Bucket in local units: the hand is at (0,0), the bucket hangs along +y (rim at .5, base at 1.35). Water centre is at about 1.0.
const BUCKET_WATER = 1.0;
function bucketShape(ctx) { ctx.beginPath(); ctx.moveTo(-.42, .5); ctx.lineTo(.42, .5); ctx.lineTo(.31, 1.33); ctx.quadraticCurveTo(0, 1.4, -.31, 1.33); ctx.closePath(); }
function drawBucket(ctx, k, o = {}) {
  const water = o.water == null ? 1 : o.water, sl = o.slosh || 0, lw = .035;
  ctx.save(); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-.4, .55); ctx.quadraticCurveTo(-.36, .02, 0, 0); ctx.quadraticCurveTo(.36, .02, .4, .55); ctx.lineWidth = .04; ctx.strokeStyle = '#55606e'; ctx.stroke();
  bucketShape(ctx); ctx.fillStyle = 'rgba(255,240,235,.55)'; ctx.fill();
  if (water > .01) {
    ctx.save(); bucketShape(ctx); ctx.clip();
    const y = lerp(1.4, .7, water);
    ctx.beginPath(); ctx.moveTo(-.6, y + sl); ctx.quadraticCurveTo(-.2, y - .06 + sl, 0, y); ctx.quadraticCurveTo(.2, y + .06 - sl, .6, y - sl); ctx.lineTo(.6, 1.6); ctx.lineTo(-.6, 1.6); ctx.closePath();
    ctx.fillStyle = '#2f9bea'; ctx.fill(); ctx.lineWidth = .045; ctx.strokeStyle = '#c4ecff'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (const [bx, by, br] of [[-.14, 1.05, .035], [.1, 1.18, .025], [.16, .95, .03]]) if (by > y + .05) { circle(ctx, bx, by, br); ctx.fill(); }
    ctx.restore();
  }
  // red bands and rim make the see-through bucket read as a bucket
  ctx.save(); bucketShape(ctx); ctx.clip(); ctx.fillStyle = '#e8483a'; ctx.fillRect(-.6, 1.22, 1.2, .3); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-.3, .5, .07, 1); ctx.restore();
  bucketShape(ctx); fillStroke(ctx, null, lw);
  rrect(ctx, -.47, .46, .94, .1, .05); fillStroke(ctx, '#e8483a', lw);
  ctx.restore();
}
function arrow(ctx, x0, y0, x1, y1, w, col, p = 1, a = 1) {
  if (p <= 0 || a <= 0) return;
  const X = lerp(x0, x1, p), Y = lerp(y0, y1, p), L = Math.hypot(X - x0, Y - y0), an = Math.atan2(Y - y0, X - x0), hd = Math.min(w * 1.7, L * .7);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x0, y0); ctx.rotate(an);
  path(ctx, [[0, -w * .4], [L - hd, -w * .4], [L - hd, -w], [L, 0], [L - hd, w], [L - hd, w * .4], [0, w * .4]]); fillStroke(ctx, col, Math.max(5, w * .16)); ctx.restore();
}
function tag(ctx, str, x, y, size, col, k = 1, fg = '#fff') {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + size * .9;
  rrect(ctx, -w / 2, -size * .75, w, size * 1.5, size * .4); fillStroke(ctx, col, 6); text(ctx, str, 0, size * .05, size, fg); ctx.restore();
}
function bigX(ctx, x, y, r, p, w = 34) {
  const a = clamp(p * 2), b = clamp(p * 2 - 1);
  for (const [lw, c] of [[w + 14, INK], [w, '#ff3b30']]) {
    if (a > 0) line(ctx, x - r, y - r, x - r + 2 * r * a, y - r + 2 * r * a, lw, c);
    if (b > 0) line(ctx, x + r, y - r, x + r - 2 * r * b, y - r + 2 * r * b, lw, c);
  }
}
function dotted(ctx, pts, p, col, r = 6, gap = 26) {
  let acc = 0, tot = 0; for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let next = 0; ctx.fillStyle = col;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); while (next <= acc + d && next <= tot * p) { const k = (next - acc) / d; circle(ctx, lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k), r); ctx.fill(); next += gap; } acc += d; }
}
function waterBlob(ctx, x, y, r, t, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.alpha != null) ctx.globalAlpha = o.alpha; const w = Math.sin(t * 7) * .05;
  ellipse(ctx, 0, 0, r * (1 + w), r * (1 - w)); fillStroke(ctx, '#2f9bea', r * .11);
  ellipse(ctx, -r * .38, -r * .48, r * .24, r * .13, -.6); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  for (const s of [-1, 1]) { circle(ctx, s * r * .32, -r * .02, r * .2); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, s * r * .32 + (o.look || [0, 0])[0] * r * .08, -r * .02 + (o.look || [0, 0])[1] * r * .08, r * .11); ctx.fillStyle = INK; ctx.fill(); }
  if (o.scared) { ellipse(ctx, 0, r * .42, r * .13, r * .17); ctx.fillStyle = INK; ctx.fill(); } else { ctx.beginPath(); ctx.arc(0, r * .22, r * .24, .3, Math.PI - .3); ctx.lineWidth = r * .09; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
function drawBlueprint(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 800, 100, 540, 900, 1300); g.addColorStop(0, '#2b4fa8'); g.addColorStop(1, '#16275f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 2; const o = (t * 8) % 90;
  for (let i = -1; i < 24; i++) { ctx.beginPath(); ctx.moveTo(0, i * 90 + o); ctx.lineTo(W, i * 90 + o); ctx.moveTo(i * 90 + o, 0); ctx.lineTo(i * 90 + o, H); ctx.stroke(); }
}
