// LA MUSICA: sintetiza todo el sonido desde score.js -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, SVF, Saw, rng } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, R } = sc;
const N = Math.ceil(DURATION * SR), bus = () => new Bus(N);
const drums = bus(), bass = bus(), chordsB = bus(), lead = bus(), fx = bus(), animals = bus(), voice = bus(), verb = bus();
const { clamp, lerp } = require('./engine/util');

// ---- animales ----
const env = (u, a, r) => Math.min(1, u / a, (1 - u) / r);
function synth(dur, f) { const n = Math.round(dur * SR), o = new Float32Array(n); f(o, n); let p = 0; for (const v of o) p = Math.max(p, Math.abs(v)); for (let i = 0; i < n; i++) o[i] /= p || 1; return o; }
const moo = () => synth(1.2, (o, n) => { const s = new Saw(), a = new SVF(), b = new SVF(); for (let i = 0; i < n; i++) { const u = i / n, f0 = u < 0.35 ? lerp(140, 185, u / 0.35) : lerp(185, 135, (u - 0.35) / 0.65); const open = Math.sin(Math.PI * clamp((u - 0.12) / 0.8)); const x = s.next(f0 * (1 + 0.012 * Math.sin(i / SR * 34))); o[i] = (a.lp(x, 260 + 520 * open, 1.4) + 0.5 * open * b.bp(x, 720, 5)) * env(u, 0.1, 0.25); } });
const croak = () => synth(0.55, (o, n) => { const a = new SVF(), b = new SVF(), s = new Saw(); for (let i = 0; i < n; i++) { const t = i / SR, k = t < 0.2 ? 0 : 1, q = k ? (t - 0.24) / 0.3 : t / 0.2; if (q < 0 || q > 1) { o[i] = 0; continue; } const am = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * 38 * t), 2); const x = s.next(k ? lerp(230, 300, q) : lerp(180, 215, q)); o[i] = (a.bp(x, k ? 1150 : 750, 4) + 0.6 * b.bp(x, 1900, 5)) * (0.25 + am) * env(q, 0.1, 0.3); } });
const oink = () => synth(0.6, (o, n) => { const r = rng(5), a = new SVF(), b = new SVF(), s = new Saw(); for (let i = 0; i < n; i++) { const t = i / SR, k = t < 0.26 ? 0 : 1, q = k ? (t - 0.31) / 0.28 : t / 0.26; if (q < 0 || q > 1) { o[i] = 0; continue; } const am = 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 27 * t)); const x = s.next(lerp(210, 390, k ? 1 - Math.abs(2 * q - 1) : q)) * 0.7 + r() * 0.45; o[i] = (a.bp(x, lerp(600, 1300, q), 3) + 0.4 * b.bp(x, 2300, 4)) * am * env(q, 0.12, 0.3); } });
const trumpet = () => synth(1.1, (o, n) => { const s = new Saw(), s2 = new Saw(), a = new SVF(), r = rng(9); for (let i = 0; i < n; i++) { const u = i / n, t = i / SR; const f = (u < 0.25 ? lerp(330, 640, u / 0.25) : lerp(640, 520, (u - 0.25) / 0.75)) * (1 + 0.03 * Math.sin(2 * Math.PI * 11 * t)); o[i] = a.lp(s.next(f) + 0.6 * s2.next(f * 1.5) + 0.25 * r(), 2600, 1.2) * env(u, 0.05, 0.25) * (0.8 + 0.2 * Math.sin(2 * Math.PI * 24 * t)); } });
const CALL = { vaca: [moo(), 0.5], rana: [croak(), 0.4], cerdo: [oink(), 0.4], elefante: [trumpet(), 0.3] };
for (const c of sc.calls) { const [b, g] = CALL[c.who]; animals.addMono(b, c.t, g, 0.15); verb.addMono(b, c.t, g * 0.25); }

