// LA PARTITURA: todos los tiempos (voz, musica e imagen) salen de aqui.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const VOICE = node ? require('./voice') : globalThis.VOICE;
  const { m, makeClock, placeBar, makeChords } = MU;
  const FPS = 30, FORMAT = '16:9', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT), SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = T(75) + 0.5;

  const R = [8, 18, 28, 38]; // compas en que empieza cada adivinanza (10 compases)
  const COUNT = 48, DANCE = 54, BYE = 71;
  const ev = { crack: T(1), hatch: T(2), title: T(6), reveal: R.map((b) => T(b + 6)), count: [49, 50, 51, 52].map((b) => T(b)),
    clap: T(55), jump: T(59), spin: T(63), all: T(67), bye: T(BYE), irisEnd: T(74, 2) };

  const at = {
    i1: T(2, 1), i2: T(3, 2), i3: T(5, 0), t1: T(6, 1),
    v1: T(8, 1), v2: T(10, 1), v3: T(14, 1), v4: T(16, 0),
    r1: T(18, 1), r2: T(21, 1), r3: T(24, 1), r4: T(25, 2),
    c1: T(28, 1), c2: T(31, 0), c3: T(34, 1), c4: T(35, 3),
    e1: T(38, 1), e2: T(39, 3), e3: T(41, 0), e4: T(44, 1), e5: T(45, 3),
    n0: T(48, 0.5), n1: ev.count[0], n2: ev.count[1], n3: ev.count[2], n4: ev.count[3], n5: T(53),
    d0: T(54, 1), d1: ev.clap, d2: ev.jump, d3: ev.spin, d4: ev.all, b1: T(71, 0), b2: T(72, 1),
  };
  const vo = Object.keys(at).map((k) => ({ k, t: at[k], end: at[k] + VOICE[k].dur, text: VOICE[k].text, env: VOICE[k].env })).sort((a, b) => a.t - b.t);
  const subtitles = vo.map((v) => ({ t: v.t, end: v.end + 0.25, text: v.text }));

  // sonidos de los animales (y su boca se abre en el mismo instante)
  const calls = [
    ...[T(9, 1), T(11, 3), T(15, 1), T(17, 0)].map((t) => ({ who: 'vaca', t, dur: 1.2 })),
    ...[T(20, 3), T(22, 0), T(25, 0), T(27, 2)].map((t) => ({ who: 'rana', t, dur: 0.55 })),
    ...[T(30, 0), T(32, 0), T(35, 1), T(37, 1)].map((t) => ({ who: 'cerdo', t, dur: 0.6 })),
    ...[T(44, 0), T(47, 1)].map((t) => ({ who: 'elefante', t, dur: 1.1 })),
  ];
  // turno del nino: 4 puntos que se llenan, uno cada 2 tiempos
  const think = R.map((b) => ({ t0: T(b + 4, 0), t1: T(b + 6), dots: [0, 2, 4, 6].map((k) => T(b + 4, k)) }));

  const CH = { C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' }, Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' } };
  const rows = []; const put = (b, names) => names.forEach((n, i) => rows.push([b + i, 0, 4, n]));
  put(0, ['C', 'G', 'C', 'F', 'G', 'G', 'C', 'G']);
  R.forEach((b) => put(b, ['Am', 'F', 'Am', 'F', 'G', 'G', 'C', 'F', 'G', 'C']));
  put(48, ['F', 'C', 'F', 'C', 'G', 'G', 'C']);
  for (let b = 55; b < 71; b += 4) put(b, ['C', 'F', 'G', 'C']);
  put(71, ['F', 'C', 'G', 'C', 'C']);
  const { chords, chordAt } = makeChords(clock, CH, rows);

  const HOOK = [
    [['G4', 0, 1], ['G4', 1, 1], ['C5', 2, 2], ['E5', 4, 2], ['C5', 6, 2]],
    [['A4', 0, 1], ['A4', 1, 1], ['C5', 2, 2], ['F5', 4, 2], ['C5', 6, 2]],
    [['G4', 0, 1], ['B4', 1, 1], ['D5', 2, 2], ['F5', 4, 1], ['E5', 5, 1], ['D5', 6, 2]],
    [['E5', 0, 1], ['D5', 1, 1], ['C5', 2, 2], ['G5', 4, 1], ['C5', 6, 2]],
  ];
  const hook = [];
  const chorus = (b) => HOOK.forEach((h, i) => hook.push(...placeBar(clock, h, b + i)));
  R.forEach((b) => chorus(b + 6)); for (let b = 55; b < 71; b += 4) chorus(b);
  const soft = [...placeBar(clock, HOOK[0], 2), ...placeBar(clock, HOOK[1], 3), ...placeBar(clock, HOOK[2], 4), ...placeBar(clock, HOOK[0], 6), ...placeBar(clock, HOOK[2], 7),
    ...placeBar(clock, HOOK[1], 71), ...placeBar(clock, HOOK[0], 72), ...placeBar(clock, HOOK[2], 73), ...placeBar(clock, HOOK[3], 74)];
  // contar: la melodia sube con cada numero
soft.push(...placeBar(clock, HOOK[1], 48), ...[49, 50, 51, 52].flatMap((b, i) => [0, 1, 2].map((k) => ({ t: T(b, k), dur: 0.5, midi: m('C5') + [0, 2, 4, 7][i] + [0, 4, 7][k] }))), ...placeBar(clock, HOOK[3], 53));
  const claps = []; for (let t = ev.clap + BEAT; t < ev.jump - 0.01; t += BEAT) claps.push(t);
  const jumps = []; for (let t = ev.jump + 2 * BEAT; t < ev.spin - 0.01; t += 2 * BEAT) jumps.push(t); // despegues
  const frogJumps = [0, 2, 4, 6].map((k) => T(26, k)).filter((t) => t < T(28) - 0.6);
  const spins = [T(63, 2), T(64, 2), T(65, 2), T(66, 0)];

  const S = { intro: [0, T(6)], titulo: [T(6), T(8)], vaca: [T(8), T(18)], rana: [T(18), T(28)], cerdito: [T(28), T(38)], elefante: [T(38), T(48)], contar: [T(48), T(54)], baile: [T(54), T(71)], adios: [T(71), DURATION] };
  const markers = { hatch: { t: ev.hatch, sync: 'av' }, title: T(6, 3), think: T(12, 3), vaca: { t: ev.reveal[0], sync: 'av' }, rana: { t: ev.reveal[1], sync: 'av' }, cerdito: { t: ev.reveal[2], sync: 'av' }, elefante: { t: ev.reveal[3], sync: 'av' }, contar: T(52, 2), clap: T(56, 1), jump: T(60, 1), spin: T(64), all: T(68, 1), bye: T(73) };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, at, vo, subtitles, calls, think, hook, soft, claps, jumps, frogJumps, spins, markers, R, COUNT, DANCE, BYE };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
