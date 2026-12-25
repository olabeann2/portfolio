import { rpc } from "./api.js";
import { flash } from "./dom.js";

const number = new Intl.NumberFormat("ko-KR");
const alreadyLiked = "이미 좋아요를 등록했습니다.";

export function initProfile() {
  const all = document.querySelector('#profile [aria-controls="stories"]');
  const stories = [...document.querySelectorAll("#stories > details")];
  if (all && stories.length) {
    const expanded = () => stories.every((story) => story.open);
    const sync = () => {
      all.textContent = expanded() ? "모두 접기" : "모두 펼치기";
    };
    all.addEventListener("click", () => {
      const open = !expanded();
      for (const story of stories) story.open = open;
      sync();
    });
    for (const story of stories) story.addEventListener("toggle", sync);
    sync();
    all.hidden = false;
  }

  // Keep the floating launcher clear of the two links on initial mobile layout.
  const layout = document.querySelector(".profile-layout");
  const actions = layout?.querySelector(".actions");
  const chat = document.querySelector("#coffee-chat");
  if (!actions || !chat) return;
  function reserveLinks() {
    chat.style.removeProperty("--profile-lift");
    if (innerWidth > 520 || !actions.getClientRects().length) return;
    const button = chat.getBoundingClientRect();
    const links = actions.getBoundingClientRect();
    const top = links.top + scrollY;
    if (button.top < top + links.height + 9 && button.bottom > top - 9 && links.right > button.left) {
      chat.style.setProperty("--profile-lift", Math.ceil(button.bottom - top + 12) + "px");
    }
  }
  if (window.ResizeObserver) new ResizeObserver(reserveLinks).observe(layout);
  window.addEventListener("resize", reserveLinks);
  reserveLinks();
}

// The server remembers the public IP even when the visitor changes devices.
export function initProfileLikes() {
  const buttons = Array.from(document.querySelectorAll(".profile-like"));
  if (!buttons.length) return;
  const rule = document.querySelector(".like-rule");
  const info = document.querySelector(".like-info");
  const guide = info?.querySelector(".like-guide");
  if (guide) {
    info.addEventListener("toggle", () => {
      if (!info.open) return;
      hideThanks();
      const top = guide.getBoundingClientRect().top;
      const margin = document.querySelector("header")?.offsetHeight || 0;
      if (top < margin + 12) window.scrollBy(0, top - margin - 12);
    });
    const closeInfo = (event) => {
      if (info.open && !info.contains(event.target)) info.open = false;
    };
    document.addEventListener("click", closeInfo);
    document.addEventListener("focusin", closeInfo);
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !info.open) return;
      info.open = false;
      info.querySelector("summary").focus({ preventScroll: true });
    });
  }
  let phase = "loading";
  let total = null;
  let request = 0;
  let thanksTimer;

  function hideThanks() {
    clearTimeout(thanksTimer);
    for (const b of buttons) b.querySelector(".like-thanks").hidden = true;
  }

  function render(next) {
    phase = next;
    const liked = phase === "liked";
    const busy = phase === "loading" || phase === "sending";
    const count = total === null ? "…" : number.format(total);
    const hint = {
      loading: "좋아요 확인 중",
      open: "좋아요 등록. 등록 후에는 취소할 수 없습니다.",
      sending: "좋아요 보내는 중",
      liked: alreadyLiked,
      error: "좋아요 상태 다시 확인하기",
    }[phase];
    if (rule) {
      rule.textContent =
        phase === "error" ? "네트워크 연결 후 하트를 눌러 상태를 다시 확인할 수 있습니다." : "";
      rule.hidden = !rule.textContent;
    }
    for (const button of buttons) {
      button.querySelector(".like-count").textContent = count;
      button.setAttribute("aria-pressed", String(liked));
      button.setAttribute("aria-disabled", String(busy));
      button.setAttribute("aria-label", hint + (total === null ? "" : " 총 " + count + "개"));
      button.title = liked ? "" : hint;
      button.disabled = busy;
      if (busy) button.setAttribute("aria-busy", "true");
      else button.removeAttribute("aria-busy");
      button.hidden = false;
    }
  }

  async function sync(action = "status", trigger) {
    if (phase === "sending") return;
    const id = ++request;
    const posting = action === "like";
    if (posting || phase === "error") render(posting ? "sending" : "loading");
    try {
      const result = await rpc("portfolio_profile_like", { p_action: action }, 8000);
      if (request !== id) return;
      if (!Number.isSafeInteger(result?.total) || result.total < 0) throw Error();
      total = result.total;
      // Treat older responses from other browsers on the same IP as already liked.
      const liked = result.state === "mine" || result.state === "taken";
      if (!liked && (result.state !== "open" || posting)) throw Error();
      render(liked ? "liked" : "open");
      if (!liked) hideThanks();
      if (posting && liked) {
        // Another tab or visitor on this IP may have submitted after the last status check.
        if (result.added === false || result.state === "taken") return flash(alreadyLiked);
        trigger.querySelector(".like-thanks").hidden = false;
        thanksTimer = setTimeout(hideThanks, 1700);
      }
    } catch {
      if (id !== request) return;
      // A failed refresh must not reopen a confirmed heart. Recheck after a lost response.
      if (phase === "liked") return;
      hideThanks();
      render("error");
      if (trigger) flash("좋아요 상태를 확인하지 못했습니다. 하트 버튼으로 다시 확인할 수 있습니다.");
    }
  }

  render("loading");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (phase === "error") return sync("status", button);
      hideThanks();
      if (phase === "liked") return flash(alreadyLiked);
      if (phase === "open") sync("like", button);
    });
  }
  const refresh = () => {
    if (!document.hidden && buttons.some((button) => !button.closest("main")?.hidden)) sync();
  };
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refresh();
  });
  window.addEventListener("online", refresh);
  window.addEventListener("focus", refresh);
  window.setInterval(refresh, 60000);
  sync();
}
