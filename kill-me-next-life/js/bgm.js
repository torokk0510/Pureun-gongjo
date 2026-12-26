/* 《다음 생에는 나를 죽여라》 V0.3 — WebAudio 챕터별 BGM 신시사이저 (5트랙 · 부드러운 크로스페이드 · 음량 슬라이더 · 외부 파일 0) */
window.BGM = (function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, comp = null;
  var enabled = true, unlocked = false;
  var curTrack = null, curGain = null, curNext = 0, curStep = 0, timer = null;
  var noteCount = 0, history = [], xfades = 0;
  var VOL = 0.62;
  var FADE = 0.85;

  function nf(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ── 악기 ── */
  function tone(t, freq, dur, type, vol, opts) {
    opts = opts || {};
    var g = ctx.createGain();
    var o = ctx.createOscillator();
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t + dur);
    var atk = opts.atk == null ? 0.008 : opts.atk;
    var peak = Math.max(0.0002, vol);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + atk);
    if (opts.hold) g.gain.setValueAtTime(peak, t + Math.max(atk, opts.hold));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var node = o;
    if (opts.lp) {
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(opts.lp, t);
      o.connect(f); node = f;
    }
    node.connect(g);
    g.connect(opts.dest || curGain);
    o.start(t); o.stop(t + dur + 0.03);
    noteCount++;
  }

  var noiseBuf = null;
  function noise(t, dur, vol, lp, isHat) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource(); s.buffer = noiseBuf;
    var g = ctx.createGain();
    var f = ctx.createBiquadFilter();
    f.type = isHat ? 'highpass' : 'bandpass'; f.frequency.value = lp || 1800;
    g.gain.setValueAtTime(Math.max(0.0002, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(curGain);
    s.start(t); s.stop(t + dur + 0.02);
    noteCount++;
  }

  /* ── 5개 챕터 트랙 (8분음 = 1스텝, 4마디 = 32스텝 루프) ── */
  var TRACKS = {
    /* 1. 타이틀 — 잔잔하고 서늘한 도리안 오르골 아르페지오 */
    title: {
      bpm: 74, steps: 32, name: '타이틀 — 서늘한 오르골',
      chords: [[50, 57, 62], [43, 50, 55], [48, 55, 60], [45, 52, 57]],
      bass: [38, 43, 48, 45],
      mel: [74, 77, 81, 77, 74, 69, 72, 74,
            72, 74, 76, 79, 76, 74, 72, 69,
            74, 77, 81, 84, 81, 79, 77, 74,
            72, 69, 67, 69, 72, 74, 72, 69],
      step: function (s, t, spb) {
        var bar = Math.floor(s / 8), inBar = s % 8;
        if (inBar === 0) {
          var ch = this.chords[bar];
          for (var i = 0; i < ch.length; i++) tone(t, nf(ch[i]), spb * 8.2, 'sine', 0.028, { atk: 0.45, hold: spb * 5.5 });
          tone(t, nf(this.bass[bar]), spb * 7.6, 'triangle', 0.075, { atk: 0.05, hold: spb * 5 });
        }
        var m = this.mel[s]; if (m) tone(t, nf(m), spb * 1.9, 'triangle', 0.085, { atk: 0.006, hold: spb * 0.7, lp: 3200 });
        if (inBar === 3 && bar % 2 === 1) tone(t + spb * 0.5, nf(this.mel[(s + 4) % 32] + 12), spb * 0.9, 'sine', 0.025, { atk: 0.01 });
      }
    },
    /* 2. 프롤로그 전장 — 낮은 펄스 드럼 + 단조 현악풍 리드 */
    prologue: {
      bpm: 106, steps: 32, name: '프롤로그 전장 — 펄스 드럼과 단조 현악',
      bass: [38, 38, 45, 38, 41, 38, 36, 38, 38, 38, 45, 38, 46, 45, 43, 45, 38, 38, 45, 38, 41, 43, 45, 41, 46, 45, 43, 41, 38, 36, 38, 38],
      chords: [[50, 57, 62], [50, 57, 62], [46, 53, 58], [48, 55, 60]],
      mel: [0, 0, 69, 0, 74, 72, 69, 0, 65, 67, 69, 72, 74, 0, 72, 0,
            70, 69, 67, 65, 64, 65, 67, 0, 69, 0, 72, 69, 65, 0, 69, 0],
      step: function (s, t, spb) {
        var bar = Math.floor(s / 8), inBar = s % 8;
        if (inBar % 2 === 0) tone(t, 58, spb * 1.1, 'sine', 0.16, { to: 36, atk: 0.004 });
        if (inBar === 4) noise(t, 0.09, 0.045, 1700, false);
        if (inBar % 2 === 1) noise(t, 0.03, 0.018, 5200, true);
        tone(t, nf(this.bass[s]), spb * 0.92, 'sawtooth', 0.05, { atk: 0.006, lp: 420 });
        if (inBar === 0) {
          var ch = this.chords[bar];
          for (var i = 0; i < ch.length; i++) tone(t, nf(ch[i]), spb * 8.2, 'sawtooth', 0.016, { atk: 0.3, hold: spb * 6.5, lp: 760 });
        }
        var m = this.mel[s];
        if (m) tone(t, nf(m), spb * 1.75, 'sawtooth', 0.052, { atk: 0.03, hold: spb * 1.0, lp: 1900 });
      }
    },
    /* 3. 황혼의 목령 마을 — 서정적이고 몽환적인 숲 플루트/패드 */
    village: {
      bpm: 86, steps: 32, name: '황혼의 목령 마을 — 숲 플루트와 패드',
      chords: [[43, 50, 55, 59], [50, 57, 62, 66], [52, 59, 64, 67], [48, 55, 60, 64]],
      bass: [43, 50, 52, 48],
      mel: [71, 0, 74, 76, 79, 76, 74, 71, 69, 71, 74, 76, 74, 0, 71, 0,
            76, 0, 74, 71, 69, 71, 74, 76, 74, 0, 71, 69, 67, 0, 69, 0],
      step: function (s, t, spb) {
        var bar = Math.floor(s / 8), inBar = s % 8;
        if (inBar === 0) {
          var ch = this.chords[bar];
          for (var i = 0; i < ch.length; i++) tone(t, nf(ch[i]), spb * 8.4, 'sine', 0.030, { atk: 0.55, hold: spb * 6.2 });
          tone(t, nf(this.bass[bar]), spb * 8.0, 'triangle', 0.070, { atk: 0.12, hold: spb * 6 });
        }
        if (inBar % 2 === 1) tone(t, nf(this.bass[bar] + 12), spb * 0.8, 'sine', 0.022, { atk: 0.02 });
        if (inBar === 2 || inBar === 6) tone(t, nf(this.chords[bar][(inBar / 2) % 3] + 12), spb * 1.4, 'triangle', 0.022, { atk: 0.02 });
        var m = this.mel[s];
        if (m) tone(t, nf(m), spb * 2.4, 'triangle', 0.080, { atk: 0.05, hold: spb * 1.4, lp: 2600 });
      }
    },
    /* 4. 야생 전투 / 숲길 — 경쾌한 16비트 턴제 배틀 리듬 */
    battle: {
      bpm: 152, steps: 32, name: '야생 전투 · 숲길 — 16비트 배틀',
      bass: [40, 40, 47, 40, 48, 48, 47, 45, 40, 40, 43, 45, 47, 47, 45, 43, 40, 40, 47, 40, 48, 50, 52, 50, 48, 47, 45, 43, 45, 47, 50, 47],
      chords: [[52, 59, 64], [48, 55, 60], [52, 59, 64], [50, 57, 62]],
      mel: [76, 0, 79, 81, 83, 81, 79, 76, 74, 76, 79, 0, 76, 74, 71, 0,
            76, 0, 79, 81, 83, 86, 83, 81, 79, 81, 83, 79, 76, 74, 71, 74],
      step: function (s, t, spb) {
        var bar = Math.floor(s / 8), inBar = s % 8;
        if (inBar === 0 || inBar === 4) tone(t, 62, spb * 0.9, 'sine', 0.15, { to: 38, atk: 0.003 });
        if (inBar === 2 || inBar === 6) noise(t, 0.08, 0.06, 1900, false);
        noise(t, 0.028, inBar % 2 ? 0.022 : 0.014, 6000, true);
        tone(t, nf(this.bass[s]), spb * 0.82, 'triangle', 0.105, { atk: 0.004, hold: spb * 0.4 });
        if (inBar % 2 === 0) {
          var ch = this.chords[bar];
          tone(t, nf(ch[0] + 12), spb * 0.5, 'square', 0.016, { atk: 0.004, lp: 2400 });
          tone(t, nf(ch[1] + 12), spb * 0.5, 'square', 0.016, { atk: 0.004, lp: 2400 });
        }
        var m = this.mel[s];
        if (m) tone(t, nf(m), spb * 1.7, 'square', 0.044, { atk: 0.004, hold: spb * 0.8, lp: 3000 });
      }
    },
    /* 5. 부서진 수로 유적 — 맑은 청록 하프 아르페지오 + 물방울 */
    ruins: {
      bpm: 92, steps: 32, name: '부서진 수로 유적 — 청록 하프와 물방울',
      chords: [[50, 57, 62, 66], [47, 54, 59, 62], [45, 52, 57, 61], [43, 50, 55, 59]],
      bass: [38, 35, 33, 31],
      /* 하프 아르페지오 (스텝별) */
      arp: [62, 66, 69, 74, 69, 66, 62, 66,
            59, 62, 66, 71, 66, 62, 59, 62,
            57, 61, 64, 69, 64, 61, 57, 61,
            55, 59, 62, 67, 62, 59, 55, 59],
      /* 물방울 멜로디 (가끔 떨어지는 높은 종소리) */
      drop: [0, 0, 0, 86, 0, 0, 0, 0,
             0, 0, 81, 0, 0, 0, 83, 0,
             0, 0, 0, 84, 0, 0, 0, 0,
             0, 0, 79, 0, 0, 0, 81, 0],
      step: function (s, t, spb) {
        var bar = Math.floor(s / 8), inBar = s % 8;
        if (inBar === 0) {
          var ch = this.chords[bar];
          for (var i = 0; i < ch.length; i++) tone(t, nf(ch[i]), spb * 8.4, 'sine', 0.026, { atk: 0.6, hold: spb * 6.0 });
          tone(t, nf(this.bass[bar]), spb * 8.0, 'triangle', 0.062, { atk: 0.14, hold: spb * 5.6 });
        }
        /* 하프 아르페지오 — 물결처럼 살짝 흔들리는 음 */
        var a = this.arp[s];
        if (a) tone(t, nf(a), spb * 2.6, 'triangle', 0.062, { atk: 0.012, hold: spb * 1.2, lp: 3400 });
        if (inBar % 4 === 2) tone(t, nf(a + 12), spb * 1.8, 'sine', 0.020, { atk: 0.01 });
        /* 물방울 — 떨어지는 종소리 (pitch drop) */
        var dr = this.drop[s];
        if (dr) tone(t, nf(dr), spb * 2.2, 'sine', 0.050, { atk: 0.004, to: nf(dr) * 0.86 });
        /* 잔잔한 물결 패드 */
        if (inBar % 2 === 1) noise(t, 0.18, 0.008, 4200, true);
      }
    }
  };

  function makeGain(v) { var g = ctx.createGain(); g.gain.value = v; return g; }

  function stopCurrent(fade) {
    if (!curGain) return;
    var g = curGain;
    try {
      var now = ctx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (fade || FADE));
    } catch (e) { /* ignore */ }
    setTimeout(function () { try { g.disconnect(); } catch (e) {} }, (fade || FADE) * 1000 + 1100);
    curGain = null;
  }

  function startTrack(id) {
    if (!ctx) return;
    if (!TRACKS[id]) return;
    /* 크로스페이드: 이전 트랙은 FADE 동안 빠지고 새 트랙은 겹쳐 올라온다 */
    stopCurrent(FADE);
    curTrack = id;
    curGain = makeGain(0.0001);
    curGain.connect(comp);
    var now = ctx.currentTime;
    curGain.gain.setValueAtTime(0.0001, now);
    curGain.gain.exponentialRampToValueAtTime(1, now + FADE);
    xfades++;
    curStep = 0; curNext = now + 0.08;
    history.push({ track: id, at: Date.now() });
    if (history.length > 40) history.shift();
    if (!timer) timer = setInterval(tick, 40);
  }

  function tick() {
    if (!ctx || !curTrack || !ctx.currentTime) return;
    var tr = TRACKS[curTrack];
    var spb = 60 / tr.bpm / 2; // 8분음 1스텝
    var guard = 0;
    while (curNext < ctx.currentTime + 0.2 && guard++ < 8) {
      try { tr.step.call(tr, curStep, curNext, spb, curGain); } catch (e) { /* ignore */ }
      curStep = (curStep + 1) % tr.steps;
      curNext += spb;
    }
  }

  function ensureCtx() {
    if (ctx || !AC) return !!ctx;
    try {
      ctx = new AC();
      comp = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : makeGain(1);
      master = makeGain(enabled ? VOL : 0.0001);
      comp.connect(master); master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return !!ctx;
  }

  function unlock() {
    if (!ensureCtx()) return;
    try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) {}
    unlocked = true;
    if (curTrack && !curGain) startTrack(curTrack);
  }

  function play(id) {
    if (!TRACKS[id]) return;
    if (curTrack === id && curGain) return;
    if (!ensureCtx()) { curTrack = id; return; }
    try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) {}
    startTrack(id);
  }

  function setEnabled(b) {
    enabled = !!b;
    if (!ctx || !master) return;
    try {
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(enabled ? VOL : 0.0001, now + 0.18);
    } catch (e) {}
  }

  /* 배경음악 음량 (0~1) — 슬라이더 연동 */
  function setVolume(v) {
    VOL = Math.max(0, Math.min(1, Number(v)));
    if (!ctx || !master) return;
    try {
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(Math.max(0.0001, enabled ? VOL : 0.0001), now + 0.06);
    } catch (e) {}
  }

  function state() {
    return {
      track: curTrack, enabled: enabled, unlocked: unlocked, ctxState: ctx ? ctx.state : null,
      noteCount: noteCount, history: history.slice(), tracks: Object.keys(TRACKS), volume: VOL, crossfades: xfades
    };
  }

  return { unlock: unlock, play: play, setEnabled: setEnabled, setVolume: setVolume, getState: state, stop: function () { stopCurrent(0.3); curTrack = null; } };
})();
