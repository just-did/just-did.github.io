/* Slow-network feedback without taking over browser navigation or downloads. */
(() => {
  "use strict";

  const doc = document.documentElement;
  const pick = (zh, en) => doc.lang === "en" ? en : zh;
  function say(el, zh, en) {
    el.dataset.zh = zh;
    el.dataset.en = en;
    el.textContent = pick(zh, en);
  }

  const nav = document.createElement("div");
  nav.className = "network-nav";
  nav.setAttribute("role", "status");
  nav.setAttribute("aria-atomic", "true");
  const navMessage = document.createElement("span");
  nav.append(navMessage);
  document.body.append(nav);
  let navTimer;

  function clearNavigation() {
    clearTimeout(navTimer);
    nav.classList.remove("is-active");
    navMessage.textContent = "";
    delete navMessage.dataset.zh;
    delete navMessage.dataset.en;
    delete nav.dataset.slow;
  }

  function feedback(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || (link.target && link.target !== "_self")) return;
    if (link.hasAttribute("data-release-download")) {
      const note = link.closest(".dl-card").querySelector(".download-notice");
      if (!note) return;
      note.hidden = false;
      say(note.querySelector("[data-download-message]"),
        "已请求下载。网速较慢时，请稍等并查看浏览器的下载列表。没开始？可以重试，或从发布说明下载。",
        "Download requested. If your connection is slow, check your browser’s downloads. If it doesn’t start, retry or get it from the release notes.");
      return; // The browser owns the download, not the portal.
    }

    const url = new URL(link.href);
    const local = new URL(location.href);
    if (url.origin !== local.origin || !/^https?:$/.test(url.protocol) ||
        link.hasAttribute("download") ||
        (url.pathname === local.pathname && url.search === local.search)) return;
    clearNavigation();
    nav.classList.add("is-active");
    say(navMessage, "正在打开页面…", "Opening page…");
    navTimer = setTimeout(() => {
      nav.dataset.slow = "true";
      say(navMessage, "页面还在加载，请稍候。", "This page is taking longer to load.");
    }, 6500);
  }

  document.addEventListener("click", feedback);
  window.addEventListener("pageshow", clearNavigation);
  for (const message of document.querySelectorAll("[data-download-message]")) {
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      message.parentElement.hidden = true;
      message.textContent = "";
      delete message.dataset.zh;
      delete message.dataset.en;
    });
  }

  const frame = document.getElementById("demo-frame");
  if (!frame) return;
  const disclosure = document.getElementById("demo-disclosure");
  const videoPanel = document.getElementById("demo-video-panel");
  const reload = document.getElementById("demo-reload");
  const cover = document.getElementById("demo-play");
  const progress = document.getElementById("demo-loading");
  const message = document.getElementById("demo-message");
  const retry = document.getElementById("demo-retry");
  const fallback = document.getElementById("demo-fallback");
  const src = "https://player.bilibili.com/player.html?bvid=BV1ZqxD6gEWt&page=1&autoplay=1&danmaku=0&high_quality=1";
  let player;
  let timer;
  let attempt = 0;

  function fail(current) {
    if (current !== attempt || !player) return;
    ++attempt;
    clearTimeout(timer);
    player.remove();
    player = null;
    frame.dataset.state = "slow";
    progress.hidden = false;
    retry.hidden = false;
    say(message, "播放器未能及时打开。可以重试，或直接在 B 站观看。", "The player didn’t open in time. Retry or watch on Bilibili.");
  }

  function loadPlayer() {
    if ((disclosure && !disclosure.open) || videoPanel?.hidden) return;
    clearTimeout(timer);
    if (player) player.remove();
    const current = ++attempt;
    const keepFocus = [cover, retry, fallback, reload].includes(document.activeElement);
    cover.hidden = true;
    progress.hidden = false;
    retry.hidden = true;
    frame.dataset.state = "loading";
    if (keepFocus) progress.focus({preventScroll: true});
    say(message, "正在加载 B 站播放器…", "Loading the Bilibili player…");

    const iframe = document.createElement("iframe");
    iframe.title = "Just Did · Bilibili";
    iframe.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    iframe.allowFullscreen = true;
    player = iframe;
    iframe.addEventListener("load", () => {
      if (current !== attempt) return;
      clearTimeout(timer);
      frame.dataset.state = "player";
      if (progress.contains(document.activeElement)) iframe.focus({preventScroll: true});
      progress.hidden = true;
      // An iframe load does not tell us whether cross-origin video can play.
    }, {once: true});
    iframe.addEventListener("error", () => fail(current), {once: true});
    timer = setTimeout(() => fail(current), 12000);
    iframe.src = src;
    frame.append(iframe);
  }

  function resetPlayer() {
    ++attempt;
    clearTimeout(timer);
    if (player) player.remove();
    player = null;
    delete frame.dataset.state;
    cover.hidden = false;
    progress.hidden = true;
    retry.hidden = true;
  }
  if (disclosure) disclosure.addEventListener("toggle", () => {
    if (!disclosure.open) resetPlayer();
  });
  if (videoPanel) videoPanel.addEventListener("demo-hide", resetPlayer);

  cover.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    loadPlayer();
  });
  retry.addEventListener("click", loadPlayer);
  reload.addEventListener("click", loadPlayer);
})();
