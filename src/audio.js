// Lightweight Web Audio synthesizer for tavern UI clicks, card deals, and spells.
export function createAudioEngine() {
  let context = null;
  let masterGain = null;
  let noiseBuffer = null;
  let muted = false;

  function ensureContext() {
    if (muted || typeof window === "undefined") {
      return null;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    if (!context) {
      context = new AudioCtx();
      masterGain = context.createGain();
      masterGain.gain.value = 0.72;
      masterGain.connect(context.destination);
    }

    if (context.state === "suspended") {
      context.resume().catch(() => {});
    }

    return context;
  }

  function ensureNoiseBuffer(ctx) {
    if (!noiseBuffer) {
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return noiseBuffer;
  }

  function beep({
    frequency = 440,
    time = 0,
    duration = 0.08,
    type = "square",
    gainValue = 0.035,
    detune = 0,
  }) {
    const ctx = ensureContext();
    if (!ctx || !masterGain) {
      return;
    }

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    oscillator.detune.value = detune;

    gain.gain.setValueAtTime(0.0001, ctx.currentTime + time);
    gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + time + duration);

    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(ctx.currentTime + time);
    oscillator.stop(ctx.currentTime + time + duration + 0.03);
  }

  function hiss({
    time = 0,
    duration = 0.06,
    gainValue = 0.018,
    cutoff = 1400,
  }) {
    const ctx = ensureContext();
    if (!ctx || !masterGain) {
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = ensureNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + time);
    gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + time + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    source.start(ctx.currentTime + time);
    source.stop(ctx.currentTime + time + duration + 0.03);
  }

  const patterns = {
    boot() {
      [
        { frequency: 440, time: 0, duration: 0.09 },
        { frequency: 660, time: 0.12, duration: 0.09 },
        { frequency: 520, time: 0.26, duration: 0.18 },
      ].forEach(beep);
    },
    start() {
      [
        { frequency: 320, time: 0, duration: 0.06, gainValue: 0.04 },
        { frequency: 480, time: 0.08, duration: 0.06, gainValue: 0.04 },
        { frequency: 720, time: 0.16, duration: 0.1, gainValue: 0.05 },
      ].forEach(beep);
    },
    click() {
      beep({ frequency: 520, duration: 0.05, gainValue: 0.02 });
    },
    deal() {
      [
        { frequency: 180, time: 0, duration: 0.025, type: "triangle", gainValue: 0.022 },
        { frequency: 150, time: 0.03, duration: 0.02, type: "triangle", gainValue: 0.018 },
      ].forEach(beep);
      hiss({ time: 0, duration: 0.035, gainValue: 0.012, cutoff: 1800 });
    },
    reveal() {
      [
        { frequency: 360, time: 0, duration: 0.04, type: "triangle", gainValue: 0.022 },
        { frequency: 460, time: 0.04, duration: 0.05, type: "triangle", gainValue: 0.024 },
      ].forEach(beep);
      hiss({ time: 0, duration: 0.045, gainValue: 0.01, cutoff: 2200 });
    },
    chip() {
      [
        { frequency: 760, time: 0, duration: 0.025, type: "square", gainValue: 0.016 },
        { frequency: 920, time: 0.018, duration: 0.022, type: "square", gainValue: 0.014 },
      ].forEach(beep);
    },
    raise() {
      [
        { frequency: 420, time: 0, duration: 0.03, type: "square", gainValue: 0.018 },
        { frequency: 620, time: 0.028, duration: 0.04, type: "square", gainValue: 0.018 },
        { frequency: 860, time: 0.07, duration: 0.05, type: "triangle", gainValue: 0.02 },
      ].forEach(beep);
    },
    fold() {
      [
        { frequency: 210, time: 0, duration: 0.05, type: "triangle", gainValue: 0.02 },
        { frequency: 150, time: 0.05, duration: 0.07, type: "triangle", gainValue: 0.018 },
      ].forEach(beep);
      hiss({ time: 0, duration: 0.05, gainValue: 0.012, cutoff: 900 });
    },
    phase() {
      [
        { frequency: 260, time: 0, duration: 0.05, type: "triangle", gainValue: 0.025 },
        { frequency: 390, time: 0.06, duration: 0.06, type: "triangle", gainValue: 0.025 },
      ].forEach(beep);
    },
    spell() {
      [
        { frequency: 540, time: 0, duration: 0.05, gainValue: 0.02 },
        { frequency: 760, time: 0.05, duration: 0.07, gainValue: 0.024 },
      ].forEach(beep);
    },
    impact() {
      [
        { frequency: 140, time: 0, duration: 0.05, type: "square", gainValue: 0.04 },
        { frequency: 90, time: 0.04, duration: 0.08, type: "square", gainValue: 0.035 },
      ].forEach(beep);
    },
    roundEnd() {
      [
        { frequency: 660, time: 0, duration: 0.06, type: "triangle", gainValue: 0.03 },
        { frequency: 520, time: 0.08, duration: 0.08, type: "triangle", gainValue: 0.03 },
        { frequency: 390, time: 0.18, duration: 0.14, type: "triangle", gainValue: 0.035 },
      ].forEach(beep);
    },
    turn() {
      beep({ frequency: 880, duration: 0.05, type: "triangle", gainValue: 0.02 });
    },
    showdown() {
      [
        { frequency: 260, time: 0, duration: 0.05, type: "triangle", gainValue: 0.02 },
        { frequency: 320, time: 0.06, duration: 0.06, type: "triangle", gainValue: 0.022 },
        { frequency: 410, time: 0.14, duration: 0.08, type: "triangle", gainValue: 0.024 },
      ].forEach(beep);
    },
    tableBackroom() {
      [
        { frequency: 246, time: 0, duration: 0.06, type: "triangle", gainValue: 0.022 },
        { frequency: 329, time: 0.08, duration: 0.08, type: "triangle", gainValue: 0.02 },
      ].forEach(beep);
    },
    tableCasino() {
      [
        { frequency: 392, time: 0, duration: 0.05, type: "square", gainValue: 0.02 },
        { frequency: 523, time: 0.06, duration: 0.06, type: "triangle", gainValue: 0.022 },
        { frequency: 659, time: 0.14, duration: 0.07, type: "triangle", gainValue: 0.024 },
      ].forEach(beep);
    },
    tableAudit() {
      [
        { frequency: 220, time: 0, duration: 0.07, type: "triangle", gainValue: 0.02 },
        { frequency: 277, time: 0.09, duration: 0.08, type: "triangle", gainValue: 0.02 },
        { frequency: 330, time: 0.18, duration: 0.09, type: "triangle", gainValue: 0.022 },
      ].forEach(beep);
    },
    win() {
      [
        { frequency: 520, time: 0, duration: 0.06, type: "triangle", gainValue: 0.028 },
        { frequency: 660, time: 0.08, duration: 0.08, type: "triangle", gainValue: 0.03 },
        { frequency: 880, time: 0.18, duration: 0.12, type: "triangle", gainValue: 0.032 },
      ].forEach(beep);
    },
    lose() {
      [
        { frequency: 360, time: 0, duration: 0.05, type: "triangle", gainValue: 0.02 },
        { frequency: 280, time: 0.06, duration: 0.06, type: "triangle", gainValue: 0.018 },
        { frequency: 190, time: 0.14, duration: 0.08, type: "triangle", gainValue: 0.016 },
      ].forEach(beep);
    },
  };

  return {
    unlock() {
      ensureContext();
    },
    setMuted(value) {
      muted = Boolean(value);
    },
    play(name) {
      if (muted) {
        return;
      }
      patterns[name]?.();
    },
  };
}
