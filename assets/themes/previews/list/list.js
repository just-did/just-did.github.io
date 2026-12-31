(() => {
  function mount(phone) {
    const title = phone.querySelector('.journal-title');
    const heading = title.querySelector('h1');
    heading.insertAdjacentHTML('beforebegin', `
      <svg class="ledger-mark" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M1 5h15M1 12h9M1 19h5" fill="none" stroke="currentColor" stroke-width="3"/>
        <path d="m10 17 3 3 9-11" fill="none" stroke="currentColor" stroke-width="3"/>
      </svg>`);
    refresh(phone);
  }

  function refresh(phone) {
    const days = phone.querySelectorAll('.journal-day');
    const today = phone.querySelector('.journal-day.current');
    if (!today) return;
    for (const group of days) {
      const key = group.dataset.date;
      const button = group.querySelector('.jd-day');
      const [year, month, day] = key.split('-');
      const label = button.firstChild.textContent;
      const prefix = year === today.dataset.date.slice(0, 4) ? '' : year.slice(-2) + '/';
      if (!button.querySelector('.ledger-date')) {
        const date = document.createElement('span');
        date.className = 'ledger-date';
        date.textContent = prefix + month + '/' + day;
        button.firstChild.replaceWith(date);
        const weekday = button.querySelector('.weekday');
        weekday.textContent = (label === '今天' || label === '昨天' ? label + ' · ' : '') + weekday.textContent.slice(-2);
      }
    }
  }

  window.JDLooks.list = { mount, refresh };
})();
