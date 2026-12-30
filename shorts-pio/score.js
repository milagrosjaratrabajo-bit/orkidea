// LA PARTITURA: un guion que avanza por tiempos; la voz marca el ritmo y nada se solapa.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U, MU = node ? require('./engine/music') : globalThis.MUSIC, VOICE = node ? require('./voice') : globalThis.VOICE;
  const { m, makeClock, placeBar } = MU, FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT), SAFE = U.safeArea(W, H), clock = makeClock({ bpm: 120, offset: 0 }), { T, BEAT } = clock;
  let b = 0; const M = {}, vo = [], scenes = [], calls = [], modes = [], sfx = [];
  const now = () => b * BEAT, wait = (n) => { b += n; }, bar = () => { b = Math.ceil(b / 4) * 4; };
  const mark = (k) => { M[k] = now(); }, fx = (k, d = 0) => sfx.push({ k, t: now() + d * BEAT });
  const say = (k, gap = 0.6) => { const v = VOICE[k]; vo.push({ k, who: v.who, t: now(), end: now() + v.dur, text: v.text, env: v.env }); if (M['v_' + k] === undefined) M['v_' + k] = now(); b = Math.ceil((now() + v.dur) / BEAT + gap); };
  const mode = (k) => { modes.push({ k, bar: Math.round(b / 4) }); };
  const scene = (k, md) => { bar(); scenes.push({ k, t: now() }); mode(md); };
  const call = (who, dur) => { calls.push({ who, t: now(), dur }); };

  // SHORT 1: adivina quien se esconde
  scene('s1', 'misterio'); mark('s1'); say('p1'); const G = [['vaca', 1.2, 'p2'], ['cerdo', 0.6, 'p4'], ['rana', 0.55, 'p6']];
  G.forEach(([who, d, l], i) => { if (i) { bar(); mode('misterio'); mark('g' + i); say(i === 1 ? 'p3' : 'p5'); } else mark('g0'); call(who, d); wait(2); mark('q' + i); for (let j = 0; j < 4; j++) { fx('tic'); wait(1); } bar(); mark('r' + i); fx('abre'); mode('triunfo'); wait(1); say(l); call(who, d); wait(3); });
  bar(); mode('fiesta'); mark('all'); say('p7'); wait(3); bar(); mark('e1');
  // SHORT 2: el sombrero
  scene('s2', 'accion'); mark('s2'); say('c1'); say('c2'); mark('run1'); fx('zum'); wait(2); mark('skid'); say('c3'); mark('run2'); fx('zum'); wait(1); mark('crash'); fx('golpe'); wait(1); say('c4'); bar(); mode('misterio'); say('c5'); mark('run3'); for (let i = 0; i < 4; i++) { fx('paso'); wait(1); } bar(); mark('catch'); fx('tachan'); mode('triunfo'); say('c6'); mark('give'); fx('pop'); wait(1); say('c7'); call('vaca', 1.2); wait(4); bar(); mark('e2');
  // SHORT 3: el elefante en el lodo
  scene('s3', 'accion'); mark('s3'); say('g1'); say('g2'); bar(); mode('silencio'); ['n1', 'n2', 'n3'].forEach((n, j) => { mark('pull' + j); fx('jala'); const q = b; say(n, 0); b = q + 4; }); mark('free'); fx('abre'); mode('triunfo'); call('elefante', 1.1); wait(2); mark('splat'); fx('splat'); wait(2); say('g3'); say('g4'); wait(4); bar(); mark('e3');
  const DURATION = now();

  // musica: 4 acordes por ambiente
  const CH = { C: ['G3 C4 E4', 'C2'], F: ['A3 C4 F4', 'F1'], G: ['G3 B3 D4', 'G1'], Am: ['A3 C4 E4', 'A1'], Dm: ['A3 D4 F4', 'D2'], Em: ['G3 B3 E4', 'E2'] };
  const PROG = { calma: ['C', 'Am', 'F', 'G'], misterio: ['Am', 'Dm', 'Am', 'G'], accion: ['C', 'G', 'Am', 'F'], triunfo: ['F', 'G', 'C', 'C'], triste: ['Am', 'Em', 'F', 'G'], fiesta: ['C', 'F', 'G', 'C'], silencio: null };
  const bars = []; const nb = Math.ceil(DURATION / (4 * BEAT));
  for (let i = 0, cur = null, st = 0; i < nb; i++) { const x = [...modes].reverse().find((q) => q.bar <= i); if (x !== cur) { cur = x; st = i; } const p = PROG[x.k], c = p && CH[p[(i - st) % 4]]; bars.push({ mode: x.k, i: i - st, notes: c && c[0].split(' ').map(m), bass: c && m(c[1]) }); }
  const HOOK = {
    calma: [[['E5', 0, 2], ['G5', 2, 2], ['C5', 4, 3]], [['C5', 0, 2], ['E5', 2, 2], ['A4', 4, 3]], [['F5', 0, 2], ['E5', 2, 1], ['D5', 3, 1], ['C5', 4, 3]], [['D5', 0, 2], ['E5', 2, 1], ['D5', 3, 1], ['B4', 4, 3]]],
    accion: [[['C5', 0, 3], ['G4', 3, 1], ['C5', 4, 1], ['E5', 5, 1], ['G5', 6, 2]], [['D5', 0, 3], ['B4', 3, 1], ['D5', 4, 2], ['G5', 6, 2]], [['A5', 0, 2], ['G5', 2, 1], ['E5', 3, 1], ['C5', 4, 2], ['E5', 6, 2]], [['F5', 0, 1], ['E5', 1, 1], ['D5', 2, 1], ['C5', 3, 1], ['D5', 4, 3]]],
    triunfo: [[['A4', 0, 1], ['C5', 1, 1], ['F5', 2, 2], ['A5', 4, 3]], [['B4', 0, 1], ['D5', 1, 1], ['G5', 2, 2], ['B5', 4, 3]], [['C6', 0, 2], ['G5', 2, 1], ['E5', 3, 1], ['G5', 4, 2], ['C6', 6, 2]], [['G5', 0, 1], ['E5', 1, 1], ['C5', 2, 4]]],
    triste: [[['E5', 0, 4], ['C5', 4, 4]], [['B4', 0, 4], ['G4', 4, 4]], [['A4', 0, 3], ['C5', 3, 1], ['F5', 4, 4]], [['D5', 0, 8]]],
  };
  HOOK.fiesta = [...HOOK.accion.slice(0, 1), [['A4', 0, 1], ['C5', 1, 1], ['F5', 2, 2], ['A5', 4, 1], ['G5', 5, 1], ['F5', 6, 2]], [['G5', 0, 1], ['F5', 1, 1], ['D5', 2, 2], ['B4', 4, 1], ['D5', 5, 1], ['G5', 6, 2]], [['E5', 0, 1], ['D5', 1, 1], ['C5', 2, 2], ['G5', 4, 1], ['C6', 5, 2]]];
  const hook = []; bars.forEach((x, i) => { const h = HOOK[x.mode]; if (h) placeBar(clock, h[x.i % 4], i).forEach((n) => hook.push({ ...n, mode: x.mode })); });
  const S = {}; scenes.forEach((s, i) => { S[s.k] = [s.t, i + 1 < scenes.length ? scenes[i + 1].t : DURATION]; });
  const av = (t) => ({ t, sync: 'av' });
  const markers = { vaca: av(M.r0), cerdo: av(M.r1), rana: av(M.r2), splat: av(M.free) };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, S, M, m, vo, scenes, calls, sfx, bars, hook, markers, subtitles: vo.map((v) => ({ t: v.t, end: v.end + 0.25, text: v.text })) };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
