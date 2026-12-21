import { rpc } from "./api.js";
import { flash } from "./dom.js";

// Counts and ownership always come from Supabase. This receipt only permits undo.
const storageKey = "dabin:like-receipt";
const takenMessage = "같은 IP에서 이미 좋아요를 눌렀어요. 처음 누른 브라우저에서 취소할 수 있어요.";
const number = new Intl.NumberFormat("ko-KR");

export function initProfileLikes() {
  const buttons = Array.from(document.querySelectorAll(".profile-like"));
  const rule = document.querySelector(".like-rule");
  const defaultRule = rule.textContent;
  let receipt = null;
  let state = "loading";
  let writing = false;
  let request = 0;
  let thanksTimer;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(saved)) receipt = saved;
  } catch {
    // Storage may be blocked. Keep the receipt in memory for the current page.
  }

  function render(total, next) {
    state = next;
    const count = total == null ? "—" : number.format(total);
    const label = "임다빈님에게 좋아요" + (total == null ? "" : ", 총 " + count + "개");
    const hint =
      state === "taken"
        ? takenMessage
        : state === "mine"
          ? "좋아요 취소"
          : state === "error"
            ? "좋아요 수 다시 불러오기"
            : "좋아요 · IP당 한 번";
    rule.textContent =
      state === "taken"
        ? takenMessage
        : state === "error"
          ? "버튼을 눌러 집계를 다시 확인해 주세요."
          : defaultRule;
    for (const button of buttons) {
      button.querySelector(".like-count").textContent = count;
      button.setAttribute("aria-label", state === "error" ? hint : label);
      button.setAttribute("aria-pressed", String(state === "mine"));
      button.setAttribute("aria-disabled", String(state === "taken"));
      button.title = hint;
    }
  }

  function hideThanks() {
    clearTimeout(thanksTimer);
    for (const b of buttons) b.querySelector(".like-thanks").hidden = true;
  }

  async function sync(action = "status", trigger) {
    if (writing) return;
    const id = ++request;
    writing = action !== "status";
    if (writing || state === "loading") for (const b of buttons) b.setAttribute("aria-busy", "true");
    try {
      if (action === "like" && !receipt) {
        receipt = window.crypto.randomUUID();
        try {
          window.localStorage.setItem(storageKey, receipt);
        } catch {
          // A storage restriction never changes the server's one-per-IP rule.
        }
      }
      const result = await rpc("portfolio_profile_like", { p_action: action, p_receipt: receipt }, 8000);
      if (request !== id) return;
      const { total, state: next } = result;
      if (
        !Number.isSafeInteger(total) ||
        total < 0 ||
        !["open", "mine", "taken", "unknown"].includes(next)
      )
        throw new Error("Profile like unavailable");
      if (next === "unknown") {
        render(total, "error");
        if (trigger) flash("접속 IP를 확인할 수 없어요. 잠시 후 다시 시도해 주세요.");
        return;
      }
      render(total, next);
      if (next !== "mine") hideThanks();
      if (trigger && next === "taken") flash(takenMessage);
      if (action === "like" && next === "mine") {
        trigger.querySelector(".like-thanks").hidden = false;
        thanksTimer = setTimeout(hideThanks, 1700);
      } else if (action === "unlike" && next === "open") {
        flash("좋아요를 취소했어요.");
      }
    } catch {
      if (request !== id) return;
      hideThanks();
      render(null, "error");
      if (trigger) flash("좋아요를 확인하지 못했어요. 버튼을 눌러 다시 확인해 주세요.");
    } finally {
      if (request === id) {
        writing = false;
        for (const b of buttons) b.removeAttribute("aria-busy");
      }
    }
  }

  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener("click", (event) => {
      if (writing || event.detail > 1) return;
      hideThanks();
      if (state === "taken" || state === "error") return sync("status", button);
      sync(state === "mine" ? "unlike" : "like", button);
    });
  }
  const refresh = () => {
    if (!document.hidden && buttons.some((button) => !button.closest("main").hidden)) sync();
  };
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) refresh();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === storageKey || e.key === null) {
      receipt = e.newValue;
      refresh();
    }
  });
  window.setInterval(refresh, 60000);
  sync();
}
