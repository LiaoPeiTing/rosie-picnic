/* 遊戲內容資料：孩子的名字、16 個單字貼紙、五個場景的台詞。
   要改單字或句子，只要改這個檔案。 */
window.Xmas = window.Xmas || {};
(function (X) {
  'use strict';

  // 麋鹿會念出這個名字。只寫在程式裡，不會被儲存到任何地方。
  X.CHILD = 'Stephanie';

  // 貼紙牆的 16 格：單字 + 點貼紙時複習的句子
  X.WORDS = [
    { id: 'reindeer', word: 'reindeer', sentence: 'Wake up, reindeer!', scene: 1 },
    { id: 'santa', word: 'Santa', sentence: 'Hello, Santa!', scene: 1 },
    { id: 'snowman', word: 'snowman', sentence: 'Hello, snowman!', scene: 2 },
    { id: 'hat', word: 'hat', sentence: 'Put on the hat.', scene: 2 },
    { id: 'scarf', word: 'scarf', sentence: 'Put on the scarf.', scene: 2 },
    { id: 'snowflake', word: 'snowflake', sentence: "It's snowing!", scene: 2 },
    { id: 'tree', word: 'Christmas tree', sentence: 'I love the Christmas tree!', scene: 3 },
    { id: 'star', word: 'star', sentence: 'I see a star.', scene: 3 },
    { id: 'bell', word: 'bell', sentence: 'Ring the bell!', scene: 3 },
    { id: 'candycane', word: 'candy cane', sentence: 'I see a candy cane.', scene: 3 },
    { id: 'present', word: 'present', sentence: 'Here is a present.', scene: 4 },
    { id: 'stocking', word: 'stocking', sentence: 'Here is a stocking.', scene: 4 },
    { id: 'cookie', word: 'cookie', sentence: 'A cookie for Santa.', scene: 4 },
    { id: 'sleigh', word: 'sleigh', sentence: "Let's go!", scene: 4 },
    { id: 'elf', word: 'elf', sentence: 'Hello, elf!', scene: 5 },
    { id: 'merry', word: 'Merry Christmas', sentence: 'Merry Christmas!', scene: 5 }
  ];

  // 麋鹿的稱讚（輪流用，不連續重複）
  X.PRAISE = [
    'Great job, ' + X.CHILD + '!', 'Wow!', 'You did it!', 'Yay, ' + X.CHILD + '!',
    'So good!', 'Wonderful!', 'Super, ' + X.CHILD + '!'
  ];
  // 沒聽到聲音時，溫柔地再示範一次前說的話（沒有「答錯」）
  X.RETRY = ["Let's say it together!", 'Listen again!', 'One more time!'];

  /* 場景。ready:true 表示已做好可以玩。
     steps 裡每一步：type 是 word（單字）或 sentence（句子）；
     say 是要孩子說的話；intro 是麋鹿先說的引導；
     listen:'loud' 表示只要聽到夠大的聲音就過關（不做聽寫）。 */
  X.SCENES = [
    {
      id: 1, title: 'Wake Up, Reindeer!', emoji: '🦌', ready: true,
      steps: [
        { type: 'word', id: 'reindeer', say: 'reindeer', intro: 'Oh! Who is sleeping?', listen: 'loud' },
        { type: 'sentence', say: 'Wake up, reindeer!', intro: "Let's wake him up!", listen: 'loud' },
        { type: 'word', id: 'santa', say: 'Santa', intro: 'Look! Who is in the house?', listen: 'loud' },
        { type: 'sentence', say: 'Hello, Santa!', intro: 'Say hello!', listen: 'loud' }
      ]
    },
    { id: 2, title: 'Build a Snowman', emoji: '⛄', ready: false },
    { id: 3, title: 'Decorate the Christmas Tree', emoji: '🎄', ready: false },
    { id: 4, title: 'Load the Sleigh', emoji: '🛷', ready: false },
    { id: 5, title: 'Merry Christmas!', emoji: '🎁', ready: false }
  ];

  X.stages = {}; // 每個場景的畫面與動畫，由 scene1.js、scene2.js… 各自登記
})(window.Xmas);
