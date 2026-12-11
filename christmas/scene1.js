/* 場景 1「Wake Up, Reindeer!」的畫面與動畫（手繪風插圖版）。
   畫面 = 一張背景插圖 + 疊在上面的角色插圖（麋鹿睡著／醒著兩個姿勢、聖誕老公公）。
   插圖放在 art/ 資料夾；彈跳、發光、閃亮、掉雪這些動作由程式負責。
   build：擺好畫面；enter：每一步開始時畫面怎麼準備；
   success：孩子說完後的魔法反應；finale：結尾的好笑小驚喜。 */
(function (X) {
  'use strict';
  const $ = s => document.querySelector(s);

  function build(holder) {
    holder.innerHTML = `<div class="s1" aria-hidden="true">
  <img class="s1-bg" src="art/bg.webp" alt="">
  <div class="s1-win" id="s1-win"></div>
  <div class="s1-chunk" id="s1-chunk"></div>
  <div class="s1-santa-clip">
    <div class="psanta hidden" id="s1-santa"><div class="ps-move">
      <img src="art/santa.webp" alt=""><i class="ps-pile"></i>
    </div></div>
  </div>
  <div class="pdeer asleep sil" id="s1-deer">
    <i class="p-shadow"></i>
    <div class="p-jump">
      <img class="p-sleep" src="art/deer-sleep.webp" alt="">
      <div class="p-awake"><img src="art/deer-awake.webp" alt=""><i class="p-nose"></i></div>
    </div>
    <div class="p-zzz"><b>Z</b><b>Z</b><b>Z</b></div>
  </div>
</div>`;
  }

  // 每一步開始時的畫面準備
  function enter(step, i) {
    const santa = $('#s1-santa'), win = $('#s1-win');
    if (i === 2) { // 「Santa」：窗戶亮起來，窗裡出現剪影
      win.classList.add('lit');
      santa.classList.remove('hidden');
      santa.classList.add('peek', 'sil');
    }
  }

  // 孩子說完後的魔法反應
  async function success(step, i, api) {
    const deer = $('#s1-deer'), santa = $('#s1-santa');
    if (i === 0) { // reindeer：剪影變彩色
      deer.classList.remove('sil'); api.pop(deer);
      api.sfx.sparkle(); api.sparkle(deer, 18);
      await api.wait(1000);
    } else if (i === 1) { // Wake up, reindeer!：跳起來、鼻子亮紅燈、回話
      deer.classList.remove('asleep'); deer.classList.add('awake', 'hop');
      api.sfx.boing(); api.sparkle(deer, 12);
      await api.wait(700);
      api.sfx.boing();
      await api.wait(700);
      deer.classList.remove('hop'); deer.classList.add('glow');
      api.sfx.ding(); api.sparkle(deer.querySelector('.p-nose'), 16);
      await api.wait(800);
      await api.say('deer', 'Good morning, ' + X.CHILD + '!', { el: deer });
    } else if (i === 2) { // Santa：剪影變彩色
      santa.classList.remove('sil'); api.pop(santa);
      api.sfx.sparkle(); api.sparkle(santa, 18);
      await api.wait(1000);
    } else if (i === 3) { // Hello, Santa!：探出來揮手、回話，麋鹿開心跳
      santa.classList.remove('peek'); santa.classList.add('wave');
      api.sfx.bells(); api.sparkle(santa, 20);
      await api.wait(900);
      await api.say('santa', 'Ho ho ho! Hello, ' + X.CHILD + '!', { el: santa });
      deer.classList.add('hop'); api.sfx.boing();
      await api.wait(1300);
      deer.classList.remove('hop');
    }
  }

  // 結尾小驚喜：麋鹿太開心一直跳，把屋頂的雪震下來，掉在聖誕老公公頭上
  async function finale(api) {
    const deer = $('#s1-deer'), santa = $('#s1-santa'), chunk = $('#s1-chunk');
    deer.classList.add('hop');
    api.sfx.boing(); await api.wait(600);
    api.sfx.boing(); await api.wait(500);
    chunk.classList.add('fall'); api.sfx.whoosh();
    await api.wait(620);
    deer.classList.remove('hop');
    santa.classList.remove('wave'); santa.classList.add('snowed', 'shake');
    api.sfx.plop(); api.sparkle(santa, 14, '❄');
    await api.wait(900);
    santa.classList.remove('shake');
    // 家長取消額外笑句；保留前方900ms落雪反應、表情與音效。
    await api.say('pip', 'Oops! Snow on Santa!');
    santa.classList.add('wave'); deer.classList.add('hop');
    api.sparkle(deer, 16); api.sparkle(santa, 16);
    await api.wait(api.sfx.jingle() + 300);
    deer.classList.remove('hop');
  }

  X.stages[1] = { build, enter, success, finale };
})(window.Xmas);
