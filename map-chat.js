(() => {
  const style = document.createElement("style");
  style.textContent = `
    #jc-open, #jc-box { position: fixed; right: 16px; z-index: 9999; font-family: inherit; }
    #jc-open { bottom: 150px; width: 56px; height: 56px; border: 0; border-radius: 50%; background: #1e88e5; color: #fff; font-size: 24px; cursor: pointer; }
    #jc-box { bottom: 216px; width: min(320px, calc(100vw - 32px)); background: #222c42; color: #fff; border: 1px solid #3a4763; border-radius: 18px; padding: 12px; }
    #jc-box[hidden] { display: none; }
    #jc-log { max-height: 35vh; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
    #jc-log p { margin: 0; padding: 8px 12px; border-radius: 12px; background: #313d58; white-space: pre-line; }
    #jc-log p.me { align-self: flex-end; background: #1e88e5; }
    #jc-form { display: flex; gap: 8px; }
    #jc-input { flex: 1; min-width: 0; padding: 10px 12px; border: 0; border-radius: 20px; }
    #jc-form button { border: 0; border-radius: 20px; padding: 0 14px; background: #1e88e5; color: #fff; cursor: pointer; }
  `;
  document.head.append(style);

  document.body.insertAdjacentHTML("beforeend", `
    <button id="jc-open" type="button" aria-label="Open jeep chat">💬</button>
    <div id="jc-box" hidden>
      <div id="jc-log" aria-live="polite"><p>Where do you want to go?</p></div>
      <form id="jc-form">
        <input id="jc-input" placeholder="e.g. Baliuag" aria-label="Your destination" autocomplete="off">
        <button>Send</button>
      </form>
    </div>
  `);

  const box = document.getElementById("jc-box");
  const log = document.getElementById("jc-log");
  const input = document.getElementById("jc-input");

  function say(text, who) {
    const p = document.createElement("p");
    p.textContent = text;
    if (who) p.className = who;
    log.append(p);
    log.scrollTop = log.scrollHeight;
  }

  function startTown() {
    const select = document.querySelector("select");
    const name = select?.selectedOptions[0]?.textContent.toLowerCase() ?? "";
    return findTowns(name)[0]?.town ?? "marilao";
  }

  document.getElementById("jc-open").addEventListener("click", () => {
    box.hidden = !box.hidden;
    if (!box.hidden) input.focus();
  });

  document.getElementById("jc-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    say(text, "me");
    say(recommendRoute(text, startTown()));
    input.value = "";
  });
})();