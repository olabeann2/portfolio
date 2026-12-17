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
    related = one(".linked-work");
  let sending = false,
    project = "",
    sentContent = "",
    sentID = "";
  function context(name) {
    project = name;
    related.hidden = !name;
    related.querySelector("span").textContent = name ? "관련 프로젝트  ·  " + name : "";
  }

  related.querySelector("button").onclick = () => {
    context("");
    msg.focus();
  };
  function reset() {
    form.reset();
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
      }
    })
    .catch(() => {});
  return function selectProject(name) {
    if (sending) return;
    if (!complete.hidden) {
      complete.hidden = true;
      form.hidden = false;
      complete.querySelector("b").textContent = "";
    }
    context(name);
  };
}
