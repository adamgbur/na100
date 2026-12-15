/* Na100 – syntetizované zvuky (WebAudio, žiadne súbory) */
window.Snd = (function () {
  let ctx = null, master = null, on = true, vol = 0.6, amb = null;

  function init() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = vol;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) { return false; }
  }

  function tone(o) {
    if (!on || !init()) return;
    const f = o.f || 440, t = o.t || 0, d = o.d || 0.15, type = o.type || 'sine', g = o.g == null ? 0.18 : o.g, a = o.a || 0.004;
    const now = ctx.currentTime + t;
    const osc = ctx.createOscillator(), gn = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, now);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, now + d);
    gn.gain.setValueAtTime(0.0001, now);
    gn.gain.exponentialRampToValueAtTime(g, now + a);
    gn.gain.exponentialRampToValueAtTime(0.0001, now + d);
    osc.connect(gn); gn.connect(master);
    osc.start(now); osc.stop(now + d + 0.05);
  }

  function noiseBuffer(kind, secs) {
    const len = Math.floor(ctx.sampleRate * secs);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; data[i] = last * 3.5; }
      else data[i] = w;
    }
    return buf;
  }

  function swoosh(dir, d, g) {
    if (!on || !init()) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer('white', d + 0.1);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(dir > 0 ? 500 : 2600, now);
    bp.frequency.exponentialRampToValueAtTime(dir > 0 ? 2600 : 500, now + d);
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(0.0001, now);
    gn.gain.exponentialRampToValueAtTime(g, now + d * 0.35);
    gn.gain.exponentialRampToValueAtTime(0.0001, now + d);
    src.connect(bp); bp.connect(gn); gn.connect(master);
    src.start(now); src.stop(now + d + 0.1);
  }

  const lib = {
    tap: () => tone({ f: 1500, d: 0.035, type: 'triangle', g: 0.05 }),
    pick: () => tone({ f: 880, d: 0.05, g: 0.06 }),
    pop: () => tone({ f: 520, to: 900, d: 0.09, g: 0.1 }),
    on: () => { tone({ f: 660, d: 0.09, g: 0.09 }); tone({ f: 990, t: 0.07, d: 0.12, g: 0.09 }); },
    off: () => { tone({ f: 660, d: 0.09, g: 0.09 }); tone({ f: 440, t: 0.07, d: 0.12, g: 0.09 }); },
    open: () => swoosh(1, 0.22, 0.05),
    close: () => swoosh(-1, 0.18, 0.04),
    nav: () => swoosh(1, 0.14, 0.025),
    success: () => [523.25, 659.25, 783.99].forEach((f, i) => tone({ f, t: i * 0.07, d: 0.32, g: 0.11 })),
    big: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone({ f, t: i * 0.08, d: 0.55, g: 0.11 }));
      tone({ f: 2093, t: 0.4, d: 0.8, g: 0.04 });
    },
    undo: () => tone({ f: 500, to: 350, d: 0.12, type: 'triangle', g: 0.08 }),
    delete: () => tone({ f: 380, to: 130, d: 0.2, type: 'triangle', g: 0.1 }),
    error: () => { tone({ f: 200, d: 0.14, type: 'square', g: 0.04 }); tone({ f: 150, t: 0.1, d: 0.18, type: 'square', g: 0.04 }); },
    drop: () => { tone({ f: 320, to: 210, d: 0.09, g: 0.12 }); },
    lift: () => tone({ f: 700, to: 900, d: 0.06, g: 0.06 }),
    start: () => { tone({ f: 392, d: 0.14, g: 0.1 }); tone({ f: 587, t: 0.1, d: 0.3, g: 0.1 }); },
    sync: () => { tone({ f: 740, d: 0.08, g: 0.07 }); tone({ f: 987, t: 0.08, d: 0.14, g: 0.07 }); },
    fire: () => { swoosh(1, 0.7, 0.1); [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone({ f, t: 0.2 + i * 0.09, d: 0.6, g: 0.1, type: 'triangle' })); tone({ f: 80, to: 40, d: 0.5, g: 0.2 }); },
    bell: () => { [1, 2.76, 5.4].forEach((m, i) => tone({ f: 660 * m, d: 2.4 / (i + 1), g: 0.15 / (i + 1) })); }
  };

  function play(name) { const f = lib[name]; if (f) f(); }

  function ambient(kind) {
    stopAmbient();
    if (!on || !kind || kind === 'off' || !init()) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(kind === 'brown' ? 'brown' : 'white', 4);
    src.loop = true;
    const gn = ctx.createGain();
    gn.gain.value = 0.0001;
    let node = src;
    if (kind === 'rain') {
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
      src.connect(hp); hp.connect(lp); node = lp;
    }
    node.connect(gn); gn.connect(master);
    src.start();
    const target = kind === 'brown' ? 0.5 : 0.16;
    gn.gain.exponentialRampToValueAtTime(target, ctx.currentTime + 1.6);
    amb = { src, gn };
  }
  function stopAmbient() {
    if (!amb) return;
    const a = amb; amb = null;
    try {
      a.gn.gain.cancelScheduledValues(ctx.currentTime);
      a.gn.gain.setValueAtTime(Math.max(a.gn.gain.value, 0.0001), ctx.currentTime);
      a.gn.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      a.src.stop(ctx.currentTime + 0.7);
    } catch (e) {}
  }

  return {
    play, ambient, stopAmbient, init,
    set enabled(v) { on = !!v; if (!on) stopAmbient(); },
    get enabled() { return on; },
    set volume(v) { vol = v; if (master) master.gain.value = v; },
    get volume() { return vol; }
  };
})();
