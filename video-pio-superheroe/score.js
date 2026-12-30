// LA PARTITURA: un guion que avanza por tiempos; la voz marca el ritmo y nada se solapa.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U, MU = node ? require('./engine/music') : globalThis.MUSIC, VOICE = node ? require('./voice') : globalThis.VOICE;
  const { m, makeClock, placeBar } = MU, FPS = 30, FORMAT = '16:9', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT), SAFE = U.safeArea(W, H), clock = makeClock({ bpm: 120, offset: 0 }), { T, BEAT } = clock;
  let b = 0; const M = {}, vo = [], scenes = [], calls = [], modes = [], sfx = [];
  const now = () => b * BEAT, wait = (n) => { b += n; }, bar = () => { b = Math.ceil(b / 4) * 4; };
  const mark = (k) => { M[k] = now(); }, fx = (k, d = 0) => sfx.push({ k, t: now() + d * BEAT });
  const say = (k, gap = 0.6) => { const v = VOICE[k]; vo.push({ k, who: v.who, t: now(), end: now() + v.dur, text: v.text, env: v.env }); if (M['v_' + k] === undefined) M['v_' + k] = now(); b = Math.ceil((now() + v.dur) / BEAT + gap); };
  const mode = (k) => { modes.push({ k, bar: Math.round(b / 4) }); };
  const scene = (k, md) => { bar(); scenes.push({ k, t: now() }); mode(md); };
  const call = (who, dur) => { calls.push({ who, t: now(), dur }); };

  // 1. caen los huevos
  scene('intro', 'calma'); mark('in'); wait(1); say('a1'); bar(); mark('fall0'); fx('caida', -1); fx('golpe'); wait(2); say('a2'); bar();
  for (const i of [1, 2, 3]) { mark('fall' + i); fx('golpe'); wait(2); } say('a3'); say('a4'); wait(1);
  scene('titulo', 'accion'); mark('title'); wait(2); say('t1'); wait(3); bar();
  const egg = (p, l1, l2, l3, l4, i) => {
    scene('huevo' + i, 'misterio'); wait(1); say(l1); say(l2); bar(); mode('silencio');
    ['n1', 'n2', 'n3'].forEach((n, j) => { mark('tap' + i + j); fx('toc'); const s = b; say(n, 0); b = s + 2; }); wait(2);
    mark('open' + i);
    if (i < 3) { mode('triunfo'); fx('abre'); wait(1); fx('giro'); wait(3); mark('cape' + i); fx('tachan'); say(l3); say(l4); wait(3); bar(); }
    else { fx('puf'); mode('silencio'); wait(3); say(l3); bar(); mode('triste'); say(l4); wait(3); bar(); }
  };
  egg('red', 'b1', 'b2', 'b3', 'b4', 0);
  // 2. velocidad: el sombrero de la vaca
  scene('velocidad', 'accion'); wait(1); say('c1'); say('c2'); mark('run1'); fx('zum'); wait(3); mark('skid'); say('c3'); mark('run2'); fx('zum'); wait(1); mark('crash'); fx('golpe'); wait(2); say('c4'); bar(); mode('misterio'); say('c5');
  mark('run3'); for (let i = 0; i < 6; i++) { fx('paso'); wait(1); } bar(); mark('catch'); fx('tachan'); mode('triunfo'); say('c6'); mark('give'); fx('pop'); wait(1); say('c7'); call('vaca', 1.2); wait(4);
  egg('blue', 'd1', 'd2', 'd3', 'd4', 1);
  // 3. volar: el globo del cerdito
  scene('volar', 'accion'); wait(1); say('e1'); say('e2'); mark('fly1'); fx('zum'); wait(3); say('e3'); mark('flip'); fx('zum'); wait(2); say('e4'); wait(1); mark('fly2'); say('e5'); bar(); mark('grab'); fx('pop'); mode('triunfo'); wait(2); mark('land'); wait(2); say('e6'); call('cerdo', 0.6); wait(4);
  egg('green', 'f1', 'f2', 'f3', 'f4', 2);
  // 4. fuerza: el elefante en el lodo
  scene('fuerza', 'accion'); wait(1); say('g1'); say('g2'); bar(); mode('silencio');
  ['n1', 'n2', 'n3'].forEach((n, j) => { mark('pull' + j); fx('jala'); const s = b; say(n, 0); b = s + 4; }); mark('free'); fx('abre'); mode('triunfo'); call('elefante', 1.1); wait(2); mark('splat'); fx('splat'); wait(3); say('g3'); say('g4'); wait(4);
  egg('gold', 'i1', 'i2', 'i3', 'i4', 3);
  // 5. el mejor superpoder
  scene('abrazo', 'triste'); wait(2); say('j1'); wait(2); say('j2'); mark('walk'); wait(4); bar(); mark('hug'); fx('brillo'); mode('calma'); wait(4); say('j3'); bar(); mark('gold'); fx('tachan'); mode('triunfo'); wait(3); say('j4'); wait(3);
  // 6. baile
  scene('baile', 'fiesta'); wait(1); say('k0'); bar(); ['k1', 'k2', 'k3', 'k4', 'k5'].forEach((k, i) => { mark('d' + i); say(k); b = M['d' + i] / BEAT + 16; });
  mark('dend');
  scene('adios', 'calma'); wait(1); say('l1'); bar(); mark('ask'); for (let i = 0; i < 8; i++) { fx('tic'); wait(1); } mark('askEnd'); say('l2'); say('l3'); wait(2); mark('iris'); wait(4);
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
  const markers = { huevo1: av(M.fall0), title: M.title + 1.5, rojo: av(M.open0), capaRoja: M.cape0 + 1, choque: M.crash + 0.3, atrapa: M.catch + 0.3, azul: av(M.open1), cabeza: M.v_e4 + 0.5, globo: M.v_e6 + 1, verde: av(M.open2), jala: M.pull1 + 0.3, splat: M.splat + 0.4, vacio: M.v_i3 + 0.5, triste: M.v_j1 + 1, abrazo: M.hug + 1, oro: M.v_j4 + 1, corre: M.d0 + 3, vuela: M.d1 + 3, fuerte: M.d2 + 3.1, abrazos: M.d3 + 3, todos: M.d4 + 3, pregunta: M.ask + 1, fin: M.v_l3 + 0.5 };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, S, M, m, vo, scenes, calls, sfx, bars, hook, markers, subtitles: vo.map((v) => ({ t: v.t, end: v.end + 0.25, text: v.text })) };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
