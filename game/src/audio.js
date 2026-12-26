// Tiny WebAudio synth: an ambient pentatonic pad that darkens at night and
// one-shot effects for talk, pickups, quests, fire, the summit bell and
// combat. No audio files; everything is oscillators and filtered noise,
// and every path is guarded so audio can never crash the game.
export function createAudio() {
  try {
    let ctx = null;
    let padGain = null;
    let loopTimer = null;
    let noiseBuf = null;
    let chordIdx = 0;
    let mood = 0;
    const DAY = [
      [261.63, 293.66, 329.63, 392], [220, 261.63, 329.63, 392],
      [196, 246.94, 293.66, 392], [293.66, 329.63, 392, 440],
    ];
    const NIGHT = [
      [220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63],
      [196, 233.08, 293.66, 349.23], [164.81, 196, 246.94, 293.66],
    ];
    const padLevel = () => 0.12 - mood * 0.07;

    const tone = (type, f1, f2, dur, vol, delay = 0, dest = null) => {
      try {
        if (!ctx) return;
        const t = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, t);
        if (f2 && f2 !== f1) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
        }
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(dest || ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch { /* silent */ }
    };

    const noise = (filterType, f1, f2, dur, vol, delay = 0) => {
      try {
        if (!ctx) return;
        if (!noiseBuf) {
          noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.6), ctx.sampleRate);
          const data = noiseBuf.getChannelData(0);
          for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
        }
        const t = ctx.currentTime + delay;
        const src = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        src.buffer = noiseBuf;
        filter.type = filterType;
        filter.frequency.setValueAtTime(f1, t);
        if (f2 && f2 !== f1) {
          filter.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
        }
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(t);
        src.stop(t + dur + 0.02);
      } catch { /* silent */ }
    };

    const playArp = () => {
      try {
        if (!ctx || ctx.state !== 'running') return;
        const bank = mood >= 0.5 ? NIGHT : DAY;
        const chord = bank[chordIdx % bank.length];
        chordIdx += 1;
        chord.forEach((freq, i) => tone('triangle', freq, freq, 2.2, 0.26, i * 0.85, padGain));
      } catch { /* silent */ }
    };

    return {
      start() {
        try {
          const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
          if (!AC) return;
          if (!ctx) {
            ctx = new AC();
            padGain = ctx.createGain();
            padGain.gain.value = padLevel();
            padGain.connect(ctx.destination);
          }
          const run = () => {
            if (!loopTimer) {
              playArp();
              loopTimer = setInterval(playArp, 4000);
            }
          };
          if (ctx.state === 'suspended') ctx.resume().then(run).catch(() => {});
          else run();
        } catch { /* silent */ }
      },
      blip(kind) {
        try {
          if (!ctx) return;
          switch (kind) {
            case 'talk': tone('triangle', 320, 410, 0.055, 0.09); break;
            case 'pickup':
              tone('sine', 660, 660, 0.09, 0.14, 0);
              tone('sine', 990, 990, 0.14, 0.14, 0.07);
              break;
            case 'quest':
              [523.25, 659.25, 783.99].forEach((freq, i) => tone('triangle', freq, freq, 0.24, 0.15, i * 0.1));
              break;
            case 'fire':
              noise('lowpass', 750, 220, 0.28, 0.14);
              tone('sine', 110, 75, 0.22, 0.09);
              break;
            case 'bell':
              tone('sine', 523.25, 523.25, 1.35, 0.16, 0);
              tone('sine', 1046.5, 1046.5, 0.9, 0.06, 0);
              tone('sine', 1569.75, 1569.75, 0.55, 0.03, 0);
              break;
            case 'swing': noise('bandpass', 1800, 320, 0.16, 0.16); break;
            case 'hit':
              tone('sine', 190, 48, 0.12, 0.22);
              noise('lowpass', 1200, 260, 0.08, 0.15);
              break;
            case 'hurt':
              tone('sawtooth', 300, 105, 0.22, 0.14);
              tone('square', 190, 70, 0.18, 0.07, 0.03);
              break;
            case 'horse':
              tone('triangle', 150, 72, 0.07, 0.18, 0);
              tone('triangle', 135, 65, 0.08, 0.16, 0.09);
              tone('sawtooth', 420, 610, 0.12, 0.05, 0.16);
              break;
            case 'map':
              noise('highpass', 1600, 2800, 0.11, 0.1);
              tone('sine', 587.33, 659.25, 0.12, 0.08, 0.04);
              break;
            default: break;
          }
        } catch { /* silent */ }
      },
      setMood(night) {
        try {
          mood = Math.max(0, Math.min(1, Number(night) || 0));
          if (ctx && padGain) {
            padGain.gain.setTargetAtTime(padLevel(), ctx.currentTime, 0.25);
          }
        } catch { /* silent */ }
      },
    };
  } catch {
    return { start() {}, blip() {}, setMood() {} };
  }
}
