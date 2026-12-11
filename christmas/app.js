/* 主程式：首頁選單、遊戲流程、貼紙牆、家長協助。 */
(function () {
  'use strict';
  const X = window.Xmas, S = X.Sound, V = X.Voice, A = X.Art;
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $('#app');

  /* ───── 貼紙儲存：跟萬聖節版一樣，只在這台瀏覽器記「拿到哪幾張」 ───── */
  const KEY = 'pip-christmas-stickers-v1';
  let stickers = {};
  try { stickers = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(stickers)); } catch (_) {} }
  const have = id => !!stickers[id];
  function updateCount() { $('#book-count').textContent = X.WORDS.filter(w => have(w.id)).length + ' / ' + X.WORDS.length; }

  /* ───── 流程控制小工具 ─────
     run 是「這一輪遊戲」的號碼。回首頁時號碼加一，舊的那一輪發現號碼不對就自己停下來。 */
  let run = 0, onHelp = null, onReplay = null, helpFlag = false, lastPraise = '', current = null;
  class Cancel extends Error {}
  const ok = t => { if (t !== run) throw new Cancel(); };
  let bookPaused = false, activeListen = null, listeningSlot = false;
  async function wait(ms, t) {
    let remaining = ms, last = performance.now();
    ok(t);
    while (remaining > 0 || bookPaused) {
      await new Promise(r => setTimeout(r, 30)); ok(t);
      const now = performance.now();
      if (!bookPaused) remaining -= now - last;
      last = now;
    }
  }
  function stopAll() {
    run++; if (onHelp) onHelp(); onHelp = onReplay = null; helpFlag = false;
    activeListen?.cancel(); activeListen = null; listeningSlot = false;
    V.stopSpeaking(); V.releaseMic(); V.resumeGame(); S.stopAll();
    bookPaused = false; document.body.classList.remove('book-paused');
    if ($('#book-dialog').open) $('#book-dialog').close();
    X.Rosie.dispose();
  }
  function praise() { let p; do { p = X.PRAISE[Math.floor(Math.random() * X.PRAISE.length)]; } while (p === lastPraise); lastPraise = p; return p; }

  /* ───── 首頁 ───── */
  function card(sc) {
    const done = sc.ready && X.WORDS.filter(w => w.scene === sc.id).every(w => have(w.id));
    const icon = sc.id === 1 ? A.deerSvg({ cls: 'glow' }) : `<span class="emoji">${sc.emoji}</span>`;
    return `<button class="card ${sc.ready ? '' : 'locked'}" data-scene="${sc.id}" ${sc.ready ? '' : 'disabled'}>
      <span class="card-num">${sc.id}</span><span class="card-icon">${icon}</span>
      <span class="card-title">${sc.title}</span>
      ${done ? '<span class="card-star">⭐</span>' : ''}${sc.ready ? '<span class="card-go">▶</span>' : '<span class="card-lock">🔒 Coming soon</span>'}
    </button>`;
  }
  function home() {
    stopAll(); V.releaseMic(); current = null;
    document.body.classList.remove('playing');
    app.innerHTML = `<section class="home">
      <div class="hero">
        <div class="hero-rosie" id="hero-rosie"></div>
        <div class="hero-copy"><p class="eyebrow">HELLO, ${X.CHILD.toUpperCase()}!</p><h1>My voice is <em>magic!</em></h1><p class="hero-sub">Say the word. Watch it happen!</p></div>
      </div>
      <div class="cards">${X.SCENES.map(card).join('')}</div>
      <aside class="parent-note" lang="zh-Hant">
        <h2>給家長</h2>
        <ul>
          <li><b>怎麼玩：</b>按第 1 張卡片開始。粉紅兔兔 Rosie 會先用慢速念一次，接著輪到孩子說；說完畫面就會動起來。</li>
          <li><b>不會有「答錯」：</b>沒聽到聲音時 Rosie 會再示範一次，試 3 次後自動過關。您也可以隨時按下方的「家長協助」直接完成這一個。</li>
          <li><b>麥克風與隱私：</b>按開始後瀏覽器會詢問是否允許使用麥克風。<b>場景 1 只在這台電腦上量「音量大小」，聲音不會被送出、錄下或儲存。</b></li>
          <li><b>之後的場景（製作中）：</b>場景 2 起會使用瀏覽器內建的語音辨識來聽懂單字，那時孩子的聲音會被傳到瀏覽器廠商（Chrome 是 Google、Edge 是 Microsoft）的伺服器做聽寫。加入那個功能時，這裡會再清楚說明。</li>
          <li><b>不儲存：</b>不儲存姓名、答案或錄音。只在這台瀏覽器記住拿到了哪幾張貼紙。</li>
          <li><b>沒有麥克風也能玩：</b>麥克風被拒絕、沒有麥克風或瀏覽器不支援時，靠「家長協助」按鈕仍可玩完。</li>
        </ul>
      </aside>
    </section>`;
    X.Rosie.mount($('#hero-rosie'), true);
    updateCount();
  }

  /* ───── 遊戲畫面 ───── */
  function playHtml(sc) {
    return `<section class="play">
      <div class="stage" id="stage">
        <div id="scene-holder"></div>
        <div class="snowfall" id="snowfall"></div>
        <div class="caption" id="caption"></div>
        <div class="reply" id="reply"></div>
        <div class="guide rosie-guide" id="guide"><div class="bubble" id="bubble"></div></div>
        <div class="mic" id="mic"><i class="mic-ring"></i><span>🎤</span><b>Your turn, Stephanie!</b></div>
        <div class="fx" id="fx"></div>
        <button class="big-round home-btn" data-act="home" aria-label="Home">🏠</button>
        <div class="done" id="done" hidden></div>
      </div>
      <div class="parent" lang="zh-Hant">
        <span class="parent-tag">家長區</span>
        <button class="parent-btn help" data-act="help">🙌 家長協助<small>直接完成這一個</small></button>
        <button class="parent-btn" data-act="replay">🔁 再聽一次</button>
        <p class="mic-status" id="mic-status"></p>
      </div>
    </section>`;
  }
  const MIC_TEXT = {
    ready: '🎤 麥克風已開啟。這一關只在這台電腦上量音量大小，聲音不會被送出或儲存。',
    denied: '⚠️ 麥克風沒有開啟（未允許）。遊戲照樣可以玩：孩子說完後，請您按「家長協助」。想開啟麥克風：點網址列左邊的圖示 → 麥克風 → 允許，再重新整理頁面。',
    nomic: '⚠️ 找不到麥克風。遊戲照樣可以玩：孩子說完後，請您按「家長協助」。',
    unsupported: '⚠️ 這個瀏覽器或開啟方式不支援麥克風（請用 Edge 或 Chrome，並用 start-christmas.bat 開啟）。遊戲照樣可以玩：孩子說完後，請您按「家長協助」。',
    error: '⚠️ 麥克風無法使用（可能被其他程式佔用）。遊戲照樣可以玩：孩子說完後，請您按「家長協助」。',
    idle: ''
  };
  function snowfall() {
    const el = $('#snowfall'); if (!el) return;
    let h = '';
    for (let i = 0; i < 26; i++) h += `<i style="left:${(i * 37) % 100}%;animation-duration:${6 + (i % 5) * 1.7}s;animation-delay:-${(i * 1.3) % 9}s;--s:${0.5 + (i % 4) * 0.25}"></i>`;
    el.innerHTML = h;
  }

  // 上方的大字。句子會拆成一個字一個字，念到哪亮到哪
  function setCaption(step) {
    const c = $('#caption');
    c.className = 'caption show ' + step.type;
    c.innerHTML = step.say.split(' ').map(w => `<span>${w}</span>`).join(' ');
  }
  function light(i) { document.querySelectorAll('#caption span').forEach((s, k) => s.classList.toggle('lit', k <= i)); }

  // 角色說話。說話期間絕不聆聽，避免把喇叭的聲音當成孩子的聲音
  async function say(who, text, o, t) {
    o = o || {}; await wait(0, t);
    const el = who === 'pip' ? $('#guide') : o.el;
    const box = who === 'pip' ? $('#bubble') : $('#reply');
    if (box) { box.textContent = who === 'pip' ? text.replace(/\bPip\b/g, 'Rosie') : text; box.classList.add('show'); }
    if (el) el.classList.add('talking');
    const rosie = who === 'pip' ? X.Rosie.current : null;
    await V.speak(text, { who, rate: o.rate, onWord: o.onWord, onPlayback: active => rosie && rosie.speaking(active) });
    if (el) el.classList.remove('talking');
    if (box && who !== 'pip') box.classList.remove('show');
    ok(t);
    await wait(o.gap === undefined ? 250 : o.gap, t);
  }

  // 閃亮亮的小星星，從某個東西身上噴出來
  function sparkle(el, n, glyph) {
    const fx = $('#fx'), st = $('#stage'); if (!fx || !st || !el) return;
    const a = el.getBoundingClientRect(), b = st.getBoundingClientRect();
    const cx = a.left + a.width / 2 - b.left, cy = a.top + a.height / 2 - b.top;
    const cols = ['#ffc93c', '#fff', '#ff6b6b', '#7ee0a1', '#8fd3ff'], glyphs = ['✦', '★', '✧', '❄'];
    for (let i = 0; i < (n || 12); i++) {
      const s = document.createElement('i'), ang = Math.random() * 6.283, d = (0.5 + Math.random()) * Math.max(a.width, a.height, 60) * 0.75;
      s.textContent = glyph || glyphs[i % 4];
      s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d}px;color:${cols[i % 5]};animation-delay:${Math.random() * 0.15}s`;
      fx.append(s); setTimeout(() => s.remove(), 1400);
    }
  }
  function pop(el) { el.classList.remove('pop'); void el.getBoundingClientRect(); el.classList.add('pop'); }

  // 拿到貼紙：存起來，並讓貼紙飛向右上角的書
  function award(id) {
    if (!have(id)) { stickers[id] = true; save(); updateCount(); }
    const st = $('#stage'); if (!st) return;
    const f = document.createElement('div');
    f.className = 'sticker-fly'; f.innerHTML = A.sticker(id);
    st.append(f); setTimeout(() => f.remove(), 1900);
  }

  // 輪到孩子說。回傳 heard（聽到了）、timeout（沒聲音）、help（家長協助）、replay（再聽一次）
  function listen(t) {
    return new Promise((resolve, reject) => {
      const st = $('#stage'), mic = $('#mic'), status = $('#mic-status');
      const originalStatus = status.textContent;
      let done = false, l;
      listeningSlot = true;
      const fin = outcome => {
        if (done) return; done = true; onHelp = onReplay = null;
        listeningSlot = false; l.cancel(); if (activeListen === l) activeListen = null;
        st.classList.remove('listening', 'preparing'); X.Rosie.current?.state('idle');
        mic.style.setProperty('--lv', 0); status.textContent = originalStatus;
        // 這是流程原因，不是辨識或發音評分；不寫入貼紙儲存資料。
        st.dataset.lastOutcome = outcome;
        t === run ? resolve(outcome) : reject(new Cancel());
      };
      l = V.listenLoud({
        isEnabled: () => listeningSlot && t === run && !bookPaused,
        onLevel: lv => mic.style.setProperty('--lv', lv),
        onPhase: info => {
          if (done || t !== run || bookPaused) return;
          const ready = info.phase === 'listening';
          st.classList.toggle('listening', ready); st.classList.toggle('preparing', !ready);
          mic.querySelector('b').textContent = ready ? 'Your turn, Stephanie!' : 'Getting ready…';
          const rosie = X.Rosie.current, mode = ready ? 'listening' : 'idle';
          if (rosie && rosie.mode !== mode) rosie.state(mode);
          status.textContent = !info.micReady ? originalStatus
            : info.noisy ? '🎤 周圍有點熱鬧，可以靠近麥克風或降低背景聲；也可以按家長協助。只偵測音量，不判斷英文對錯。'
            : ready ? '🎤 輪到 Stephanie！音量圈會隨聲音變化；只聽有沒有出聲，不評分。'
            : '🎤 正在準備聆聽，先等聲音結束，再量一下周圍音量。';
        }
      });
      activeListen = l;
      onHelp = () => fin('help'); onReplay = () => fin('replay');
      l.promise.then(heard => fin(heard ? 'heard-volume' : 'timeout'));
    });
  }

  /* 一個單字或一個句子的完整流程：
     引導 → Pip 慢速示範（字亮起來）→ 輪到孩子 → 魔法反應 → 稱讚。
     最多示範 3 次，之後自動過關，永遠沒有答錯。 */
  async function runStep(stage, step, i, t) {
    await wait(0, t);
    helpFlag = false;
    setCaption(step); light(-1);
    if (stage.enter) stage.enter(step, i);
    S.pop();
    await wait(400, t);
    if (step.intro && !helpFlag) await say('pip', step.intro, {}, t);
    for (let n = 0; n < 3 && !helpFlag; n++) {
      if (n > 0) await say('pip', X.RETRY[(n - 1) % X.RETRY.length], {}, t);
      if (helpFlag) break;
      light(-1);
      await say('pip', step.say, { rate: 0.7, onWord: light, gap: 150 }, t);
      if (helpFlag) break;
      S.ding();
      await wait(450, t); // 等叮一聲結束再開始聽
      const r = await listen(t);
      if (r === 'heard-volume' || r === 'help') break;
      if (r === 'replay') n--;
    }
    helpFlag = false;
    light(99);
    $('#caption').classList.add('win');
    if (step.type === 'word') award(step.id);
    await stage.success(step, i, api(t));
    const celebration = X.Rosie.current?.celebrate();
    await say('pip', praise(), {}, t);
    await celebration; await wait(0, t);
    $('#caption').classList.remove('show', 'win');
  }
  const api = t => ({
    say: (who, text, o) => say(who, text, o, t),
    wait: ms => wait(ms, t),
    sfx: S, sparkle, pop
  });

  async function play(id) {
    const sc = X.SCENES.find(s => s.id === id), stage = X.stages[id];
    if (!sc || !sc.ready || !stage) return;
    stopAll(); const t = run; current = id;
    document.body.classList.add('playing');
    app.innerHTML = playHtml(sc);
    stage.build($('#scene-holder')); X.Rosie.mount($('#stage')); snowfall();
    S.unlock(); V.preload();
    try {
      $('#mic-status').textContent = '🎤 等待麥克風權限。可以允許後開始，也可以拒絕並使用家長協助；回首頁會取消這一輪收音。';
      await V.initMic(); ok(t);
      $('#mic-status').textContent = (MIC_TEXT[V.mic] || '') + (V.recorded ? ' ｜ 角色聲音：預先錄好的音檔（' + V.recorded + ' 句，在這台電腦上製作）' : ' ｜ 角色聲音：瀏覽器內建語音');
      $('#mic-status').classList.toggle('warn', V.mic !== 'ready');
      await wait(500, t);
      await say('pip', 'Hi, ' + X.CHILD + "! I'm Rosie!", {}, t);
      for (let i = 0; i < sc.steps.length; i++) await runStep(stage, sc.steps[i], i, t);
      await stage.finale(api(t));
      await say('pip', 'You did it, ' + X.CHILD + '!', {}, t);
      showDone(sc);
    } catch (e) { if (!(e instanceof Cancel)) throw e; }
  }
  function showDone(sc) {
    V.releaseMic();
    const d = $('#done'); if (!d) return;
    d.innerHTML = `<div class="done-card"><p class="done-stars">⭐⭐⭐</p><h2>You did it!</h2>
      <div class="done-stickers">${X.WORDS.filter(w => w.scene === sc.id).map(w => `<span>${A.sticker(w.id)}</span>`).join('')}</div>
      <div class="done-btns"><button class="big-round" data-act="home" aria-label="Home">🏠</button><button class="big-round" data-act="again" aria-label="Play again">🔄</button><button class="big-round" data-act="book" aria-label="My Christmas Book">📖</button></div></div>`;
    d.hidden = false;
    S.sparkle(); sparkle(d, 24);
  }

  /* ───── 按鈕 ───── */
  app.addEventListener('click', e => {
    const c = e.target.closest('[data-scene]');
    if (c && !c.disabled) { play(+c.dataset.scene); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'home') home();
    else if (act === 'again') play(current);
    else if (act === 'book') openBook();
    else if (act === 'help') { if (onHelp) onHelp(); else { helpFlag = true; V.stopSpeaking(); } } // 家長協助：直接完成目前這一個
    else if (act === 'replay') { if (onReplay) onReplay(); }
  });
  $('#brand').onclick = e => { e.preventDefault(); home(); };

  /* ───── 貼紙牆 My Christmas Book ───── */
  let bookRun = 0;
  function renderBook() {
    $('#book-items').innerHTML = X.WORDS.map(w => have(w.id)
      ? `<button class="sticker" data-word="${w.id}">${A.sticker(w.id)}<span>${w.word}</span></button>`
      : '<div class="sticker locked"><span class="emoji">🎁</span><span>?</span></div>').join('');
  }
  function pauseForBook() {
    if (bookPaused) return;
    bookPaused = true; document.body.classList.add('book-paused');
    V.pauseGame(); activeListen?.pause(); S.stopAll();
    const r = X.Rosie.current;
    if (r) {
      const style = document.createElement('style'); style.id = 'book-animation-pause';
      style.textContent = '*{animation-play-state:paused!important}'; r.shadow.append(style);
    }
  }
  function resumeFromBook() {
    bookRun++; V.stopSpeaking('book');
    X.Rosie.current?.shadow.querySelector('#book-animation-pause')?.remove();
    bookPaused = false; document.body.classList.remove('book-paused');
    activeListen?.resume(); V.resumeGame();
  }
  function openBook() {
    renderBook(); $('#reset-confirm').hidden = true; pauseForBook(); $('#book-dialog').showModal();
  }
  $('#book-toggle').onclick = openBook;
  $('#close-book').onclick = () => $('#book-dialog').close();
  $('#book-dialog').addEventListener('close', resumeFromBook);
  // 點貼紙：先念單字，再念句子
  $('#book-items').addEventListener('click', async e => {
    const b = e.target.closest('[data-word]'); if (!b) return;
    const w = X.WORDS.find(x => x.id === b.dataset.word), my = ++bookRun;
    V.stopSpeaking('book'); S.unlock(); S.pop();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    await V.speak(w.word, { who: 'pip', channel: 'book', rate: 0.7, onPlayback: active => X.Rosie.current?.speaking(active) });
    if (my !== bookRun) return;
    await new Promise(r => setTimeout(r, 350));
    if (my !== bookRun) return;
    await V.speak(w.sentence, { who: 'pip', channel: 'book', rate: 0.75, onPlayback: active => X.Rosie.current?.speaking(active) });
  });
  $('#clear-book').onclick = () => { $('#reset-confirm').hidden = false; };
  $('#cancel-reset').onclick = () => { $('#reset-confirm').hidden = true; };
  $('#confirm-reset').onclick = () => { stickers = {}; save(); updateCount(); renderBook(); $('#reset-confirm').hidden = true; if (!current) home(); };

  window.addEventListener('pagehide', () => { stopAll(); V.releaseMic(); });
  home();
})();
