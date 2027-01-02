
(()=>{
  const root=document.getElementById('jd-preview');
  // 风格试验复用 V1 的示例数据和交互，不影响默认首页。
  const phone=root.querySelector('.jd-phone');
  const look=window.JDLooks?.[phone.dataset.look];
  let mounted=false;
  const el=id=>root.querySelector('#jd-'+id);
  const page=el('page'), screen=el('screen');
  const make=(type,cls='',text='')=>{
    const item=document.createElement(type);
    item.className=cls;
    item.textContent=text;
    return item;
  };
  function btn(text,click,disabled=false,cls=''){
    const b=make('button',cls,text);
    b.type='button'; b.onclick=click; b.disabled=disabled;
    return b;
  }
  const today=new Date(); today.setHours(12,0,0,0);
  const relative=n=>new Date(today.getFullYear(),today.getMonth(),today.getDate()-n,12);
  const mm=n=>String(n).padStart(2,'0');
  const key=d=>d.getFullYear()+'-'+mm(d.getMonth()+1)+'-'+mm(d.getDate());
  const todayKey=key(today);
  const monthOf=d=>d.getFullYear()*12+d.getMonth();
  const monthDate=(m,d=1)=>new Date(Math.floor(m/12),m%12,d,12);
  const entries=new Map();
  const example=window.previewDiaryExamples;
  function add(d,time,text,pending=false){
    const k=key(d);
    if(!entries.has(k))entries.set(k,{date:d,notes:[]});
    entries.get(k).notes.push({time,text,pending});
  }
  example.forEach(([n,t,s,p])=>add(relative(n),t,s,p));
  // “电脑端”也只是一份内存中的样本。清除手机缓存后可以重新拉取。
  const reports=new Map([...entries].filter(([k])=>k!==todayKey)
    .map(([k,day])=>[k,day.notes.slice()]));
  const feed=el('feed'),days=el('days'),input=el('text'),shade=el('shade'),dialog=el('dialog');
  const lastMonth=monthOf(today);
  let firstMonth=lastMonth,route='home',connected=false;
  let anchor=todayKey,initial=todayKey,shown=lastMonth,year=today.getFullYear(),returnFocus=null,timer;
  let atBottom=true;
  const title=d=>key(d)===todayKey?'今天':key(d)===key(relative(1))?'昨天':
    (d.getFullYear()!==today.getFullYear()?d.getFullYear()+'年':'')+(d.getMonth()+1)+'月'+d.getDate()+'日';
  function pendingDates() {
    return [...entries].filter(([, day]) => day.notes.some(note => note.pending)).map(([k]) => k);
  }

  // 时间、正文、同步标记分列，同一分钟内的多条内容共用时间。
  function renderEntries() {
    days.replaceChildren();
    const pending = pendingDates();
    el('push').disabled = !pending.length;
    for (const k of [...entries.keys()].sort()) {
      const { date, notes } = entries.get(k);
      const group = make('section', 'journal-day' + (k === todayKey ? ' current' : ''));
      group.dataset.date = k;
      const label = title(date);
      const head = btn(label, () => openCalendar(k), false, 'jd-day');
      const weekday = '周' + '日一二三四五六'[date.getDay()];
      const monthDay = (date.getMonth() + 1) + '月' + date.getDate() + '日';
      const detail = label === '今天' || label === '昨天' ? monthDay + ' ' + weekday : weekday;
      head.append(make('span', 'weekday', detail));
      head.setAttribute('aria-label', label + ' ' + detail + '，选择日报日期');
      group.append(head);
      if (!notes.length) group.append(make('div', 'journal-empty', '今天还没有记录'));
      let previous, copy;
      for (const note of notes.slice().sort((a, b) => a.time.localeCompare(b.time))) {
        if (previous?.time !== note.time || previous.pending !== note.pending) {
          const line = make('div', 'journal-line' + (note.pending ? ' pending' : ''));
          copy = make('div', 'journal-copy');
          const timeColumn = make('div', 'ledger-time-status');
          timeColumn.append(make('time', '', note.time));
          if (note.pending) timeColumn.append(make('small', '', '未同步'));
          line.append(timeColumn, copy);
          group.append(line);
        }
        copy.append(make('div', 'jd-entry', note.text));
        previous = note;
      }
      days.append(group);
    }
    if (look && !mounted) {
      mounted = true;
      look.mount(phone, {todayKey, openCalendar, jump, showPeer});
    }
    look?.refresh?.(phone);
  }

  function updatePosition() {
    if (route !== 'home' || !feed.clientHeight) return;
    if (look?.selectDay) return;
    const distance = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
    atBottom = distance < 2;
    el('today').hidden = distance < 60;
    if (atBottom) anchor = todayKey;
  }
  feed.addEventListener('scroll', updatePosition, { passive: true });
  el('today').onclick = () => {
    jump(todayKey);
    showPeer('home', {day:todayKey});
  };
  el('calendar').onclick = () => {
    const top = feed.getBoundingClientRect().top;
    const visible = [...days.children].find(day => day.getBoundingClientRect().bottom > top + 30);
    openCalendar(atBottom ? todayKey : visible?.dataset.date || todayKey);
  };
  function jump(k){
    if (look?.selectDay) {
      // 周历也可查看没有记录的日期，从管理页返回时保留选择。
      anchor = k;
      look.selectDay(phone, anchor);
      return;
    }
    anchor=entries.has(k)?k:todayKey;
    const target=[...days.children].find(n=>n.dataset.date===anchor);
    if(anchor===todayKey||!target)feed.scrollTop=feed.scrollHeight;
    else {
      feed.scrollTop += target.getBoundingClientRect().top - feed.getBoundingClientRect().top;
      // 靠近列表末尾时，标出目标日期以便辨认。
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        target.animate([{backgroundColor:'var(--accent-soft)'}, {backgroundColor:'transparent'}], 1050);
      }
    }
    updatePosition();
  }
  function openDialog(label,cls=''){
    if(shade.hidden)returnFocus=document.activeElement;
    screen.inert=true; shade.hidden=false;
    dialog.className=cls; dialog.setAttribute('aria-label',label);dialog.replaceChildren();
  }
  function closeDialog(){
    shade.hidden=true; screen.inert=false;
    if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  }
  function pick(k){closeDialog();jump(k);showPeer('home', {day:k})}
  function openCalendar(k){
    initial=k;shown=monthOf(entries.get(k).date);
    firstMonth=monthOf(entries.get([...entries.keys()].sort()[0]).date);
    openDialog('跳转到日报');calendar();
  }
  function calendar(months=false){
    showPeer('calendar', {day:initial, shown, months, year});
    dialog.replaceChildren();
    const bar=make('div','jd-row calendar-title');
    const grid=make('div',months?'jd-months':'jd-grid');
    if(months){
      const years=make('select','');years.setAttribute('aria-label','选择年份');
      for(let i=today.getFullYear();i>=monthDate(firstMonth).getFullYear();i--){
        const o=make('option','',i+'年');o.value=i;years.append(o);
      }
      years.value=year;years.onchange=()=>{year=Number(years.value);calendar(true)};
      bar.append(years,btn('返回日历',()=>calendar()));
      for(let i=0;i<12;i++){
        const m=year*12+i;
        grid.append(btn((i+1)+'月',()=>{shown=m;calendar()},m<firstMonth||m>lastMonth));
      }
    }else{
      const prev=btn('‹',()=>{shown--;calendar()},shown<=firstMonth,'month-arrow');
      const next=btn('›',()=>{shown++;calendar()},shown>=lastMonth,'month-arrow');
      prev.setAttribute('aria-label','上个月');next.setAttribute('aria-label','下个月');
      const header=btn(Math.floor(shown/12)+'年'+(shown%12+1)+'月 ▾',()=>{year=Math.floor(shown/12);calendar(true)});
      bar.append(prev,header,next);
      for(const s of '一二三四五六日')grid.append(make('span','',s));
      const offset=(monthDate(shown).getDay()+6)%7;
      for(let j=0;j<offset;j++)grid.append(make('span'));
      const count=monthDate(shown+1,0).getDate();
      for(let i=1;i<=count;i++){
        const d=monthDate(shown,i),k=key(d),enabled=!!entries.get(k)?.notes.length;
        const day=btn(enabled?'':String(i),()=>pick(k),!enabled);
        if(enabled)day.append(make('b','',String(i)));
        if(enabled&&initial===k)day.setAttribute('aria-current','date');
        day.setAttribute('aria-label',(shown%12+1)+'月'+i+'日，'+(enabled?'有日报':'无日报'));
        grid.append(day);
      }
    }
    const foot=make('div','jd-row jd-footer');
    foot.append(btn('取消',dismiss),btn('回到今天',()=>pick(todayKey),false,'jd-soft'));
    dialog.append(bar,grid,foot);
    bar.children[months?0:1].focus({preventScroll:true});
  }
  function dismiss(){
    if(dialog.classList.contains('jd-policy')&&route==='welcome'){
      if(dialog.getAttribute('aria-label')==='隐私权政策')policy(true);
      return;
    }
    const wasPicker=dialog.getAttribute('aria-label')==='跳转到日报';
    closeDialog();
    if (wasPicker) showPeer('home', {dismiss:true});
  }
  shade.onclick=e=>{if(e.target===shade)dismiss()};
  shade.onkeydown=e=>{
    if(e.key==='Escape'){e.stopPropagation();dismiss();return}
    if(e.key!=='Tab')return;
    const nodes=dialog.querySelectorAll('button:enabled,select'),a=nodes[0],z=nodes[nodes.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  };
  function notice(s){
    clearTimeout(timer);el('toast').textContent=s;el('toast').hidden=false;
    timer=setTimeout(()=>el('toast').hidden=true,1800);
  }
  input.oninput=()=>{
    el('record').disabled=!input.value.trim();
    input.style.height='46px';input.style.height=Math.min(94,input.scrollHeight+2)+'px';
  };
  el('record').onclick=()=>{
    const text=input.value.trim();if(!text)return;
    const now=new Date();
    add(today,mm(now.getHours())+':'+mm(now.getMinutes()),text,true);
    input.value='';input.oninput();renderEntries();jump(todayKey);
    if (look?.selectDay) feed.scrollTop = feed.scrollHeight;
  };
  // V1、纸页手记和一周回顾共用标题栏内的扫码入口。
  const connectionRow = phone.querySelector('.connection-row');
  const inTitle = !look || ['paper', 'week'].includes(phone.dataset.look);
  if (inTitle) {
    const label = el('connect').querySelector('span');
    el('status').textContent = label.textContent;
    label.replaceWith(el('status'));
    el('calendar').before(connectionRow);
    el('push').title = '推送';
    el('push').setAttribute('aria-label', '推送');
  }
  function connect(){
    connected=true;
    el('status').textContent=inTitle ? '已连接' : '已连接电脑';
    connectionRow.classList.add('online');
    el('connect').title='重新扫码连接';
    el('connect').setAttribute('aria-label',inTitle ? '已连接，重新扫码连接' : '重新扫码连接');
    el('push').hidden=false;
    if(route==='settings')go('settings');
    notice('模拟连接成功');
  }
  el('connect').onclick=connect;
  el('push').onclick=()=>{
    const data=entries.get(todayKey);
    if(!data.notes.some(n=>n.pending)){notice('暂无待推送的记录');return}
    const pending=data.notes.filter(n=>n.pending).map(n=>({...n,pending:false}));
    reports.set(todayKey,[...(reports.get(todayKey)||[]),...pending]);
    data.notes=data.notes.filter(n=>!n.pending);
    renderEntries();jump(todayKey);
    openDialog('模拟同步成功','jd-confirm');
    const finish=fetchBack=>{
      if(fetchBack)fetchDates([todayKey]);
      closeDialog();renderEntries();jump(todayKey);
    };
    const actions=make('div','jd-row');
    actions.append(btn('不拉取',()=>finish(false)),btn('拉取',()=>finish(true)));
    dialog.append(make('strong','','模拟同步成功'),make('p','','是否拉取更新后的日报？'+String.fromCharCode(10)+todayKey),actions);
    actions.firstChild.focus({preventScroll:true});
  };
  // 管理页与首页共用同一份缓存，未推送的文字不受清理影响。
  function cachedDates(){
    return [...entries].filter(([,d])=>d.notes.some(n=>!n.pending)).map(([k])=>k);
  }
  function clearDates(dates){
    for(const k of dates){
      const day=entries.get(k);
      if(!day)continue;
      day.notes=day.notes.filter(n=>n.pending);
      if(!day.notes.length&&k!==todayKey)entries.delete(k);
    }
  }
  function fetchDates(dates){
    for(const k of dates){
      const date=new Date(k+'T12:00:00');
      if(!reports.has(k))reports.set(k,[{time:'10:00',text:'更新了工作进度。',pending:false}]);
      const pending=entries.get(k)?.notes.filter(n=>n.pending)||[];
      entries.set(k,{date,notes:[...reports.get(k),...pending]});
    }
  }
  function policy(welcome){
    const label=welcome?'欢迎使用 JustDid':'隐私权政策';
    openDialog(label,'jd-confirm jd-policy');
    const article=make('div','policy-content',welcome?window.previewPrivacy.summary:window.previewPrivacy.policy);
    const actions=make('div','jd-row');
    if(welcome){
      article.append(make('br'),btn('《隐私政策》',()=>policy(false)));
      actions.append(btn('不同意并退出',()=>notice('预览中不退出浏览器')),btn('同意并继续',()=>go('home')));
    }else{
      actions.append(btn('加载在线版本',()=>notice('离线预览仅展示本地政策')),btn('关闭',dismiss));
    }
    dialog.append(make('strong','',label),article,actions);
    actions.lastChild.focus({preventScroll:true});
  }
  function go(next){
    if(next==='privacy'){policy(false);return}
    if (route !== next) showPeer(next);
    if(!shade.hidden)closeDialog();
    route=next;
    page.replaceChildren();
    el('home').hidden=route!=='home';
    page.hidden=route==='home'||route==='welcome';
    const api={go,connected,connect,toast:notice,cachedDates,pendingDates,clearDates,fetchDates};
    if(route==='home'){renderEntries();jump(anchor)}
    if(route==='settings')window.renderSettings(page,api);
    if(route==='migration')window.renderMigration(page,api);
    if(route==='theme')window.renderPrototypeThemes(page,api);
    if(route==='welcome')policy(true);
  }
  el('manage').onclick=()=>go('settings');
  root.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||event.defaultPrevented||!shade.hidden||
       page.querySelector('.mg-shade:not([hidden]),.settings-modal'))return;
    if(route==='migration'||route==='theme')go('settings');
    else if(route==='settings')go('home');
  });
  // 仅修改优化版的排版参数，独立窗口也可用带参数的链接复现。
  function applyLayout(values) {
    const view = root.querySelector('.jd-phone');
    const top = feed.getBoundingClientRect().top;
    const first = [...days.children].find(day => day.getBoundingClientRect().bottom > top);
    const offset = first?.getBoundingClientRect().top;
    const bounds = { size: [14, 20, '--text-size'], gap: [8, 24, '--entry-gap'] };
    for (const [name, [min, max, property]] of Object.entries(bounds)) {
      const value = Number(values[name]);
      if (Number.isInteger(value) && value >= min && value <= max) {
        view.style.setProperty(property, value + 'px');
      }
    }
    if (route !== 'home' || look?.selectDay) return;
    if (atBottom) feed.scrollTop = feed.scrollHeight;
    else if (first) feed.scrollTop += first.getBoundingClientRect().top - offset;
    updatePosition();
  }
  const options = Object.fromEntries(new URLSearchParams(location.search));
  if (['light', 'dark'].includes(options.theme)) document.documentElement.style.colorScheme = options.theme;
  applyLayout(options);
  // 只联动页面和日期，两个版本的输入、缓存和所有写操作相互独立。
  const showPeer = window.linkPreviewPages(({ page, day, dismiss, shown: month, months, year: selectedYear }) => {
    if (dismiss && route === 'home' && dialog.getAttribute('aria-label') === '跳转到日报') {
      closeDialog();
      return;
    }
    const target = entries.has(day) ? day : todayKey;
    if (page === 'calendar') {
      if (route !== 'home') go('home');
      openCalendar(target);
      if (Number.isInteger(month)) {
        shown = Math.max(firstMonth, Math.min(lastMonth, month));
        if (Number.isInteger(selectedYear)) year = Math.max(monthDate(firstMonth).getFullYear(), Math.min(today.getFullYear(), selectedYear));
        calendar(months === true);
      }
    } else {
      if (page === 'home') anchor = target;
      go(page);
    }
  }, applyLayout);
  go('home');
  const resize = new ResizeObserver(() => {
    if (route !== 'home' || look?.selectDay) return;
    if (atBottom) feed.scrollTop = feed.scrollHeight;
    updatePosition();
  });
  resize.observe(feed);
})();
