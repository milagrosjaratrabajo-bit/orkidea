// LOS FONDOS: prado, estanque, granja, campo de flores y fiesta
(function () {
  const { clamp, lerp } = U, TAU = Math.PI * 2, W = 1920, H = 1080, GY = 850, INK = D.INK;
  const B = { GY };
  const PAL = {
    prado: ['#74c7ff', '#d4f3ff', '#a9e07a', '#8ad05c', '#6fbf4b'],
    estanque: ['#7ee0e0', '#e4fff2', '#9adf9a', '#74cc86', '#5fbd72'],
    granja: ['#ffd27a', '#fff2cf', '#f2d06b', '#c9dc6a', '#a9cc55'],
    flores: ['#ffb3d1', '#ffeadb', '#c7b6f2', '#a8dba0', '#84cb86'],
    fiesta: ['#5b5bd6', '#c08bf0', '#7d63d8', '#ff9d5c', '#ff8a4c'],
  };
  const hill = (c, y, amp, k, ph, col) => { c.beginPath(); c.moveTo(-60, H); for (let x = -60; x <= W + 60; x += 40) c.lineTo(x, y - amp * Math.sin(x * k + ph)); c.lineTo(W + 60, H); c.closePath(); c.fillStyle = col; c.fill(); };
  B.flower = (c, x, y, s, col, sway = 0) => { c.save(); c.translate(x, y); c.rotate(sway); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); c.strokeStyle = '#3f9142'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); D.ell(c, 13, -16, 13, 6, '#4fa84f', 0, -0.5); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; D.ell(c, Math.cos(a) * 15, -56 + Math.sin(a) * 15, 11, 11, col, 0); } D.ell(c, 0, -56, 10, 10, '#ffd43b', 0); c.restore(); };
  const cloud = (c, x, y, s) => { c.fillStyle = 'rgba(255,255,255,.92)'; for (const [dx, dy, r] of [[-70, 8, 42], [-25, -18, 56], [35, -8, 50], [80, 12, 36]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } c.fillRect(x - 72 * s, y + 8 * s, 152 * s, 40 * s); };
  function sun(c, t, x, y) { c.save(); c.translate(x, y); c.rotate(t * 0.15); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); D.rr(c, -9, -142 - 6 * Math.sin(t * Math.PI * 2), 18, 38, 9, '#ffc93c', 0); } c.restore(); D.ell(c, x, y, 86, 86, '#ffd84d', 0); D.eye(c, x - 28, y - 10, 14, { t, seed: 1, eyes: 'happy' }); D.eye(c, x + 28, y - 10, 14, { t, eyes: 'happy' }); D.mouth(c, x, y + 22, 34, 0); D.ell(c, x - 50, y + 16, 12, 8, 'rgba(255,120,90,.5)', 0); D.ell(c, x + 50, y + 16, 12, 8, 'rgba(255,120,90,.5)', 0); }
  const tree = (c, x, y, s, col) => { D.rr(c, x - 17 * s, y - 120 * s, 34 * s, 125 * s, 8, '#a8744f', 0); for (const [dx, dy, r] of [[-52, -140, 58], [52, -140, 58], [0, -190, 74]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fillStyle = col; c.fill(); } for (const [dx, dy] of [[-40, -150], [30, -190], [55, -130], [-8, -215]]) D.ell(c, x + dx * s, y + dy * s, 9 * s, 9 * s, '#ff6b6b', 0); };
  const barn = (c, x, y) => { D.blob(c, [[x - 20, y], [x - 20, y - 300], [x - 20, y - 300], [x + 60, y - 400], [x + 170, y - 460], [x + 280, y - 400], [x + 360, y - 300], [x + 360, y - 300], [x + 360, y], [x + 360, y], [x - 20, y]], '#d9483b', 7); D.rr(c, x + 80, y - 220, 180, 224, 6, '#8f2d26', 7); c.strokeStyle = '#fff'; c.lineWidth = 11; c.beginPath(); c.moveTo(x + 90, y - 212); c.lineTo(x + 250, y - 4); c.moveTo(x + 250, y - 212); c.lineTo(x + 90, y - 4); c.stroke(); D.ell(c, x + 170, y - 320, 36, 36, '#ffe8b8', 7); };
  B.draw = (c, name, t, noSun) => {
    const p = PAL[name], g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); c.fillStyle = g; c.fillRect(-80, -80, W + 160, H + 160);
    if (name === 'fiesta') {
      c.save(); c.translate(W / 2, 640); c.rotate(t * 0.12); for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(255,220,120,.10)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1500, i / 20 * TAU, (i + 1) / 20 * TAU); c.fill(); } c.restore();
      const cols = ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7', '#ff8fd0'];
      for (let r = 0; r < 2; r++) { c.beginPath(); c.moveTo(-20, 60 + r * 10); c.quadraticCurveTo(W / 2, 260 - r * 90, W + 20, 60 + r * 10); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); for (let i = 1; i < 18; i++) { const u = i / 18, x = lerp(-20, W + 20, u), y = lerp(60 + r * 10, 60 + r * 10, u) + 2 * u * (1 - u) * (200 - r * 100); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3 + i) * 0.12); c.beginPath(); c.moveTo(-28, 0); c.lineTo(28, 0); c.lineTo(0, 58); c.closePath(); c.fillStyle = cols[(i + r * 2) % 5]; c.fill(); c.restore(); } }
      c.fillStyle = p[4]; c.fillRect(-80, GY - 60, W + 160, 400); for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { const on = (i + j + Math.floor(t * 2)) % 3; c.fillStyle = ['#ffd43b', '#ff8fd0', '#74c0fc'][on]; const y0 = GY - 60 + j * j * 34 + j * 50, y1 = GY - 60 + (j + 1) * (j + 1) * 34 + (j + 1) * 50, f = (x, y) => W / 2 + (x - W / 2) * (1 + (y - GY + 60) / 700); const xa = -200 + i * 145, xb = xa + 138; c.beginPath(); c.moveTo(f(xa, y0), y0); c.lineTo(f(xb, y0), y0); c.lineTo(f(xb, y1 - 7), y1 - 7); c.lineTo(f(xa, y1 - 7), y1 - 7); c.fill(); }
      return;
    }
    if (!noSun) sun(c, t, 200, 190); for (const [x, y, s, v] of [[480, 170, 0.9, 5], [1050, 130, 0.8, 4], [1640, 230, 1, 6]]) cloud(c, ((x + t * v) % 2300) - 150, y, s);
    hill(c, 640, 70, 0.0042, name.length, p[2]);
    if (name === 'granja') barn(c, 700, 705); else for (const [x, s] of name === 'flores' ? [[120, 0.9], [980, 0.6]] : [[110, 1.1], [820, 0.7], [1800, 0.95]]) tree(c, x, 690 + (s < 0.8 ? -20 : 0), s, name === 'flores' ? '#ff9ec7' : '#4fae57');
    hill(c, 735, 26, 0.006, 2, p[3]); hill(c, 800, 10, 0.009, 5, p[4]);
    if (name === 'granja') { for (let x = -40; x < W + 60; x += 120) D.rr(c, x, 690, 24, 110, 8, '#fff', 0); D.rr(c, -80, 712, W + 160, 18, 6, '#fff', 0); D.rr(c, -80, 756, W + 160, 18, 6, '#fff', 0); }
    const cols = ['#ff6b6b', '#ffffff', '#ff8fd0', '#ffb03b', '#b197fc'], n = name === 'flores' ? 34 : 16;
    for (let i = 0; i < n; i++) { const x = U.hash(i, 3, name.length) * W, y = 950 + U.hash(i, 5) * 120; B.flower(c, x, y, 0.7 + (y - 900) / 260, cols[i % 5], Math.sin(t * Math.PI + i) * 0.1); }
  };
  B.water = (c, t) => { D.ell(c, 1210, 880, 560, 135, '#4dc4e0', 0); D.ell(c, 1210, 874, 530, 118, '#74d9ee', 0); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(900 + i * 150, 850 + (i % 2) * 70, 50 + 12 * Math.sin(t * 2 + i), 8, 0, Math.PI, TAU); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.stroke(); } };
  B.lily = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, 130 * s, 36 * s, 0, 0.25, TAU - 0.1); c.closePath(); D.fs(c, '#3fae63', 7); };
  B.reeds = (c, x, y, t, k = 1) => { for (let i = 0; i < 4; i++) { const w = Math.sin(t * 2 + i) * 10; D.tube(c, [[x + i * 30, y], [x + i * 30, y - 100], [x + i * 30 + w, y - 190 * k - (i % 2) * 50]], 7, '#5a9e4b'); D.ell(c, x + i * 30 + w, y - 205 * k - (i % 2) * 50, 13, 36, '#9b6240', 6); } };
  B.bush = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); const P = []; for (let i = 0; i < 14; i++) P.push(i); const pts = [[-250, 0], [-300, -60], [-270, -140], [-200, -150], [-190, -230], [-90, -250], [-40, -300], [60, -290], [100, -240], [190, -240], [210, -160], [290, -140], [300, -50], [250, 0]]; D.blob(c, pts, '#3d9b4f', 8); for (const [a, b, r] of [[-170, -90, 40], [-50, -190, 46], [90, -130, 50], [200, -80, 36], [-20, -70, 38]]) { c.beginPath(); c.arc(a, b, r, Math.PI * 1.05, Math.PI * 1.8); c.strokeStyle = '#2f7f40'; c.lineWidth = 9; c.stroke(); } for (const [a, b] of [[-200, -60], [-110, -150], [10, -230], [140, -180], [60, -60], [230, -110]]) { D.ell(c, a, b, 13, 13, '#ff5d5d', 5); } c.restore(); };
  B.hay = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); D.blob(c, [[-280, 0], [-290, -90], [-220, -200], [-110, -270], [0, -310], [110, -270], [220, -200], [290, -90], [280, 0]], '#f5c542', 8); for (let i = 0; i < 46; i++) { const a = U.hash(i, 1) * 2 - 1, h = U.hash(i, 2), xx = a * 235 * (1 - h * 0.65), yy = -20 - h * 230, q = (U.hash(i, 7) - 0.5) * 1.6; c.beginPath(); c.moveTo(xx - Math.cos(q) * 24, yy - Math.sin(q) * 24); c.lineTo(xx + Math.cos(q) * 24, yy + Math.sin(q) * 24); c.strokeStyle = i % 2 ? '#d99a1e' : '#ffe48a'; c.lineWidth = 6; c.stroke(); } c.restore(); };
  B.PAL = PAL; globalThis.B = B;
})();
