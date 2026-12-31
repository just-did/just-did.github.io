(() => {
  'use strict';

  // 远山用轻墨叠染，山脚留白作水。笔触滤镜只作用于山石，不影响正文。
  const landscape = `
    <svg class="paper-landscape" viewBox="0 0 280 110" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="paper-wash" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="currentColor" stop-opacity=".78"/>
          <stop offset=".64" stop-color="currentColor" stop-opacity=".34"/>
          <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
        </linearGradient>
        <filter id="paper-edge" x="-5%" y="-10%" width="110%" height="120%" color-interpolation-filters="sRGB">
          <feTurbulence baseFrequency=".2 .26" numOctaves="3" seed="8" result="fiber"/>
          <feDisplacementMap in="SourceGraphic" in2="fiber" scale="3.6" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <g id="paper-pine">
          <path d="M0 0c1-9 3-13 .8-21C-1-27 1-33 1-38c1 6-1 10 1 16C5-14 3-7 3 0Z"/>
          <g stroke="currentColor" stroke-width=".8" fill="none">
            <path d="M2-10q-3-5-11-8m11 0q3-4 11-5M1-23q-3-4-9-5M1-29l7-1"/>
          </g>
          <path d="m-9-35 4-2v-1l3-.2 3-2 4 1 3 2-1 1 4 1-4 .5-5-.4-5 .6-1-.7Zm-4 8 3-2-1-1 4-.5 2-1 3 1.5 2 1-5 1-3-.4-2 1.4Zm16-3 5-2.5 5 .5 1 1-2 .6 4 1-4 .5-5-.5-3 .9Zm2 7 2-1 1-1 3 .2 2-1 4 2 1-.5 3 2-6-.1-3 .6-2-1-4 .9Zm-20 6 2-1.5-1-.7 5-1.8 5 1 .5 1 2 1-5-.3-3 .9-2-.5-6 1Z"/>
        </g>
      </defs>

      <circle class="paper-sun" cx="106" cy="35" r="11"/>
      <g fill="currentColor" filter="url(#paper-edge)">
        <path opacity=".31" fill="url(#paper-wash)" d="M14 79Q38 71 48 61L58 57 67 48 72 49 80 47 86 42Q91 39 96 46L104 44 111 47 116 45 120 48 129 41 134 42 148 32 158 34 165 26 171 24 180 19 193 28 198 25 205 28 221 19 247 41 288 51V84Z"/>
        <path opacity=".55" fill="url(#paper-wash)" d="M57 86 87 70 100 66 113 57 124 54 132 49 135 50 139 45 144 42 152 43 158 39 166 30 173 33 180 25 183 24 195 10 199 8 202 11 205 10 213 20 219 22 223 30 232 33 241 49 282 40V84Z"/>
        <path opacity=".39" fill="url(#paper-wash)" d="M108 72 126 61 141 56 152 44 158 46 164 43 170 34 174 32 173 36 180 36 183 30 189 26 198 9 199 21 193 35 186 39 177 52 171 51 155 65Z"/>
        <path opacity=".34" fill="url(#paper-wash)" d="M191 52 202 11 210 26 209 38 220 47 222 62Z"/>
        <path opacity=".42" fill="url(#paper-wash)" d="M0 95Q18 91 29 85T49 78L65 69 72 62 79 63 93 56 99 55 107 59 111 64 121 64 140 80 158 86V95Z"/>
        <path opacity=".63" fill="url(#paper-wash)" d="M105 94 120 88 124 83 136 80 142 77 146 72 155 69 161 63 169 64 176 60 182 55 192 55 201 47 218 43 232 36 239 38 251 31 260 24 267 26 274 21 288 17V96Z"/>
        <path opacity=".65" fill="url(#paper-wash)" d="M161 93 179 80 189 76 197 69 203 68 214 57 217 46 222 45 231 37 227 44 228 49 238 46 251 32 255 32 251 52 244 62 243 77 254 98Z"/>
      </g>
      <g fill="currentColor" opacity=".34">
        <path d="m191 22-3 11-7 5-7 9 6-10 6-6Zm4-5 2-3-4 13-1 1Zm5 9-3 13-6 5 4-5Zm-28 10-5 9-8 6 6-6Zm84-1-5 14-3 6 2-8Zm-15 9-13 18-4 2 10-13Z"/>
        <path d="M15 93q44-2 86 0zm28 6 41-1 12 1zm33-11 33-1 28 1zm28 14 40-.5-5 1zm-17 4 31-1-4 1zm29-10 67-1-1 1zm42-10 36-.8-2 1zm6 3 24 .2-4 .5z"/>
      </g>
      <g fill="currentColor">
        <path d="M122 20q4 0 6 3 4-3 9-2-6-2-9 .5-3-3-6-1.5Zm13-5q3 .2 5 2 2-2 6-1-3-2-6-.3-3-2-5-.7Zm-17 9q3 .1 4 2 2-1.8 5-1-2-1.7-5-.1-2-2-4-.9Z"/>
        <path opacity=".82" d="m87 91 22-1-4 2H91Zm8-1 4-5h3l3 5ZM98 85l-2-2 3 .5Z"/>
        <path d="m99 85-6 7 .7.2 5.8-7Z" opacity=".8"/>
      </g>
      <g fill="currentColor">
        <path opacity=".64" filter="url(#paper-edge)" d="M131 99 149 96 159 91 165 92 182 85 190 85 199 81 212 81 222 77 236 67 251 63 269 53 282 51V99Z"/>
        <use href="#paper-pine" transform="translate(190 88) scale(.32)" opacity=".77"/>
        <use href="#paper-pine" transform="translate(207 84) scale(-.43 .41)" opacity=".75"/>
        <use href="#paper-pine" transform="translate(226 87) rotate(-10) scale(.83 .96)"/>
        <use href="#paper-pine" transform="translate(241 79) rotate(7) scale(-.76 .72)"/>
        <use href="#paper-pine" transform="translate(262 79) rotate(-12) scale(1.15 1.27)"/>
        <use href="#paper-pine" transform="translate(277 75) scale(.9 .9)"/>
        <path opacity=".93" filter="url(#paper-edge)" d="M165 103 181 99 188 97 192 97 205 91 214 91 225 84 238 81 244 75 253 75 260 69 265 69 280 63 286 63V112H235L202 105Z"/>
        <path opacity=".66" d="m130 102 19-3 12 2 8-2 6 1 16 4-35-2Zm-15 4 33-1 14 2zm67 1 23-1 7 2z"/>
      </g>
    </svg>`;

  // 手刻「记」字小印随标题排版，避免中文字体缺失影响落款。
  const seal = `<svg class="paper-seal" viewBox="0 0 23 25" aria-hidden="true">
    <path d="M2 1 19 .6Q22 .7 22 3l-.3 18q.2 3-3 3L3 23.7Q.8 24 1 21L.7 4Q.5 1.1 2 1Z"/>
    <path d="M5 4.6 8 7m-4 3h3v9l2.5-2.4M11 5h7l-.4 6H12l-.2 7q0 1.5 2 1.5h3.7q1.5 0 1.5-3" fill="none" stroke="#fff6e3" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="round"/>
  </svg>`;

  function refresh(phone) {
    const months = ['一','二','三','四','五','六','七','八','九','十','十一','十二'];
    for (const day of phone.querySelectorAll('.journal-day[data-date]')) {
      const button = day.querySelector('.jd-day');
      if (!button || button.querySelector('.paper-date')) continue;
      const [year, month, date] = day.dataset.date.split('-').map(Number);
      const label = button.firstChild.textContent;
      const week = button.querySelector('.weekday').textContent.slice(-2);
      const isRecent = label === '今天' || label === '昨天';
      const prefix = year === new Date().getFullYear() ? '' : year + '年';
      // 只调整日期按钮内的排版，保留按钮原本的点击事件和无障碍名称。
      const part = (name, text) => {
        const item = document.createElement('span');
        item.className = name;
        item.textContent = text;
        return item;
      };
      button.replaceChildren(
        part('paper-date', String(date).padStart(2, '0')),
        part('paper-month', prefix + months[month - 1] + '月'),
        part('weekday', week),
        ...(isRecent ? [part('paper-relative', label)] : [])
      );
    }
  }

  window.JDLooks.paper = {
    mount(phone) {
      phone.querySelector('.journal-header').insertAdjacentHTML('afterbegin', landscape);
      phone.querySelector('.journal-title h1').insertAdjacentHTML('beforeend', seal);
      phone.querySelector('.composer').insertAdjacentHTML('afterbegin',
        `<svg aria-hidden="true" class="paper-pen" viewBox="0 0 24 24">
          <path d="m3 21 2-10 9-5 4 4-5 9-10 2Zm11-15 3-3 4 4-3 3M3 21l5.7-5.7"/>
          <circle cx="10" cy="14" r="1.7"/>
        </svg>`);
      refresh(phone);
    },
    refresh
  };
})();
