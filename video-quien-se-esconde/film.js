// LA PELICULA: dibuja el instante t (funcion pura de t)
(function () {
  const S = globalThis.SCORE, { T, BEAT, ev, clock, R } = S, { clamp, lerp, ease } = U, W = 1920, H = 1080, GY = B.GY, TAU = Math.PI * 2;
  const KIND = ['vaca', 'rana', 'cerdo', 'elefante'], NAME = ['LA VACA', 'LA RANA', 'EL CERDITO', 'EL ELEFANTE'], PLACE = ['prado', 'estanque', 'granja', 'flores'], SC = [1.45, 1.4, 1.4, 1.5];
  const COL = ['#ff6b6b', '#ffa726', '#ffd43b', '#51cf66', '#4dabf7', '#b07cf5', '#ff7ac0'];
  const seg = (t, a, d) => clamp((t - a) / d), hop = (t, amp) => amp * Math.abs(Math.sin(Math.PI * clock.beatPos(t))), sq = (t) => 0.1 * Math.exp(-clock.phase(t) * 6);
  const talk = (t) => { for (const v of S.vo) if (t >= v.t && t < v.end) return v.env[Math.floor((t - v.t) * 30)] || 0; return 0; };
  const call = (who, t) => { for (const k of S.calls) if (k.who === who && t >= k.t && t < k.t + k.dur) return Math.sin(Math.PI * (t - k.t) / k.dur) ** 0.5; return 0; };
  function letters(c, str, x, y, size, t, t0, o = {}) { // letras que saltan una a una
    c.save(); c.font = `400 ${size}px Bungee`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const ws = [...str].map((ch) => ch === ' ' ? size * 0.5 : c.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0); let xx = x - tot / 2;
    [...str].forEach((ch, i) => { const u = (t - t0 - i * (o.step ?? 0.05)) / 0.35; if (u > 0) { const k = ease.outBack(clamp(u), 2.5); c.save(); c.translate(xx + ws[i] / 2, y - 8 * Math.sin(t * 5 + i * 0.7)); c.scale(k, k); c.rotate(Math.sin(t * 3 + i) * 0.04); c.lineJoin = 'round'; c.strokeStyle = D.INK; c.lineWidth = size * 0.3; c.strokeText(ch, -ws[i] / 2, 0); c.strokeStyle = '#fff'; c.lineWidth = size * 0.17; c.strokeText(ch, -ws[i] / 2, 0); c.fillStyle = o.color || COL[i % COL.length]; c.fillText(ch, -ws[i] / 2, 0); c.restore(); } xx += ws[i]; });
    c.restore();
  }
  function burst(c, t, t0, x, y, cols, n = 34, seed = 1) { const a = t - t0; if (a < 0 || a > 1.5) return; for (let i = 0; i < n; i++) { const an = -Math.PI * U.hash(i, seed), v = 500 + 900 * U.hash(i, seed, 2), px = x + Math.cos(an) * v * a, py = y + Math.sin(an) * v * a + 1100 * a * a; c.save(); c.translate(px, py); c.rotate(a * 8 + i); c.globalAlpha = clamp((1.5 - a) * 2); D.ell(c, 0, 0, 24, 12, cols[i % cols.length], 4); c.restore(); } }
  function flash(c, t, t0, k = 0.6) { const a = t - t0 + 1e-6; if (a >= 0 && a < 0.4) { c.fillStyle = `rgba(255,255,255,${k * Math.exp(-a * 11)})`; c.fillRect(-100, -100, W + 200, H + 200); } }
  function rays(c, t, t0, x, y) { const a = seg(t, t0, 0.3); if (t < t0) return; c.save(); c.translate(x, y); c.rotate(t * 0.4); c.globalAlpha = 0.4; for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#fff' : '#ffe066'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 620 * ease.outBack(a), i / 14 * TAU, (i + 0.55) / 14 * TAU); c.fill(); } c.restore(); }
  function pioHost(c, t, o = {}) { const m = talk(t); D.pio(c, { x: 340, y: GY + 60, s: 1.45, t, mouth: m, look: 0.9, armL: 0.25 + 0.2 * Math.sin(t * 6) * (m > 0.05), armR: 0.35 + m * 0.7, sy: 1 + 0.02 * Math.sin(t * Math.PI * 2), ...o }); }

  function egg(c, t) { // 0:0 - 6:0
    B.draw(c, 'prado', t); const x = W / 2, y = GY + 60, born = t >= ev.hatch;
    if (!born) {
      let w = 0; for (const k of [T(0, 0), T(0, 1), T(0, 2), T(0, 2.5), T(0, 3), T(1), T(1, 1), T(1, 2), T(1, 3)]) if (t >= k) w += Math.sin((t - k) * 38) * Math.exp(-(t - k) * 9);
      D.shadow(c, x, y, 190); c.save(); c.translate(x, y); c.rotate(w * 0.17); const sw = 1 + 0.08 * seg(t, T(1, 2), BEAT * 2) * Math.sin(t * 50); c.scale(1.5 * sw, 1.5);
      D.blob(c, [[-115, -30], [-150, -120], [-110, -250], [0, -320], [110, -250], [150, -120], [115, -30], [0, 8]], '#fff6e0', 7); for (const [a, b, r, q] of [[-60, -90, 20, 0], [50, -140, 26, 1], [-34, -190, 17, 2], [68, -56, 14, 3], [8, -62, 12, 4]]) D.ell(c, a, b, r, r, COL[q + 1], 0);
      const k = seg(t, ev.crack, 0.12) * 0.5 + seg(t, T(1, 2), 0.1) * 0.5; if (k > 0) { c.save(); c.beginPath(); c.rect(-140, -260, 280 * k, 260); c.clip(); c.beginPath(); [[-122, -150], [-84, -120], [-56, -162], [-18, -122], [14, -166], [50, -124], [84, -160], [122, -132]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); D.fs(c, null, 8); c.restore(); }
      c.restore(); return;
    }
    rays(c, t, ev.hatch, x, y - 200); burst(c, t, ev.hatch, x, y - 200, ['#fff6e0', '#ffd43b', '#ffa8c5'], 40);
    const a = t - ev.hatch, m = talk(t), up = a < 0.8 ? 330 * Math.sin(Math.PI * a / 0.8) : 0;
    const shy = t >= S.at.i2 && t < S.at.i3;
    D.pio(c, { x, y, s: 2.1, t, lift: up, mouth: m, eyes: a < 0.8 ? 'happy' : 'open', look: shy ? Math.sin((t - S.at.i2) * 4) : 0, armL: a < 1.6 ? 1.6 + 0.4 * Math.sin(t * 18) : 0.3, armR: a < 1.6 || t > S.at.i3 ? 1.7 + 0.4 * Math.sin(t * 14) : 0.3, sy: up ? 1.06 : 1 - sq(t) * 0.6 });
    c.save(); c.translate(x, y - up); c.scale(2.1 * 0.62, 2.1 * 0.62); if (a < 0.8 || true) { c.translate(0, -300); c.rotate(Math.sin(t * 4) * 0.05); D.blob(c, [[-86, 10], [-80, -40], [-40, -82], [0, -92], [40, -82], [80, -40], [86, 10], [52, -12], [26, 14], [0, -12], [-26, 14], [-52, -12]], '#fff6e0', 9); } c.restore(); // cascaron de sombrero
    flash(c, t, ev.hatch);
  }

  function title(c, t) {
    B.draw(c, 'prado', t);
    const pk = (i) => ease.outBack(seg(t, T(6, i * 0.5 + 0.5), 0.4)) * (120 + 0) ;
    [[330, 0, 1.15], [800, 2, 1.1], [1190, 1, 1.15], [1610, 3, 1.05]].forEach(([x, k, s], i) => D.animal(c, KIND[k], { x, y: 1230 - pk(i) - hop(t, 14), s, t, seed: i, look: Math.sin(t * 3 + i) * 0.8, lookY: -0.5, shadow: false }));
    for (const [x, s] of [[330, 1.02], [960, 1.25], [1600, 1.05]]) B.bush(c, x, 1190, s);
    letters(c, '¿QUIÉN SE', W / 2, 300, 170, t, T(6), { step: 0.05 }); letters(c, 'ESCONDE?', W / 2, 500, 200, t, T(6, 1), { step: 0.05 });
  }

  function thinkUI(c, t, i) {
    const q = S.think[i]; if (t < q.t0 || t >= q.t1) return; const x = 700, a = ease.outBack(seg(t, q.t0, 0.3)), pulse = 1 + 0.12 * Math.exp(-clock.phase(t) * 5);
    c.save(); c.translate(x, 300); c.scale(a * pulse, a * pulse); c.rotate(Math.sin(t * 3) * 0.1); c.font = '400 300px Bungee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = D.INK; c.lineWidth = 62; c.strokeText('?', 0, 0); c.strokeStyle = '#fff'; c.lineWidth = 36; c.strokeText('?', 0, 0); c.fillStyle = '#ff5fa2'; c.fillText('?', 0, 0); c.restore();
    q.dots.forEach((d, k) => { const on = ease.outBack(seg(t, d, 0.25)); D.ell(c, x - 135 + k * 90, 530, 30, 30, '#fff', 7); if (on > 0) D.ell(c, x - 135 + k * 90, 530, 24 * on, 24 * on, COL[k + 1], 0); });
  }

  function round(c, t, i) {
    const b = R[i], rv = ev.reveal[i], k = KIND[i], hid = t < rv, x0 = 1230, y0 = GY + 50, cal = call(k, t), a = t - rv;
    c.save(); const z = 1 + 0.05 * seg(t, T(b), 12) * hid + (hid ? 0 : 0.06 * Math.exp(-a * 4)), th = hid ? 0 : 14 * Math.exp(-a * 6); c.translate(1100, 640); c.scale(z, z); c.translate(-1100 + U.noise1(t * 30, 1) * th, -640 + U.noise1(t * 30, 2) * th);
    B.draw(c, PLACE[i], t);
    const wob = cal * Math.sin(t * 45) * 0.025, peek = ease.inOutCubic(seg(t, T(b + 3), 0.6)) * (1 + 0.1 * Math.sin(t * 5));
    if (!hid) rays(c, t, rv, x0, y0 - 330);
    // --- escondidos ---
    if (i === 0) {
      if (hid) { const e = Math.sin(t * 6); D.tube(c, [[x0 + 230, y0 - 130], [x0 + 360, y0 - 150], [x0 + 390 + e * 10, y0 - 250 + e * 40]], 11, '#fff'); D.ell(c, x0 + 392 + e * 10, y0 - 268 + e * 40, 20, 32, '#6b4a45', 7, 0.3); // la cola
        c.save(); c.beginPath(); c.rect(0, 0, W, y0 - 60); c.clip(); D.animal(c, 'vaca', { x: x0 - 20, y: y0 + 150 - 125 * peek, s: 1.3, t, shadow: false, look: -0.8 }); c.restore(); }
      const op = hid ? 0 : seg(t, rv, 0.5); c.save(); c.translate(x0, y0 + 10); c.rotate(wob); c.scale(1 + 0.5 * op, 1 - op); if (op < 1) B.bush(c, 0, 0, 1.35); c.restore();
    }
    if (i === 1) {
      B.water(c, t); B.reeds(c, 1560, 860, t); B.lily(c, 860, 905, 0.6);
      if (hid) { c.save(); c.beginPath(); c.rect(0, 0, W, y0 - 38); c.clip(); const jp = 0; D.animal(c, 'rana', { x: x0, y: y0 + 470 - 130 * peek - 15 * cal - jp, s: 1.4, t, shadow: false, look: Math.sin(t * 2), }); c.restore(); c.beginPath(); c.ellipse(x0, y0 - 36, 190 + 14 * Math.sin(t * 5), 20, 0, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; c.stroke(); for (let q = 0; q < 4; q++) { const u = (t * 0.7 + q / 4) % 1; D.ell(c, x0 - 220 + q * 30 + Math.sin(u * 9 + q) * 8, y0 - 40 - u * 90, 9 + q * 2, 9 + q * 2, `rgba(255,255,255,${0.8 * (1 - u)})`, 0); } }
      else B.lily(c, x0, y0 + 6, 1.6);
    }
    if (i === 2) {
      if (hid) { c.save(); c.translate(x0 + 300, y0 - 170); c.rotate(Math.sin(t * 7) * 0.14); D.curly(c, 2.0, Math.sin(t * 7)); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, W, y0 - 60); c.clip(); D.animal(c, 'cerdo', { x: x0 - 30, y: y0 + 160 - 160 * peek, s: 1.2, t, shadow: false, look: -0.7 }); c.restore(); }
      const op = hid ? 0 : seg(t, rv, 0.5); c.save(); c.translate(x0, y0 + 10); c.rotate(wob); c.scale(1 + 0.4 * op, 1 - op); if (op < 1) B.hay(c, 0, 0, 1.35); c.restore();
    }
    if (i === 3 && hid) { // un elefante enorme "escondido" detras de una florecita
      const shake = t > S.at.e3 ? Math.sin(t * 40) * 3 : 0; D.animal(c, 'elefante', { x: x0 + 40 + shake, y: y0, s: 1.5, t: t * 0.4, sw: 150, eyes: t % 2.4 < 1.5 && t < T(b + 3) ? 'closed' : 'open', look: Math.sin(t * 2.2), armL: 0.1, armR: 0.1 }); B.flower(c, x0 + 40, y0 + 45, 2.6, '#ff5d5d', Math.sin(t * 3) * 0.06);
    }
    // --- descubierto y bailando ---
    if (!hid) {
      const j = clamp(a / 0.5), first = a < 0.5; let lift = first ? 330 * Math.sin(Math.PI * j) : hop(t, 42), sx = 1, sy = 1 - (first ? 0 : sq(t)), arms = 1.9 + 0.5 * Math.sin(t * 2 * Math.PI), rot = Math.sin(Math.PI * clock.beatPos(t)) * 0.05 * (i === 2 ? 2 : 1);
      if (i === 1) { for (const q of S.frogJumps) { const u = (t - q) / (BEAT * 1.3); if (u >= 0 && u < 1) { lift = 190 * 4 * u * (1 - u); arms = 2.6; sy = 1.08; } } }
      D.animal(c, k, { x: x0, y: y0, s: SC[i], t, lift, sy, sx, rot, eyes: cal > 0 ? 'open' : 'happy', mouth: Math.max(cal, 0.35), armL: arms, armR: 3.8 - arms, wag: i === 2 ? 14 : 8, trunk: i === 3 ? ease.inOutCubic(Math.max(cal, 0)) : 0, ears: i === 3 ? 0.25 * cal : 0 });
      const bc = [['#3d9b4f', '#69c46f', '#ff5d5d'], ['#74d9ee', '#d5f7ff', '#4dc4e0'], ['#f5c542', '#ffe48a', '#d99a1e'], ['#ff5d5d', '#ff9ec7', '#ffd43b']][i]; burst(c, t, rv, x0, y0 - 150, bc, 46, i + 3);
      if (i === 3) B.flower(c, x0 - 330, y0 + 60, 2.2, '#ff5d5d', Math.sin(t * 6) * 0.15);
    }
    // Pio ayuda a buscar
    const jumpy = !hid || (i === 1 && t > S.at.r1 && t < T(b + 2)), listen = t > T(b + 1) && t < T(b + 2, 2) && i === 0;
    let pl = jumpy ? hop(t, 34) : 0, search = i === 3 && t < S.at.e3; if (!hid && i === 1) for (const q of S.frogJumps) { const u = (t - q) / (BEAT * 1.3); if (u >= 0 && u < 1) pl = 200 * 4 * u * (1 - u); }
    pioHost(c, t, { lift: pl, rot: hid && i === 3 && t > S.at.e3 && t < S.at.e3 + 0.5 ? -0.12 : 0.04 * Math.sin(t * 3), look: search ? Math.sin(t * 2.6) * 0.9 : 0.9, eyes: !hid && talk(t) < 0.05 ? 'happy' : 'open', armL: !hid ? 1.8 + 0.5 * Math.sin(t * 13) : 0.25, armR: !hid ? 1.8 + 0.5 * Math.cos(t * 13) : listen ? 2.4 : 0.35 + talk(t) * 0.8 });
    flash(c, t, rv); c.restore();
    thinkUI(c, t, i); if (!hid) letters(c, NAME[i], x0 - (i > 1 ? 130 : 0), 180, 150, t, rv + 0.5);
  }

  const POS = [[640, 1.05], [960, 1.05], [1255, 1.0], [1630, 1.1]];
  function count(c, t) {
    B.draw(c, 'prado', t); const all = t >= S.at.n5;
    KIND.forEach((k, i) => { const u = seg(t, T(48) + i * 0.12, 1.4), x = lerp(POS[i][0] + 1500, POS[i][0], ease.outCubic(u)), n = ev.count[i], a = t - n, me = a >= 0 && a < 0.6; D.animal(c, k, { x, y: GY + 60, s: POS[i][1], t, seed: i, lift: me ? (i === 3 ? 60 : 110) * Math.sin(Math.PI * a / 0.6) : all ? hop(t, 50) : u < 1 ? hop(t * 2, 35) : 0, sy: 1 - sq(t) * 0.5, eyes: me || all ? 'happy' : 'open', look: -0.6, mouth: me || all ? 0.6 : 0, armL: me || all ? 2.4 : 0.3, armR: me || all ? 2.4 : 0.3 });
      if (a >= 0) letters(c, String(i + 1), POS[i][0], 330 + (a > 1 ? 0 : -20 * Math.exp(-a * 3)), a < 0.9 ? lerp(290, 220, ease.inOutCubic(clamp(a / 0.9))) : 220, t, n - 0.12, { color: COL[[0, 3, 6, 4][i]] }); });
    pioHost(c, t, { x: 235, s: 1.25, lift: all ? hop(t, 50) : 0, armR: 1.5 + 0.3 * Math.sin(t * 6) });
  }
  function dancer(t, i) { // mismos pasos para todos
    const o = { eyes: 'happy', mouth: 0.4, lift: hop(t, 26), sy: 1 - sq(t), rot: 0.07 * Math.sin(Math.PI * clock.beatPos(t)), armL: 1.2 + 0.9 * Math.sin(Math.PI * clock.beatPos(t)), armR: 1.2 - 0.9 * Math.sin(Math.PI * clock.beatPos(t)) };
    if (t >= ev.clap && t < ev.jump) { const p = clock.phase(t); o.clap = Math.max(0, 1 - Math.min(p, 1 - p) * 3.2); o.lift = 8 * o.clap; o.rot = 0; o.armL = o.armR = 0.7; }
    else if (t >= ev.jump && t < ev.spin) { o.armL = o.armR = 0.6; o.lift = 0; for (const q of S.jumps) { const u = (t - q) / (BEAT * 1.5); if (u >= 0 && u < 1) { o.lift = 170 * 4 * u * (1 - u); o.armL = o.armR = 2.7; o.sy = 1.06; } else if (t < q && q - t < 0.2) o.sy = 1 - 0.18 * (1 - (q - t) / 0.2); } o.rot = 0; }
    else if (t >= ev.spin && t < ev.all) { o.rot = 0; o.armL = o.armR = 1.6; for (const q of S.spins) { const u = (t - q) / 0.95; if (u >= 0 && u < 1) { const cs = Math.cos(ease.inOutQuad(u) * TAU); o.sx = Math.sign(cs || 1) * Math.max(0.12, Math.abs(cs)); o.back = cs < 0; } } }
    else if (t >= ev.all) { const s = Math.sin(Math.PI * clock.beatPos(t) + i * 0.0); o.armL = 2.2 + 0.6 * s; o.armR = 2.2 - 0.6 * s; o.lift = hop(t, 60); }
    return o;
  }
  function dance(c, t) {
    c.save(); const z = 1 + 0.018 * Math.exp(-clock.phase(t) * 5); c.translate(W / 2, 700); c.scale(z, z); c.translate(-W / 2, -700); B.draw(c, 'fiesta', t);
    [[270, 0, 1.05], [610, 1, 1.05], [1300, 2, 1.0], [1670, 3, 1.08]].forEach(([x, k, s], i) => D.animal(c, KIND[k], { x, y: GY + 70, s, t, ...dancer(t, i) }));
    const d = dancer(t, 0), m = talk(t); D.pio(c, { x: W / 2, y: GY + 130, s: 1.55, t, ...d, clap: d.clap || 0, mouth: m, eyes: m > 0.05 ? 'open' : 'happy' });
    if (t >= ev.clap) G.confetti(c, t, ev.clap, { n: 90, seed: 7, spawn: 15 }); c.restore();
    for (const [t0, t1, w] of [[T(54), ev.clap, '¡A BAILAR!'], [ev.clap, ev.jump, '¡APLAUDE!'], [ev.jump, ev.spin, '¡SALTA!'], [ev.spin, ev.all, '¡GIRA!'], [ev.all, ev.bye, '¡TODOS!']]) if (t >= t0 && t < t1) letters(c, w, W / 2, 285, 160, t, t0);
  }
  function bye(c, t) {
    B.draw(c, 'prado', t); KIND.forEach((k, i) => D.animal(c, k, { x: [300, 640, 1290, 1640][i], y: GY + 50, s: POS[i][1], t, seed: i, lift: hop(t, 16), eyes: 'happy', mouth: 0.35, armL: 0.3, armR: 2.5 + 0.4 * Math.sin(t * 9 + i) }));
    const m = talk(t); D.pio(c, { x: W / 2, y: GY + 130, s: 1.75, t, mouth: m, eyes: m > 0.05 ? 'open' : 'happy', armL: 0.3, armR: 2.2 + 0.45 * Math.sin(t * 10), lift: hop(t, 16) });
    if (t > S.at.b2) letters(c, '¡ADIÓS!', W / 2, 330, 200, t, S.at.b2);
  }
  function iris(c, r, x, y) { c.fillStyle = '#2f2350'; c.beginPath(); c.rect(-10, -10, W + 20, H + 20); c.arc(x, y, Math.max(0, r), 0, TAU, true); c.fill('evenodd'); }

  globalThis.LETTERS = letters;
  const SHOTS = [[0, egg], [T(6), title], ...R.map((b, i) => [T(b), (c, t) => round(c, t, i)]), [T(48), count], [T(54), dance], [T(71), bye]];
  Studio.film({
    draw(c, t) {
      t += 1e-6; let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++;
      c.save(); SHOTS[k][1](c, t); c.restore();
      const d = 0.3; for (const [q] of SHOTS.slice(2)) if (Math.abs(t - q) < d) iris(c, 1200 * Math.pow(Math.abs(t - q) / d, 1.3), W / 2, 600);
      if (t > ev.irisEnd) iris(c, lerp(1250, 0, ease.inOutCubic(seg(t, ev.irisEnd, 1.1))), W / 2, 760);
    },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0,
  });
})();
