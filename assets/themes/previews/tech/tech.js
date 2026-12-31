(() => {
  const phone = document.querySelector('.jd-phone');
  phone.dataset.look = 'tech';
  // Read the date that is already in the journal. The date button keeps its native role and original accessible name.
  function refresh(view) {
    for (const day of view.querySelectorAll('.journal-day')) {
      const head = day.querySelector('.jd-day');
      if (head.querySelector('.tech-date')) continue;
      const [year, month, date] = day.dataset.date.split('-');
      const dateObject = new Date(day.dataset.date + 'T12:00:00');
      const original = head.firstChild.textContent;
      const weekday = '周' + '日一二三四五六'[dateObject.getDay()];
      const key = document.createElement('span');
      key.className = 'tech-date';
      key.textContent = (year === String(new Date().getFullYear()) ? '' : year + '.') + month + '.' + date;
      head.firstChild.replaceWith(key);
      head.querySelector('.weekday').textContent =
        (['今天','昨天'].includes(original) ? original + ' / ' : '') + weekday;
    }
  }
  window.JDLooks = { tech: { mount: refresh, refresh } };
})();
