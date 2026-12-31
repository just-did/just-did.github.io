(() => {
  // 预览仅在当前页面的内存中模拟一份转运包，不访问相机和电脑。
  let phase = 0;
  const steps = [
    {
      label: "旧电脑导出", heading: "从旧电脑读取数据",
      detail: "在旧电脑选择「导出到手机」，用手机扫描导出码。传输中断后，可重新扫码继续。",
      action: "扫描旧电脑导出码", name: "export"
    },
    {
      label: "新电脑接收", heading: "将转运包发送到新电脑",
      detail: "在新电脑选择「从手机接收」，扫描接收码发送下方转运包。合并前可在新电脑预览。",
      action: "扫描新电脑接收码", name: "send"
    },
    {
      label: "确认回执", heading: "确认新电脑已完成合并",
      detail: "在新电脑预览记录，点击「合并并启用」。重开应用后，用手机扫描完成回执码。",
      action: "扫描完成回执码", name: "receipt"
    },
    {
      heading: "数据迁移已完成",
      detail: "新电脑的回执已保存。现在可以删除手机上的转运包。",
      action: "返回数据管理", name: "finish"
    }
  ];
  const paths = {
    back: "M20 12H4m7-7-7 7 7 7",
    check: "m5 12 5 5L20 7",
    scan: "M4 8V5q0-1 1-1h3m8 0h3q1 0 1 1v3M4 16v3q0 1 1 1h3m8 0h3q1 0 1-1v-3M3 12h18",
    box: "m12 3 9 5v9l-9 5-9-5V8l9-5ZM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5",
    shield: "m12 3 8 3v5c0 5-4 9-8 11-4-2-8-6-8-11V6l8-3Zm-3.5 9 2.5 2.5 4.5-5",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"
  };
  const icon = name => `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${paths[name]}"/></svg>`;

  window.renderMigration = function (container, api) {
    container.innerHTML = `
      <section class="migration-page" aria-label="数据迁移">
        <div class="mg-list">
          <div class="mg-title">
            <button class="mg-back" aria-label="返回">${icon("back")}</button>
            数据迁移
          </div>
          <ol class="mg-steps" aria-label="迁移进度"></ol>
          <section class="mg-summary">
            <div role="status" class="mg-notice"></div>
            <div class="mg-options"></div>
          </section>
          <div class="mg-hint">${icon("shield")}手机仅转交数据包，不会改动手机日记。</div>
          <h2>手机中的转运包</h2>
          <div class="mg-empty">${icon("box")}还没有转运包</div>
          <section class="mg-package" hidden>
            <div class="mg-file">
              ${icon("box")}
              <div>
                <strong>2026-12-19 20:34</strong>
                <div class="mg-caption">1.2 MiB · 共 1 卷</div>
              </div>
              <button class="mg-delete" aria-label="删除手机转运包">${icon("trash")}删除</button>
            </div>
            <div class="mg-phase" role="status"></div>
          </section>
        </div>
        <div class="mg-shade" hidden>
          <div class="mg-dialog" role="dialog" aria-modal="true" aria-label="删除手机转运包？">
            <strong>删除手机转运包？</strong>
            <div class="mg-caption"></div>
            <div class="mg-actions">
              <button class="mg-keep">保留</button>
              <button class="mg-confirm">删除</button>
            </div>
          </div>
        </div>
      </section>`;

    const find = selector => container.querySelector(".migration-page " + selector);
    const list = find(".mg-list");
    const shade = find(".mg-shade");
    const back = () => api.go("settings");
    find(".mg-back").onclick = back;

    function showStep(index, focus = true) {
      phase = index;
      const current = steps[phase];
      find(".mg-steps").innerHTML = steps.slice(0, 3).map((step, i) => `
        <li class="mg-step ${i < phase ? "mg-done" : ""}" ${i === phase ? 'aria-current="step"' : ""}>
          <span class="mg-number">${i < phase ? icon("check") : i + 1}</span>
          ${step.label}${i < phase ? '<span class="mg-sr">已完成</span>' : ""}
        </li>`).join("");
      find(".mg-notice").innerHTML = `<strong>${current.heading}</strong>
        <div class="mg-caption">${current.detail}</div>`;
      const actions = find(".mg-options");
      actions.replaceChildren();
      function action(i, label, primary) {
        const button = document.createElement("button");
        button.className = "mg-" + steps[i].name + (primary ? " mg-primary" : " mg-secondary");
        if (primary && i !== 3) button.innerHTML = icon("scan");
        button.append(label);
        button.onclick = i === 3 ? back : () => showStep(i + 1);
        actions.append(button);
      }
      action(phase, current.action, true);
      if (phase > 1) action(1, "重新发送", false);
      if (phase > 0) action(0, "重扫导出码", false);

      find(".mg-empty").hidden = phase > 0;
      find(".mg-package").hidden = phase === 0;
      find(".mg-phase").textContent = [
        "", "已校验，旧电脑已确认", "已发送，等待新电脑确认合并", "新电脑已完成，回执已保存"
      ][phase];
      list.scrollTop = 0;
      if (focus) find(".mg-primary").focus({ preventScroll: true });
    }

    function dismiss() {
      shade.hidden = true;
      list.inert = false;
      find(".mg-delete").focus({ preventScroll: true });
    }
    find(".mg-delete").onclick = () => {
      find(".mg-dialog .mg-caption").textContent = phase === 3
        ? "只删除这份转运包，不会改动手机日记和两台电脑上的记录。"
        : "还没收到新电脑的回执。删除后无法用这份包续传，电脑上的任务仍会保留。";
      list.inert = true;
      shade.hidden = false;
      find(".mg-keep").focus({ preventScroll: true });
    };
    shade.onclick = event => { if (event.target === shade) dismiss(); };
    shade.onkeydown = event => {
      if (event.key === "Escape") {
        event.stopPropagation();
        dismiss();
      }
      if (event.key === "Tab") {
        event.preventDefault();
        (event.target === find(".mg-keep") ? find(".mg-confirm") : find(".mg-keep")).focus();
      }
    };
    find(".mg-keep").onclick = dismiss;
    find(".mg-confirm").onclick = () => {
      dismiss();
      showStep(0);
      api.toast("已删除手机转运包");
    };
    showStep(phase, false);
  };
})();
