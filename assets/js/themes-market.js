/* Published catalogue + sandboxed synthetic HTML previews. No remote script or package loading. */
(() => {
  "use strict";
  const root = document.documentElement, $ = id => document.getElementById(id);
  const validPages = new Set(["home", "calendar", "settings", "migration"]);
  const tones = new Set(["site", "light", "dark"]);
  const pageOptions = [["home","记录首页","Journal"],["calendar","日期选择","Calendar"],["settings","数据管理","Data management"],["migration","数据迁移","Migration"]];
  const toneOptions = [["site","跟随网站","Match site"],["light","浅色","Light"],["dark","深色","Dark"]];
  const states = new Set(), pendingLoads = [];
  const maxConcurrentLoads = 3;
  let entries = new Map(), catalogLoading = false, tone = "site", page = "home";
  let viewerMode = "single", viewerTone = "site", viewerPage = "home", viewerSide = "left", viewerLeft = "", viewerRight = "", viewerState = [];
  const mobile = matchMedia("(max-width: 690px)");
  const isEn = () => root.lang === "en";
  const pick = (zh,en) => isEn() ? en : zh;
  const el = (tag, cls) => {const n = document.createElement(tag);if(cls)n.className=cls;return n;};
  function bi(node, zh, en) {node.dataset.zh=zh;node.dataset.en=en;node.textContent=pick(zh,en);return node;}
  function options(select, list, selected) {
    select.replaceChildren(...list.map(([v,zh,en])=>{let n=el("option");n.value=v;return bi(n,zh,en);}));
    select.value=selected;
  }
  options($("preview-page"),pageOptions,page);
  options($("viewer-page"),pageOptions,viewerPage);
  options($("viewer-tone"),toneOptions,viewerTone);
  const openCompare=$("open-compare");openCompare.disabled=true;
  const viewer=$("theme-viewer");
  const icon = {
    expand: "M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4",
    external: "M8 16 19 5m-8 0h8v8M19 15v5H4V5h5",
  };
  function svg(which) {
    const ns="http://www.w3.org/2000/svg", s=document.createElementNS(ns,"svg");
    s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");
    const p=document.createElementNS(ns,"path");p.setAttribute("d",icon[which]);s.append(p);return s;
  }
  const activeTheme = name => name==="site"?(root.dataset.theme==="dark"?"dark":"light"):name;
  function randomToken() {
    return Array.from(crypto.getRandomValues(new Uint8Array(24)), n=>n.toString(16).padStart(2,"0")).join("");
  }
  const localBase = new URL("assets/themes/previews/",location.href);
  function assert(ok, message) { if(!ok) throw new Error(message); }
  function validate(catalog, map) {
    assert(catalog?.catalogVersion===1&&Array.isArray(catalog.themes),"invalid catalog");
    assert(map?.schemaVersion===1&&Array.isArray(map.previews),"invalid preview map");
    assert(map.catalogSource?.repository==="just-did/just-did-theme-registry"&&/^[0-9a-f]{40}$/.test(map.catalogSource?.commit||"")&&/^[0-9a-f]{64}$/.test(map.catalogSource?.sha256||""),"invalid catalogue source");
    const checkedMap=new Map();
    for(const m of map.previews){
      assert(typeof m?.id==="string"&&!checkedMap.has(m.id)&&/^[a-z0-9-]+\/index\.html$/.test(m.path||"")&&m.path!=="original/index.html"&&m.path!=="v1/index.html","invalid preview path");
      assert(/^#[0-9a-fA-F]{6}$/.test(m.accent)&&Number.isInteger(m.order)&&typeof m.nameEn==="string"&&typeof m.descriptionEn==="string"&&typeof m.descriptionZh==="string","invalid preview metadata");
      checkedMap.set(m.id,m);
    }
    const ids=new Set(), result=[];
    for(const x of catalog.themes){
      assert(x&&typeof x.id==="string"&&/^[a-z0-9][a-z0-9.-]{1,95}$/.test(x.id)&&!ids.has(x.id),"invalid/duplicate theme");
      assert(["official","community"].includes(x.kind)&&typeof x.name==="string"&&typeof x.author==="string"&&typeof x.description==="string","invalid theme metadata");
      assert(/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(x.repository)&&x.repositoryUrl==="https://github.com/"+x.repository,"invalid repository URL");
      assert(Number.isInteger(x.version)&&x.version>=1&&/^\d+\.\d+\.\d+(?:[-.][A-Za-z0-9.]+)?$/.test(x.displayVersion)&&Number.isInteger(x.releaseId)&&x.releaseId>0&&/^[0-9a-f]{64}$/.test(x.packageSha256),"invalid published release");
      ids.add(x.id);
      const m=checkedMap.get(x.id), validPreview=m&&m.previewVersion===x.displayVersion;
      const url=validPreview?new URL(m.path,localBase):null;
      assert(!url||url.origin===location.origin&&url.href.startsWith(localBase.href),"preview path escaped root");
      result.push({...x,preview:validPreview?m:null,previewStale:Boolean(m&&!validPreview),previewURL:url,order:m?.order??999,nameEn:m?.nameEn??x.name,
        descZh:m?.descriptionZh??x.description,descEn:m?.descriptionEn??x.description,accent:m?.accent??"#48886a"});
    }
    for(const id of checkedMap.keys()) assert(ids.has(id),"unpublished preview");
    return result.sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id));
  }
  function safeLink(url,textZh,textEn,cls) {
    const a=bi(el("a",cls),textZh,textEn);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;
  }
  function resize(s) {
    if(!s.viewport.isConnected||s.viewport.hidden)return;
    const available=s.viewport.parentElement.clientWidth-(s.mode==="market"?parseFloat(getComputedStyle(s.viewport.parentElement).paddingLeft)+parseFloat(getComputedStyle(s.viewport.parentElement).paddingRight):0)-2;
    if(available<=0)return;
    const desired=s.mode==="market"?(available<350?320:390):Number($("viewer-width").value);
    const height=s.mode==="market"?720:Math.min(780,Math.max(540,innerHeight-220));
    const scale=Math.min(1,Math.max(.3,available/desired));
    s.viewport.style.setProperty("--preview-width",desired+"px");
    s.viewport.style.setProperty("--preview-height",height+"px");
    s.viewport.style.setProperty("--preview-scale",String(scale));
  }
  const resizer=new ResizeObserver(items=>{for(const item of items) for(const s of states)if(s.viewport.parentElement===item.target)resize(s);});
  const lazy=new IntersectionObserver(items=>{for(const item of items){if(item.isIntersecting){const s=[...states].find(x=>x.viewport===item.target);if(s){requestMount(s);lazy.unobserve(item.target);}}}},{rootMargin:"100px 0px"});
  function sayFrame(s, state, zh, en, retry) {
    s.viewport.dataset.state=state;
    s.feedback.hidden=state==="ready";
    if(!s.feedback.hidden)bi(s.feedbackText,zh,en);
    s.retry.hidden=!retry;
  }
  function pumpLoads() {
    let active=[...states].filter(x=>x.frame&&!x.ready&&x.viewport.dataset.state==="loading").length;
    while(active<maxConcurrentLoads&&pendingLoads.length) {
      const next=pendingLoads.shift();next.queued=false;
      if(!states.has(next)||!next.viewport.isConnected||next.frame)continue;
      mount(next);active++;
    }
  }
  function requestMount(s,urgent=false) {
    if(!states.has(s)||s.frame)return;
    if(s.queued&&urgent){const index=pendingLoads.indexOf(s);if(index>=0)pendingLoads.splice(index,1);pendingLoads.unshift(s);}
    else if(!s.queued){s.queued=true;if(urgent)pendingLoads.unshift(s);else pendingLoads.push(s);}
    sayFrame(s,"queued","等待载入交互预览…","Waiting to load interactive preview…",false);
    pumpLoads();
  }
  function failure(s) {
    clearTimeout(s.timer);s.ready=false;
    if(s.frame){s.frame.remove();s.frame=null;}
    sayFrame(s,"failed","预览暂未加载，仍可查看主题仓库。","Preview unavailable. You can still open the theme repository.",true);
    bi(s.retry,"重试预览","Retry preview");pumpLoads();
  }
  function mount(s) {
    if(!s.viewport.isConnected||s.frame)return;
    s.token=randomToken();
    const iframe=el("iframe");iframe.setAttribute("sandbox","allow-scripts");
    iframe.setAttribute("allow","camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; usb 'none'; clipboard-read 'none'; clipboard-write 'none'; fullscreen 'none'");
    iframe.referrerPolicy="no-referrer";iframe.title=pick(s.entry.name+"交互预览",s.entry.nameEn+" interactive Chinese demo");
    iframe.dataset.themeId=s.entry.id;
    const src=new URL(s.entry.previewURL.href);
    src.searchParams.set("theme",activeTheme(s.mode==="market"?tone:viewerTone));
    src.searchParams.set("lang",isEn()?"en":"zh");src.searchParams.set("token",s.token);
    src.searchParams.set("page",s.nav?.page||"home");
    s.frame=iframe;s.ready=false;
    sayFrame(s,"loading","正在载入交互预览…","Loading interactive preview…",false);
    iframe.addEventListener("error",()=>{if(s.frame===iframe)failure(s);},{once:true});
    iframe.addEventListener("load",()=>{
      // An iframe load alone is not readiness: ask the loaded, token-bound bridge.
      if(s.frame===iframe&&!s.ready)iframe.contentWindow.postMessage({type:"jd-control",token:s.token,requestReady:true},"*");
    },{once:true});
    s.timer=setTimeout(()=>{if(!s.ready&&s.frame===iframe)failure(s);},18000);
    iframe.src=src.href;s.viewport.append(iframe);
  }
  function send(s,payload) {
    // Opaque sandbox origin requires "*"; token + exact WindowProxy bind this to our local frame.
    if(!s.ready||!s.frame)return;
    s.frame.contentWindow.postMessage({type:"jd-control",token:s.token,...payload},"*");
  }
  function sendAppearance(s, includePage=false) {
    if(s.frame)s.frame.title=pick(s.entry.name+"交互预览",s.entry.nameEn+" interactive Chinese demo");
    send(s,{theme:activeTheme(s.mode==="market"?tone:viewerTone),lang:isEn()?"en":"zh",...(includePage?s.nav:{} )});
  }
  function buildViewport(host,entry,mode,nav) {
    const v=el("div","preview-viewport");v.dataset.themeId=entry.id;
    const f=el("div","preview-feedback"), spinner=el("span","preview-spinner"), message=el("p"), retry=bi(el("button","btn btn-ghost"),"加载预览","Load preview");
    retry.type="button";spinner.setAttribute("aria-hidden","true");f.append(spinner,message,retry);v.append(f);host.append(v);
    const s={viewport:v,entry,mode,nav:{page:nav},frame:null,ready:false,feedback:f,feedbackText:message,retry,timer:null,token:null};
    states.add(s);
    sayFrame(s,"idle","真实交互预览，进入可见区域后加载。","Interactive preview loads when it comes into view.",true);
    retry.addEventListener("click",()=>requestMount(s,true));resizer.observe(host);resize(s);
    if(mode==="market")lazy.observe(v);else requestMount(s,true);
    return s;
  }
  function cleanup(s) {
    clearTimeout(s.timer);lazy.unobserve(s.viewport);
    resizer.unobserve(s.viewport.parentElement);s.frame?.remove();states.delete(s);
    if(s.queued){const i=pendingLoads.indexOf(s);if(i>=0)pendingLoads.splice(i,1);s.queued=false;}s.viewport.remove();pumpLoads();
  }
  function sanitizedPage(d) {
    if(!validPages.has(d.page))return null;
    const pageData={page:d.page};
    if(typeof d.day==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d.day))pageData.day=d.day;
    for(const [k,min,max] of [["shown",24000,25000],["year",2000,2083]])if(Number.isInteger(d[k])&&d[k]>=min&&d[k]<=max)pageData[k]=d[k];
    if(typeof d.months==="boolean")pageData.months=d.months;
    if(typeof d.dismiss==="boolean")pageData.dismiss=d.dismiss;
    return pageData;
  }
  window.addEventListener("message",event=>{
    if(event.origin!=="null"||!event.data||typeof event.data!=="object"||Array.isArray(event.data))return;
    const s=[...states].find(x=>x.frame&&event.source===x.frame.contentWindow);
    if(!s||event.data.token!==s.token)return;
    const d=event.data;
    if(d.type==="jd-ready"){
      if(s.ready)return;
      s.ready=true;clearTimeout(s.timer);sayFrame(s,"ready","","",false);sendAppearance(s,true);pumpLoads();return;
    }
    if(!s.ready)return;
    if(d.type==="jd-page"){
      const nav=sanitizedPage(d);if(!nav)return;s.nav=nav;
      if(s.mode!=="market"&&viewerMode==="compare"&&$("viewer-linked").checked){
        for(const other of viewerState){if(other!==s){other.nav=nav;send(other,nav);}}
        viewerPage=nav.page;$("viewer-page").value=viewerPage;
      }
    } else if(d.type==="jd-scroll"&&s.mode!=="market"&&viewerMode==="compare"&&$("viewer-linked").checked&&s.nav.page==="home"&&s.entry.id!=="justdid.week"){
      if(typeof d.fraction!=="number"||!Number.isFinite(d.fraction)||d.fraction<0||d.fraction>1)return;
      for(const other of viewerState)if(other!==s&&other.nav.page==="home"&&other.entry.id!=="justdid.week")send(other,{fraction:d.fraction});
    }
  });
  function card(entry) {
    const article=el("article","theme-card");article.dataset.themeId=entry.id;
    article.style.setProperty("--theme-accent",entry.accent);
    const head=el("header","theme-card-heading"), tw=el("div","theme-title-wrap");
    const sw=el("span","theme-swatch");sw.setAttribute("aria-hidden","true");
    const title=bi(el("h3","theme-card-name"),entry.name,entry.nameEn);tw.append(sw,title);
    const version=el("span","theme-card-version");version.textContent="v"+entry.displayVersion;head.append(tw,version);article.append(head);
    const shell=el("div","theme-preview-shell");article.append(shell);
    const detail=el("div","theme-card-details");
    detail.append(bi(el("p","theme-card-description"),entry.descZh,entry.descEn));
    const meta=el("div","theme-card-meta"), author=el("strong");author.textContent=entry.author;meta.append(author);
    if(entry.kind==="community")meta.append(bi(el("span","theme-sign-label"),"官方签名收录","Officially signed"));
    const actions=el("div","theme-card-actions");
    if(entry.preview){
      const open=el("button","theme-card-action");open.type="button";open.dataset.openPreview=entry.id;open.append(svg("expand"),bi(el("span"),"放大预览","Expand"));open.addEventListener("click",()=>openViewer("single",entry.id));actions.append(open);
    }
    actions.append(safeLink(entry.repositoryUrl,"查看仓库","Repository","repo-link"),safeLink(entry.repositoryUrl+"/releases","发行版本","Releases","release-link"));
    detail.append(meta,actions);article.append(detail);
    return {article,shell};
  }
  function render(list) {
    for(const s of [...states])if(s.mode==="market")cleanup(s);
    entries=new Map(list.map(entry=>[entry.id,entry]));
    for(const kind of ["official","community"]){
      const grid=$(kind+"-grid");grid.replaceChildren();
      const subset=list.filter(x=>x.kind===kind);
      $(kind+"-count").textContent=String(subset.length);
      for(const entry of subset){
        const c=card(entry);grid.append(c.article);
        if(entry.preview)buildViewport(c.shell,entry,"market",page);
        else c.shell.append(bi(el("div","theme-preview-unavailable"),entry.previewStale?"预览尚未更新到此版本":"暂无互动预览",entry.previewStale?"Preview not updated for this version":"Interactive preview not available"));
      }
      if(!subset.length)grid.append(bi(el("p","theme-preview-unavailable"),"暂无已发布主题","No published themes"));
    }
    openCompare.disabled=list.filter(x=>x.preview).length<2;
    $("market-status").hidden=true;
  }
  async function loadCatalog(){
    if(catalogLoading)return;catalogLoading=true;
    $("market-status").hidden=false;$("market-retry").hidden=true;
    bi($("market-status").querySelector("p"),"正在读取已发布主题…","Loading published themes…");
    try{
      const req=await Promise.all([fetch("assets/themes/catalog.json",{credentials:"same-origin"}),fetch("assets/themes/preview-map.json",{credentials:"same-origin"})]);
      assert(req.every(r=>r.ok),"catalog request failed");
      const buf=await req[0].arrayBuffer(), map=await req[1].json();
      const result=await crypto.subtle.digest("SHA-256",buf);
      const sha=Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,"0")).join("");
      assert(sha===map.catalogSource?.sha256,"catalog snapshot checksum mismatch");
      render(validate(JSON.parse(new TextDecoder().decode(buf)),map));
    }catch(err){
      console.warn("Theme catalogue unavailable",err);
      $("market-retry").hidden=false;bi($("market-status").querySelector("p"),"主题目录未能加载，请重试，或查看正式主题目录。","The theme catalogue could not load. Retry or open the official registry.");
    }finally{catalogLoading=false;}
  }
  $("market-retry").addEventListener("click",loadCatalog);
  function setMarketTone(next){
    if(!tones.has(next))return;tone=next;
    for(const b of document.querySelectorAll("[data-preview-tone]"))b.setAttribute("aria-pressed",String(b.dataset.previewTone===tone));
    for(const s of states)if(s.mode==="market")sendAppearance(s);
  }
  for(const b of document.querySelectorAll("[data-preview-tone]"))b.addEventListener("click",()=>setMarketTone(b.dataset.previewTone));
  $("preview-page").addEventListener("change",()=>{
    const next=$("preview-page").value;if(!validPages.has(next))return;page=next;
    for(const s of states)if(s.mode==="market"){s.nav={page};send(s,s.nav);}
  });
  function viewerTitle() {
    const theme=entries.get(viewerLeft);
    bi($("viewer-heading"),viewerMode==="compare"?"并排对比":(theme?.name||"主题预览"),viewerMode==="compare"?"Compare themes":(theme?.nameEn||"Theme preview"));
    $("viewer-close").setAttribute("aria-label",pick("关闭预览","Close preview"));
  }
  function switchSide(next){
    if(next!=="left"&&next!=="right")return;viewerSide=next;
    for(const b of document.querySelectorAll("[data-viewer-side]"))b.setAttribute("aria-pressed",String(b.dataset.viewerSide===next));
    for(const f of $("viewer-body").querySelectorAll("figure"))f.hidden=viewerMode==="compare"&&mobile.matches&&f.dataset.side!==next;
    for(const s of viewerState)resize(s);
  }
  function viewerBuild() {
    for(const s of viewerState)cleanup(s);
    viewerState=[];$("viewer-body").replaceChildren();
    for(const [side,id] of [["left",viewerLeft],["right",viewerRight]]){
      if(side==="right"&&viewerMode==="single")continue;
      const entry=entries.get(id);if(!entry?.preview)continue;
      const figure=el("figure","viewer-preview");figure.dataset.side=side;figure.style.setProperty("--theme-accent",entry.accent);
      figure.append(bi(el("figcaption"),entry.name,entry.nameEn));$("viewer-body").append(figure);
      viewerState.push(buildViewport(figure,entry,"viewer",viewerPage));
    }
    $("viewer-left").value=viewerLeft;$("viewer-right").value=viewerRight;
    switchSide(viewerSide);viewerTitle();
  }
  function openViewer(mode,id) {
    const items=[...entries.values()].filter(e=>e.preview);if(!items.length)return;
    viewerMode=mode;viewer.dataset.mode=mode;
    viewerLeft=entries.get(id)?.preview?id:items[0].id;
    viewerRight=items.find(x=>x.id!==viewerLeft)?.id||viewerLeft;
    viewerPage=page;viewerTone=tone;viewerSide="left";
    const list=items.map(x=>[x.id,x.name,x.nameEn]);
    options($("viewer-left"),list,viewerLeft);options($("viewer-right"),list,viewerRight);
    $("viewer-right-wrap").hidden=mode!=="compare";$("viewer-link-wrap").hidden=mode!=="compare";$("viewer-sides").hidden=mode!=="compare";
    $("viewer-tone").value=viewerTone;$("viewer-page").value=viewerPage;
    // Larger viewport for wide windows, real 320px layout within small phone widths.
    $("viewer-width").value=innerWidth<=375?"320":"390";
    $("viewer-linked").checked=true;
    if(!viewer.open)viewer.showModal();
    viewerBuild();
  }
  openCompare.addEventListener("click",()=>openViewer("compare"));
  for(const [side,select] of [["left",$("viewer-left")],["right",$("viewer-right")]])select.addEventListener("change",()=>{
    const id=select.value;if(!entries.get(id)?.preview)return;
    if(side==="left"){if(viewerMode==="compare"&&id===viewerRight)viewerRight=viewerLeft;viewerLeft=id;}
    else {if(id===viewerLeft)viewerLeft=viewerRight;viewerRight=id;}
    viewerBuild();
  });
  $("viewer-width").addEventListener("change",()=>{for(const s of viewerState)resize(s);});
  $("viewer-tone").addEventListener("change",()=>{viewerTone=$("viewer-tone").value;if(tones.has(viewerTone))for(const s of viewerState)sendAppearance(s);});
  $("viewer-page").addEventListener("change",()=>{viewerPage=$("viewer-page").value;if(validPages.has(viewerPage))for(const s of viewerState){s.nav={page:viewerPage};send(s,s.nav);}});
  for(const b of document.querySelectorAll("[data-viewer-side]"))b.addEventListener("click",()=>switchSide(b.dataset.viewerSide));
  $("viewer-close").addEventListener("click",()=>viewer.close());
  viewer.addEventListener("close",()=>{for(const s of viewerState)cleanup(s);viewerState=[];$("viewer-body").replaceChildren();});
  mobile.addEventListener("change",()=>{if(viewer.open)switchSide(viewerSide);});
  window.addEventListener("resize",()=>{for(const s of states)resize(s);},{passive:true});
  new MutationObserver(()=>{
    document.title=pick("手机端主题 · JustDid","Mobile themes · JustDid");
    for(const s of states)sendAppearance(s);
    if(viewer.open)viewerTitle();
  }).observe(root,{attributes:true,attributeFilter:["data-theme","lang"]});
  loadCatalog();
})();
