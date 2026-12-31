/* V2: typography and ruled cells only; data and actions are the existing isolated synthetic host. */
(() => {
  'use strict';
  const el=(tag,cls,text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
  function dateArt(mode){
    const image=el('img','line-wave line-art-'+mode);
    image.src='assets/date-contour-'+mode+'.svg';image.alt='';
    image.setAttribute('aria-hidden','true');
    return image;
  }
  function decorate(phone) {
    const now=new Date(); const year=now.getFullYear();
    for (const day of phone.querySelectorAll('.journal-day')) {
      const head=day.querySelector('.jd-day');
      if (!head.querySelector('.line-date-number')) {
        const date=day.dataset.date;
        const [yyyy,mm,dd]=date.split('-');
        const dt=new Date(Number(yyyy),Number(mm)-1,Number(dd),12);
        const today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
        const yesterday=new Date(today);yesterday.setDate(today.getDate()-1);
        const relative=dt.getTime()===today.getTime()?'今天':dt.getTime()===yesterday.getTime()?'昨天':'';
        const weekday='周'+'日一二三四五六'[dt.getDay()];
        const detail=el('span','line-date-detail');
        if(Number(yyyy)!==year)detail.append(el('span','line-year',yyyy+'年'));
        detail.append(el('span','line-relative',relative?relative+' · '+weekday:weekday));
        head.replaceChildren(el('span','line-date-number',mm+'/'+dd),detail,dateArt('light'),dateArt('dark'));
      }
    }
    for(const line of phone.querySelectorAll('.journal-line')){
      if(line.querySelector('.line-entry-meta'))continue;
      const time=line.querySelector('time');
      const status=line.querySelector('small')||el('small','','已同步');
      const meta=el('div','line-entry-meta');meta.append(time,status);line.prepend(meta);
    }
  }
  window.JDLooks=window.JDLooks||{};
  window.JDLooks['line']={mount:decorate,refresh:decorate};
})();
