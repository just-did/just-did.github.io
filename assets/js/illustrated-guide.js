(() => {
  const panel = document.getElementById("demo-disclosure");
  const picker = document.getElementById("demo-version-picker");
  const manual = document.getElementById("illustrated-guide");
  const video = document.getElementById("demo-video-panel");
  const menu = document.getElementById("demo-version-list");
  const menuWrap = document.getElementById("demo-select-wrap");
  if (picker && menu && menuWrap && manual && video) {
    const choices = Array.from(menu.querySelectorAll("[data-demo-version]"));
    const labels = picker.querySelectorAll("[data-demo-current]");
    let current = "manual";

    function setMenu(open, restoreFocus = false) {
      menu.hidden = !open;
      picker.setAttribute("aria-expanded", String(open));
      if (open) choices.find(choice => choice.dataset.demoVersion === current)?.focus({preventScroll: true});
      else if (restoreFocus) picker.focus({preventScroll: true});
    }

    function selectVersion(version) {
      current = version;
      const showVideo = version === "video";
      manual.hidden = showVideo;
      video.hidden = !showVideo;
      if (!showVideo) video.dispatchEvent(new Event("demo-hide"));
      choices.forEach(choice => choice.setAttribute("aria-pressed", String(choice.dataset.demoVersion === version)));
      labels.forEach(label => { label.hidden = label.dataset.demoCurrent !== version; });
      if (panel) panel.open = true;
      setMenu(false, true);
    }

    picker.addEventListener("click", () => setMenu(menu.hidden, true));
    picker.addEventListener("keydown", event => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      setMenu(true);
    });
    choices.forEach(choice => choice.addEventListener("click", () => selectVersion(choice.dataset.demoVersion)));
    menuWrap.addEventListener("keydown", event => {
      if (menu.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false, true);
        return;
      }
      const i = choices.indexOf(document.activeElement);
      if (i >= 0 && event.key === "Enter") {
        event.preventDefault();
        selectVersion(choices[i].dataset.demoVersion);
        return;
      }
      if (i >= 0 && ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        const target = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1
          : (i + (event.key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length;
        choices[target]?.focus({preventScroll: true});
      }
    });
    menuWrap.addEventListener("focusout", event => {
      if (!menu.hidden && event.relatedTarget && !menuWrap.contains(event.relatedTarget)) setMenu(false);
    });
    document.addEventListener("pointerdown", event => {
      if (!menu.hidden && !menuWrap.contains(event.target)) setMenu(false);
    });
  }
  const frame = document.getElementById("manual-frame");
  const show = document.getElementById("manual-show");
  const readerBox = document.getElementById("manual-reader");
  const zoom = document.getElementById("manual-zoom");
  const openTab = document.getElementById("manual-open-tab");
  if (!panel || !frame || !show || !readerBox || !zoom || !openTab) return;

  function showTabFallback() {
    openTab.href = frame.dataset.document;
    openTab.hidden = false;
    zoom.hidden = true;
    if (document.activeElement === zoom) openTab.focus({preventScroll: true});
  }

  function restoreReader() {
    if (readerBox.matches(":modal")) readerBox.close();
    if (!readerBox.open) readerBox.show();
    zoom.focus({preventScroll: true});
  }

  readerBox.addEventListener("cancel", (event) => {
    event.preventDefault();
    restoreReader();
  });
  zoom.addEventListener("click", () => {
    if (readerBox.matches(":modal")) {
      restoreReader();
      return;
    }
    if (typeof readerBox.showModal !== "function") {
      showTabFallback();
      return;
    }
    try {
      readerBox.close();
      readerBox.showModal();
      zoom.focus({preventScroll: true});
    } catch {
      readerBox.setAttribute("open", "");
      showTabFallback();
    }
  });

  show.addEventListener("click", () => {
    if (!panel.open || manual?.hidden || frame.querySelector("iframe")) return;
    const reader = document.createElement("iframe");
    reader.title = document.documentElement.lang.startsWith("zh") ? "JustDid \u56fe\u6587\u4f7f\u7528\u8bf4\u660e" : "JustDid illustrated user guide";
    reader.setAttribute("sandbox", "allow-same-origin allow-popups allow-popups-to-escape-sandbox");
    const focusReader = document.activeElement === show;
    reader.src = frame.dataset.document;
    frame.replaceChildren(reader);
    zoom.hidden = false;
    if (focusReader) reader.focus({preventScroll: true});
  });
})();
