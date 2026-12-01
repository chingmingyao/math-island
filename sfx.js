// Zero-dependency tactile Web Audio synthesizer for child-friendly feedback.
const IslandSFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try { ctx = new AudioCtx(); } catch { return null; }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration = 0.14, type = 'sine', gainVal = 0.16, delay = 0, slideTo = null) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Warm ascending pentatonic marimba scale for counting 1..10
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];

  return {
    setEnabled(val) { enabled = Boolean(val); },
    isEnabled() { return enabled; },
    tap() {
      tone(540, 0.07, 'triangle', 0.12, 0, 620);
    },
    count(n = 1) {
      const idx = Math.max(0, Math.min(PENTATONIC.length - 1, (Number(n) || 1) - 1));
      const f = PENTATONIC[idx];
      tone(f, 0.18, 'triangle', 0.18, 0);
      tone(f * 2, 0.1, 'sine', 0.05, 0.01);
    },
    pop() {
      tone(340, 0.09, 'sine', 0.18, 0, 860);
    },
    tick() {
      tone(920, 0.035, 'triangle', 0.09, 0, 480);
    },
    coin() {
      tone(987.77, 0.11, 'sine', 0.15, 0);
      tone(1318.51, 0.24, 'sine', 0.15, 0.07);
    },
    fuse() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        tone(f, 0.26, 'triangle', 0.15, i * 0.075);
      });
    },
    unpack() {
      [783.99, 659.25, 523.25].forEach((f, i) => {
        tone(f, 0.14, 'triangle', 0.13, i * 0.06);
      });
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, i === 3 ? 0.42 : 0.15, 'triangle', 0.17, i * 0.085);
      });
    },
    chest() {
      [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        tone(f, i === 5 ? 0.55 : 0.14, 'triangle', 0.18, i * 0.075);
      });
    },
    oops() {
      tone(330, 0.13, 'sine', 0.12, 0, 260);
      tone(260, 0.16, 'sine', 0.1, 0.11, 220);
    },
    launch() {
      tone(220, 0.45, 'sawtooth', 0.06, 0, 920);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 0.22, 'triangle', 0.14, 0.18 + i * 0.08);
      });
    },
    gacha() {
      [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5].forEach((f, i) => {
        tone(f, 0.09, 'triangle', 0.14, i * 0.065);
      });
    },
    evolve() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
        tone(f, i === 5 ? 0.6 : 0.16, 'triangle', 0.18, i * 0.09);
      });
    }
  };
})();
