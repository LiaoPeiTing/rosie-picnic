/* 「說」與「聽」。
   說：用瀏覽器內建的語音合成念英文。
   聽：場景 1 只在這台電腦上量「音量大小」，聲音不會被送出或儲存。
       （之後的場景要聽懂單字時，才會在這個檔案加上瀏覽器的語音辨識。） */
(function (X) {
  'use strict';
  const synth = window.speechSynthesis || null;
  if (synth) { try { synth.getVoices(); } catch (_) {} } // 先叫一次，讓瀏覽器把聲音清單準備好

  // 三種角色用不同的聲音與音高，孩子聽得出誰在說話
  /* 第一版把音高硬調高、調低，聽起來像機器人，所以改掉了：
     現在音高幾乎不動，改成「挑不同的人聲」來區分角色，
     並且優先用 Edge 的自然語音（名字裡有 Natural 的那些，聽起來最像真人）。
     prefer 由左到右是優先順序。 */
  const WHO = {
    pip: { prefer: [/Ana/i, /Jenny/i, /Aria/i, /Google US English/i, /Zira|Samantha|Female/i], pitch: 1.1, rate: 0.9 },
    deer: { prefer: [/Aria/i, /Michelle|Emma|Ava/i, /Jenny/i, /Google US English/i, /Zira|Samantha|Female/i], pitch: 1, rate: 0.9 },
    santa: { prefer: [/Guy/i, /Christopher|Eric|Roger|Davis|Andrew|Brian/i, /David|Mark/i, /\bMale\b/i], pitch: 0.9, rate: 0.85 }
  };
  function pickVoice(list) {
    const all = synth.getVoices().filter(v => /^en[-_]/i.test(v.lang));
    const us = all.filter(v => /^en[-_]US/i.test(v.lang));
    const nat = g => g.filter(v => /Natural/i.test(v.name));
    // 先找美式自然語音 → 美式一般語音 → 其他英語自然語音 → 其他英語語音
    for (const group of [nat(us), us, nat(all), all]) {
      for (const re of list) { const v = group.find(x => re.test(x.name)); if (v) return v; }
    }
    return nat(us)[0] || us[0] || all[0] || null;
  }

  const channels = new Map(), audible = new Set();
  let gamePaused = false;

  /* 念一句話。
     優先播放「預先錄好的音檔」（voice-manifest.js 裡有登記的台詞），聲音品質固定，不受每台電腦影響；
     未登記或播放失敗時停止該句，不切換其他聲線。
     onWord(i) 會在念到第 i 個字時被呼叫，用來把字一個一個亮起來。 */
  const FILES = X.VOICE_FILES || {};
  function speak(text, o) {
    o = o || {};
    const channel = o.channel === 'book' ? 'book' : 'game';
    if (channels.has(channel)) channels.get(channel).finish();
    const who = o.who || 'pip', cfg = WHO[who] || WHO.pip, rate = o.rate || cfg.rate;
    const entry = (rate < 0.8 && FILES[who + '|' + text + '|slow']) || FILES[who + '|' + text];
    const words = text.split(/\s+/);
    return new Promise(resolve => {
      let done = false, timers = [], guard = null, audio = null, played = false;
      const clear = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(guard); };
      const playback = on => {
        if (on) audible.add(channel); else audible.delete(channel);
        if (o.onPlayback) o.onPlayback(on);
      };
      const fin = (reason = "cancelled") => {
        if (done) return; done = true; clear(); playback(false);
        if (audio) { try { audio.pause(); } catch (_) {} }
        if (channels.get(channel) === control) channels.delete(channel);
        if (o.onWord) o.onWord(words.length - 1);
        resolve({ reason, played, nativeEnded: reason === "ended" && played });
      };
      const paused = () => channel === 'game' && gamePaused;
      const unavailable = reason => {
        console.warn('核准配音未能播放，已停止該句（不使用替代聲線）', { who, text, reason }); fin(reason);
      };
      const schedule = () => {
        clear();
        const span = (Number.isFinite(audio.duration) ? audio.duration : entry.dur) * 1000;
        const elapsed = audio.currentTime * 1000;
        const weights = words.map(w => 260 + w.length * 75), sum = weights.reduce((a, b) => a + b, 0);
        let at = 0, current = -1;
        words.forEach((w, i) => {
          const delay = at / sum * span * 0.92 - elapsed;
          if (delay <= 0) current = i;
          else timers.push(setTimeout(() => o.onWord && o.onWord(i), delay));
          at += weights[i];
        });
        if (current >= 0 && o.onWord) o.onWord(current);
        guard = setTimeout(() => fin("playback-timeout"), Math.max(0, span - elapsed) + 5000);
      };
      const play = () => {
        if (done || paused() || !audio) return;
        guard = setTimeout(() => fin("playback-timeout"), Math.max(0, entry.dur - audio.currentTime) * 1000 + 5000);
        try { const p = audio.play(); if (p && p.catch) p.catch(() => { if (!done && !paused()) unavailable('play-rejected'); }); }
        catch (_) { unavailable('play-threw'); }
      };
      const control = { finish: fin,
        pause() { if (!done) { clear(); playback(false); if (audio) audio.pause(); } },
        resume: play };
      channels.set(channel, control);
      if (!entry) { unavailable('missing-approved-entry'); return; }
      audio = new Audio(entry.src);
      audio.onplaying = () => {
        if (done) return;
        if (paused()) { control.pause(); return; }
        played = true; playback(true); schedule();
      };
      audio.onwaiting = audio.onpause = audio.onseeking = () => { if (!done) playback(false); };
      audio.onended = () => fin("ended");
      audio.onerror = () => { if (!done) unavailable('audio-error'); };
      audio.onabort = () => { if (!done) unavailable('audio-abort'); };
      play();
    });
  }
  // 先把音檔抓進瀏覽器，等一下播放才不會慢半拍
  function preload() { Object.keys(FILES).forEach(k => { const a = new Audio(); a.preload = 'auto'; a.src = FILES[k].src; }); }
  function stopSpeaking(channel) {
    if (synth) { try { synth.cancel(); } catch (_) {} }
    for (const [key, control] of [...channels]) if (!channel || channel === key) control.finish();
  }
  function pauseGame() { gamePaused = true; channels.get('game')?.pause(); }
  function resumeGame() { gamePaused = false; channels.get('game')?.resume(); }

  /* ───── 麥克風（只量音量，不錄音／辨識／評分） ───── */
  let stream = null, analyser = null, source = null, mic = 'idle';
  let micGeneration = 0, pendingMic = null;
  const listeners = new Set();
  const stopTracks = s => { if (s) s.getTracks().forEach(t => { try { t.stop(); } catch (_) {} }); };
  async function initMic() {
    const generation = micGeneration;
    if (mic === 'ready' && stream && stream.active) return mic;
    if (pendingMic) {
      if (pendingMic.generation === generation) return pendingMic.promise;
      // 舊權限尚未回來時不並行開新串流；待舊結果清理後才重試。
      await pendingMic.promise;
      return generation === micGeneration ? initMic() : 'idle';
    }
    const ctx = X.Sound.ctx();
    if (!navigator.mediaDevices?.getUserMedia || !ctx) { mic = 'unsupported'; return mic; }
    const request = { generation, promise: null };
    mic = 'requesting';
    pendingMic = request; // 先登記，連同步拋錯也能由 finally 清除。
    request.promise = (async () => {
      let acquired = null;
      try {
        acquired = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        if (generation !== micGeneration) { stopTracks(acquired); return 'idle'; }
        source = ctx.createMediaStreamSource(acquired);
        analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
        source.connect(analyser); stream = acquired; mic = 'ready';
        acquired.getTracks().forEach(t => t.addEventListener?.('ended', () => {
          if (stream === acquired) { releaseMic(); mic = 'error'; }
        }));
      } catch (e) {
        stopTracks(acquired);
        if (generation !== micGeneration) return 'idle';
        if (source) { try { source.disconnect(); } catch (_) {} }
        if (analyser) { try { analyser.disconnect(); } catch (_) {} }
        source = analyser = stream = null;
        const n = e && e.name;
        mic = n === 'NotAllowedError' || n === 'SecurityError' ? 'denied'
          : n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError' ? 'nomic' : 'error';
      } finally { if (pendingMic === request) pendingMic = null; }
      return mic;
    })();
    return request.promise;
  }
  function releaseMic() {
    micGeneration++;
    for (const listener of [...listeners]) listener.cancel();
    stopTracks(stream);
    if (source) { try { source.disconnect(); } catch (_) {} }
    if (analyser) { try { analyser.disconnect(); } catch (_) {} }
    source = analyser = stream = null; mic = 'idle';
  }
  function listenLoud(o = {}) {
    let done = false, paused = false, resolve, elapsed = 0, last = performance.now();
    const detector = new X.VolumeGate(o.detectorOptions);
    const promise = new Promise(r => { resolve = r; });
    const buf = new Float32Array(1024);
    const fin = heard => {
      if (done) return; done = true; clearInterval(iv); listeners.delete(control);
      o.onLevel?.(0); resolve(heard);
    };
    const control = { promise, cancel: () => fin(false),
      pause() { paused = true; detector.reset(); o.onLevel?.(0); },
      resume() { paused = false; last = performance.now(); detector.reset(); } };
    const iv = setInterval(() => {
      const now = performance.now(), dt = Math.min(detector.config.maxFrameMs, now - last); last = now;
      if (done || paused) return;
      const enabled = typeof o.isEnabled === 'function' && o.isEnabled();
      const blocked = !enabled || gamePaused || audible.size > 0 || X.Sound.active || document.hidden;
      let rms = 0;
      if (!blocked && mic === 'ready' && analyser) {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0; for (const value of buf) sum += value * value;
        rms = Math.sqrt(sum / buf.length);
      }
      const result = detector.update(rms, dt, blocked);
      o.onPhase?.({ ...result, micReady: mic === 'ready' });
      o.onLevel?.(!blocked && result.phase === 'listening' ? Math.min(1, rms / Math.max(result.threshold, 0.015)) : 0);
      if (!blocked && result.phase === 'listening') {
        elapsed += dt;
        if (mic === 'ready' && result.heard) { fin(true); return; }
        if (elapsed >= (o.timeout ?? detector.config.listenTimeoutMs)) fin(false);
      }
    }, detector.config.sampleIntervalMs);
    listeners.add(control);
    return control;
  }

  X.Voice = {
    speak, stopSpeaking, pauseGame, resumeGame, preload, initMic, releaseMic, listenLoud,
    get mic() { return mic; },
    get canSpeak() { return !!synth; },
    get recorded() { return Object.keys(FILES).length; },
    // 查看每個角色目前用的是哪個聲音（給家長區顯示用）
    voiceNames() {
      if (!synth) return {};
      const out = {};
      Object.keys(WHO).forEach(k => { const v = pickVoice(WHO[k].prefer); out[k] = v ? v.name : ''; });
      return out;
    }
  };
})(window.Xmas);