const plop = (k = 1) => synth(0.13, (o, n) => { let ph = 0; for (let i = 0; i < n; i++) { const u = i / n; ph += 2 * Math.PI * k * lerp(380, 1050, u * u) / SR; o[i] = Math.sin(ph) * Math.exp(-u * 3.5) * Math.min(1, i / 40) * (1 - u); } });
// ---- que partes tienen ritmo completo ----
const full = (b) => R.some((r) => b >= r + 6 && b < r + 10) || (b >= 54 && b < 71);
const thinking = (b) => R.some((r) => b >= r + 4 && b < r + 6);
const party = (b) => b >= 55 && b < 71;
const K = I.kick(), CL = I.clap(), SH = [I.shaker(1, 15), I.shaker(0.6, 16)], HC = I.hat(false, 11), CR = I.crash(18);
clock.eachStep(2, 74, 8, (t, b, s) => {
  if (b >= 48 && b < 54) { if (s % 4 === 0) drums.addMono(K, t, 0.45); if (s % 4 === 2) drums.addMono(CL, t, 0.2); }
  if (full(b)) {
    if (s % 4 === 0 || (party(b) && s % 2 === 0)) drums.addMono(K, t, 0.75);
    if (s % 4 === 2) drums.addMono(CL, t, 0.4);
    drums.addMono(SH[s % 2], t, 0.22, 0.3); if (party(b) && s % 2) drums.addMono(HC, t, 0.14, -0.3);
  } else if (!thinking(b) && b >= 6 && s % 2 === 0) drums.addMono(SH[(s / 2) % 2], t, 0.13, 0.3);
});
// ---- bajo y acordes ----
clock.eachStep(0, 74, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return; const r = c.bass + 12;
  if (full(b)) {
    if (s % 2 === 0) bass.addMono(I.bass(s % 4 === 0 ? r : r + 7, BEAT * 0.45, { sub: 0.7 }), t, 0.5);
    if (s % 4 === 2 || s === 7 || s === 3) c.notes.forEach((n, i) => chordsB.addMono(I.guitar(n + 12, 0.3, { bright: 0.7, seed: i + s }), t + i * 0.008, 0.13, -0.25));
  } else if (thinking(b)) { if (s === 0 || s === 4) chordsB.addMono(I.pizz(r + 12), t, 0.25); }
  else if (b >= 2 && s % 2 === 0) { const n = [r + 12, c.notes[1], c.notes[2], c.notes[1]][s / 2]; chordsB.addMono(I.pizz(n), t, 0.3, s % 4 ? 0.2 : -0.2); } // pasitos de puntillas
});
for (const n of sc.hook) { const a = I.marimba(n.midi + 12, {}), g = I.musicBox(n.midi + 12, {}); const pan = 0.15; lead.addMono(a, n.t, 0.42, pan); lead.addMono(g, n.t, 0.1, -pan); verb.addMono(a, n.t, 0.1);
  if (n.t >= ev.jump - 0.01) { const w = I.brassNote(n.midi, n.dur * 0.8, { bright: 0.8 }); lead.addStereo(w.L, w.R, n.t, 0.12); } }
for (const n of sc.soft) { const g = I.musicBox(n.midi + 12, {}); lead.addMono(g, n.t, 0.2); verb.addMono(g, n.t, 0.12); }

// ---- efectos ligados a la imagen ----
for (const k of [0, 1, 2, 2.5, 3]) fx.addMono(I.woodTick(0.8 + k * 0.1), T(0, k), 0.6);
fx.addMono(I.thwack(), ev.crack, 0.35); for (const k of [1, 2]) fx.addMono(I.woodTick(1.4), T(1, k), 0.5);
fx.addMono(plop(1), ev.hatch, 0.9); fx.addMono(CR, ev.hatch, 0.2); fx.addMono(I.boing(), ev.hatch + 0.02, 0.25);
'QUIENSE'.split('').forEach((_, i) => fx.addMono(plop(1 + i * 0.12), T(6, i * 0.25), 0.25, -0.3 + i * 0.1));
sc.think.forEach((q) => { for (let i = 0; i < 8; i++) fx.addMono(I.woodTick(i % 2 ? 0.8 : 1.1), q.t0 + i * BEAT, 0.3); q.dots.forEach((t, i) => fx.addMono(I.musicBox(m('C5') + [0, 4, 7, 12][i], {}), t, 0.3)); });
ev.reveal.forEach((t, i) => { fx.addMono(CR, t, 0.4, -0.2); fx.addMono(plop(0.8), t, 0.9); fx.addMono(I.thud(90, 0.1), t, 0.6); fx.addMono(I.boing(), t + 0.03, 0.25); if (i === 1) fx.addMono(I.noiseSweep(0.6, 2500, 500, { q: 0.8 }), t, 0.5); });
for (const t of ev.count) fx.addMono(plop(1.2), t, 0.5);
for (const t of sc.claps) fx.addMono(CL, t, 0.55);
for (const t of [...sc.jumps, ...sc.frogJumps]) fx.addMono(I.boing(), t, 0.2);
for (const t of sc.spins) fx.addMono(I.noiseSweep(0.9, 500, 3000, { q: 1.2, pink: true, shape: (x) => Math.sin(Math.PI * x) }), t, 0.3);
fx.addMono(CR, ev.clap, 0.25); fx.addMono(CR, ev.all, 0.35); fx.addMono(plop(0.7), ev.irisEnd + 0.35, 0.5);

// ---- voz ----
for (const v of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, 'voz', v.k + '.wav'), { at: 0 }); voice.addStereo(b.L, b.R, v.t, 0.6); verb.addMono(b.L, v.t, 0.03); }
MIX.duck([drums, bass, chordsB, lead], voice, { depth: 0.55 });
const stems = { drums, bass, chords: chordsB, lead, fx, animals, voice, verb: reverb(verb, { room: 0.6, damp: 0.4 }) };
const GAIN = { drums: 0.45, bass: 0.5, chords: 2.0, lead: 0.7, fx: 0.7, animals: 0.9, voice: 1.5, verb: 0.8 };
const out = path.join(__dirname, 'out'); require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30); for (const t of ev.reveal) MIX.gate(mix, t - 0.12, t - 0.002);
MIX.fadeOut(mix, DURATION - 0.8, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 }); MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`out/music.wav ${DURATION.toFixed(1)}s ${M.lufs.toFixed(1)} LUFS`);
