import { $, $$, flash } from "../dom.js";
import { won } from "./ui.js";
import pony from "./pony.js";
import store from "./store.js";
import knowhow from "./knowhow.js";
import jamfit from "./jamfit.js";
import plants from "./plants.js";
import namane from "./namane.js";
import reeltrip from "./reeltrip.js";
const renderers = { pony, store, knowhow, jamfit, plants, namane, reeltrip };
export function initDemos() {
  for (const stage of $$('[data-role="stage"]')) {
    mount(stage);
  }
  const replay = document.querySelector("[data-role=replay]");
  if (replay)
    replay.addEventListener("click", () => {
      const player = document.querySelector("video");
      player.currentTime = 0;
      player.play().catch(() => {
        player.focus();
        flash("영상의 재생 버튼을 눌러 주세요.");
      });
    });
}

// Each demo has its own state. Switching projects leaves the other scenarios untouched.
function mount(stage) {
  const type = stage.dataset.type;
  let state;
  const feedback = document.createElement("div");
  feedback.className = "sr-only";
  feedback.setAttribute("role", "status");
  stage.after(feedback);
  function reset() {
    state = {
      mode: 0,
      step: 0,
      byMode: [0, 0, 0],
      balance: 0,
      region: 1,
      hours: 1,
      theme: 0,
      refund: 30000,
      chat: 0,
      price: 0,
      delivery: 0,
    };
    render();
  }
  function render() {
    stage.innerHTML = renderers[type](state);
    const range = stage.querySelector("#refund");
    if (range) {
      range.setAttribute("aria-valuetext", won(state.refund));
      stage.querySelector(".sum").id = "refund-result";
    }
    if (range)
      range.oninput = () => {
        state.refund = +range.value;
        range.setAttribute("aria-valuetext", won(state.refund));
        $("#refundval").textContent = $("#deduct").textContent = won(state.refund);
        $("#net").textContent = won(100000 - state.refund);
      };
  }
  stage.onclick = (e) => {
    const b = e.target.closest("button[data-set]");
    if (!b) return;
    const k = b.dataset.set,
      val = +b.dataset.v;
    if (b.getAttribute("aria-pressed") === "true") return;
    const previousTop = b.getBoundingClientRect().top;

    if (k === "mode") {
      if (type === "pony") {
        state.byMode[state.mode] = state.step;
        state.step = state.byMode[val];
      } else state.step = 0;
    }
    if (k === "balance") state.mode = val + 2;
    state[k] = type === "namane" && k === "mode" && val === 2 ? 2 + state.balance : val;
    render();
    const next =
      stage.querySelector('[data-set="' + k + '"][data-v="' + val + '"]') ||
      stage.querySelector('[data-set="' + k + '"]') ||
      stage.querySelector("button");
    if (next) {
      next.focus({ preventScroll: true });
      const y = next.getBoundingClientRect().top;
      const bar = $("header").offsetHeight;
      if (y < bar + 6 || y + next.offsetHeight > window.innerHeight - 8) {
        window.scrollBy(
          0,
          y - Math.min(window.innerHeight - next.offsetHeight - 12, Math.max(bar + 12, previousTop)),
        );
      }
    }
    const summary = stage.querySelector(".check-state,.gate-time,.status,.sum");
    feedback.textContent =
      (type === "store"
        ? stage.querySelector(".line").innerText + " "
        : summary
          ? summary.innerText + " "
          : "") + stage.querySelector(".note").textContent;
  };
  stage.closest("main").querySelector("[data-role=reset]").onclick = () => {
    reset();
    feedback.textContent = "시연을 초기 상태로 되돌렸습니다.";
    flash("시연을 초기화했어요.");
  };
  reset();
}
