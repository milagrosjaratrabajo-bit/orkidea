// LOS PERSONAJES: Pio, la vaca, la rana, el cerdito y el elefante. Origen = pies.
(function () {
  const INK = '#43302f', { clamp, lerp } = U, TAU = Math.PI * 2;
  const D = {};
  D.INK = INK;
  D.fs = (c, fill, lw = 7) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
  D.ell = (c, x, y, rx, ry, fill, lw = 7, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); D.fs(c, fill, lw); };
  D.rr = (c, x, y, w, h, r, fill, lw = 7) => { c.beginPath(); c.roundRect(x, y, w, h, r); D.fs(c, fill, lw); };
  // curva suave cerrada/abierta por puntos
  D.blob = (c, pts, fill, lw = 7, closed = true) => { const n = pts.length; c.beginPath(); if (closed) { const a = pts[n - 1], b = pts[0]; c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); } else { c.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) { const p = pts[i], q = pts[i + 1]; c.quadraticCurveTo(p[0], p[1], i === n - 2 ? q[0] : (p[0] + q[0]) / 2, i === n - 2 ? q[1] : (p[1] + q[1]) / 2); } } D.fs(c, fill, lw); };
  // trazo grueso con contorno (brazos, patas, trompa)
  D.tube = (c, pts, w, col) => { for (const [lw, s] of [[w + 14, INK], [w, col]]) { c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]); else for (const p of pts.slice(1)) c.lineTo(...p); c.strokeStyle = s; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(); } };
  D.eye = (c, x, y, r, o) => {
    const blink = (o.t + (o.seed || 0)) % 3.3 < 0.12;
    if (o.eyes === 'happy') { c.beginPath(); c.arc(x, y + r * 0.35, r * 0.75, Math.PI * 1.1, Math.PI * 1.9); D.fs(c, null, 9); return; }
    if (blink || o.eyes === 'closed') { c.beginPath(); c.arc(x, y - r * 0.2, r * 0.75, Math.PI * 0.15, Math.PI * 0.85); D.fs(c, null, 8); return; }
    if (o.eyes === 'sad') { const q = o.browSide || (x < 0 ? -1 : 1); c.beginPath(); c.moveTo(x + q * r, y - r * 1.35); c.lineTo(x - q * r * 0.7, y - r * 1.85); D.fs(c, null, 8); }
    D.ell(c, x, y, r, r * 1.12, '#fff', 5);
    const px = x + (o.look || 0) * r * 0.35, py = y + (o.lookY || 0) * r * 0.35;
    D.ell(c, px, py, r * 0.62, r * 0.7, '#2b1d25', 0); D.ell(c, px + r * 0.2, py - r * 0.27, r * 0.22, r * 0.22, '#fff', 0); D.ell(c, px - r * 0.2, py + r * 0.25, r * 0.11, r * 0.11, '#fff', 0);
  };
  D.mouth = (c, x, y, w, open) => { // sonrisa que se abre
    if (open < 0.08) { c.beginPath(); c.arc(x, y - w * 0.45, w * 0.7, Math.PI * 0.22, Math.PI * 0.78); D.fs(c, null, 7); return; }
    const h = w * (0.35 + open * 0.75); c.beginPath(); c.moveTo(x - w * 0.55, y); c.quadraticCurveTo(x, y + w * 0.12, x + w * 0.55, y); c.quadraticCurveTo(x + w * 0.45, y + h, x, y + h); c.quadraticCurveTo(x - w * 0.45, y + h, x - w * 0.55, y); D.fs(c, '#8d2f3c', 6); c.save(); c.clip(); D.ell(c, x, y + h, w * 0.35, h * 0.42, '#ff8a94', 0); c.restore();
  };
  D.frown = (c, x, y, w) => { c.beginPath(); c.arc(x, y + w * 0.7, w * 0.6, Math.PI * 1.2, Math.PI * 1.8); D.fs(c, null, 7); };
  // capa de superheroe: ondea; o.blow = viento hacia un lado (-1..1)
  D.cape = (c, col, w, top, len, t, blow = 0) => { const a = Math.sin(t * 7) * 14, b = Math.sin(t * 7 + 1.5) * 14, q = blow * len * 0.9; D.blob(c, [[-w * 0.55, top], [w * 0.55, top], [w * 0.95 + q * 0.4, top + len * 0.5 + a * 0.4], [w * 1.25 + q + a, top + len], [w * 0.45 + q, top + len * 0.93 + b], [-w * 0.35 + q, top + len + a], [-w * 1.25 + q + b, top + len], [-w * 0.95 + q * 0.4, top + len * 0.5]], col, 7); };
  D.mask = (c, col, dx, y, rx, ry) => { c.beginPath(); c.ellipse(-dx, y, rx, ry, 0.12, 0, TAU); c.ellipse(dx, y, rx, ry, -0.12, 0, TAU); c.rect(-dx, y - ry * 0.55, dx * 2, ry * 1.1); c.fillStyle = col; c.fill(); };
  D.cheeks = (c, x, y, r, col = 'rgba(255,110,120,.45)') => { D.ell(c, -x, y, r, r * 0.7, col, 0); D.ell(c, x, y, r, r * 0.7, col, 0); };
  D.shadow = (c, x, y, w) => { c.fillStyle = 'rgba(40,40,60,.18)'; c.beginPath(); c.ellipse(x, y, w, w * 0.16, 0, 0, TAU); c.fill(); };
  function place(c, o, fn) { c.save(); if (o.shadow !== false) D.shadow(c, o.x, o.y + 4, (o.sw || 110) * (o.s || 1) * (1 - clamp((o.lift || 0) / 700, 0, 0.6))); c.translate(o.x, o.y - (o.lift || 0)); c.rotate(o.rot || 0); c.scale((o.s || 1) * (o.sx || 1), (o.s || 1) * (o.sy || 1)); fn(); c.restore(); }

  D.pio = (c, o) => place(c, { sw: 85, ...o }, () => {
    const Y = '#ffd43b', t = o.t; if (o.cape && !o.back) D.cape(c, o.cape, 88, -190, 165, t, o.blow);
    if (!o.noLegs) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, -34); c.lineTo(s * 36, -4); c.moveTo(s * 36 - 20, 0); c.lineTo(s * 36, -5); c.lineTo(s * 36 + 22, 0); c.strokeStyle = INK; c.lineWidth = 17; c.lineCap = c.lineJoin = 'round'; c.stroke(); c.strokeStyle = '#ff922b'; c.lineWidth = 8; c.stroke(); }
    // copete
    for (const [a, l] of [[-0.45, 40], [0, 54], [0.45, 40]]) { c.save(); c.translate(0, -212); c.rotate(a + Math.sin(t * 5) * 0.08); D.ell(c, 0, -l / 2, 12, l / 2 + 6, Y, 6); c.restore(); }
    D.ell(c, 0, -122, 104, 98, Y); D.ell(c, 0, -84, 66, 48, '#ffe98a', 0);
    for (const s of [-1, 1]) { const a = s < 0 ? (o.armL ?? 0.2) : (o.armR ?? 0.2); c.save(); c.translate(s * 90, -128); c.rotate(-s * a * (1 - (o.clap || 0))); if (o.clap) { c.translate(-s * 58 * o.clap, 12 * o.clap); c.rotate(s * 0.9 * o.clap); } D.blob(c, [[0, -24], [s * 34, -8], [s * 40, 48], [s * 14, 66], [-s * 8, 30]], '#fcc419', 7); c.restore(); }
    if (o.back) { if (o.cape) D.cape(c, o.cape, 80, -185, 150, t, 0); return; }
    if (o.mask) D.mask(c, o.mask, 38, -150, 42, 38);
    if (o.emblem) { D.ell(c, 0, -62, 25, 25, '#fff', 5); c.save(); c.translate(0, -62); c.scale(0.36, 0.36); D.icon(c, o.emblem); c.restore(); }
    D.eye(c, -38, -150, 25, { ...o, t }); D.eye(c, 38, -150, 25, { ...o, t });
    D.cheeks(c, 70, -116, 17);
    const m = o.mouth || 0; if (m > 0.05) { D.blob(c, [[-24, -122], [24, -122], [10, -112 + m * 34], [0, -100 + m * 40], [-10, -112 + m * 34]], '#e8590c', 6); D.ell(c, 0, -112 + m * 20, 9, 5 + m * 6, '#ff8a94', 0); }
    D.blob(c, [[-30, -122], [-14, -140], [14, -140], [30, -122], [0, -106]], '#ff922b', 6);
  });

  const SPEC = {
    vaca: { col: '#ffffff', belly: '#ffe3ec', limb: '#ffffff', hoof: '#6b4a45', rx: 98, ry: 96 },
    rana: { col: '#69db7c', belly: '#d8f5a2', limb: '#51cf66', hoof: '#51cf66', rx: 82, ry: 76 },
    cerdo: { col: '#ffa8c5', belly: '#ffd0e0', limb: '#ffa8c5', hoof: '#e8709a', rx: 100, ry: 94 },
    elefante: { col: '#9db8dc', belly: '#c6d8f0', limb: '#9db8dc', hoof: '#86a3cb', rx: 120, ry: 112 },
  };
  // cuerpo comun de juguete + cabeza propia
  D.animal = (c, kind, o) => place(c, { sw: 125, ...o }, () => {
    const p = SPEC[kind], t = o.t, by = -58 - p.ry, wag = Math.sin(t * (o.wag || 5));
    if (o.cape && !o.back) D.cape(c, o.cape, p.rx * 0.95, by - p.ry * 0.7, p.ry * 1.75, t, o.blow);
    // cola
    if (kind === 'vaca') { const e = [p.rx + 74 + wag * 8, by - 40 + wag * 26]; D.tube(c, [[p.rx - 16, by + 20], [p.rx + 62, by + 40], e], 9, '#fff'); D.ell(c, e[0], e[1] - 10, 16, 24, '#6b4a45', 6, 0.3); }
    if (kind === 'cerdo') { c.save(); c.translate(p.rx - 6, by + 10); D.curly(c, 1, wag); c.restore(); }
    if (kind === 'elefante') { const e = [p.rx + 60, by + 46 + wag * 14]; D.tube(c, [[p.rx - 14, by + 16], [p.rx + 44, by], e], 9, p.col); D.ell(c, e[0], e[1] + 6, 10, 15, '#5c6f93', 5); }
    // patas
    const lw = kind === 'elefante' ? 62 : kind === 'rana' ? 30 : 42;
    for (const s of [-1, 1]) { const lx = s * p.rx * 0.48 + s * (o.spread || 0); if (kind === 'rana') { D.tube(c, [[s * 50, by + 40], [s * 118, by + 30], [s * 82, -14]], 26, p.limb); D.ell(c, s * 98, -10, 44, 14, p.limb, 7); } else { D.rr(c, lx - lw / 2, -84, lw, 82, 16, p.limb); D.rr(c, lx - lw / 2, -24, lw, 22, 10, p.hoof, 6); } }
    // cuerpo
    D.ell(c, 0, by, p.rx, p.ry, p.col);
    if (kind === 'vaca') { c.save(); c.beginPath(); c.ellipse(0, by, p.rx - 3, p.ry - 3, 0, 0, TAU); c.clip(); D.ell(c, -74, by - 30, 44, 50, '#4a3a42', 0); D.ell(c, 84, by + 34, 40, 46, '#4a3a42', 0); c.restore(); }
    if (!o.back) D.ell(c, 0, by + 22, p.rx * 0.62, p.ry * 0.62, p.belly, 0);
    // brazos: angulo 0 = abajo, + = arriba; clap = manos juntas delante
    const arm = (s) => { const a = s < 0 ? (o.armL ?? 0.3) : (o.armR ?? 0.3), sh = [s * p.rx * 0.8, by - p.ry * 0.35], L = p.rx * 0.95; let hx = sh[0] + s * Math.sin(a) * L, hy = sh[1] + Math.cos(a) * L; if (o.clap !== undefined) { hx = s * lerp(p.rx * 1.25, 14, o.clap); hy = by - 6 - 10 * o.clap; } const mid = [(sh[0] + hx) / 2 + s * 16, (sh[1] + hy) / 2 + 10]; D.tube(c, [sh, mid, [hx, hy]], kind === 'elefante' ? 44 : kind === 'rana' ? 20 : 30, p.limb); D.ell(c, hx, hy, kind === 'elefante' ? 27 : 20, kind === 'elefante' ? 25 : 18, p.hoof, 6); };
    if (kind !== 'elefante') { arm(-1); arm(1); }
    // cabeza
    c.save(); c.translate(0, by - p.ry * 0.72); c.rotate((o.headRot || 0)); HEAD[kind](c, { ...o, col: p.col }); c.restore();
    if (kind === 'elefante') { arm(-1); arm(1); }
    if (kind === 'vaca' && !o.back) { D.rr(c, -52, by - 66, 104, 16, 8, '#e64545', 6); D.ell(c, 0, by - 36, 20, 21, '#ffd43b', 6); D.ell(c, 0, by - 30, 5, 5, INK, 0); }
  });
  D.icon = (c, k) => {
    if (k === 'rayo') { c.beginPath(); [[14, -62], [-34, 10], [-4, 10], [-16, 62], [36, -14], [6, -14]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.closePath(); D.fs(c, '#ffd43b', 8); }
    if (k === 'ala') for (const s of [-1, 1]) D.blob(c, [[s * 4, 30], [s * 4, -14], [s * 40, -48], [s * 74, -40], [s * 64, -14], [s * 54, 4], [s * 40, 18], [s * 26, 30]], '#ffffff', 7);
    if (k === 'pesa') { D.rr(c, -46, -9, 92, 18, 6, '#ced4da', 7); for (const s of [-1, 1]) { D.rr(c, s * 44 - 12, -38, 24, 76, 9, '#495057', 7); D.rr(c, s * 66 - 9, -26, 18, 52, 8, '#868e96', 7); } }
    if (k === 'estrella') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 28 : 62; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); D.fs(c, '#fff3bf', 8); }
  };
  D.curly = (c, k, w = 0) => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * TAU * 1.6 + w * 0.5; pts.push([u * 62 * k + Math.sin(a) * 17 * k, -u * 20 * k - (1 - Math.cos(a)) * 15 * k]); } D.tube(c, pts, 13 * k, '#ff8fb3'); };
  const HEAD = {
    vaca(c, o) {
      for (const s of [-1, 1]) { D.blob(c, [[s * 40, -112], [s * 78, -128], [s * 92, -170], [s * 58, -148], [s * 24, -132]], '#ffe8b8', 7); D.ell(c, s * 118, -78, 42, 22, s < 0 ? '#4a3a42' : '#fff', 7, s * 0.3); D.ell(c, s * 118, -78, 22, 10, '#ffb3c7', 0, s * 0.3); }
      D.ell(c, 0, -62, 96, 80, '#fff');
      c.save(); c.beginPath(); c.ellipse(0, -62, 92, 76, 0, 0, TAU); c.clip(); D.ell(c, 58, -96, 52, 54, '#4a3a42', 0); if (o.back) D.ell(c, -40, -50, 48, 44, '#4a3a42', 0); c.restore();
      D.blob(c, [[-30, -138], [-16, -164], [2, -146], [18, -166], [30, -136], [0, -122]], '#6b4a45', 6);
      if (o.back) return;
      D.eye(c, -40, -88, 24, o); if (o.eyes === 'happy') { c.save(); c.globalCompositeOperation = 'source-over'; D.ell(c, 42, -86, 27, 25, '#fff', 0); c.restore(); } D.eye(c, 42, -88, 24, o);
      D.ell(c, 0, -26, 78, 46, '#ffb3c7'); D.ell(c, -30, -42, 9, 12, '#c2607e', 0); D.ell(c, 30, -42, 9, 12, '#c2607e', 0); D.mouth(c, 0, -20, 52, o.mouth || 0);
    },
    rana(c, o) {
      for (const s of [-1, 1]) D.ell(c, s * 62, -112, 42, 42, o.col);
      D.ell(c, 0, -52, 122, 74, o.col); for (const s of [-1, 1]) D.ell(c, s * 62, -104, 36, 32, o.col, 0);
      if (o.back) return;
      D.eye(c, -62, -114, 28, o); D.eye(c, 62, -114, 28, o); D.ell(c, -12, -72, 4, 5, INK, 0); D.ell(c, 12, -72, 4, 5, INK, 0); D.cheeks(c, 92, -48, 19);
      const m = o.mouth || 0; if (m > 0.3) D.ell(c, 0, 14, 60 * m, 36 * m, '#d8f5a2', 6); if (o.eyes === 'sad' && m < 0.1) D.frown(c, 0, -34, 70); else D.mouth(c, 0, -40, 96, m * 0.55);
    },
    cerdo(c, o) {
      for (const s of [-1, 1]) { D.blob(c, [[s * 26, -124], [s * 62, -168], [s * 108, -150], [s * 96, -94], [s * 68, -84]], '#ff8fb3'); }
      D.ell(c, 0, -62, 104, 86, o.col); if (o.back) return;
      D.eye(c, -48, -90, 23, o); D.eye(c, 48, -90, 23, o); D.cheeks(c, 78, -44, 18, 'rgba(240,70,110,.4)');
      D.mouth(c, 0, -14, 48, o.mouth || 0); D.ell(c, 0, -48, 40, 29, '#ff7fa8'); D.ell(c, -14, -48, 7, 11, '#a83a60', 0); D.ell(c, 14, -48, 7, 11, '#a83a60', 0);
    },
    elefante(c, o) {
      const f = Math.sin(o.t * 4) * 0.08 + (o.ears || 0);
      for (const s of [-1, 1]) { c.save(); c.translate(s * 66, -70); c.rotate(s * f); D.blob(c, [[0, -62], [s * 74, -104], [s * 146, -52], [s * 134, 44], [s * 62, 76], [0, 36]], o.col); D.blob(c, [[s * 14, -38], [s * 70, -72], [s * 116, -38], [s * 106, 26], [s * 56, 48], [s * 14, 20]], '#ffc2d4', 0); c.restore(); }
      D.ell(c, 0, -66, 102, 90, o.col); if (o.back) return;
      D.eye(c, -46, -92, 24, o); D.eye(c, 46, -92, 24, o); D.cheeks(c, 76, -50, 18);
      const m = o.mouth || 0; if (m > 0.05) D.mouth(c, 0, -14, 60, m);
      const k = o.trunk || 0, sw = Math.sin(o.t * 2.5) * 14; const tip = [lerp(sw, 150, k), lerp(56, -150, k)], mid = [lerp(-6, 60, k), lerp(16, 50, k)];
      D.tube(c, [[0, -52], mid, tip], 38, o.col); if (k < 0.5) for (const q of [0.35, 0.6]) { c.beginPath(); c.moveTo(-14 + sw * q, -52 + 108 * q); c.quadraticCurveTo(sw * q, -44 + 108 * q, 14 + sw * q, -52 + 108 * q); D.fs(c, null, 4); }
    },
  };
  globalThis.D = D;
})();
