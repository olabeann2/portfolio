import { flash } from "./dom.js";

// Public client key. Only the visitor RPCs are called from this static site.
const supabaseUrl = "https://ylqmezhzvtyyoigbztug.supabase.co";
const key = "sb_publishable_EdsrJy2jEe0kZqlVKgSTmA_5OSrySLq";

async function rpc(fn, params) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  try {
    const res = await fetch(supabaseUrl + "/rest/v1/rpc/" + fn, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify(params),
      signal: controller.signal,
      redirect: "error",
      credentials: "omit",
    });
    if (res.status === 429) return { error: "limited" };
    if (!res.ok) throw Error();
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function initContact() {
  const one = (q) => document.querySelector(q);
  const form = one("#pitch"),
    complete = one("#sent"),
    msg = form.elements.message,
    mail = form.elements.email,
    consent = form.elements.consent;
  const send = one(".pitch-send"),
    err = one("#send-error"),
    related = one(".linked-work"),
    changeProject = one("#change-project");
  let sending = false,
    project = "",
    projectChosen = false,
    sentContent = "",
    sentID = "";
  function context(name) {
    project = name;
    changeProject.hidden = true;
    related.hidden = !name;
    related.querySelector("span").textContent = name ? "관련 프로젝트  ·  " + name : "";
  }

  // An explicit choice (including removing the tag) belongs to this draft.
  changeProject.onclick = () => {
    projectChosen = true;
    context(changeProject.dataset.project);
    msg.focus();
  };
  related.querySelector("button").onclick = () => {
    projectChosen = true;
    context("");
    msg.focus();
  };
  function reset() {
    form.reset();
    projectChosen = false;
    context("");
    sentContent = "";
    sentID = "";
    one("#counter").textContent = "0 / 1,500";
  }
  one("#new-pitch").onclick = () => {
    complete.hidden = true;
    form.hidden = false;
    complete.querySelector("b").textContent = "";
    form.elements.sender.focus();
  };
  const fields = [
    [mail, one("#email-tip")],
    [msg, one("#message-tip")],
    [consent, one("#consent-tip")],
  ];
  form.addEventListener("input", (e) => {
    err.textContent = "";
    if (e.target === msg)
      one("#counter").textContent = msg.value.length.toLocaleString("ko-KR") + " / 1,500";
    for (const [el, tip] of fields)
      if (e.target === el) {
        tip.textContent = "";
        el.removeAttribute("aria-invalid");
      }
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    err.textContent = "";
    const errors = [
      /^[^\s@<>?&#:;%,]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(mail.value.trim())
        ? ""
        : "답변을 받을 이메일 주소를 확인해 주세요.",
      msg.value.trim().length >= 10 ? "" : "제안 내용을 10자 이상 적어 주세요.",
      consent.checked ? "" : "내용을 확인하고 수집·이용에 동의해 주세요.",
    ];
    fields.forEach(([el, tip], i) => {
      tip.textContent = errors[i];
      el.setAttribute("aria-invalid", String(!!errors[i]));
    });
    const first = errors.findIndex(Boolean);
    if (first !== -1) {
      fields[first][0].focus();
      return;
    }
    const data = {
      sender: form.elements.sender.value.trim(),
      email: mail.value.trim(),
      message: msg.value.trim(),
      kind: "recruit",
      project,
      consent: consent.checked,
      url: form.elements.url.value,
    };
    const body = JSON.stringify(data);
    if (body !== sentContent) {
      sentContent = body;
      sentID = crypto.randomUUID();
    }
    const email = mail.value.trim();
    sending = true;
    send.textContent = "보내는 중…";
    form.setAttribute("aria-busy", "true");
    const inputs = Array.from(form.querySelectorAll("button,input,textarea"));
    inputs.forEach((t) => (t.disabled = true));
    try {
      const result = await rpc("portfolio_submit", { p: { ...data, id: sentID } });
      if (result.error === "limited") {
        err.textContent = "잠시 동안 접수가 많아 전송이 제한됐어요. 나중에 다시 시도해 주세요.";
        return;
      }
      if (result.error === "invalid") {
        err.textContent = "이메일과 제안 내용을 다시 확인해 주세요.";
        return;
      }
      if (result.received !== true) throw Error();
      complete.querySelector("b").textContent = email;
      reset();
      form.hidden = true;
      complete.hidden = false;
      if (!one("#home").hidden && location.hash === "#contact") complete.focus();
      else flash("제안이 접수됐어요.");
    } catch {
      err.textContent =
        "접수 결과를 확인하지 못했어요. 작성한 내용은 그대로 두었으니 연결을 확인하고 다시 보내 주세요.";
    } finally {
      inputs.forEach((t) => (t.disabled = false));
      sending = false;
      form.removeAttribute("aria-busy");
      send.textContent = "채용 제안 보내기";
    }
  });
  one("#contact-loader").hidden = true;
  form.hidden = false;
  rpc("portfolio_info", {})
    .then((links) => {
      for (const key of ["kakao", "channel"]) {
        if (!links[key]) continue;
        const url = new URL(links[key]);
        if (url.protocol !== "https:" || url.username || url.password || url.port) continue;
        if (
          key === "kakao"
            ? !["pf.kakao.com", "open.kakao.com"].includes(url.hostname)
            : !url.hostname.endsWith(".channel.io")
        )
          continue;
        const a = one("#" + key + "-link");
        a.href = url.href;
        a.hidden = false;
        one(".chat-area").hidden = false;
        if (key === "kakao") initCoffeeChat(a.href);
      }
    })
    .catch(() => {});
  return function selectProject(name, opening) {
    if (sending) return;
    if (!complete.hidden) {
      if (!opening) return;
      complete.hidden = true;
      form.hidden = false;
      complete.querySelector("b").textContent = "";
    }
    const drafting = projectChosen || msg.value || mail.value || form.elements.sender.value || consent.checked;
    if (!drafting) return context(name);
    changeProject.hidden = !name || project === name;
    if (!changeProject.hidden) {
      changeProject.dataset.project = name;
      changeProject.textContent = (project ? "관련 프로젝트 변경" : "관련 프로젝트 연결") + " · " + name;
    }
  };
}

// Use the same validated Kakao address as the direct link beside the form.
function initCoffeeChat(url) {
  const get = (selector) => document.querySelector(selector);
  const root = get("#coffee-chat");
  if (!root) return;

  const toggle = get("#coffee-toggle");
  const panel = get("#coffee-panel");
  const closeButton = get("#coffee-close");
  const home = get("#home");
  const contact = get("#contact");
  const work = get("#work");
  const viewer = get("dialog");
  get("#coffee-kakao").href = url;

  // Keep this invitation local to the current browsing tab; no tracking or server writes.
  const title = get("#coffee-title");
  const message = get("#coffee-message");
  const defaultTitle = title.textContent;
  const defaultMessage = message.textContent;
  const seenKey = "portfolio-coffee-seen";
  const invitedKey = "portfolio-coffee-invited";
  let seen = new Set();
  let invited = false;
  let inviteTimer = 0;
  try {
    const previous = JSON.parse(sessionStorage.getItem(seenKey) || "[]");
    if (Array.isArray(previous)) seen = new Set(previous.filter((value) => typeof value === "string"));
    invited = sessionStorage.getItem(invitedKey) === "1";
  } catch {
    // In private or restricted browsing, the in-memory state still works.
  }
  function markInvited() {
    invited = true;
    try {
      sessionStorage.setItem(invitedKey, "1");
    } catch {}
  }
  function rememberProject() {
    const page = get("main.detail[data-page]:not([hidden])");
    if (!page || seen.has(page.dataset.page)) return;
    seen.add(page.dataset.page);
    try {
      sessionStorage.setItem(seenKey, JSON.stringify([...seen]));
    } catch {}
  }
  function stopInviteTimer() {
    if (inviteTimer) clearTimeout(inviteTimer);
    inviteTimer = 0;
  }

  let openY = 0;
  function open() {
    markInvited();
    openY = window.scrollY;
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  }
  function close(restoreFocus = false) {
    if (panel.hidden) return;
    panel.hidden = true;
    title.textContent = defaultTitle;
    message.textContent = defaultMessage;
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener("click", () => {
    if (!panel.hidden) return close(true);
    stopInviteTimer();
    open();
    closeButton.focus({ preventScroll: true });
  });
  closeButton.addEventListener("click", () => close(true));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      close(true);
    }
  });
  function dismissOutside(event) {
    if (!panel.hidden && !root.contains(event.target)) close();
  }
  document.addEventListener("click", dismissOutside);
  document.addEventListener("focusin", dismissOutside);

  // Keep the first impression, active demos and the contact form unobstructed.
  function shouldShow() {
    if (viewer.open) return false;
    const height = window.innerHeight;
    if (!home.hidden)
      return window.scrollY > 60 && work.getBoundingClientRect().top < height * 0.55 &&
        contact.getBoundingClientRect().top > height;

    const page = get("main:not([hidden])");
    if (!page || window.scrollY < Math.min(640, height * 0.85)) return false;
    const end = page.querySelector(".pitch-end") || get("footer");
    if (end.getBoundingClientRect().top <= height) return false;
    const demo = page.querySelector(".sim");
    if (demo && demo.getBoundingClientRect().bottom > 0) return false;
    return true;
  }

  function canInvite() {
    return !invited && seen.size >= 3 && panel.hidden && !root.hidden &&
      shouldShow() && !document.activeElement?.matches("input,textarea,select,video,[contenteditable=true]");
  }
  function scheduleInvitation() {
    if (!canInvite()) {
      stopInviteTimer();
      return;
    }
    if (inviteTimer) return;
    inviteTimer = setTimeout(() => {
      inviteTimer = 0;
      if (!canInvite()) return;
      title.textContent = "커피 한 잔 어떠세요? ☕";
      message.textContent = "프로젝트에 궁금한 점이 있다면 편하게 이야기 나눠요.";
      open();
      // Unlike a manual open, keep the current keyboard focus where it is.
    }, 1000);
  }

  // Check only the area under the launcher, after scrolling has stopped.
  // A paragraph may extend across the screen even if its last line is short.
  function coversContent() {
    const box = toggle.getBoundingClientRect();
    const overlaps = (r) => r.right > box.left - 4 && r.left < box.right + 4 &&
      r.bottom > box.top - 4 && r.top < box.bottom + 4;
    const page = get("main:not([hidden])");
    const text = document.createRange();
    for (const el of page.querySelectorAll(
      "h2,h3,p,li,dd,dt,small,button,.otherlinks a,.choice > svg,.demo-shortcut,.jumps a,.blackbtn,.filters"
    )) {
      if (!overlaps(el.getBoundingClientRect())) continue;
      if (el.matches("a,button,svg,.blackbtn,.filters")) return true;
      text.selectNodeContents(el);
      if (Array.from(text.getClientRects()).some(overlaps)) return true;
    }
    return false;
  }

  let frame = 0;
  let scrollTimer = 0;
  function sync() {
    frame = 0;
    rememberProject();
    if (scrollTimer) return;
    root.hidden = !shouldShow();
    if (!root.hidden && panel.hidden && !root.matches(":focus-within") && coversContent())
      root.hidden = true;
    if (root.hidden) close();
    scheduleInvitation();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(sync);
  }
  window.addEventListener("scroll", () => {
    if (!panel.hidden && Math.abs(window.scrollY - openY) < 48 && shouldShow()) return;
    stopInviteTimer();
    close();
    if (!root.hidden) root.hidden = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollTimer = 0;
      schedule();
    }, 180);
  }, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  const observer = new window.MutationObserver(schedule);
  observer.observe(viewer, { attributes: true, attributeFilter: ["open"] });
  for (const page of document.querySelectorAll("main[data-page]")) {
    observer.observe(page, { attributes: true, attributeFilter: ["hidden"] });
  }
  observer.observe(get("#method-list"), {
    attributes: true,
    attributeFilter: ["hidden"],
    subtree: true,
  });
  sync();
}
