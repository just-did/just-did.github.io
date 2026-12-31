/* Public demo bridge. No real diary data, file access or network requests.
   Sandboxed iframe origin is opaque; parent is checked against the URL origin.
   The token binds a message to this specific preview instance. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const token = params.get('token') || '';
  const parentOrigin = new URL(location.href).origin;
  const embedded = window !== window.parent;
  const bridged = embedded && /^https?:\/\//.test(parentOrigin) && /^[A-Za-z0-9_-]{16,128}$/.test(token);
  const pages = new Set(['home','calendar','settings','migration']);
  const dayValue = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && v.length === 10;
  const between = (v,a,b) => Number.isInteger(v) && v >= a && v <= b;
  const cleanPage = value => {
    if (!pages.has(value.page)) return null;
    const result = {page:value.page};
    if (dayValue(value.day)) result.day=value.day;
    if (typeof value.dismiss === 'boolean') result.dismiss=value.dismiss;
    if (typeof value.months === 'boolean') result.months=value.months;
    if (between(value.shown,24000,25000)) result.shown=value.shown;
    if (between(value.year,2000,2083)) result.year=value.year;
    return result;
  };
  const applyTheme = value => {
    const mode = ['light','dark'].includes(value.theme)?value.theme:null;
    if (mode) {
      document.documentElement.style.colorScheme=mode;
      document.documentElement.dataset.theme=mode;
    }
    if (['zh','en'].includes(value.lang)) {
      document.documentElement.dataset.demoLanguage=value.lang;
      // The original mobile UI remains Chinese, as stated in the market.
      document.documentElement.lang='zh-CN';
    }
  };
  applyTheme({theme:params.get('theme') || 'light',lang:params.get('lang') || 'zh'});
  if (embedded) document.documentElement.dataset.embedded='true';
  const note=document.getElementById('jd-demo-note');
  if (note) note.hidden=embedded;
  const send = (type,detail={}) => {
    if (bridged) window.parent.postMessage({type, token, ...detail},parentOrigin);
  };
  window.linkPreviewPages = function(navigate,applyLayout) {
    let receiving=false;
    let silentScroll=true;
    const feed=document.getElementById('jd-feed');
    const week=document.documentElement.dataset.previewVersion==='week';
    let initial=cleanPage({page:params.get('page'),day:params.get('day')});
    if (!initial) initial={page:'home'};
    function navigateSilently(state) {
      receiving=true; silentScroll=true;
      try { navigate(state); } finally { receiving=false; }
    }
    if (bridged) {
      window.addEventListener('message',event=>{
        if (event.source!==window.parent || event.origin!==parentOrigin) return;
        const data=event.data;
        if (!data || typeof data!=='object' || Array.isArray(data) || data.token!==token) return;
        if (!['jd-control','jd-scroll'].includes(data.type)) return;
        if (data.type==='jd-control') {
          if (data.requestReady === true) send('jd-ready');
          applyTheme(data);
          const layout={};
          if (between(data.size,14,20))layout.size=data.size;
          if (between(data.gap,8,24))layout.gap=data.gap;
          if (Object.keys(layout).length) applyLayout(layout);
          const state=cleanPage(data); if(state)navigateSilently(state);
        }
        if (!week && typeof data.fraction==='number' && Number.isFinite(data.fraction) &&
            data.fraction>=0 && data.fraction<=1 && feed.clientHeight) {
          silentScroll=true;
          feed.scrollTop=data.fraction*Math.max(0,feed.scrollHeight-feed.clientHeight);
        }
      });
      for (const name of ['wheel','pointerdown','touchstart','keydown']) feed.addEventListener(name,()=>{silentScroll=false;},{passive:true});
      feed.addEventListener('scroll',()=>{
        if (week || silentScroll || receiving || !feed.clientHeight) return;
        const range=feed.scrollHeight-feed.clientHeight;
        if (range>0) send('jd-scroll',{fraction:Math.max(0,Math.min(1,feed.scrollTop/range))});
      },{passive:true});
    }
    queueMicrotask(()=>{
      if (initial.page!=='home' || initial.day) navigateSilently(initial);
      send('jd-ready');
    });
    return (page,details={})=>{
      if (!bridged || receiving) return;
      const state=cleanPage({page,...details});
      if (state) { silentScroll=true; send('jd-page',state); }
    };
  };
})();
