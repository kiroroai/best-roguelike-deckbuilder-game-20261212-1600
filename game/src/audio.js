// Synthesized sound only: paper, wax and ember, no audio files. A tiny
// oscillator-and-noise kit; every cue is short so a fast turn never
// stacks into a drone.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, seconds, type = 'triangle', gain = 0.12, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

function noise(seconds, gain = 0.08, lowpass = 1200) {
  const ctx = ensureContext();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start();
}

export const sfx = {
  card() { noise(0.09, 0.05, 2600); tone(520, 0.08, 'triangle', 0.05, 700); },
  stamp() { noise(0.12, 0.14, 700); tone(150, 0.16, 'sine', 0.18, 70); },
  block() { tone(300, 0.14, 'square', 0.05, 220); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, 110); noise(0.14, 0.07, 900); },
  burn() { noise(0.3, 0.09, 1800); },
  coin() { tone(1180, 0.09, 'sine', 0.07); setTimeout(() => tone(1560, 0.12, 'sine', 0.07), 70); },
  win() { [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.24, 'triangle', 0.1), i * 110)); },
  lose() { [330, 262, 196, 147].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.1), i * 140)); },
  step() { noise(0.07, 0.04, 600); },
};
