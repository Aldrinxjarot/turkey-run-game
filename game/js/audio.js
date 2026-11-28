// Turkey Run: Great Escape — procedural WebAudio sounds and a tiny music loop.
// Everything is synthesized with oscillators; the game ships no audio files.
'use strict';

const SoundBox = (() => {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensureContext() {
    if (ctx === null) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freqFrom, freqTo, seconds, type, volume, delay) {
    if (muted || !ensureContext()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  function noiseBurst(seconds, volume, delay) {
    if (muted || !ensureContext()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = volume || 0.1;
    src.connect(gain).connect(ctx.destination);
    src.start(t0);
  }

  // A turkey gobble: three fast wobbling blips.
  function playGobble() {
    for (let i = 0; i < 3; i++) {
      tone(620 - i * 90, 240, 0.09, 'sawtooth', 0.07, i * 0.07);
    }
  }

  function playFlap() {
    noiseBurst(0.12, 0.06, 0);
    tone(300, 520, 0.1, 'triangle', 0.05, 0);
  }

  function playSquawk() {
    tone(880, 190, 0.28, 'sawtooth', 0.14, 0);
    tone(1170, 300, 0.2, 'square', 0.08, 0.05);
  }

  function playThud() {
    tone(140, 55, 0.16, 'sine', 0.2, 0);
    noiseBurst(0.08, 0.08, 0);
  }

  function playMunch() {
    tone(500, 760, 0.07, 'triangle', 0.1, 0);
    tone(660, 990, 0.09, 'triangle', 0.1, 0.07);
  }

  function playKnifeWhistle() {
    tone(1800, 2600, 0.22, 'sine', 0.05, 0);
  }

  function playSpotted() {
    tone(392, 392, 0.1, 'square', 0.09, 0);
    tone(392, 392, 0.1, 'square', 0.09, 0.14);
    tone(587, 587, 0.16, 'square', 0.09, 0.28);
  }

  function playCaughtSting() {
    const notes = [392, 370, 349, 311];
    notes.forEach((f, i) => tone(f, f * 0.94, 0.24, 'triangle', 0.13, i * 0.17));
  }

  function playEscapeFanfare() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.12, i * 0.11));
  }

  // A cheerful plucked loop: two bars of a folk-ish melody, triangle wave.
  const MELODY = [392, 440, 494, 587, 494, 440, 392, 330, 349, 392, 440, 392, 330, 294, 330, 0];

  function scheduleMusicStep() {
    if (muted) return;
    const note = MELODY[musicStep % MELODY.length];
    if (note > 0) tone(note, note, 0.22, 'triangle', 0.035, 0);
    if (musicStep % 4 === 0) tone(98, 98, 0.3, 'sine', 0.05, 0);
    musicStep++;
  }

  function startMusic() {
    if (musicTimer !== null || !ensureContext()) return;
    musicTimer = window.setInterval(scheduleMusicStep, 240);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function toggleMuted() {
    muted = !muted;
    if (muted) stopMusic();
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    unlock: ensureContext,
    gobble: playGobble,
    flap: playFlap,
    squawk: playSquawk,
    thud: playThud,
    munch: playMunch,
    knifeWhistle: playKnifeWhistle,
    spotted: playSpotted,
    caughtSting: playCaughtSting,
    escapeFanfare: playEscapeFanfare,
    startMusic,
    stopMusic,
    toggleMuted,
    isMuted,
  };
})();
