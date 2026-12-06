// Small WebAudio synth: every sound in the game is made here, no audio files.
// A soft click, a pickup arpeggio, an unlock clunk, a flint spark and a win chime.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = AC ? new AC() : null;
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, when, dur, type, vol) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ac.currentTime + when);
      gain.gain.linearRampToValueAtTime(vol, ac.currentTime + when + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime + when);
      osc.stop(ac.currentTime + when + dur + 0.05);
    } catch {
      // Sound is decoration: a failure never stops the game.
    }
  }

  function noise(when, dur, vol) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const len = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const gain = ac.createGain();
      gain.gain.value = vol;
      const filter = ac.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 2500;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start(ac.currentTime + when);
    } catch {
      // Sound is decoration.
    }
  }

  return {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
    click() { tone(660, 0, 0.08, 'triangle', 0.12); },
    pickup() { tone(523, 0, 0.12, 'sine', 0.16); tone(784, 0.09, 0.16, 'sine', 0.16); },
    unlockChest() { tone(180, 0, 0.12, 'square', 0.1); tone(120, 0.1, 0.18, 'square', 0.12); },
    spark() { noise(0, 0.15, 0.25); tone(1200, 0, 0.1, 'sine', 0.08); },
    pour() { tone(300, 0, 0.25, 'sine', 0.1); tone(220, 0.15, 0.3, 'sine', 0.1); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.4, 'sine', 0.18));
      tone(1319, 0.55, 0.7, 'sine', 0.15);
    },
    lose() { tone(392, 0, 0.3, 'sine', 0.14); tone(311, 0.25, 0.5, 'sine', 0.14); },
    toggleMute() { muted = !muted; return muted; },
  };
}
