(function () {
  if (window.NeonSfx) return;

  var ctx = null;
  var master = null;
  var unlocked = false;
  var last = {};
  var plays = 0;
  var lastCue = "";

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 12;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.003;
    comp.release.value = 0.18;
    master.connect(comp);
    comp.connect(ctx.destination);
    return ctx;
  }

  function unlock() {
    var audio = ensure();
    if (!audio) return;
    if (audio.state === "suspended") audio.resume();
    unlocked = true;
  }

  function envGain(peak, attack, hold, release) {
    var g = ctx.createGain();
    var t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    g.gain.setValueAtTime(Math.max(peak, 0.0002), t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    g.connect(master);
    return g;
  }

  function tone(type, freq, peak, attack, hold, release, slide) {
    var osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(slide, 20), ctx.currentTime + attack + hold + release);
    osc.connect(envGain(peak, attack, hold, release));
    osc.start();
    osc.stop(ctx.currentTime + attack + hold + release + 0.02);
  }

  function noise(peak, attack, hold, release, hp) {
    var len = Math.floor(ctx.sampleRate * (attack + hold + release + 0.02));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var filter = ctx.createBiquadFilter();
    filter.type = hp ? "highpass" : "bandpass";
    filter.frequency.value = hp || 900;
    filter.Q.value = 0.8;
    src.connect(filter);
    filter.connect(envGain(peak, attack, hold, release));
    src.start();
  }

  function chord(freqs, type, peak, step, hold) {
    freqs.forEach(function (freq, i) {
      setTimeout(function () {
        if (!ctx) return;
        tone(type, freq, peak, 0.012, hold, 0.16);
      }, i * step * 1000);
    });
  }

  var cues = {
    foot: function () {
      noise(0.18, 0.004, 0.02, 0.06, 420);
      tone("triangle", 140, 0.08, 0.004, 0.02, 0.05, 90);
    },
    jump: function () {
      tone("sine", 180, 0.12, 0.008, 0.03, 0.08, 140);
      setTimeout(function () {
        tone("sine", 260, 0.16, 0.01, 0.04, 0.16, 620);
        tone("triangle", 520, 0.08, 0.02, 0.03, 0.12, 860);
      }, 40);
    },
    djump: function () {
      tone("sine", 360, 0.14, 0.008, 0.03, 0.14, 980);
      tone("triangle", 990, 0.1, 0.01, 0.04, 0.16, 1580);
      chord([784, 988, 1175, 1568], "sine", 0.07, 0.035, 0.08);
    },
    land: function () {
      noise(0.16, 0.003, 0.02, 0.07, 360);
      tone("triangle", 120, 0.1, 0.004, 0.02, 0.06, 70);
    },
    swap: function () {
      tone("sine", 420, 0.12, 0.008, 0.04, 0.1, 760);
      setTimeout(function () { tone("triangle", 640, 0.1, 0.008, 0.04, 0.12, 980); }, 70);
      setTimeout(function () { chord([523, 659, 784], "sine", 0.07, 0.04, 0.08); }, 120);
    },
    scan: function () {
      tone("sine", 880, 0.12, 0.008, 0.04, 0.1);
      setTimeout(function () { tone("sawtooth", 420, 0.06, 0.02, 0.12, 0.18, 1400); }, 90);
      setTimeout(function () { chord([523, 659, 784, 1046], "triangle", 0.1, 0.07, 0.1); }, 280);
    },
    smash: function () {
      noise(0.28, 0.004, 0.04, 0.12, 280);
      tone("square", 90, 0.1, 0.004, 0.03, 0.1, 50);
      setTimeout(function () { noise(0.16, 0.004, 0.02, 0.08, 1200); }, 40);
    },
    pocket: function () {
      chord([659, 784, 988, 1318], "sine", 0.1, 0.055, 0.1);
    },
    kick: function () {
      tone("square", 80, 0.16, 0.004, 0.04, 0.12, 48);
      noise(0.18, 0.006, 0.05, 0.16, 700);
      setTimeout(function () { chord([392, 330, 294], "triangle", 0.08, 0.06, 0.07); }, 80);
    },
    poke: function () {
      tone("sine", 180, 0.16, 0.01, 0.05, 0.22, 420);
      tone("triangle", 260, 0.1, 0.02, 0.08, 0.2, 140);
    },
    totem: function () {
      chord([262, 330, 392, 523], "triangle", 0.1, 0.07, 0.12);
    },
    overdrive: function () {
      tone("sine", 55, 0.22, 0.02, 0.18, 0.4, 36);
      chord([196, 247, 330, 392, 523, 659], "sawtooth", 0.08, 0.07, 0.16);
      setTimeout(function () { noise(0.12, 0.01, 0.08, 0.28, 1800); }, 120);
    },
    canyon: function () {
      tone("sine", 48, 0.24, 0.02, 0.22, 0.5, 32);
      chord([262, 330, 392, 523, 659, 784, 1046], "triangle", 0.1, 0.08, 0.18);
    },
    chime: function () {
      chord([523, 587, 659, 784, 880], "sine", 0.1, 0.08, 0.22);
    },
    flip: function () {
      tone("sine", 180, 0.12, 0.02, 0.1, 0.28, 720);
      setTimeout(function () { chord([659, 784, 988], "triangle", 0.09, 0.06, 0.14); }, 140);
    },
    airhorn: function () {
      function blast(delay) {
        setTimeout(function () {
          tone("sawtooth", 196, 0.18, 0.008, 0.18, 0.1);
          tone("square", 247, 0.12, 0.008, 0.18, 0.1);
          tone("sawtooth", 311, 0.08, 0.01, 0.14, 0.08);
        }, delay);
      }
      blast(0);
      blast(200);
      blast(400);
    },
    disco: function () {
      chord([196, 247, 294, 392], "square", 0.09, 0.08, 0.12);
      setTimeout(function () { chord([220, 277, 330, 440], "triangle", 0.09, 0.08, 0.12); }, 240);
      setTimeout(function () { chord([262, 330, 392, 523], "square", 0.08, 0.07, 0.1); }, 480);
    },
    glitch: function () {
      tone("square", 1600, 0.11, 0.003, 0.03, 0.04, 140);
      setTimeout(function () { tone("sawtooth", 80, 0.13, 0.003, 0.04, 0.08, 36); }, 36);
      setTimeout(function () { tone("square", 920, 0.08, 0.003, 0.02, 0.05, 220); }, 80);
      noise(0.16, 0.003, 0.05, 0.1, 2400);
    },
    flex: function () {
      tone("sine", 140, 0.1, 0.01, 0.04, 0.08, 90);
      setTimeout(function () { chord([196, 247, 330, 392, 494], "sawtooth", 0.1, 0.025, 0.2); }, 50);
    },
    click: function () {
      tone("triangle", 1400, 0.08, 0.003, 0.012, 0.04, 900);
    }
  };

  function play(name) {
    unlock();
    if (!ctx || !cues[name]) return;
    var now = performance.now();
    var gap = name === "foot" ? 90 : 40;
    if (last[name] && now - last[name] < gap) return;
    last[name] = now;
    lastCue = name;
    plays += 1;
    cues[name]();
  }

  function onFirst() {
    unlock();
  }
  window.addEventListener("pointerdown", onFirst, { capture: true, passive: true });
  window.addEventListener("touchstart", onFirst, { capture: true, passive: true });
  window.addEventListener("keydown", onFirst, { capture: true, passive: true });

  window.NeonSfx = {
    unlock: unlock,
    play: play,
    state: function () {
      return {
        ready: !!ctx,
        unlocked: unlocked,
        plays: plays,
        last: lastCue,
        ctx: ctx ? ctx.state : "none"
      };
    }
  };
})();
