/* 所有圖案都是自己用 SVG 畫的原創角色，沒有使用任何現成卡通。 */
(function (X) {
  'use strict';

  /* 麋鹿。o.pip = true 時畫成小麋鹿 Pip（顏色較淺、圍綠圍巾、鼻子不是紅的）。
     每個部位都分開成一組，這樣才能各自做動畫（眨眼、搖尾巴、呼吸、跳）。 */
  function deer(o) {
    o = o || {};
    const c = o.pip
      ? { b: '#d09552', d: '#9a6532', m: '#f6e2c4', nose: '#6b3f22' }
      : { b: '#a96a34', d: '#7a4720', m: '#e8caa2', nose: '#c0392b' };
    const scarf = o.pip
      ? '<g class="d-scarf"><path d="M60 120Q100 142 140 120L138 137Q100 158 62 137Z" fill="#1f9d55"/><rect x="118" y="131" width="17" height="36" rx="7" fill="#1f9d55"/><path d="M118 152h17M118 160h17" stroke="#fff" stroke-width="3"/></g>'
      : '';
    return `<g class="deer ${o.cls || ''}"${o.id ? ` id="${o.id}"` : ''}>
<ellipse class="d-shadow" cx="100" cy="213" rx="62" ry="9" fill="#1b2f5e" opacity=".2"/>
<g class="d-jump"><g class="d-pose">
  <g class="d-legs" fill="${c.d}"><rect x="62" y="168" width="20" height="45" rx="10"/><rect x="118" y="168" width="20" height="45" rx="10"/><rect x="84" y="176" width="15" height="37" rx="7.5"/><rect x="101" y="176" width="15" height="37" rx="7.5"/></g>
  <g class="d-tail"><ellipse cx="153" cy="148" rx="13" ry="9" fill="${c.m}"/></g>
  <g class="d-body"><ellipse cx="100" cy="158" rx="54" ry="38" fill="${c.b}"/><ellipse cx="100" cy="169" rx="30" ry="21" fill="${c.m}"/></g>
  ${scarf}
  <g class="d-head">
    <g fill="none" stroke="${c.d}" stroke-width="8" stroke-linecap="round"><path d="M80 56Q72 34 60 20M71 38Q58 38 48 30M76 30Q78 20 74 10"/><path d="M120 56Q128 34 140 20M129 38Q142 38 152 30M124 30Q122 20 126 10"/></g>
    <ellipse cx="54" cy="72" rx="19" ry="11" fill="${c.b}" transform="rotate(-25 54 72)"/><ellipse cx="54" cy="72" rx="11" ry="5.5" fill="#f3a7a0" transform="rotate(-25 54 72)"/>
    <ellipse cx="146" cy="72" rx="19" ry="11" fill="${c.b}" transform="rotate(25 146 72)"/><ellipse cx="146" cy="72" rx="11" ry="5.5" fill="#f3a7a0" transform="rotate(25 146 72)"/>
    <ellipse cx="100" cy="88" rx="44" ry="38" fill="${c.b}"/>
    <ellipse cx="100" cy="104" rx="27" ry="19" fill="${c.m}"/>
    <circle cx="68" cy="100" r="8" fill="#ff9f9f" opacity=".6"/><circle cx="132" cy="100" r="8" fill="#ff9f9f" opacity=".6"/>
    <g class="d-eyes-open"><circle cx="82" cy="82" r="7.5" fill="#2b1a10"/><circle cx="118" cy="82" r="7.5" fill="#2b1a10"/><circle cx="84.5" cy="79.5" r="2.6" fill="#fff"/><circle cx="120.5" cy="79.5" r="2.6" fill="#fff"/></g>
    <g class="d-eyes-closed" fill="none" stroke="#2b1a10" stroke-width="3.5" stroke-linecap="round"><path d="M75 83q7 6 14 0M111 83q7 6 14 0"/></g>
    <circle class="d-halo" cx="100" cy="97" r="19" fill="#ff5a4a"/>
    <circle class="d-nose" cx="100" cy="97" r="10" fill="${c.nose}"/><circle cx="97" cy="94" r="3" fill="#fff" opacity=".75"/>
    <path d="M91 111q9 7 18 0" fill="none" stroke="#2b1a10" stroke-width="3" stroke-linecap="round"/>
  </g>
</g></g>
<g class="d-zzz" fill="#fff" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="900"><text x="150" y="92" font-size="26">Z</text><text x="170" y="66" font-size="20">Z</text><text x="186" y="46" font-size="15">Z</text></g>
</g>`;
  }

  /* 聖誕老公公（上半身）。原創造型：紅帽、白鬍子、綠手套。 */
  function santa(o) {
    o = o || {};
    return `<g class="santa ${o.cls || ''}"${o.id ? ` id="${o.id}"` : ''}><g class="s-move"><g class="s-bob">
  <g class="s-arm"><path d="M186 205Q222 172 208 118" fill="none" stroke="#d62839" stroke-width="28" stroke-linecap="round"/><circle cx="208" cy="122" r="17" fill="#fff"/><circle cx="206" cy="100" r="18" fill="#1f9d55"/></g>
  <path d="M18 240Q18 168 110 168Q202 168 202 240Z" fill="#d62839"/>
  <path d="M48 108Q36 205 110 220Q184 205 172 108Z" fill="#fff"/>
  <ellipse cx="110" cy="104" rx="53" ry="46" fill="#f6c9a8"/>
  <path d="M55 82Q78 4 150 30Q186 46 193 102Q170 70 165 84Z" fill="#d62839"/>
  <circle cx="193" cy="106" r="15" fill="#fff"/>
  <rect x="46" y="66" width="128" height="28" rx="14" fill="#fff"/>
  <ellipse class="s-pile" cx="108" cy="30" rx="66" ry="30" fill="#fff"/>
  <circle cx="78" cy="122" r="10" fill="#ff8f8f" opacity=".6"/><circle cx="142" cy="122" r="10" fill="#ff8f8f" opacity=".6"/>
  <g class="s-eyes"><circle cx="90" cy="107" r="5.5" fill="#2b1a10"/><circle cx="130" cy="107" r="5.5" fill="#2b1a10"/><circle cx="92" cy="105" r="1.8" fill="#fff"/><circle cx="132" cy="105" r="1.8" fill="#fff"/></g>
  <ellipse class="s-mouth" cx="110" cy="149" rx="11" ry="7" fill="#8c2f2f"/>
  <ellipse cx="94" cy="137" rx="20" ry="10" fill="#fff" transform="rotate(-12 94 137)"/><ellipse cx="126" cy="137" rx="20" ry="10" fill="#fff" transform="rotate(12 126 137)"/>
  <circle cx="110" cy="124" r="9.5" fill="#ee8c7c"/>
</g></g></g>`;
  }

  /* 2026-11-14 起改用手繪風插圖（art/ 資料夾裡的圖檔）。
     上面的 SVG 畫法保留備用，目前遊戲不再使用。
     Pip 的圖是由「醒著的麋鹿」改色而來（綠項圈、咖啡色鼻子、毛色較亮、左右相反）。 */
  const img = file => `<img class="art" src="art/${file}.webp" alt="" draggable="false">`;

  // 貼紙圖（目前只有場景 1 的兩張；之後每做一個場景就補上）
  const stickers = { reindeer: () => img('deer-awake'), santa: () => img('santa') };

  X.Art = {
    deer, santa,
    deerSvg: o => img(o && o.pip ? 'pip' : 'deer-awake'),
    santaSvg: () => img('santa'),
    sticker: id => (stickers[id] ? stickers[id]() : '')
  };
})(window.Xmas);
