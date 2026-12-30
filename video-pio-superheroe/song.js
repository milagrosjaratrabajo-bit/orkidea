// LA MUSICA: sintetiza todo el sonido desde score.js -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, SVF, Saw, rng } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m } = sc;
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
// ---- musica por ambiente ----
const K = I.kick(), CL = I.clap(), SN = I.snare(), SH = [I.shaker(1, 15), I.shaker(0.6, 16)], HC = I.hat(false, 11), CR = I.crash(18);
sc.bars.forEach((x, b) => { if (x.mode === 'silencio' || b >= sc.bars.length - 1) return;
  const md = x.mode, go = md === 'triunfo' || md === 'fiesta' || md === 'accion', r = x.bass + 12;
  for (let s = 0; s < 8; s++) { const t = T(b, s / 2);
    if (go) { if (s % 4 === 0 || (md === 'fiesta' && s % 2 === 0)) drums.addMono(K, t, 0.72); if (s % 4 === 2) drums.addMono(md === 'accion' ? SN : CL, t, 0.36); drums.addMono(SH[s % 2], t, 0.2, 0.3); if (s % 2 && md !== 'triunfo') drums.addMono(HC, t, 0.13, -0.3);
      if (md === 'accion' ? true : s % 2 === 0) bass.addMono(I.bass(s % 4 < 2 ? r : r + 7, BEAT * (md === 'accion' ? 0.3 : 0.45), { sub: 0.7 }), t, 0.45);
      if (s % 4 === 2 || s === 7 || s === 3) x.notes.forEach((n, i) => chordsB.addMono(I.guitar(n + 12, 0.3, { bright: 0.7, seed: i + s }), t + i * 0.008, 0.13, -0.25)); }
    else if (md === 'triste') { if (s === 0) x.notes.forEach((n) => { const p = I.padNote(n, 2.1, { cutoff: 900, attack: 0.4, release: 0.8 }); chordsB.addStereo(p.L, p.R, t, 0.06); }); if (s % 2 === 0) chordsB.addMono(I.epiano(x.notes[(s / 2) % 3] + 12, 0.9, {}), t, 0.12); }
    else if (s % 2 === 0) { const n = [r + 12, x.notes[1], x.notes[2], x.notes[1]][s / 2]; chordsB.addMono(I.pizz(n), t, 0.3, s % 4 ? 0.2 : -0.2); if (md === 'calma') drums.addMono(SH[(s / 2) % 2], t, 0.12, 0.3); } } });
for (const n of sc.hook) { if (n.t > DURATION - 2) continue; const up = n.mode === 'triste' || n.mode === 'calma';
  if (up) { const g = I.musicBox(n.midi + 12, {}); lead.addMono(g, n.t, 0.18); verb.addMono(g, n.t, 0.12); }
  else { const a = I.marimba(n.midi + 12, {}); lead.addMono(a, n.t, 0.36, 0.15); verb.addMono(a, n.t, 0.1); const w = I.brassNote(n.midi, n.dur * 0.8, { bright: 0.8 }); lead.addStereo(w.L, w.R, n.t, n.mode === 'accion' ? 0.14 : 0.1); } }
// ---- efectos ligados a la imagen ----
const splat = () => synth(0.45, (o, n) => { const r = rng(3), a = new SVF(); for (let i = 0; i < n; i++) { const u = i / n; o[i] = a.lp(r(), 1800 * Math.exp(-u * 4) + 150, 2) * Math.exp(-u * 6) * (0.6 + 0.4 * Math.sin(u * 90)); } });
const FX = {
  caida: (t) => fx.addMono(I.noiseSweep(0.5, 3000, 400, { q: 1, pink: true }), t, 0.3),
  golpe: (t) => { fx.addMono(I.thud(85, 0.12), t, 0.8); fx.addMono(I.boing(), t + 0.03, 0.2); },
  toc: (t) => { fx.addMono(I.woodTick(0.9), t, 0.8); fx.addMono(I.thwack(), t, 0.3); },
  abre: (t) => { fx.addMono(CR, t, 0.4, -0.2); fx.addMono(plop(0.8), t, 0.9); fx.addMono(I.thud(90, 0.1), t, 0.6); },
  giro: (t) => fx.addMono(I.noiseSweep(1.4, 500, 4000, { q: 1.2, pink: true, shape: (x) => Math.sin(Math.PI * x) }), t, 0.35),
  tachan: (t) => ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => { const w = I.brassNote(m(n) - 12, i === 3 ? 0.7 : 0.1, { bright: 1 }); fx.addStereo(w.L, w.R, t + i * 0.07, 0.2); fx.addMono(I.musicBox(m(n) + 12, {}), t + i * 0.07, 0.25); }),
  zum: (t) => fx.addMono(I.noiseSweep(0.55, 400, 3800, { q: 1, pink: true, shape: (x) => Math.sin(Math.PI * x) }), t, 0.6),
  paso: (t) => fx.addMono(I.pizz(76), t, 0.3), pop: (t) => fx.addMono(plop(1.2), t, 0.6), puf: (t) => fx.addMono(I.noiseSweep(0.5, 900, 200, { q: 0.7 }), t, 0.35),
  jala: (t) => { fx.addMono(I.boing(), t, 0.3); fx.addMono(I.noiseSweep(0.6, 200, 700, { q: 3 }), t, 0.4); },
  splat: (t) => { fx.addMono(splat(), t, 0.8); fx.addMono(I.thud(70, 0.15), t, 0.8); },
  brillo: (t) => [0, 4, 7, 11, 12, 16].forEach((k, i) => { const g = I.musicBox(m('C6') + k, {}); fx.addMono(g, t + i * 0.09, 0.22); verb.addMono(g, t + i * 0.09, 0.2); }),
  tic: (t) => fx.addMono(I.woodTick(1), t, 0.35),
};
for (const e of sc.sfx) FX[e.k](e.t);
for (let t = sc.M.d2 + BEAT * 2; t < sc.M.d3 - 0.1; t += BEAT * 2) fx.addMono(I.thud(70, 0.12), t, 0.6);

// ---- voz ----
for (const v of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, 'voz', v.k + '.wav'), { at: 0 }); voice.addStereo(b.L, b.R, v.t, 0.6); verb.addMono(b.L, v.t, 0.03); }
MIX.duck([drums, bass, chordsB, lead], voice, { depth: 0.55 });
const stems = { drums, bass, chords: chordsB, lead, fx, animals, voice, verb: reverb(verb, { room: 0.6, damp: 0.4 }) };
const GAIN = { drums: 0.45, bass: 0.5, chords: 2.0, lead: 0.7, fx: 0.7, animals: 0.9, voice: 1.5, verb: 0.8 };
const out = path.join(__dirname, 'out'); require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30); for (const k of ['open0', 'open1', 'open2']) MIX.gate(mix, sc.M[k] - 0.1, sc.M[k] - 0.002);
MIX.fadeOut(mix, DURATION - 0.8, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 }); MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`out/music.wav ${DURATION.toFixed(1)}s ${M.lufs.toFixed(1)} LUFS`);
