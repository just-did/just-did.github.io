(() => {
  // 头像是一只把耳朵折成小信封的团子。
  const avatar = `
    <svg class="chat-avatar" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#dbd0ff"/>
      <circle cx="32" cy="32" r="29" fill="#c6b3ff"/>
      <g transform="rotate(-9 32 32)" stroke="#462c89" stroke-width="2.2" stroke-linejoin="round">
        <path fill="#fffdfb" d="M10 37C9 31 13 25 18 22L18 13Q18 9 22 11L32 17Q36 16 40 18L49 13Q52 12 52 16L51 29C58 42 49 53 31 53C18 53 11 48 10 37Z"/>
        <path fill="#f0e9ff" d="M18 13Q18 10 21 11L32 17Q24 17 18 22ZM40 18L49 13Q52 12 52 16L51 29Q48 22 40 18Z"/>
        <path stroke="none" fill="#ede6ff" d="M12 36Q17 48 34 48Q44 48 51 42Q47 52 31 52Q12 52 12 36Z"/>
        <g stroke="none" fill="#38235f">
          <ellipse cx="27" cy="32" rx="2.2" ry="3.2"/>
          <ellipse cx="43" cy="32" rx="2.2" ry="3.2"/>
        </g>
        <path d="M31.5 36Q35 41 38.5 36" fill="none" stroke="#38235f"/>
        <g stroke="none" fill="#ffaaad">
          <ellipse cx="22" cy="37" rx="3.6" ry="2.1"/>
          <ellipse cx="48" cy="37" rx="3.2" ry="2.1"/>
        </g>
        <path fill="#fff" d="M11 39Q4 31 10 29Q14 27 17 34M41 48Q41 43 45 43Q49 43 49 47"/>
      </g>
      <path fill="#ffde75" stroke="#7852b0" stroke-width="1.4" d="M12 8Q13 15 19 16Q13 17 12 24Q11 17 5 16Q11 15 12 8Z"/>
      <circle cx="53" cy="44" r="2.2" fill="#fff7c9"/>
    </svg>`;
  const plane = `<svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.6 2.7 3.1 9.4C2 9.8 2 11 3 11.5l7.2 2.5 2.5 7c.4 1.1 1.8 1.1 2.2 0l7-17c.3-.8-.4-1.6-1.3-1.3Z"/>
    <path d="m10.2 14 6.1-5.8"/>
  </svg>`;
  const clock = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>';
  const checks = '<path d="m2 12 4.5 4.5 9-10M10 14.5l3 3 9-10"/>';

  function refresh(phone) {
    // 时间与同步状态跟在同一分钟的气泡之后，保留原始记录节点和日期按钮。
    for (const line of phone.querySelectorAll(".journal-line")) {
      if (line.querySelector(".chat-meta")) continue;
      const pending = line.classList.contains("pending");
      const meta = document.createElement("div");
      meta.className = "chat-meta";
      const status = line.querySelector("small") || document.createElement("small");
      if (!pending) status.textContent = "已同步";
      status.insertAdjacentHTML("afterbegin",
        `<svg viewBox="0 0 24 24" aria-hidden="true">${pending ? clock : checks}</svg>`);
      meta.append(line.querySelector("time"), status);
      line.append(meta);
    }
  }

  window.JDLooks.chat = {
    mount(phone) {
      const header = phone.querySelector(".journal-header");
      if (!header.querySelector(".chat-avatar")) {
        header.insertAdjacentHTML("afterbegin", avatar);
        // 独立排布扫码入口；连接状态和推送按钮仍由原有逻辑管理。
        const connect = phone.querySelector("#jd-connect");
        connect.title = "扫码连接";
        header.append(connect);
        const send = phone.querySelector("#jd-record");
        send.setAttribute("aria-label", "发送并记录");
        send.title = "发送并记录";
        send.innerHTML = plane;
      }
      refresh(phone);
    },
    refresh
  };
})();
