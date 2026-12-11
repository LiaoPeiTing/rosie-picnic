/* 僅處理短暫記憶體中的音量數值；不錄音、不辨識文字、不評分。 */
(function (X) {
  'use strict';
  // 收音時間集中在這裡；改參數不必散改流程程式。單位為毫秒。
  const CONFIG = Object.freeze({
    settleMs: 300, calibrationMs: 500, endSilenceMs: 700,
    minVoicedMs: 300, onsetMs: 100, listenTimeoutMs: 6500,
    sampleIntervalMs: 50, maxFrameMs: 100, releaseRatio: 0.65
  });
  class VolumeGate {
    constructor(options = {}) { this.config = Object.freeze({ ...CONFIG, ...options }); this.reset(); }
    reset() {
      this.phase = 'settling'; this.elapsed = 0; this.samples = [];
      this.threshold = 0.012; this.baseline = 0; this.noisy = false;
      this.resetUtterance();
    }
    resetUtterance() {
      this.started = false; this.onset = 0; this.voicedMs = 0; this.quietMs = 0;
    }
    update(rms, dt, blocked = false) {
      dt = Math.max(0, Math.min(dt, this.config.maxFrameMs));
      if (blocked) { this.reset(); return { phase: 'blocked', heard: false }; }
      if (!Number.isFinite(rms)) rms = 0;
      this.elapsed += dt;
      if (this.phase === 'settling') {
        if (this.elapsed >= this.config.settleMs) { this.phase = 'calibrating'; this.elapsed = 0; }
        return this.result(false);
      }
      if (this.phase === 'calibrating') {
        this.samples.push(rms);
        if (this.elapsed >= this.config.calibrationMs) {
          const sorted = this.samples.slice().sort((a, b) => a - b);
          this.baseline = sorted[Math.floor((sorted.length - 1) * 0.65)] || 0;
          this.noisy = this.baseline > 0.035;
          this.threshold = Math.min(0.065, Math.max(0.009, this.baseline * 2.2 + 0.004));
          this.phase = 'listening'; this.elapsed = 0; this.resetUtterance(); this.samples = [];
        }
        return this.result(false); // 校正最後一幀也不能判成功。
      }
      if (!this.started) {
        this.onset = rms >= this.threshold ? this.onset + dt : 0;
        if (this.onset >= this.config.onsetMs) {
          this.started = true; this.voicedMs = this.onset; this.quietMs = 0;
        }
        return this.result(false); // 發聲開始不是完成。
      }
      // 起音後採較低的釋放門檻，保留較輕的尾音；短停頓不切句。
      if (rms >= this.threshold * this.config.releaseRatio) {
        this.voicedMs += dt; this.quietMs = 0;
      } else this.quietMs += dt;
      if (this.quietMs < this.config.endSilenceMs) return this.result(false);
      const heard = this.voicedMs >= this.config.minVoicedMs && this.baseline < 0.06;
      const result = this.result(heard);
      this.resetUtterance(); // 太短的噪音不保留給下一段湊時長。
      return result;
    }
    result(heard) {
      return { phase: this.phase, heard, threshold: this.threshold, noisy: this.noisy,
        utterance: !this.started ? 'waiting' : this.quietMs ? 'ending' : 'speaking',
        voicedMs: this.voicedMs, quietMs: this.quietMs,
        level: Math.min(1, this.voicedMs / this.config.minVoicedMs) };
    }
  }
  X.VolumeGate = VolumeGate;
  X.MIC_CONFIG = CONFIG;
})(window.Xmas = window.Xmas || {});
