(() => {
  'use strict';

  const iconPaths = {
    back: 'M19 12H5m7-7-7 7 7 7',
    desktop: 'M4 4h16a1 1 0 0 1 1 1v11H3V5a1 1 0 0 1 1-1ZM12 16v4m-4 0h8',
    scan: 'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M3 12h18',
    refresh: 'M20 10a8 8 0 1 0-.6 6M20 4v6h-6',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    previous: 'm15 6-6 6 6 6',
    next: 'm9 6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    transfer: 'M3 7h17m-5-5 5 5-5 5M21 17H4m5-5-5 5 5 5',
    privacy: 'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5ZM9 12l2 2 4-4'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;

  // 使用本地日期，避免转换到 UTC 时错一天。
  const pad = number => String(number).padStart(2, '0');
  const iso = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const today = new Date();
  const todayKey = iso(today);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  let month = monthStart;
  let mode = 'fetch';
  const selected = new Set();

  function cutoff(label) {
    const y = today.getFullYear(), m = today.getMonth(), d = today.getDate();
    if (label === '一周') return iso(new Date(y, m, d - 7));
    const previous = m - (label === '一个月' ? 1 : 12);
    return iso(new Date(y, previous, Math.min(d, new Date(y, previous + 1, 0).getDate())));
  }

  window.renderSettings = function (container, api) {
    const page = document.createElement('div');
    page.className = 'settings-page';
    page.innerHTML = `
      <div class="settings-scroll">
        <header>
          <button data-act="home" aria-label="返回">${icon('back')}</button>
          <h1>数据管理</h1>
        </header>
        <section class="settings-connect" aria-label="电脑连接">
          ${icon('desktop')}
          <div class="settings-grow">
            <h2>电脑连接</h2>
            <div class="settings-status ${api.connected ? 'connected' : ''}">${api.connected ? '已连接' : '未连接'}</div>
          </div>
          ${api.connected ? '' : `<button data-act="connect">${icon('scan')}扫码连接</button>`}
        </section>
        <section class="settings-reports" aria-label="日报管理">
          <div class="settings-row">
            <h2 class="settings-grow">日报管理</h2>
            <button data-act="refresh" aria-label="刷新缓存用量">
              <span class="settings-usage"></span>${icon('refresh')}
            </button>
          </div>
          <div class="settings-modes" role="group" aria-label="操作模式">
            <button data-act="fetch">${icon('download')}获取日报</button>
            <button data-act="clear">${icon('trash')}清理缓存</button>
          </div>
          <div class="settings-row settings-nav">
            <button data-act="previous" aria-label="上个月">${icon('previous')}</button>
            <strong class="settings-month" aria-live="polite"></strong>
            <button data-act="next" aria-label="下个月">${icon('next')}</button>
            <button data-act="today">今天</button>
            <button data-act="all"></button>
          </div>
          <div class="settings-days"></div>
          <div class="settings-row settings-legend">
            <span><i></i>已缓存</span><span><i class="pending"></i>待同步</span>
            <button data-act="reset" hidden>取消选择</button>
          </div>
          <div class="settings-actions">
            <div class="settings-range">
              <button data-act="range" aria-expanded="false">按时间清理${icon('down')}</button>
              <div class="settings-menu" hidden>
                ${['一周', '一个月', '一年'].map(label =>
                  `<button data-act="before" data-label="${label}">清理${label}前的缓存</button>`
                ).join('')}
              </div>
            </div>
            <button class="settings-submit" data-act="submit"></button>
          </div>
        </section>
        <section aria-label="数据迁移">
          <button data-act="migration" class="settings-link">
            ${icon('transfer')}
            <span class="settings-grow"><strong>数据迁移</strong><small>旧电脑 → 手机 → 新电脑</small></span>
            ${icon('next')}
          </button>
        </section>
        <section aria-label="主题管理">
          <button data-act="theme" class="settings-link">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-3.7 1.5 1.5 0 0 1 1-2.8h2a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16.5" cy="9" r="1"/></svg>
            <span class="settings-grow"><strong>主题管理</strong><small>导入安装、切换和管理外观模式</small></span>
            ${icon('next')}
          </button>
        </section>
        <section class="settings-privacy" aria-label="隐私">
          <button data-act="privacy" class="settings-link">
            ${icon('privacy')}<strong class="settings-grow">隐私政策</strong>
          </button>
          <button data-act="withdraw">撤回隐私同意</button>
        </section>
      </div>`;
    container.replaceChildren(page);
    const get = selector => page.querySelector(selector);
    const action = name => get(`[data-act="${name}"]`);
    const scroll = get('.settings-scroll');
    const menu = get('.settings-menu');
    let selectable = [];

    function refresh() {
      const cached = new Set(api.cachedDates());
      const pending = new Set(api.pendingDates());
      const clearing = mode === 'clear';
      // 只允许清理示例缓存。未同步记录与已缓存日报可同时存在。
      if (clearing) selected.forEach(key => { if (!cached.has(key)) selected.delete(key); });
      // 预览中每个缓存日按 12 kB 估算，沿用原版的示例用量。
      const kb = cached.size * 12;
      const used = !kb ? '0 B' : kb < 1000 ? kb + ' kB' : (kb / 1000).toFixed(1) + ' MB';
      get('.settings-usage').textContent = `示例缓存 ${cached.size} 天`;
      page.dataset.mode = mode;
      action('clear').setAttribute('aria-pressed', clearing);
      action('fetch').setAttribute('aria-pressed', !clearing);
      get('.settings-range').hidden = !clearing;
      action('reset').hidden = !selected.size;
      action('submit').disabled = (!clearing && !api.connected) || !selected.size;
      const count = selected.size ? `（${selected.size} 天）` : '';
      action('submit').textContent = clearing ? '清理缓存' + count :
        (api.connected ? '获取日报' : '连接电脑后获取') + count;

      const y = month.getFullYear(), m = month.getMonth();
      get('.settings-month').textContent = `${y}年${m + 1}月`;
      action('next').disabled = month >= monthStart;
      action('today').hidden = month >= monthStart;
      const offset = (month.getDay() + 6) % 7;
      const total = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
      selectable = [];
      let html = Array.from('一二三四五六日', day => `<span>${day}</span>`).join('');
      for (let i = 0; i < total; i++) {
        const date = new Date(y, m, i - offset + 1);
        if (date.getMonth() !== m) {
          html += '<span aria-hidden="true"></span>';
          continue;
        }
        const key = iso(date);
        const enabled = key <= todayKey && (!clearing || cached.has(key));
        if (enabled) selectable.push(key);
        const dots = (cached.has(key) ? '<i></i>' : '') + (pending.has(key) ? '<i class="pending"></i>' : '');
        const label = key + (cached.has(key) ? ' 已缓存' : '') + (pending.has(key) ? ' 待同步' : '');
        html += `<button data-act="date" data-date="${key}" aria-label="${label}" aria-pressed="${selected.has(key)}"
          ${key === todayKey ? 'aria-current="date"' : ''} ${enabled ? '' : 'disabled'}>
          <span>${date.getDate()}<span>${dots}</span></span></button>`;
      }
      get('.settings-days').innerHTML = html;
      const all = selectable.length > 0 && selectable.every(key => selected.has(key));
      action('all').disabled = !selectable.length;
      action('all').setAttribute('aria-pressed', all);
      action('all').setAttribute('aria-label', all ? '取消当月全选' : '全选当月可选日期');
      action('all').textContent = all ? '取消全选' : '全选';
    }

    function toggleMenu(open) {
      menu.hidden = !open;
      action('range').setAttribute('aria-expanded', open);
    }

    function confirm(title, detail, label, onConfirm) {
      const previous = document.activeElement;
      const modal = document.createElement('div');
      modal.className = 'settings-modal';
      modal.innerHTML = `
        <div class="settings-dialog" role="alertdialog" aria-modal="true" aria-label="${title}" aria-describedby="settings-detail">
          <h2>${title}</h2><p id="settings-detail">${detail}</p>
          <div class="settings-row"><button>取消</button><button class="settings-danger">${label}</button></div>
        </div>`;
      page.append(modal);
      scroll.inert = true;
      const cancel = modal.querySelector('button');
      const accept = modal.querySelector('.settings-danger');
      cancel.focus();
      function close() {
        scroll.inert = false;
        modal.remove();
        previous?.focus({ preventScroll: true });
      }
      modal.onclick = event => {
        if (event.target !== modal && !event.target.closest('button')) return;
        close();
        if (event.target === accept) onConfirm();
      };
      modal.onkeydown = event => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          close();
        } else if (event.key === 'Tab') {
          event.preventDefault();
          (document.activeElement === cancel ? accept : cancel).focus();
        }
      };
    }

    function clear(label) {
      const limit = label && cutoff(label);
      const dates = label ? api.cachedDates().filter(key => key <= limit) : [...selected];
      if (!dates.length) return api.toast('没有符合条件的缓存');
      const scope = label ? `${label}前的 ` : '所选的 ';
      confirm('清理本机缓存？', `将清理${scope}${dates.length} 天日报缓存。电脑上的日报和手机上待同步的记录都会保留。`, '确认清理', () => {
        api.clearDates(dates);
        dates.forEach(key => selected.delete(key));
        refresh();
        api.toast(`已清理 ${dates.length} 天缓存`);
      });
    }

    scroll.onkeydown = event => {
      if (event.key === 'Escape' && !menu.hidden) {
        event.stopPropagation();
        toggleMenu(false);
        action('range').focus();
      }
    };
    scroll.onclick = event => {
      const button = event.target.closest('button');
      const act = button?.dataset.act;
      if (act !== 'range') toggleMenu(false);
      switch (act) {
        case 'home':
        case 'migration':
        case 'theme':
        case 'privacy': return api.go(act);
        case 'connect': return api.connect();
        case 'refresh': refresh(); return api.toast('已刷新缓存用量');
        case 'fetch':
        case 'clear':
          if (mode !== act) selected.clear();
          mode = act;
          break;
        case 'today': month = monthStart; break;
        case 'previous':
        case 'next':
          month = new Date(month.getFullYear(), month.getMonth() + (act === 'next' ? 1 : -1), 1);
          break;
        case 'reset': selected.clear(); break;
        case 'all': {
          const all = selectable.every(key => selected.has(key));
          selectable.forEach(key => all ? selected.delete(key) : selected.add(key));
          break;
        }
        case 'date': {
          const key = button.dataset.date;
          if (!selected.delete(key)) selected.add(key);
          refresh();
          get(`[data-date="${key}"]`).focus({ preventScroll: true });
          return;
        }
        case 'range': return toggleMenu(menu.hidden);
        case 'before': action('range').focus(); return clear(button.dataset.label);
        case 'submit':
          if (!selected.size) return api.toast('请先选择日期');
          if (mode === 'clear') return clear();
          if (!api.connected) return api.toast('请先连接电脑');
          api.fetchDates([...selected].sort());
          api.toast(`已获取 ${selected.size} 天日报`);
          selected.clear();
          break;
        case 'withdraw': return api.toast('交互示例不会改变实际隐私授权');
        default: return;
      }
      refresh();
    };
    refresh();
  };
})();
