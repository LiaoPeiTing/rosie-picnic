/* 第二、三關的「聽懂英文」：使用 Chrome／Edge 瀏覽器內建的語音辨識（Web Speech API）。
   孩子說話時，瀏覽器會把聲音送到 Google（Chrome）或 Microsoft（Edge）的伺服器轉成文字；
   本遊戲只拿回文字來比對關鍵字，不錄音、不儲存聲音、不儲存文字。

   比對規則（家長 2026-12-11 定案）：
   - 該句的「關鍵字」全部聽到就過關；a/the 多或少、前後多出的字都不影響。
   - 關鍵字多一個 s（hats、stars）也算對。
   - 只說單字不算（關鍵字含動詞，例如 put、see、build）。
   瀏覽器不支援或無法使用時，遊戲自動改回「有出聲就過關」（音量偵測）。 */
(function () {
  'use strict';

  // 與 asr-lab-20261210/matching.py 相同的句子與關鍵字
  const TASKS = {
    'scene2-A': { text: "Let's build a snowman!", keywords: ['build', 'snowman'] },
    'scene2-B': { text: 'Put on the hat!', keywords: ['put', 'on', 'hat'] },
    'scene2-C': { text: 'Put on the scarf!', keywords: ['put', 'on', 'scarf'] },
    'scene3-A': { text: 'Look! A Christmas tree!', keywords: ['look', 'christmas', 'tree'] },
    'scene3-B': { text: 'I see a star!', keywords: ['see', 'star'] },
    'scene3-C': { text: 'I see a gift!', keywords: ['see', 'gift'] },
    'scene3-D': { text: 'Open the gift!', keywords: ['open', 'gift'] },
    'scene3-E': { text: "It's a teddy bear!", keywords: ['teddy', 'bear'] },
    'scene3-F': { text: 'Merry Christmas!', keywords: ['merry', 'christmas'] }
  };

  function normalize(text) {
    let t = String(text || '').toLowerCase().replace(/[’']/g, '');
    t = t.replace(/[^a-z\s]/g, ' ');
    t = t.replace(/\blet us\b/g, 'lets').replace(/\bit is\b/g, 'its').replace(/\bsnow man\b/g, 'snowman');
    t = t.replace(/\b(um|uh)\b/g, ' ');
    return t.split(/\s+/).filter(Boolean).join(' ');
  }

  // 比對一段文字；回傳 { allow, missing, heard }
  function matchOne(task, transcript) {
    const actual = normalize(transcript);
    const words = new Set(actual ? actual.split(' ') : []);
    for (const w of [...words]) if (w.length > 3 && w.endsWith('s')) words.add(w.slice(0, -1));
    const missing = task.keywords.filter(k => !words.has(k));
    return { allow: !!actual && missing.length === 0, missing, heard: transcript || '' };
  }

  // 瀏覽器常會給好幾個「可能是這樣說」的候選，任何一個對就算過；
  // 都不對時，回報缺最少關鍵字的那一個，用來提示孩子。
  function match(taskId, alternatives) {
    const task = TASKS[taskId];
    if (!task) return { allow: false, missing: [], heard: '' };
    let best = null;
    for (const alt of alternatives) {
      const r = matchOne(task, alt);
      if (r.allow) return r;
      if (!best || r.missing.length < best.missing.length) best = r;
    }
    return best || { allow: false, missing: task.keywords.slice(), heard: '' };
  }

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let disabled = !Recognition, disabledReason = Recognition ? '' : 'unsupported';
  const FATAL = ['not-allowed', 'service-not-allowed', 'network', 'audio-capture', 'language-not-supported', 'bad-grammar'];

  /* 聽一次。結果：
     { kind:'speech', alternatives:[...] }  聽到話了
     { kind:'silence' }                     沒聽到話（不算答錯，繼續等）
     { kind:'fatal', reason }               這台電腦用不了，改回音量模式
     { kind:'cancelled' }                   被取消（換句、暫停、離開） */
  function listen(o) {
    o = o || {};
    let done = false, rec = null, resolve;
    const promise = new Promise(r => { resolve = r; });
    const fin = v => {
      if (done) return; done = true;
      if (rec) { rec.onresult = rec.onerror = rec.onend = null; try { rec.abort(); } catch (_) {} }
      resolve(v);
    };
    if (disabled) { fin({ kind: 'fatal', reason: disabledReason }); return { promise, cancel() {} }; }
    if (o.isEnabled && !o.isEnabled()) { fin({ kind: 'cancelled' }); return { promise, cancel() {} }; }
    try {
      rec = new Recognition();
      rec.lang = 'en-US';
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      rec.onresult = e => {
        const alts = [];
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (!res.isFinal) continue;
          for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
        }
        if (alts.length) fin({ kind: 'speech', alternatives: alts });
      };
      rec.onerror = e => {
        const err = e && e.error;
        if (FATAL.includes(err)) { disabled = true; disabledReason = err; fin({ kind: 'fatal', reason: err }); }
        else if (err === 'aborted') fin({ kind: 'cancelled' });
        else fin({ kind: 'silence', reason: err || 'no-speech' });
      };
      rec.onend = () => fin({ kind: 'silence', reason: 'ended' });
      rec.start();
    } catch (err) {
      disabled = true; disabledReason = 'start-failed';
      fin({ kind: 'fatal', reason: 'start-failed' });
    }
    // 喇叭正在播聲音（Rosie 示範、音效）時立刻停止，避免把喇叭的聲音當成孩子的聲音
    const guard = setInterval(() => { if (done) clearInterval(guard); else if (o.isEnabled && !o.isEnabled()) { clearInterval(guard); fin({ kind: 'cancelled' }); } }, 120);
    return { promise, cancel() { fin({ kind: 'cancelled' }); } };
  }

  /* 講錯時：把句子裡「沒聽到的關鍵字」閃一下（金色跳動，不用紅色、不出錯誤音效）。 */
  function flash(missing, root) {
    const el = (root || document).querySelector('#sentence');
    if (!el || !missing || !missing.length) return;
    if (!document.getElementById('speech-flash-style')) {
      const st = document.createElement('style');
      st.id = 'speech-flash-style';
      st.textContent = '.kw-flash{display:inline-block;color:#c98a00;animation:kwflash .45s ease-in-out 4 alternate}' +
        '@keyframes kwflash{from{transform:scale(1)}to{transform:scale(1.28) translateY(-4px);text-shadow:0 0 10px #ffd34d}}';
      document.head.append(st);
    }
    const text = el.textContent;
    el.innerHTML = text.split(/(\s+)/).map(part => {
      const w = normalize(part);
      const hit = w && missing.some(k => w === k || w === k + 's');
      const safe = part.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      return hit ? '<span class="kw-flash">' + safe + '</span>' : safe;
    }).join('');
    setTimeout(() => { if (el.querySelector('.kw-flash')) el.textContent = text; }, 2400);
  }

  window.XmasSpeech = {
    TASKS, normalize, match, listen, flash,
    get supported() { return !disabled; },
    get reason() { return disabledReason; },
    disable(reason) { disabled = true; disabledReason = reason || 'disabled'; }
  };
})();
