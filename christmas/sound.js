/* 音效與音樂：全部用程式即時產生，沒有任何音檔。
   旋律只用 Jingle Bells（1857 年的曲子，屬於公有領域）。 */
(function (X) {
  'use strict';
  let ctx = null, master = null;
  const activeSources = new Set();
  function track(node, connected) {
    activeSources.add(node);
    node.onended = () => {
      activeSources.delete(node);
      try { node.disconnect(); connected.forEach(n => n.disconnect()); } catch (_) {}
    };
  }
  // 只停止音效，不關閉／暫停麥克風共用的 AudioContext。
  function stopAll() {
    for (const node of activeSources) {
      try { node.stop(); node.disconnect(); } catch (_) {}
    }
    activeSources.clear();
  }

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    return ctx;
  }
  // 瀏覽器規定：要在使用者按下按鈕後才能出聲，所以按開始時呼叫一次
  function unlock() { const c = ac(); if (c && c.state === 'suspended') c.resume(); return c; }

  // 一個音：f 頻率、at 幾秒後開始、dur 長度、f2 有填就滑到那個音高
  function tone(f, at, dur, type, vol, f2) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    track(o, [g]);
    o.start(t); o.stop(t + dur + 0.05);
  }
  // 沙沙聲（做鈴鐺、風聲、雪掉下來用）
  function noise(at, dur, vol, freq) {
    const c = ac(); if (!c) return;
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = 'highpass'; f.frequency.value = freq || 2000; g.gain.value = vol || 0.1;
    s.connect(f); f.connect(g); g.connect(master);
    track(s, [f, g]);
    s.start(c.currentTime + at);
  }

  const E5 = 659.25, G5 = 783.99, C5 = 523.25, D5 = 587.33;
  X.Sound = {
    ctx: ac, unlock, stopAll,
    get active() { return activeSources.size > 0; },
    ding() { tone(1319, 0, 0.45, 'sine', 0.3); tone(1760, 0.12, 0.6, 'sine', 0.25); },
    pop() { tone(380, 0, 0.13, 'sine', 0.3, 900); },
    sparkle() { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.07, 0.4, 'triangle', 0.2)); },
    boing() { tone(170, 0, 0.36, 'sine', 0.4, 560); },
    bells() { for (let i = 0; i < 6; i++) { tone(2600 + (i % 2) * 400, i * 0.09, 0.12, 'square', 0.04); noise(i * 0.09, 0.07, 0.09, 6000); } },
    plop() { tone(230, 0, 0.28, 'sine', 0.45, 60); noise(0, 0.18, 0.25, 700); },
    whoosh() { noise(0, 0.55, 0.14, 1500); },
    // Jingle Bells 副歌第一句；回傳旋律長度（毫秒）
    jingle() {
      const beat = 0.24, tune = [[E5, 1], [E5, 1], [E5, 2], [E5, 1], [E5, 1], [E5, 2], [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5], [E5, 3]];
      let t = 0;
      tune.forEach(([f, len]) => { tone(f, t, len * beat * 0.95, 'triangle', 0.3); tone(f * 2, t, 0.12, 'sine', 0.08); noise(t, 0.05, 0.05, 7000); t += len * beat; });
      return t * 1000;
    }
  };
})(window.Xmas);
