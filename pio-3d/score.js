// LA PARTITURA: un guion que avanza por tiempos; la voz marca el ritmo y nada se solapa.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U, MU = node ? require('./engine/music') : globalThis.MUSIC, VOICE = node ? require('./voice') : globalThis.VOICE;
  const { m, makeClock, placeBar } = MU, FPS = 24, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT), SAFE = U.safeArea(W, H), clock = makeClock({ bpm: 120, offset: 0 }), { T, BEAT } = clock;
  let b = 0; const M = {}, vo = [], scenes = [], calls = [], modes = [], sfx = [];
  const now = () => b * BEAT, wait = (n) => { b += n; }, bar = () => { b = Math.ceil(b / 4) * 4; };
  const mark = (k) => { M[k] = now(); }, fx = (k, d = 0) => sfx.push({ k, t: now() + d * BEAT });
  const say = (k, gap = 0.6) => { const v = VOICE[k]; vo.push({ k, who: v.who, t: now(), end: now() + v.dur, text: v.text, env: v.env }); if (M['v_' + k] === undefined) M['v_' + k] = now(); b = Math.ceil((now() + v.dur) / BEAT + gap); };
  const mode = (k) => { modes.push({ k, bar: Math.round(b / 4) }); };
  const scene = (k, md) => { bar(); scenes.push({ k, t: now() }); mode(md); };
  const call = (who, dur) => { calls.push({ who, t: now(), dur }); };

  // EL HUEVO: tiempos en segundos (los mismos que usa animar.py)
  const at = (t) => { b = t / BEAT; }, F = (k, ...ts) => ts.forEach((t) => sfx.push({ k, t }));
  scene('todo', 'silencio'); [[2, 'misterio'], [10, 'accion'], [12, 'silencio'], [14, 'accion'], [18, 'triste'], [22, 'triunfo'], [26, 'fiesta']].forEach(([t, k]) => { at(t); mode(k); });
  F('caida', 0); F('splat', 0.5); F('zum', 0.5); F('paso', 3, 3.25, 3.5, 3.75, 4, 4.25); F('toc', 5, 5.5, 6); F('toc', 8, 8.5); F('pop', 8.6); F('paso', 9.5, 9.75, 10, 10.25, 10.5, 10.75); F('zum', 11.25); F('golpe', 11.75); F('brillo', 12.25); F('zum', 15); F('golpe', 15.5); F('jala', 16, 16.5); F('puf', 17); F('golpe', 17.5); F('toc', 20.5, 21, 21.5); F('abre', 22); F('zum', 22.3); F('pop', 23); F('tachan', 23.25); F('zum', 24.5); F('pop', 25); F('caida', 29.4);
  at(2); say('eh'); at(12.25); say('ay'); at(23.5); say('hola'); at(24.75); say('wow'); at(30); M.land = 0.5; M.bonk = 11.75; M.open = 22;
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
  const markers = { huevo: av(M.land), choque: av(M.bonk), abre: av(M.open) };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, S, M, m, vo, scenes, calls, sfx, bars, hook, markers, subtitles: vo.map((v) => ({ t: v.t, end: v.end + 0.25, text: v.text })) };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
