(() => {
  const pad = n => String(n).padStart(2, '0');
  const dateOf = k => new Date(k + 'T12:00:00');
  const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const offset = (k, n) => {
    const date = dateOf(k);
    date.setDate(date.getDate() + n);
    return key(date);
  };
  const weeks = new WeakMap();

  // 手势只跳转实际有记录的日期，而不是机械增减一天。
  function adjacentDay(state, direction) {
    const days = [...state.dates]
      .filter(([, group]) => group.querySelector('.jd-entry'))
      .map(([day]) => day).sort();
    return direction < 0
      ? days.findLast(day => day < state.selected)
      : days.find(day => day > state.selected);
  }

  function moveDay(state, direction, focus = false) {
    const target = adjacentDay(state, direction);
    if (!target) return false;
    state.jump(target);
    if (focus) state.strip.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    return true;
  }

  // 日报区手势：原生物理滚动优先，边界上滑查看较新，下滑查看更早。
  // 移动超过阈值才切换；普通点按仍走日期按钮原有 click。
  function bindDayGestures(area, state) {
    const edge = dir => dir < 0
      ? area.scrollTop + area.clientHeight >= area.scrollHeight - 2
      : area.scrollTop <= 2;
    let gesture=null, wheelTime=0, wheelSum=0, wheelSign=0, wheelTaken=false;
    const begin=(id,x,y)=>{gesture={id,x,y,selected:state.selected,top:edge(1),bottom:edge(-1)};};
    const finish=(id,x,y)=>{
      if (!gesture || gesture.id!==id) return;
      const g=gesture;gesture=null;
      const dx=x-g.x,dy=y-g.y;
      if (g.selected!==state.selected || Math.abs(dy)<55 || Math.abs(dy)<Math.abs(dx)*1.5) return;
      const dir=dy<0?-1:1;
      if ((dir<0?g.bottom:g.top) && edge(dir)) moveDay(state,-dir);
    };
    area.addEventListener('touchstart',e=>{
      if (e.touches.length===1) {const t=e.touches[0];begin(t.identifier,t.clientX,t.clientY);} else gesture=null;
    },{passive:true});
    area.addEventListener('touchend',e=>{for (const t of e.changedTouches) finish(t.identifier,t.clientX,t.clientY);},{passive:true});
    area.addEventListener('touchcancel',()=>{gesture=null;},{passive:true});
    area.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)begin(e.pointerId,e.clientX,e.clientY);});
    window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')finish(e.pointerId,e.clientX,e.clientY);});
    window.addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')gesture=null;});
    area.addEventListener('wheel',e=>{
      if(e.ctrlKey || Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?area.clientHeight:1);
      const dir=delta>0?-1:1,now=performance.now();
      if(now-wheelTime>180 || wheelSign!==Math.sign(delta)) {wheelSum=0;wheelTaken=false;}
      wheelTime=now;wheelSign=Math.sign(delta);
      if(!edge(dir)) {wheelTaken=true;return;}
      e.preventDefault();
      if(wheelTaken)return;
      wheelSum+=delta;
      if(Math.abs(wheelSum)>=40){wheelTaken=true;moveDay(state,-dir);}
    },{passive:false});
  }

  function show(phone, selected) {
    const state = weeks.get(phone);
    const { todayKey, dates, header, strip, summary, empty } = state;
    const date = dateOf(selected);
    state.selected = selected;
    if (selected > state.end || selected < offset(state.end, -6)) {
      state.end = todayKey;
      while (selected < offset(state.end, -6)) state.end = offset(state.end, -7);
    }
    header.querySelector('.week-month').textContent = date.getFullYear() + '年' + (date.getMonth() + 1) + '月';
    header.querySelector('.week-back').disabled = offset(state.end, -6) <= state.first;
    header.querySelector('.week-next').disabled = state.end >= todayKey;
    strip.replaceChildren();
    for (let i = -6; i <= 0; i++) {
      const k = offset(state.end, i);
      const d = dateOf(k);
      const button = document.createElement('button');
      const count = dates.get(k)?.querySelectorAll('.jd-entry').length || 0;
      button.innerHTML = '<span>' + '日一二三四五六'[d.getDay()] + '</span><b>' + d.getDate() + '</b><i></i>';
      button.setAttribute('aria-pressed', k === selected);
      button.setAttribute('aria-label', (d.getMonth() + 1) + '月' + d.getDate() + '日，' + count + ' 条记录');
      button.classList.toggle('marked', count > 0);
      button.onclick = () => {
        state.jump(k);
        strip.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      };
      strip.append(button);
    }
    state.guide.querySelector('.week-swipe-earlier').classList.toggle('unavailable', !adjacentDay(state, -1));
    state.guide.querySelector('.week-swipe-later').classList.toggle('unavailable', !adjacentDay(state, 1));
    for (const [k, group] of dates) group.hidden = k !== selected;
    const count = dates.get(selected)?.querySelectorAll('.jd-entry').length || 0;
    const caption = selected === todayKey ? '今天' : selected === offset(todayKey, -1) ? '昨天' :
      (date.getMonth() + 1) + '月' + date.getDate() + '日';
    summary.querySelector('strong').textContent = caption;
    summary.querySelector('span').textContent = count + ' 条记录';
    summary.querySelector('button').hidden = selected === todayKey;
    empty.hidden = count > 0;
    phone.querySelector('#jd-feed').scrollTop = 0;
  }

  window.JDLooks.week = {
    mount(phone, { todayKey, openCalendar, jump, showPeer }) {
      const header = phone.querySelector('.journal-header');
      const title = header.querySelector('.journal-title');
      const panel = document.createElement('div');
      panel.className = 'week-panel';
      panel.innerHTML = `
        <div class="week-head">
          <button class="week-month" aria-label="打开月历"></button>
          <div>
            <button class="week-back" aria-label="前七天"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button>
            <button class="week-next" aria-label="后七天"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>
          </div>
        </div>
        <div class="week-date-area">
          <div class="week-strip" role="group" aria-label="选择一天" aria-describedby="week-swipe-hint"></div>
          <div class="week-swipe-guide" id="week-swipe-hint">
            <span class="week-swipe-later">↑ 日报上滑较新</span><i aria-hidden="true"></i>
            <span class="week-swipe-earlier">↓ 日报下滑更早</span>
          </div>
        </div>`;
      // 在周历上方画一道日落，保留标题和操作区的净空。
      const art = document.createElement('div');
      art.className = 'week-sunset';
      art.innerHTML = `<svg viewBox="0 0 390 121" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="275" cy="77" r="26" fill="#ffce70"/>
        <path fill="#779bff" d="M80 121Q126 112 165 95T247 82Q279 88 310 69T390 50V121Z"/>
        <path fill="#4871ed" d="M0 109Q40 98 102 106T226 90Q273 78 306 88T390 74V121H0Z"/>
        <path fill="#254dc5" d="M0 96Q72 87 150 108T300 98Q350 79 390 93V121H0Z"/>
        <g stroke="white" stroke-width="1.4" opacity=".95" fill="none" stroke-linecap="round">
          <path d="M190 56q6 0 9 5 2-6 9-7M214 70q4-1 7 3 2-4 6-5"/>
        </g>
      </svg>`;
      header.prepend(art);
      title.after(panel);
      const summary = document.createElement('div');
      summary.className = 'week-summary';
      summary.innerHTML = '<strong aria-live="polite"></strong><span></span><button>回到今天</button>';
      const empty = document.createElement('div');
      empty.className = 'week-empty';
      empty.textContent = '这天还没有记录';
      const days = phone.querySelector('#jd-days');
      days.before(summary, empty);
      function choose(day) {
        jump(day);
        if (state.dates.has(day)) showPeer('home', {day});
      }
      const state = { header, todayKey, jump: choose, selected: todayKey, end: todayKey, summary, empty, strip: panel.querySelector('.week-strip'), guide: panel.querySelector('.week-swipe-guide') };
      weeks.set(phone, state);
      bindDayGestures(phone.querySelector('#jd-feed'), state);
      summary.querySelector('button').onclick = () => choose(todayKey);
      const picker = () => openCalendar(state.dates.has(state.selected) ? state.selected : todayKey);
      header.querySelector('#jd-calendar').onclick = picker;
      panel.querySelector('.week-month').onclick = picker;
      for (const [name, delta] of [['back', -7], ['next', 7]]) {
        panel.querySelector('.week-' + name).onclick = () => {
          state.end = offset(state.end, delta);
          const available = [...state.dates.keys()].filter(k => k <= state.end && k >= offset(state.end, -6));
          choose(available.at(-1) || state.end);
        };
      }
      phone.querySelector('#jd-text').placeholder = '记下今天刚做的事…';
    },
    refresh(phone) {
      const state = weeks.get(phone);
      state.dates = new Map([...phone.querySelectorAll('.journal-day')].map(group => [group.dataset.date, group]));
      state.first = state.dates.keys().next().value;
      show(phone, state.selected);
    },
    selectDay(phone, day) { show(phone, day); }
  };
})();
