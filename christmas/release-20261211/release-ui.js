/* 2026-12-11 Claude：正式版按鈕文字（給家長看的用繁中，給孩子看的用英文＋圖示）。 */
(function () {
  'use strict';
  const set = (sel, text) => { const el = document.querySelector(sel); if (el) el.textContent = text; };
  set('#start', '▶ Start!');
  set('#mic-start', '▶ Start!');
  set('#demo-normal', '🔁 再聽一次');
  set('#relisten', '🔁 再聽一次');
  set('#help', '🙌 家長協助');
  const title = document.querySelector('title');
  if (title) title.textContent = "Rosie's Christmas";
  /* 句子下方的小字原本是給測試人員看的說明（例如「先看文字示範，再開始跟讀回合」），
     正式版換成孩子看得懂的簡短英文；跟麥克風有關、需要家長處理的中文提示則保留。 */
  function friendly(text) {
    const t = String(text || '');
    if (/麥克風|家長協助|權限|吵/.test(t)) return t;
    if (/Your turn/i.test(t)) return 'Your turn, Stephanie! 🎤';
    if (/say it together/i.test(t)) return "Let's say it together! 🎤";
    if (/Tap the gift/i.test(t)) return 'Tap the gift! 🎁';
    if (/示範|demo/i.test(t)) return 'Listen to Rosie! 👂';
    if (/故事完成|動畫完成/.test(t)) return 'Wonderful! ⭐';
    return /[一-鿿]/.test(t) ? '' : t;
  }
  ['#instruction', '#hint'].forEach(sel => {
    const el = document.querySelector(sel);
    if (!el) return;
    const fix = () => { const want = friendly(el.textContent); if (want !== el.textContent) el.textContent = want; };
    new MutationObserver(fix).observe(el, { childList: true, characterData: true, subtree: true });
    fix();
  });
  // turn.js 會在頁面底部加一個測試用的事件紀錄區，正式版藏起來
  const hideAudit = () => document.querySelectorAll('main>details').forEach(d => { d.hidden = true; });
  hideAudit();
  setTimeout(hideAudit, 0);
})();
