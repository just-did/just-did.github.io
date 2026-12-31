(() => {
  'use strict';
  document.querySelector('.jd-phone').dataset.layout = 'host';
  // 原型的输入/记录、连接、推送、日期和管理使用既有本地模拟，不调用真实端点。
  window.JDLooks = {};
  const clock = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>';
  const checks = '<path d="m2 12 4.5 4.5 9-10M10 14.5l3 3 9-10"/>';
  function refresh(phone) {
    for (const line of phone.querySelectorAll('.journal-line')) {
      if (line.querySelector('.chat-meta')) continue;
      const pending = line.classList.contains('pending');
      const avatar = document.createElement('img');
      avatar.className = 'entry-avatar';
      avatar.src = 'green-chat-avatar.svg';
      avatar.alt = '';
      const meta = document.createElement('div');
      meta.className = 'chat-meta';
      const status = line.querySelector('small') || document.createElement('small');
      if (!pending) status.textContent = '已同步';
      status.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" aria-hidden="true">' + (pending ? clock : checks) + '</svg>');
      meta.append(line.querySelector('time'), status);
      line.append(avatar, meta);
    }
  }
  window.JDLooks['green-chat'] = {mount:refresh,refresh};

})();
